import { mkdir } from 'node:fs/promises';
import { GraphBuilder } from './builder.ts';
import { setCredentials } from './git.ts';
import { IpcLink, isCredentials, isStop } from './ipc.ts';
import { stopAll } from './run.ts';
import { acquireLock } from './state.ts';

/** How long the builder waits for the credentials the server sends when it starts it. */
const CREDENTIALS_WAIT_MS = 10_000;

/**
 * The builder as the server runs it (SC-2026-010): a child process of `kb serve`, started with
 * `kb constructor --gestionado`, that talks with the server through the IPC channel and stops when the server
 * says so or goes away. Stopping kills git and graphify with their children and leaves at once: the repository
 * cut short keeps its last state and is built again in the next cycle. The GitLab credentials of the panel
 * (SC-2026-011) come through the same channel when it starts, before its first cycle, and again whenever they
 * change: then it asks GitLab in its next minute, to know whether GitLab takes them.
 */
export async function runManagedBuilder(root: string, graphify: string): Promise<number> {
  const send = process.send?.bind(process);
  if (!send) throw new Error('kb constructor --gestionado lo arranca el servidor (kb serve); para correrlo aparte, sin --gestionado');
  await mkdir(root, { recursive: true });
  const release = await acquireLock(root);
  const log = (line: string) => console.log(`${new Date().toISOString()} ${line}`);
  const link = new IpcLink((message) => {
    send(message);
  });
  const builder = new GraphBuilder({ server: link, root, graphify, log });
  let credentialsCame: () => void = () => undefined;
  const firstCredentials = new Promise<void>((resolve) => {
    credentialsCame = resolve;
    setTimeout(resolve, CREDENTIALS_WAIT_MS).unref();
  });
  let leaving = false;
  const leave = async (why: string) => {
    if (leaving) return;
    leaving = true;
    stopAll();
    link.close(why);
    log(`constructor detenido: ${why}`);
    await release().catch(() => undefined);
    process.exit(0);
  };
  process.on('message', (message: unknown) => {
    if (isStop(message)) void leave('lo pidió el servidor');
    else if (isCredentials(message)) {
      setCredentials(message.lista);
      log(`credenciales de GitLab del panel: ${message.lista.length ? message.lista.map((credential) => credential.alcance).join(', ') : 'ninguna'}`);
      builder.pollSoon();
      credentialsCame();
    } else link.receive(message);
  });
  process.on('disconnect', () => void leave('el servidor se fue'));
  log(`constructor en ${root}, gestionado por el servidor`);
  await firstCredentials;
  await builder.loop(new AbortController().signal);
  return 0;
}

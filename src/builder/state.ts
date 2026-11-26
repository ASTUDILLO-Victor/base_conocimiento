import { open, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import * as z from 'zod/v4';
import { JsonFile } from '../graph/json-file.ts';

/**
 * What the builder remembers between cycles, in its mirrors' folder (`constructor.json`): the commit and branch it
 * built of each repository, when it last built one from scratch, the day it last sent each unchanged graph, and
 * the failures in a row that make it wait longer before trying again. Losing the file costs one full rebuild.
 */

export const STATE_FILE = 'constructor.json';
export const LOCK_FILE = '.constructor.lock';

const repoState = z.strictObject({
  rama: z.string().optional(),
  commit: z.string().optional(),
  construido_en: z.iso.datetime().optional(),
  /** When it was last built from scratch, not updated. */
  de_cero_en: z.iso.datetime().optional(),
  /** The local day (AAAA-MM-DD) its graph was last sent to the server. */
  enviado: z.string().optional(),
  fallos: z.number().int().min(0),
  /** The cycle it is tried again in, after failures. */
  esperar_hasta: z.number().int().min(0),
});

const stateSchema = z.strictObject({
  version: z.literal(1),
  graphify: z.string().optional(),
  ciclos: z.number().int().min(0),
  /** By `<PROYECTO>/<repo>`. */
  repos: z.record(z.string(), repoState),
  /** By project: the signature of the last contracts layer sent and the day it was sent. */
  contratos: z.record(z.string(), z.strictObject({ firma: z.string(), enviado: z.string() })),
});

export type RepoState = z.infer<typeof repoState>;
export type LocalState = z.infer<typeof stateSchema>;

function parseState(raw: unknown, file: string): LocalState {
  const parsed = stateSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  throw new Error(`${file} no es un estado del constructor: ${parsed.error.issues[0]?.message ?? ''}`);
}

export function localState(root: string): JsonFile<LocalState> {
  return new JsonFile(path.join(root, STATE_FILE), parseState, () => ({ version: 1, ciclos: 0, repos: {}, contratos: {} }));
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM';
  }
}

/** The process that holds the mirrors' folder, if one alive does. */
export async function lockOwner(root: string): Promise<number | undefined> {
  const owner = Number((await readFile(path.join(root, LOCK_FILE), 'utf8').catch(() => '')).trim());
  return Number.isInteger(owner) && owner > 0 && alive(owner) ? owner : undefined;
}

/**
 * One builder at a time on a mirrors' folder: a lock file with its process number. A lock left by a process
 * that no longer runs is taken over. Returns what releases it.
 */
export async function acquireLock(root: string): Promise<() => Promise<void>> {
  const file = path.join(root, LOCK_FILE);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const handle = await open(file, 'wx');
      await handle.writeFile(String(process.pid));
      await handle.close();
      return () => rm(file, { force: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      const owner = Number((await readFile(file, 'utf8').catch(() => '')).trim());
      if (Number.isInteger(owner) && owner > 0 && alive(owner)) throw new Error(`Ya corre otro constructor (proceso ${owner}) sobre ${root}`);
      await rm(file, { force: true });
    }
  }
  throw new Error(`No se pudo tomar ${file}`);
}

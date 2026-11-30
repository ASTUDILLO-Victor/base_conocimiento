import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

/**
 * A small repository that stands for the server's own code (SC-2026-037): two commits and two branches,
 * `main` and `etapa`, the second one checked out. Returns its head.
 */
export async function codeRepository(dir: string): Promise<string> {
  const git = async (...args: string[]) =>
    (
      await run('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@test.local', '-c', 'core.autocrlf=false', ...args], { cwd: dir, windowsHide: true })
    ).stdout.trim();
  await mkdir(dir, { recursive: true });
  await git('init', '--quiet', '--initial-branch=main');
  await writeFile(path.join(dir, 'servidor.txt'), 'uno\n', 'utf8');
  await git('add', 'servidor.txt');
  await git('commit', '--quiet', '-m', 'feat: primera versión');
  await git('checkout', '--quiet', '-b', 'etapa');
  await writeFile(path.join(dir, 'servidor.txt'), 'dos\n', 'utf8');
  await git('commit', '--quiet', '-am', 'feat: segunda versión');
  return git('rev-parse', 'HEAD');
}

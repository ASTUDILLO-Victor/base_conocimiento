import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

/**
 * SC-2026-047, criterion 3: with the hooks installed by scripts\instalar-ganchos.ps1, main neither moves nor is pushed
 * with an error of types. Tried in a temporary repository whose «typecheck» fails while a file marks the error; the
 * style and the audit pass, as in a clean tree.
 */

const run = promisify(execFile);
const INSTALLER = fileURLToPath(new URL('../scripts/instalar-ganchos.ps1', import.meta.url));
let dir: string;
let repo: string;
let remote: string;

async function git(cwd: string, args: string[], env: NodeJS.ProcessEnv = {}) {
  return run('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@test.local', ...args], { cwd, env: { ...process.env, ...env } });
}

/** Whether a git command is refused, with what it said. */
async function refused(cwd: string, args: string[], env: NodeJS.ProcessEnv = {}): Promise<string | undefined> {
  try {
    await git(cwd, args, env);
    return undefined;
  } catch (error) {
    return String((error as { stderr?: string }).stderr ?? error);
  }
}

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-ganchos-'));
  repo = path.join(dir, 'repo');
  remote = path.join(dir, 'remoto.git');
  await run('git', ['init', '--quiet', '-b', 'main', repo]);
  await run('git', ['init', '--quiet', '--bare', '-b', 'main', remote]);
  const scripts = {
    typecheck: 'node tipos.mjs',
    lint: 'node -e "process.exit(0)"',
    audit: 'node -e "process.exit(0)"',
  };
  await writeFile(path.join(repo, 'package.json'), JSON.stringify({ name: 'prueba-ganchos', private: true, scripts }, null, 2));
  await writeFile(
    path.join(repo, 'tipos.mjs'),
    "import { existsSync } from 'node:fs';\nif (existsSync('tipo-roto.ts')) { console.error('tipo-roto.ts(1,7): error TS2322'); process.exit(2); }\n",
  );
  const installed = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', INSTALLER, '-Repositorio', repo]);
  assert.match(installed.stdout, /Ganchos de kb-mcp instalados/);
  await git(repo, ['add', '.']);
  await git(repo, ['commit', '--quiet', '-m', 'inicio']);
  await git(repo, ['remote', 'add', 'origin', remote]);
});

after(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
});

test('los ganchos quedan en la carpeta de ganchos con fines de línea de Unix (SC-2026-047, criterio 3)', async () => {
  for (const name of ['pre-push', 'reference-transaction', 'kb-comprobar.sh']) {
    const text = await readFile(path.join(repo, '.git', 'hooks', name), 'utf8');
    assert.equal(text.includes('\r\n'), false, `${name} sin CRLF`);
  }
});

test('con un error de tipos, main no avanza: el commit se rechaza y main queda donde estaba (SC-2026-047, criterio 3)', async () => {
  const before = (await git(repo, ['rev-parse', 'main'])).stdout.trim();
  await writeFile(path.join(repo, 'tipo-roto.ts'), 'const a: number = "texto";\n');
  await git(repo, ['add', 'tipo-roto.ts']);
  const why = await refused(repo, ['commit', '--quiet', '-m', 'con un error de tipos']);
  assert.ok(why, 'el commit en main se rechaza');
  assert.match(why, /mover main: rechazado/);
  assert.equal((await git(repo, ['rev-parse', 'main'])).stdout.trim(), before, 'main no se movió');
  // On another branch nothing runs: the error waits there until it reaches main.
  await git(repo, ['checkout', '--quiet', '-b', 'trabajo']);
  await git(repo, ['commit', '--quiet', '-m', 'con un error de tipos, en su rama']);
  // Neither does it reach main by a fast-forward.
  assert.ok(await refused(repo, ['branch', '-f', 'main', 'trabajo']), 'adelantar main a la rama con el error se rechaza');
  assert.equal((await git(repo, ['rev-parse', 'main'])).stdout.trim(), before);
});

test('con un error de tipos, main no se sube; sin el error sí, y saltarlo es solo a propósito (SC-2026-047, criterio 3)', async () => {
  const why = await refused(repo, ['push', '--quiet', 'origin', 'trabajo:main']);
  assert.ok(why, 'subir el error a main se rechaza');
  assert.match(why, /subir main: rechazado/);
  assert.ok(await refused(remote, ['rev-parse', '--verify', '--quiet', 'refs/heads/main']), 'el remoto no tiene main');
  // Without the error, main is pushed.
  await git(repo, ['checkout', '--quiet', 'main']);
  await git(repo, ['push', '--quiet', 'origin', 'main']);
  assert.equal((await git(remote, ['rev-parse', 'main'])).stdout.trim(), (await git(repo, ['rev-parse', 'main'])).stdout.trim());
  // KB_SALTAR_GANCHO=1 lets it through, and says so.
  const skipped = await git(repo, ['branch', '-f', 'main', 'trabajo'], { KB_SALTAR_GANCHO: '1' });
  assert.match(skipped.stderr, /saltado a propósito/);
});

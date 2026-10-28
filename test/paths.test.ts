import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm, symlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { PathError, relativePathIssues, resolveInsideVault } from '../src/vault/paths.ts';

test('se rechazan traversal, rutas absolutas, UNC, codificaciones y nombres reservados', () => {
  const malicious = [
    '../fuera.md',
    'Proyectos/../../x.md',
    'C:/Windows/system.ini',
    '/etc/passwd',
    '//servidor/recurso/x.md',
    '\\\\servidor\\recurso\\x.md',
    'Proyectos/CON.md',
    'Proyectos/lpt1',
    'Proyectos/a%2e%2e/x.md',
    'Proyectos/nota.md ',
    'Proyectos/a|b.md',
    `Proyectos/${'x'.repeat(200)}.md`,
  ];
  for (const candidate of malicious) assert.ok(relativePathIssues(candidate).length > 0, candidate);
  assert.deepEqual(relativePathIssues('Proyectos/muranov2-erp/PRY-ERP.md'), []);
});

test('resolveInsideVault no permite salir del vault ni atravesar enlaces simbólicos', async (t) => {
  const base = await mkdtemp(path.join(os.tmpdir(), 'kb-paths-'));
  const vault = path.join(base, 'vault');
  const outside = path.join(base, 'fuera');
  await mkdir(vault);
  await mkdir(outside);
  try {
    await assert.rejects(resolveInsideVault(vault, '../fuera/x.md'), PathError);
    const resolved = await resolveInsideVault(vault, 'Proyectos/a/b.md');
    assert.ok(resolved.startsWith(await realpath(vault)));

    try {
      await symlink(outside, path.join(vault, 'enlace'), 'junction');
    } catch {
      t.skip('el sistema no permite crear enlaces simbólicos');
      return;
    }
    await assert.rejects(resolveInsideVault(vault, 'enlace/x.md'), PathError);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

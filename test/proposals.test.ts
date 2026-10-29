import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

const run = promisify(execFile);
const PDF = Buffer.from('%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n');

let fx: Fixture;
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');

async function gitBytes(cwd: string, spec: string): Promise<Buffer> {
  return (await run('git', ['show', spec], { cwd, encoding: 'buffer', windowsHide: true })).stdout;
}

before(async () => {
  fx = await createFixture();
});

after(async () => {
  await fx.cleanup();
});

test('aprobar la eliminación de un documento quita también el adjunto; el historial conserva ambos', async () => {
  const document = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Manual obsoleto.pdf', bytes: PDF, resumen: 'Manual de la versión anterior.' });
  const entry = await fx.service.get(dev, { id: document.id });
  const proposal = await fx.service.propose(dev, { id: document.id, tipo_cambio: 'eliminar', expected_version: entry.version, motivo: 'El manual corresponde a una versión retirada.' });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Confirmado: ya no aplica.' });
  assert.equal(result.estado, 'aprobada');

  await assert.rejects(fx.service.get(dev, { id: document.id }), { code: 'NOT_FOUND' });
  await assert.rejects(gitBytes(fx.config.vaultDir, `HEAD:${document.archivo}`), 'el adjunto ya no está en la versión actual');
  assert.deepEqual(await gitBytes(fx.config.vaultDir, `${document.commit}:${document.archivo}`), PDF, 'el adjunto sigue en el historial');
  const report = await fx.service.auditVault(ADMIN);
  assert.deepEqual(report.adjuntos_sin_ficha, []);
  assert.deepEqual(report.documentos_sin_archivo, []);
  assert.deepEqual(await fx.git.changedPaths(), []);
});

test('solo el administrador puede proponer cambios sobre el proyecto, el índice o un usuario', async () => {
  const project = await fx.service.get(dev, { id: 'PRY-ERP' });
  await assert.rejects(
    fx.service.propose(dev, { id: 'PRY-ERP', tipo_cambio: 'eliminar', expected_version: project.version, motivo: 'Intento de borrar el proyecto.' }),
    { code: 'FORBIDDEN' },
  );
  await assert.rejects(
    fx.service.propose(reviewer, { id: 'IDX-ERP', tipo_cambio: 'renombrar', nuevo_titulo: 'Índice renombrado', motivo: 'Intento de renombrar el índice.' }),
    { code: 'FORBIDDEN' },
  );
  await assert.rejects(fx.service.propose(dev, { id: 'USR-admin', tipo_cambio: 'eliminar', motivo: 'Intento de borrar un usuario.' }), { code: 'FORBIDDEN' });

  const allowed = await fx.service.propose(ADMIN, {
    id: 'PRY-ERP',
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'ERP Murano V2',
    expected_version: project.version,
    motivo: 'Nombre comercial del proyecto.',
  });
  assert.match(allowed.id, /^PRP-ERP-/);
});

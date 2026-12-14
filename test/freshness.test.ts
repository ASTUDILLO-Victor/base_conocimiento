import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { addDays, REVIEW_DAYS, reviewDate, reviewDue } from '../src/knowledge/freshness.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { actor, ADMIN, createFixture, openService, type Fixture } from './helpers.ts';

/** SC-2026-035, criterion 1: verified knowledge is reviewed again 180 days after its verdict; a change never is. */

const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const VERIFIED_ON = '2026-01-10';
const DUE = addDays(VERIFIED_ON, REVIEW_DAYS)!;

let fx: Fixture;
let service: KnowledgeService;
let clock = new Date(`${VERIFIED_ON}T12:00:00`);
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const ids: Record<string, string> = {};

/** Noon of a calendar day, in the server's own zone: what `today` reads. */
const noonOf = (day: string) => new Date(`${day}T12:00:00`);

async function verify(id: string, nota: string): Promise<void> {
  const { version } = await service.get(reviewer, { id });
  await service.update(reviewer, { id, expected_version: version, operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota }] });
}

before(async () => {
  fx = await createFixture();
  service = await openService(fx, { now: () => clock });
  const module = await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } });
  ids['knowledge'] = (
    await service.create(dev, {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'El banco corta los depósitos a las 18 horas',
      secciones: { Descripción: 'Lo depositado después de las 18 entra al día siguiente.' },
    })
  ).id;
  ids['fix'] = (
    await service.create(dev, {
      project: 'ERP',
      repositorio: ERP_REPO,
      tipo: 'fix',
      titulo: 'Depósito registrado dos veces',
      afecta: [module.id],
      estado: 'resuelto',
      campos: { rama: 'master', commits: ['abc1234'] },
    })
  ).id;
  await verify(ids['knowledge']!, 'Comprobado con el extracto del banco de enero.');
  await verify(ids['fix']!, 'Probado en QA con dos depósitos seguidos.');
});

after(async () => {
  await fx.cleanup();
});

test('la fecha se calcula desde la verificación: 180 días, y solo en conocimiento, decisión y arquitectura vigentes y verificados en persona', () => {
  assert.equal(addDays('2026-01-10', 180), '2026-07-09');
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(addDays('no es una fecha', 1), undefined);
  const verified = { verificacion: 'verificado', fecha_verificacion: VERIFIED_ON };
  assert.equal(reviewDate({ type: 'conocimiento', frontmatter: verified }), '2026-07-09', 'verificada el 2026-01-10, se revisa 180 días después');
  assert.equal(reviewDate({ type: 'conocimiento', frontmatter: verified }), DUE);
  assert.equal(reviewDate({ type: 'decision', frontmatter: verified }), DUE);
  assert.equal(reviewDate({ type: 'arquitectura', frontmatter: verified }), DUE);
  assert.equal(reviewDate({ type: 'fix', frontmatter: verified }), undefined, 'un fix es historia');
  assert.equal(reviewDate({ type: 'funcionalidad', frontmatter: verified }), undefined);
  assert.equal(reviewDate({ type: 'conocimiento', frontmatter: { ...verified, estado: 'obsoleto' } }), undefined, 'una retirada no vence');
  assert.equal(reviewDate({ type: 'conocimiento', frontmatter: { ...verified, estado: 'archivado' } }), undefined);
  assert.equal(reviewDate({ type: 'conocimiento', frontmatter: { verificacion: 'pendiente' } }), undefined);
  assert.equal(reviewDate({ type: 'conocimiento', frontmatter: { ...verified, verificacion: 'devuelta' } }), undefined);
  assert.equal(reviewDate({ type: 'modulo', frontmatter: { ...verified, verificacion_grupo: true } }), undefined, 'el catálogo no vence');
  assert.equal(reviewDue({ type: 'conocimiento', frontmatter: verified }, addDays(DUE, -1)!), false);
  assert.equal(reviewDue({ type: 'conocimiento', frontmatter: verified }, DUE), true);
});

test('«Para revisar de nuevo» trae lo verificado a los 180 días y no a los 179; un fix no; volver a verificarlo con nota corre la fecha (SC-2026-035)', async () => {
  clock = noonOf(addDays(DUE, -1)!);
  let queue = await service.reviewQueue(reviewer, { limit: 50 });
  assert.equal(queue.total, 0, 'a los 179 días, nada');
  assert.equal(queue.por_clase.revision, 0);
  const before = await service.get(reviewer, { id: ids['knowledge']! });
  assert.equal(before.revisar_en, DUE, 'la entrada dice cuándo se revisa');
  assert.equal(before.revision_vencida, undefined);
  assert.equal((await service.get(reviewer, { id: ids['fix']! })).revisar_en, undefined, 'un fix no vence');

  clock = noonOf(DUE);
  queue = await service.reviewQueue(reviewer, { limit: 50 });
  assert.deepEqual(
    queue.results.map((row) => row.id),
    [ids['knowledge']],
  );
  assert.equal(queue.total, 1);
  assert.equal(queue.por_clase.revision, 1, 'la pestaña cuenta lo vencido');
  const [row] = queue.results;
  assert.equal(row?.verificado_por, 'rev1');
  assert.equal(row?.fecha_verificacion, VERIFIED_ON);
  assert.equal(row?.revisar_en, DUE);
  assert.equal((await service.get(reviewer, { id: ids['knowledge']! })).revision_vencida, true);
  // The other tabs count the same, with what is due.
  assert.equal((await service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 50 })).por_clase.revision, 1);
  assert.equal((await service.reviewQueue(reviewer, { project: 'ERP', limit: 50 })).total, 1);
  await assert.rejects(service.reviewQueue(dev, { limit: 50 }), { code: 'FORBIDDEN' });

  // «Sigue vigente» is the verdict again, with what was checked: a note is required, and the date moves.
  const { version } = await service.get(reviewer, { id: ids['knowledge']! });
  await assert.rejects(
    service.update(reviewer, { id: ids['knowledge']!, expected_version: version, operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'sí' }] }),
    { code: 'INVALID_ARGUMENT' },
  );
  await verify(ids['knowledge']!, 'Sigue vigente: el banco mantiene el corte a las 18.');
  queue = await service.reviewQueue(reviewer, { limit: 50 });
  assert.equal(queue.total, 0, 'verificada otra vez, sale de la pestaña');
  const after = await service.get(reviewer, { id: ids['knowledge']! });
  assert.equal(after.revisar_en, addDays(DUE, REVIEW_DAYS));
  assert.equal(after.revision_vencida, undefined);
});

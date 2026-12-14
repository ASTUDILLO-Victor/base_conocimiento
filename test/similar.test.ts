import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { after, before, test } from 'node:test';
import { KbError } from '../src/service/errors.ts';
import { commitsOf, incidentNumbers, sharedCommits, type SimilarEntry } from '../src/service/similar.ts';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

/**
 * SC-2026-035, criterion 2: a new fix or functionality is compared by the number of its incident and by its commits
 * with the changes of its project and of its family, only those the writer sees; going ahead says which one it relates
 * to or why it is not the same.
 */

const REPO = (code: string) => `https://gitlab.viamatica.com/murano1/murano-v2/${code.toLowerCase()}/muranov2_${code.toLowerCase()}.git`;

let fx: Fixture;
const dev = actor('dev1', 'contribuidor');
const modules: Record<string, string> = {};
const ids: Record<string, string> = {};

/** A change of a project, in analysis (no evidence needed), with the given fields. */
function change(project: string, titulo: string, campos: Record<string, string | string[]>, tipo: 'fix' | 'funcionalidad' = 'fix') {
  return { project, repositorio: REPO(project), tipo, titulo, afecta: [modules[project]!], estado: 'en-analisis', campos };
}

/** The candidates of a POSSIBLE_DUPLICATE. */
async function candidatesOf(promise: Promise<unknown>): Promise<SimilarEntry[]> {
  try {
    await promise;
  } catch (error) {
    assert.ok(error instanceof KbError, String(error));
    assert.equal(error.code, 'POSSIBLE_DUPLICATE', error.message);
    return (error.details as { similar: SimilarEntry[] }).similar;
  }
  assert.fail('se esperaba POSSIBLE_DUPLICATE');
}

before(async () => {
  fx = await createFixture();
  for (const [codigo, familia] of [
    ['ASM', 'murano-v2'],
    ['BVG', 'murano-v2'],
    ['MV3', 'murano-v3'],
  ] as const) {
    await fx.service.createProject(ADMIN, {
      codigo,
      nombre: `muranov2_${codigo.toLowerCase()}`,
      slug: `muranov2-${codigo.toLowerCase()}`,
      descripcion: `Producto ${codigo}`,
      tecnologias: ['PHP'],
      repositorios: [REPO(codigo)],
      familia,
    });
    modules[codigo] = (await fx.service.create(ADMIN, { project: codigo, tipo: 'modulo', titulo: 'Nómina', campos: { codigo_modulo: 'NOM' } })).id;
  }
  ids['asm'] = (
    await fx.service.create(
      dev,
      change('ASM', 'Rm-26487: proceso automático de períodos de vacaciones', { incidencia: 'Redmine 26487', commits: ['abcdef1234567890'] }),
    )
  ).id;
});

after(async () => {
  await fx.cleanup();
});

test('el número de la incidencia se lee como se escriba, y un commit corto y uno largo son el mismo', () => {
  assert.deepEqual([...incidentNumbers('Rm-27259')], ['27259']);
  assert.deepEqual([...incidentNumbers('rm 26602')], ['26602']);
  assert.deepEqual([...incidentNumbers('Redmine 26487')], ['26487']);
  assert.deepEqual([...incidentNumbers('26556')], ['26556']);
  assert.deepEqual([...incidentNumbers(26556)], ['26556']);
  assert.deepEqual([...incidentNumbers('pendiente (bloques marcados //rmXXXXX)')], []);
  assert.deepEqual([...incidentNumbers(undefined)], []);
  assert.deepEqual(commitsOf(['ABCDEF1', 'abc', 42]), ['abcdef1'], 'en minúsculas, sin los demasiado cortos ni lo que no es texto');
  assert.deepEqual(sharedCommits(['abcdef1'], ['abcdef1234567890']), ['abcdef1']);
  assert.deepEqual(sharedCommits(['abcdef2'], ['abcdef1234567890']), []);
});

test('crear en BVG un fix con la misma incidencia que uno de ASM (su familia) se frena con ese candidato y el motivo «incidencia» (SC-2026-035)', async () => {
  const similar = await candidatesOf(fx.service.create(dev, change('BVG', 'Rm-26487: vacaciones al cumplir el año', { incidencia: 'Rm-26487' })));
  const asm = similar.find((one) => one.id === ids['asm']);
  assert.ok(asm, JSON.stringify(similar));
  assert.deepEqual(asm.motivos, ['incidencia']);
  assert.equal(asm.proyecto, 'ASM');
  assert.equal(asm.estado, 'en-analisis');
});

test('un commit en común frena con el motivo «commits», también entre un fix y una funcionalidad', async () => {
  const similar = await candidatesOf(
    fx.service.create(dev, change('BVG', 'Generación de períodos de vacaciones', { incidencia: 'Rm-30001', commits: ['abcdef1'] }, 'funcionalidad')),
  );
  assert.deepEqual(similar.find((one) => one.id === ids['asm'])?.motivos, ['commits']);
});

test('otra familia, o un proyecto hermano que quien escribe no ve, no dan candidatos', async () => {
  const other = await fx.service.create(dev, change('MV3', 'Vacaciones en la nómina nueva', { incidencia: 'Rm-26487' }));
  assert.ok(other.id.startsWith('FIX-MV3-'), 'MV3 es de otra familia: se crea');
  const onlyBvg = actor('dev2', 'contribuidor', ['BVG']);
  const created = await fx.service.create(onlyBvg, change('BVG', 'Vacaciones al cumplir el año de servicio', { incidencia: '26487' }));
  assert.ok(created.id.startsWith('FIX-BVG-'), 'quien no ve ASM no recibe sus títulos');
  ids['bvg'] = created.id;
});

test('allow_similar: true no alcanza ante un parecido fuerte; relacionada_con la relaciona y distinta_porque deja la razón en el commit', async () => {
  const input = change('BVG', 'Rm-26487: corrige el cálculo de los días de vacaciones', { incidencia: 'Rm-26487' });
  await assert.rejects(fx.service.create(dev, { ...input, allow_similar: true }), (error: unknown) => {
    assert.ok(error instanceof KbError);
    assert.equal(error.code, 'INVALID_ARGUMENT');
    assert.match(error.message, /con cuál se relaciona o por qué es distinta/);
    assert.equal(error.suggestion, 'actualizar_o_permitir_similares', 'la pista de cada canal dice qué enviar');
    assert.ok((error.details as { similar: SimilarEntry[] }).similar.some((one) => one.id === ids['asm']));
    return true;
  });
  const related = await fx.service.create(dev, { ...input, allow_similar: { relacionada_con: ids['asm']! } });
  const read = await fx.service.get(dev, { id: related.id });
  assert.ok(
    (read.frontmatter['relacionados'] as string[]).some((link) => link.includes(ids['asm']!)),
    JSON.stringify(read.frontmatter['relacionados']),
  );

  const reason = 'Es la parte de BVG del mismo pedido: cambia otro procedimiento';
  const distinct = await fx.service.create(dev, {
    ...input,
    titulo: 'Rm-26487: el procedimiento de BVG para los días de vacaciones',
    allow_similar: { distinta_porque: reason },
  });
  const message = execFileSync('git', ['-C', fx.config.vaultDir, 'log', '-1', '--format=%B', distinct.commit], { encoding: 'utf8' });
  assert.match(message, new RegExp(`KB-Distinta-Porque: ${reason}`));
  assert.match(message, new RegExp(`KB-Similar: .*${ids['asm']}`));
  // Without a strong look-alike, a plain true goes ahead as before.
  const unrelated = await fx.service.create(dev, { ...change('ASM', 'Recibo de nómina sin firma', { incidencia: 'Rm-31000' }), allow_similar: true });
  assert.ok(unrelated.id.startsWith('FIX-ASM-'));
});

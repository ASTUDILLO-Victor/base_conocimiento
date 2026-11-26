import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { SecretBox } from '../src/access/crypto-box.ts';
import { normalizeScope, scopeFor, suggestedScope } from '../src/graph/credentials.ts';
import { redact, rememberSecrets } from '../src/builder/run.ts';
import { KbError } from '../src/service/errors.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/**
 * The GitLab credentials of the graph builder, loaded from the panel (SC-2026-011): sealed with the server's key under
 * their scope, never shown again, in the audit trail without the token, and the longest scope wins.
 */

const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia/';
const GATEWAY = `${R}backend/gateway.git`;
const ARCHIVO = `${R}backend/archivo.git`;
const ENVIRONMENTS = `${R}otros/environments.git`;
const ERP = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const TOKEN_A = 'glpat-token-de-mv3-AAAA';
const TOKEN_B = 'glpat-token-de-murano1-BBBB';
const TOKEN_C = 'glpat-token-nuevo-de-mv3-CCCC';

let fx: Fixture;
const code = (expected: string) => (error: unknown) => error instanceof KbError && error.code === expected;
const file = () => path.join(fx.config.configDir, 'grafos', 'credenciales.json');
const audit = async () => {
  const folder = path.join(fx.config.configDir, 'auditoria');
  const { readdir } = await import('node:fs/promises');
  const texts = await Promise.all((await readdir(folder)).map((name) => readFile(path.join(folder, name), 'utf8')));
  return texts.join('\n');
};

before(async () => {
  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'Murano V3',
    descripcion: 'ERP Murano V3 en microservicios',
    tecnologias: ['Node.js'],
    repositorios: [GATEWAY, ARCHIVO, ENVIRONMENTS],
    rama_principal: 'development',
  });
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: { [GATEWAY]: { activo: true, perfil: 'gateway' }, [ARCHIVO]: { activo: true, perfil: 'node-ts-vendor' } },
  });
  await fx.service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [ERP]: { activo: true, perfil: 'personalizado' } } });
});

after(async () => {
  await fx.cleanup();
});

test('el alcance es la dirección https de un grupo: se normaliza, y lo que no lo es se rechaza con el motivo', () => {
  assert.equal(normalizeScope(' https://GitLab.Viamatica.com/murano1/muranov3-ia '), R);
  assert.equal(normalizeScope('https://gitlab.viamatica.com/'), 'https://gitlab.viamatica.com/');
  for (const wrong of [
    'http://gitlab.viamatica.com/murano1/',
    'https://yo:clave@gitlab.viamatica.com/murano1/',
    'https://gitlab.viamatica.com/murano1/?x=1',
    'gitlab',
  ]) {
    assert.throws(() => normalizeScope(wrong), Error, wrong);
  }
  assert.equal(suggestedScope(GATEWAY), R);
  assert.equal(suggestedScope(ERP), 'https://gitlab.viamatica.com/murano1/murano-v2/');
  const list = [{ alcance: 'https://gitlab.viamatica.com/murano1/' }, { alcance: R }, { alcance: `${R}frontend/` }];
  assert.equal(scopeFor(GATEWAY, list)?.alcance, R, 'el más largo que lo contiene');
  assert.equal(scopeFor(ERP, list)?.alcance, 'https://gitlab.viamatica.com/murano1/');
  assert.equal(scopeFor(GATEWAY.toUpperCase(), list)?.alcance, R, 'sin importar mayúsculas');
  assert.equal(scopeFor('https://otro.gitlab/x.git', list), undefined);
  rememberSecrets(['glpat-recordado-5555']);
  assert.equal(redact('git dijo: glpat-recordado-5555 no sirve'), 'git dijo: *** no sirve', 'un token conocido no llega a un mensaje');
});

test('cargar una credencial la sella bajo su alcance: el archivo, la respuesta y la auditoría nunca tienen el token', async () => {
  const added = await fx.service.addGitlabCredential(ADMIN, {
    alcance: 'https://GitLab.viamatica.com/murano1/muranov3-ia',
    token: ` ${TOKEN_A} `,
    vence_en: '2027-11-25',
  });
  assert.equal(added.alcance, R);
  assert.equal(added.usuario, 'oauth2', 'por omisión, el usuario que GitLab acepta con un token de acceso');
  assert.equal('sellado' in added, false, 'ni siquiera sellado');
  assert.doesNotMatch(JSON.stringify(added), /token-de-mv3/);
  const stored = await readFile(file(), 'utf8');
  assert.doesNotMatch(stored, /token-de-mv3/, 'en el disco, sellado');

  const box = await SecretBox.open(fx.config.configDir);
  const { sellado } = JSON.parse(stored).credenciales[0];
  const sealed = { ciphertext: Buffer.from(sellado.texto, 'base64'), iv: Buffer.from(sellado.iv, 'base64'), tag: Buffer.from(sellado.etiqueta, 'base64') };
  assert.equal(box.open(sealed, `gitlab:${R}`).toString('utf8'), TOKEN_A, 'se abre con su alcance');
  assert.throws(() => box.open(sealed, 'gitlab:https://gitlab.viamatica.com/murano1/murano-v2/'), /no se puede descifrar/, 'bajo otro alcance no abre');

  const trail = await audit();
  assert.match(trail, /cargar_credencial_gitlab/);
  assert.match(trail, /muranov3-ia/);
  assert.doesNotMatch(trail, /token-de-mv3/);

  await assert.rejects(fx.service.addGitlabCredential(ADMIN, { alcance: R, token: 'otro' }), code('POSSIBLE_DUPLICATE'), 'una por alcance');
  await assert.rejects(fx.service.addGitlabCredential(ADMIN, { alcance: 'http://gitlab.viamatica.com/x/', token: 'x' }), code('INVALID_ARGUMENT'));
  await assert.rejects(
    fx.service.addGitlabCredential(ADMIN, { alcance: 'https://gitlab.viamatica.com/x/', token: 'con espacio-secreto' }),
    (error: unknown) => code('INVALID_ARGUMENT')(error) && !(error as Error).message.includes('espacio-secreto'),
  );
  await assert.rejects(
    fx.service.addGitlabCredential(ADMIN, { alcance: 'https://gitlab.viamatica.com/x/', token: 'x', usuario: 'a:b' }),
    code('INVALID_ARGUMENT'),
  );
  await assert.rejects(
    fx.service.addGitlabCredential(ADMIN, { alcance: 'https://gitlab.viamatica.com/x/', token: 'x', vence_en: '2027-02-30' }),
    code('INVALID_ARGUMENT'),
  );
});

test('la lista dice qué cubre cada una, qué repositorio queda sin credencial y qué alcance lo cubriría; el más largo gana', async () => {
  let view = await fx.service.gitlabCredentials(ADMIN);
  assert.equal(view.modo, 'panel');
  assert.deepEqual(
    view.credenciales[0]!.repos.sort(),
    [ARCHIVO, ENVIRONMENTS, GATEWAY].sort(),
    'environments también: el constructor lo espeja para los contratos',
  );
  assert.deepEqual(view.sin_credencial, [ERP]);
  assert.deepEqual(view.sugeridos, ['https://gitlab.viamatica.com/murano1/murano-v2/']);
  assert.ok(typeof view.credenciales[0]!.dias_para_vencer === 'number');

  await fx.service.addGitlabCredential(ADMIN, { alcance: 'https://gitlab.viamatica.com/murano1/', token: TOKEN_B, usuario: 'gitlab+deploy-token-7' });
  view = await fx.service.gitlabCredentials(ADMIN);
  const byScope = Object.fromEntries(view.credenciales.map((one) => [one.alcance, one.repos]));
  assert.deepEqual(byScope[R]!.sort(), [ARCHIVO, ENVIRONMENTS, GATEWAY].sort(), 'el grupo de MV3 sigue con la suya');
  assert.deepEqual(byScope['https://gitlab.viamatica.com/murano1/'], [ERP]);
  assert.deepEqual(view.sin_credencial, []);
  assert.doesNotMatch(JSON.stringify(view), /glpat-/, 'ningún token en la lista');
});

test('reemplazar cambia el token sellado y lo que se da; quitar la borra; un revisor no ve ni toca nada', async () => {
  const view = await fx.service.gitlabCredentials(ADMIN);
  const mv3 = view.credenciales.find((one) => one.alcance === R)!;
  const before = (await readFile(file(), 'utf8')).length;
  const replaced = await fx.service.replaceGitlabCredential(ADMIN, mv3.id, { token: TOKEN_C, nota: 'de TI, para pruebas', vence_en: null });
  assert.equal(replaced.nota, 'de TI, para pruebas');
  assert.equal(replaced.vence_en, undefined, 'null quita el vencimiento');
  assert.doesNotMatch(await readFile(file(), 'utf8'), /token-nuevo/);
  assert.ok((await readFile(file(), 'utf8')).length > before - 50);
  const box = await SecretBox.open(fx.config.configDir);
  const sellado = JSON.parse(await readFile(file(), 'utf8')).credenciales.find((one: { alcance: string }) => one.alcance === R).sellado;
  const sealed = { ciphertext: Buffer.from(sellado.texto, 'base64'), iv: Buffer.from(sellado.iv, 'base64'), tag: Buffer.from(sellado.etiqueta, 'base64') };
  assert.equal(box.open(sealed, `gitlab:${R}`).toString('utf8'), TOKEN_C);
  await assert.rejects(fx.service.replaceGitlabCredential(ADMIN, mv3.id, {}), code('INVALID_ARGUMENT'));
  await assert.rejects(fx.service.replaceGitlabCredential(ADMIN, 'noexiste0000', { token: 'x' }), code('NOT_FOUND'));

  const reviewer = actor('revisora', 'revisor');
  await assert.rejects(fx.service.gitlabCredentials(reviewer), code('FORBIDDEN'));
  await assert.rejects(fx.service.addGitlabCredential(reviewer, { alcance: 'https://gitlab.viamatica.com/z/', token: 'x' }), code('FORBIDDEN'));
  await assert.rejects(fx.service.removeGitlabCredential(reviewer, mv3.id), code('FORBIDDEN'));

  const removed = await fx.service.removeGitlabCredential(ADMIN, mv3.id);
  assert.deepEqual(removed, { quitada: true, alcance: R });
  assert.match(await audit(), /quitar_credencial_gitlab/);
  assert.ok(!(await fx.service.gitlabCredentials(ADMIN)).credenciales.some((one) => one.alcance === R));
});

test('lo que el constructor informa de cada credencial queda por alcance, y el resumen del constructor lo cuenta sin nombrarlas', async () => {
  const scope = 'https://gitlab.viamatica.com/murano1/';
  const service = { ...actor('constructor-grafos', 'contribuidor'), service: true };
  await fx.service.reportBuilderStatus(service, {
    graphify: '0.1.0',
    espejos_bytes: 0,
    disco_libre_bytes: 0,
    trabajos: [],
    credenciales: [{ alcance: scope, estado: 'rechazada' }],
  });
  let view = await fx.service.gitlabCredentials(ADMIN);
  assert.equal(view.credenciales.find((one) => one.alcance === scope)!.gitlab?.estado, 'rechazada');
  await fx.service.reportBuilderStatus(service, { graphify: '0.1.0', espejos_bytes: 0, disco_libre_bytes: 0, trabajos: [] });
  view = await fx.service.gitlabCredentials(ADMIN);
  assert.equal(view.credenciales.find((one) => one.alcance === scope)!.gitlab?.estado, 'rechazada', 'un ciclo que no la usó conserva la última respuesta');
  const builder = await fx.service.builderOverview(actor('revisora', 'revisor'));
  assert.deepEqual(builder.credenciales, { cargadas: 1, rechazadas: 1, por_vencer: 0 });
  assert.doesNotMatch(JSON.stringify(builder), /murano1\/"|glpat/);
});

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { ENCRYPTED_SUFFIX } from '../src/backup/cifrado.ts';
import { BUNDLE_FILE } from '../src/backup/respaldo.ts';
import { type KbConfig, resolveConfig } from '../src/config.ts';
import { CREDENTIALS_FILE } from '../src/graph/credentials.ts';
import { GRAPHS_DIR } from '../src/graph/store.ts';
import { expiriesQuery } from '../src/http/admin/schemas.ts';
import { addDays, REVIEW_DAYS } from '../src/knowledge/freshness.ts';
import { isoDate } from '../src/knowledge/ids.ts';
import { CERTIFICATE_NOTICE_DAYS } from '../src/service/certificate.ts';
import type { KbError } from '../src/service/errors.ts';
import { EXPIRY_WARNING_DAYS } from '../src/service/graph-credentials.ts';
import { TOKEN_NOTICE_DAYS } from '../src/service/health.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** SC-2026-057: the calendar of expiries and the monthly test of the restore of the backup. */

const DAY_MS = 86_400_000;
const reviewer = actor('rev1', 'revisor');
const limitedAdmin = { ...actor('adm-erp', 'admin'), projects: new Set(['ERP']) };

/** openssl makes the throwaway certificate; Git for Windows ships it. */
function openssl(): boolean {
  try {
    execFileSync('openssl', ['version'], { stdio: 'ignore', windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- the calendar
let fx: Fixture;
let service: KnowledgeService;
let clock = new Date(Date.now() - 200 * DAY_MS);
let verifiedOn = '';
let knowledgeId = '';
let laterId = '';
let certDir = '';

before(async () => {
  fx = await createFixture();
  // A certificate that expires in 20 days, as the server runs it.
  certDir = await mkdtemp(path.join(os.tmpdir(), 'kb-vencimientos-'));
  const tls = { certFile: path.join(certDir, 'cert.pem'), keyFile: path.join(certDir, 'key.pem') };
  assert.ok(openssl(), 'la prueba necesita openssl (viene con Git para Windows)');
  execFileSync(
    'openssl',
    ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', tls.keyFile, '-out', tls.certFile, '-days', '20', '-subj', '/CN=localhost'],
    { stdio: 'ignore', windowsHide: true },
  );
  // A GitLab credential that expires in 5 days.
  const today = isoDate(new Date());
  await mkdir(path.join(fx.config.configDir, GRAPHS_DIR), { recursive: true });
  await writeFile(
    path.join(fx.config.configDir, GRAPHS_DIR, CREDENTIALS_FILE),
    JSON.stringify({
      version: 1,
      credenciales: [
        {
          id: 'abcdef123456',
          alcance: 'https://gitlab.viamatica.com/murano1/',
          usuario: 'kb-lector',
          sellado: { texto: 'AAAA', iv: 'AAAA', etiqueta: 'AAAA' },
          vence_en: addDays(today, 5),
          cargada_por: 'admin',
          cargada_en: new Date().toISOString(),
        },
      ],
    }),
    'utf8',
  );
  const config: KbConfig = { ...fx.config, tls };
  service = await openService(fx, { config, now: () => clock });
  // Knowledge verified 200 days ago: its review came 20 days ago.
  const created = await service.create(actor('dev1', 'contribuidor'), {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'El banco corta los depósitos a las 18 horas',
    secciones: { Descripción: 'Lo depositado después de las 18 entra al día siguiente.' },
  });
  knowledgeId = created.id;
  const { version } = await service.get(reviewer, { id: knowledgeId });
  await service.update(reviewer, {
    id: knowledgeId,
    expected_version: version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Comprobado con el extracto de enero.' }],
  });
  verifiedOn = isoDate(clock);
  // Knowledge verified 100 days ago: its review comes in 80, within the 90 days of the calendar.
  clock = new Date(Date.now() - 100 * DAY_MS);
  laterId = (
    await service.create(actor('dev1', 'contribuidor'), {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'La conciliación corre de madrugada',
      secciones: { Descripción: 'El proceso de conciliación arranca a las 2 de la mañana.' },
    })
  ).id;
  const second = await service.get(reviewer, { id: laterId });
  await service.update(reviewer, {
    id: laterId,
    expected_version: second.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Visto en el programador de tareas.' }],
  });
  clock = new Date();
  // A token that expires in 10 days.
  await fx.users.create({ user: 'ana', name: 'Ana Pérez', email: 'ana@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 10 }, clock);
});

after(async () => {
  await fx.cleanup();
  await rm(certDir, { recursive: true, force: true });
});

test('el calendario trae un token a 10 días, el certificado a 20, una credencial de Git a 5 y una revisión vencida, por fecha y cada uno con su enlace (SC-2026-057, criterio 1)', async () => {
  const { vencimientos } = await service.expiries(ADMIN, { dias: 90 });
  const mine = vencimientos.filter((row) => ['ana', 'certificado', 'abcdef123456', knowledgeId].includes(row.id));
  assert.deepEqual(
    mine.map((row) => [row.clase, row.dias, row.enlace]),
    [
      ['revision', -20, `/entradas/${knowledgeId}`],
      ['credencial_git', 5, '/grafos?pestana=credenciales'],
      ['token', 10, '/usuarios/ana'],
      ['certificado', 20, '/servidor?pestana=configuracion'],
    ],
    JSON.stringify(vencimientos),
  );
  const days = vencimientos.map((row) => row.vence);
  assert.deepEqual(days, [...days].sort(), 'la lista entera va por fecha: lo vencido arriba');
  assert.equal(mine[0]?.proyecto, 'ERP', 'la revisión dice su proyecto');
  // By class and by project.
  assert.deepEqual(
    (await service.expiries(ADMIN, { dias: 90, clase: 'token' })).vencimientos.map((row) => row.id),
    ['ana'],
  );
  assert.deepEqual(
    (await service.expiries(ADMIN, { dias: 90, proyecto: 'ERP' })).vencimientos.map((row) => row.id),
    [knowledgeId, laterId],
  );
  // A review that comes in 80 days: in the 90 of the calendar, not in 30.
  assert.equal(vencimientos.find((row) => row.id === laterId)?.dias, 80);
  assert.equal(
    (await service.expiries(ADMIN, { dias: 30 })).vencimientos.some((row) => row.id === laterId),
    false,
  );
  // The horizon: 7 days leave the token and the certificate out, never what already expired.
  assert.deepEqual(
    (await service.expiries(ADMIN, { dias: 7 })).vencimientos.filter((row) => mine.some((one) => one.id === row.id)).map((row) => row.clase),
    ['revision', 'credencial_git'],
  );
  // Inicio: how many expire in the next 30 days, for an administrator of the whole server only.
  assert.equal((await service.vaultStatus(ADMIN)).vencen_este_mes, (await service.expiries(ADMIN, { dias: 30 })).vencimientos.length);
  assert.ok(((await service.vaultStatus(ADMIN)).vencen_este_mes ?? 0) >= 4);
  assert.equal((await service.vaultStatus(limitedAdmin)).vencen_este_mes, 0);
});

test('cada clase sale de su función de hoy: la fecha de la revisión con REVIEW_DAYS y el aviso con los días de cada clase (SC-2026-057, criterio 2)', async () => {
  const { vencimientos } = await service.expiries(ADMIN, { dias: 90 });
  const byId = new Map(vencimientos.map((row) => [row.id, row]));
  assert.equal(byId.get(knowledgeId)?.vence, addDays(verifiedOn, REVIEW_DAYS), 'la misma fecha que la cola de revisión');
  assert.equal(byId.get(knowledgeId)?.avisa, true, 'vencida');
  assert.equal(byId.get('ana')?.avisa, 10 <= TOKEN_NOTICE_DAYS, 'el token avisa con el aviso de Inicio');
  assert.equal(byId.get('certificado')?.avisa, 20 <= CERTIFICATE_NOTICE_DAYS);
  assert.equal(byId.get('abcdef123456')?.avisa, 5 <= EXPIRY_WARNING_DAYS);
  // A token the notice of Inicio does not reach yet, still in the calendar, without the mark.
  await fx.users.create(
    { user: 'beto', name: 'Beto Ruiz', email: 'beto@test.local', role: 'lector', projects: ['ERP'], validDays: TOKEN_NOTICE_DAYS + 10 },
    clock,
  );
  const later = (await service.expiries(ADMIN, { dias: 90, clase: 'token' })).vencimientos.find((row) => row.id === 'beto');
  assert.deepEqual([later?.dias, later?.avisa], [TOKEN_NOTICE_DAYS + 10, false]);
});

test('backup.testDay: el 1 por omisión, null o 0 apagan la prueba automática y fuera de 0 a 28 no se acepta (SC-2026-057)', () => {
  const dir = os.tmpdir();
  assert.equal(resolveConfig({ vaultDir: 'v' }, dir).backup.testDay, 1);
  assert.equal(resolveConfig({ vaultDir: 'v', backup: { keep: 5 } }, dir).backup.testDay, 1);
  assert.equal(resolveConfig({ vaultDir: 'v', backup: { testDay: null } }, dir).backup.testDay, null);
  assert.equal(resolveConfig({ vaultDir: 'v', backup: { testDay: 0 } }, dir).backup.testDay, 0);
  assert.equal(resolveConfig({ vaultDir: 'v', backup: { testDay: 15 } }, dir).backup.testDay, 15);
  assert.throws(() => resolveConfig({ vaultDir: 'v', backup: { testDay: 29 } }, dir));
});

test('el calendario es del administrador de todo el servidor; la ruta valida la clase y toma 90 días por omisión', async () => {
  for (const who of [reviewer, limitedAdmin]) {
    await assert.rejects(service.expiries(who, { dias: 90 }), (error: KbError) => error.code === 'FORBIDDEN');
  }
  assert.deepEqual(expiriesQuery.parse({}), { dias: 90 });
  assert.equal(expiriesQuery.parse({ dias: '30', clase: 'certificado' }).dias, 30);
  assert.throws(() => expiriesQuery.parse({ clase: 'otra' }));
  assert.throws(() => expiriesQuery.parse({ dias: '0' }));
});

// ---------------------------------------------------------------- the monthly test of the backup
const KEY = 'clave larga de la prueba mensual';

async function backupFixture() {
  const bfx = await createFixture();
  await bfx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Cuentas por Cobrar', campos: { codigo_modulo: 'CXC' }, origen: 'humano' });
  const config: KbConfig = { ...bfx.config, backup: { dir: path.join(bfx.root, 'respaldos'), keep: 30, testDay: 3 } };
  const tmpdir = path.join(bfx.root, 'temporales');
  return { bfx, config, tmpdir };
}

let bfx: Fixture;
let bconfig: KbConfig;
let btmp = '';
let bclock = new Date(2027, 2, 1, 8, 0);
let bservice: KnowledgeService;
const open = () => openService(bfx, { config: bconfig, now: () => bclock, backups: { passphrase: KEY, tmpdir: btmp } });

before(async () => {
  ({ bfx, config: bconfig, tmpdir: btmp } = await backupFixture());
  await bfx.users.create({ user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 365 }, bclock);
  await bfx.users.create({ user: 'adm-erp', name: 'Admin de ERP', email: 'erp@test.local', role: 'admin', projects: ['ERP'], validDays: 365 }, bclock);
  bservice = await open();
  await bservice.startBackup(ADMIN);
  await bservice.backupsIdle();
});

after(async () => {
  await bfx.cleanup();
});

test('backup.testDay en null o en 0 no lanza pruebas automáticas (SC-2026-057, criterio 5)', async () => {
  for (const day of [null, 0]) {
    bconfig.backup.testDay = day;
    bclock = new Date(2027, 2, 15, 10, 0);
    assert.equal(await bservice.tickBackupTest(), undefined, `con ${day}`);
  }
  assert.equal(
    (await bservice.backupStatus(ADMIN)).respaldos.some((one) => one.prueba),
    false,
    'ninguna prueba en el historial',
  );
  bconfig.backup.testDay = 3;
});

test('el día backup.testDay la revisión de cada minuto prueba una sola vez el último respaldo correcto; apagado ese día, lo hace al arrancar, una vez (SC-2026-057, criterio 3)', async () => {
  bclock = new Date(2027, 1, 20, 10, 0);
  bservice = await open();
  bclock = new Date(2027, 2, 2, 23, 59);
  assert.equal(await bservice.tickBackupTest(), undefined, 'antes del día, nada');
  bclock = new Date(2027, 2, 3, 0, 1);
  const first = await bservice.tickBackupTest();
  assert.deepEqual([first?.resultado, first?.origen, first?.por], ['ok', 'programado', 'servidor'], JSON.stringify(first));
  const [made] = (await bservice.backupStatus(ADMIN)).respaldos;
  assert.equal(made?.prueba?.origen, 'programado', 'queda en el historial con su origen');
  bclock = new Date(2027, 2, 20, 9, 0);
  assert.equal(await bservice.tickBackupTest(), undefined, 'una vez por mes');

  // The server was off on April 3: a newer backup, and the start of the 15th tests that one, once.
  bclock = new Date(2027, 3, 15, 8, 0);
  bservice = await open();
  await bservice.startBackup(ADMIN);
  await bservice.backupsIdle();
  const [newest] = (await bservice.backupStatus(ADMIN)).respaldos;
  assert.notEqual(newest?.id, made?.id);
  const late = await bservice.tickBackupTest();
  assert.equal(late?.origen, 'programado');
  const tested = (await bservice.backupStatus(ADMIN)).respaldos.find((one) => one.prueba?.en === late?.en);
  assert.equal(tested?.id, newest?.id, 'el último respaldo correcto');
  assert.equal(await bservice.tickBackupTest(), undefined, 'una vez');
  assert.equal(await (await open()).tickBackupTest(), undefined, 'otro arranque el mismo mes tampoco');
});

test('una prueba automática fallida queda en el historial, aparece en Inicio como problema y avisa a los administradores de todo el servidor (SC-2026-057, criterio 4)', async () => {
  bclock = new Date(2027, 4, 2, 8, 0);
  bservice = await open();
  await bservice.startBackup(ADMIN);
  await bservice.backupsIdle();
  const [newest] = (await bservice.backupStatus(ADMIN)).respaldos;
  assert.ok(newest?.carpeta);
  const sealed = path.join(newest.carpeta, `${BUNDLE_FILE}${ENCRYPTED_SUFFIX}`);
  const bytes = await readFile(sealed);
  bytes[bytes.length - 20] = (bytes[bytes.length - 20]! + 1) % 256;
  await writeFile(sealed, bytes);
  bclock = new Date(2027, 4, 3, 0, 1);
  const failed = await bservice.tickBackupTest();
  assert.deepEqual([failed?.resultado, failed?.origen], ['fallo', 'programado'], JSON.stringify(failed));
  const recorded = (await bservice.backupStatus(ADMIN)).respaldos.find((one) => one.id === newest.id)?.prueba;
  assert.equal(recorded?.resultado, 'fallo', 'queda en el historial');
  const status = bservice.status();
  assert.ok(
    status.problemas.some((problem) => problem.startsWith(`la última prueba de la restauración (${newest.id}`)),
    JSON.stringify(status.problemas),
  );
  const inbox = await bservice.myNotices(actor('jefa', 'admin'));
  assert.ok(
    inbox.avisos.some((notice) => notice.tipo === 'prueba_respaldo_fallida' && notice.texto.includes(newest.id)),
    JSON.stringify(inbox),
  );
  const limited = await bservice.myNotices(actor('adm-erp', 'admin'));
  assert.equal(
    limited.avisos.some((notice) => notice.tipo === 'prueba_respaldo_fallida'),
    false,
    'el administrador de un proyecto no',
  );
});

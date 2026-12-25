import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { CONFIG_KEYS } from '../src/config.ts';
import type { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';

/** SC-2026-056: the alerts of unusual use, from what the server already records; they inform, they never lock. */

let fx: Fixture;
let service: KnowledgeService;
let accounts: MemoryAccounts;
// A Wednesday at 10:00, within the usual hours.
let clock = new Date(2027, 2, 3, 10, 0);
const at = (day: number, hour: number, minute = 0) => new Date(2027, 2, day, hour, minute);
const limitedAdmin = actor('adm-erp', 'admin', ['ERP']);

async function auditLine(user: string, tool: string, when: Date, extra: Record<string, unknown> = {}) {
  await fx.audit.record(
    {
      user,
      role: 'lector',
      authenticated: true,
      client: 'panel',
      request_id: `${tool}-${user}-${when.getTime()}`,
      tool,
      ids: [],
      result: 'ok',
      address: '10.0.0.5',
      ...extra,
    },
    when,
  );
}

async function alertsOf(user: string) {
  return (await service.listAlerts(ADMIN, {})).alertas.filter((alert) => alert.usuario === user);
}

before(async () => {
  fx = await createFixture();
  accounts = new MemoryAccounts(() => true);
  service = await openService(fx, { now: () => clock, accounts });
  await fx.users.create({ user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 365 }, clock);
  await fx.users.create({ user: 'adm-erp', name: 'Admin de ERP', email: 'erp@test.local', role: 'admin', projects: ['ERP'], validDays: 365 }, clock);
});

after(async () => {
  await fx.cleanup();
});

test('21 descargas de una persona en una hora dan una alerta «descarga masiva» con sus líneas de auditoría; 20, no (SC-2026-056, criterio 1)', async () => {
  for (let minute = 0; minute < 20; minute += 1) await auditLine('ana', 'descargar_documento', at(3, 9, 30 + minute));
  clock = at(3, 10, 0);
  assert.deepEqual(await service.checkAlerts(), [], '20 descargas no pasan el umbral');
  await auditLine('ana', 'descargar_documento', at(3, 9, 55));
  const [alert] = await service.checkAlerts();
  assert.equal(alert?.regla, 'descarga_masiva', JSON.stringify(alert));
  assert.deepEqual([alert?.usuario, alert?.direccion], ['ana', '10.0.0.5']);
  assert.equal(alert?.lineas_auditoria.length, 21, 'con las líneas que la dispararon');
  // 25 audited operations that are not downloads, in the same hour: no mass download.
  for (let minute = 0; minute < 25; minute += 1) await auditLine('pepe', 'recargar_indice', at(3, 9, 31 + minute));
  assert.deepEqual(
    (await service.checkAlerts()).filter((one) => one.usuario === 'pepe'),
    [],
    'solo cuentan las descargas',
  );
  assert.match(alert?.detalle ?? '', /^21 documentos descargados en una hora/);
  // Inicio and the inbox of the administrators of the whole server.
  assert.ok(((await service.vaultStatus(ADMIN)).alertas_sin_ver ?? 0) >= 1);
  assert.equal((await service.vaultStatus(limitedAdmin)).alertas_sin_ver, 0);
  const inbox = await service.myNotices(actor('jefa', 'admin'));
  assert.ok(inbox.avisos.some((notice) => notice.tipo === 'alerta_uso' && notice.texto.includes('descarga masiva')));
  assert.equal(
    (await service.myNotices(limitedAdmin)).avisos.some((notice) => notice.tipo === 'alerta_uso'),
    false,
  );
});

test('una escritura un sábado a las 23:00 da una alerta «fuera de horario»; la misma persona no la repite en 24 horas (SC-2026-056, criterio 2)', async () => {
  const dev = actor('dev1', 'contribuidor');
  const write = (titulo: string) =>
    service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo, secciones: { Descripción: `${titulo}: lo que se aprendió.` } });
  clock = at(6, 23, 0);
  await write('Escrita un sábado de noche');
  clock = at(6, 23, 30);
  const [late] = (await service.checkAlerts()).filter((alert) => alert.usuario === 'dev1');
  assert.equal(late?.regla, 'fuera_de_horario', JSON.stringify(late));
  assert.equal(late?.lineas_auditoria.length, 1);
  // The next morning, a Sunday: still out of hours, within 24 hours of the alert.
  clock = at(7, 8, 0);
  await write('Escrita un domingo a la mañana');
  clock = at(7, 8, 30);
  assert.deepEqual(
    (await service.checkAlerts()).filter((alert) => alert.usuario === 'dev1'),
    [],
    'no se repite en 24 horas',
  );
  // On Monday before 07:00, more than 24 hours later: it comes again.
  clock = at(8, 6, 0);
  await write('Escrita un lunes temprano');
  clock = at(8, 6, 30);
  assert.equal((await service.checkAlerts()).filter((alert) => alert.usuario === 'dev1').length, 1);
  // Within the hours, nothing.
  clock = at(8, 11, 0);
  await write('Escrita un lunes a media mañana');
  clock = at(8, 11, 30);
  assert.deepEqual(
    (await service.checkAlerts()).filter((alert) => alert.usuario === 'dev1'),
    [],
  );
  assert.equal((await alertsOf('dev1')).length, 2);
  // A Saturday at 11:00: within the time of day, out of the days of the week.
  const dev2 = actor('dev2', 'contribuidor');
  clock = at(13, 11, 0);
  await service.create(dev2, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Los cheques posfechados se registran aparte',
    secciones: { Descripción: 'El módulo de cobros guarda los cheques posfechados en su propia cuenta.' },
  });
  clock = at(13, 11, 30);
  assert.equal((await service.checkAlerts()).filter((alert) => alert.usuario === 'dev2')[0]?.regla, 'fuera_de_horario', 'el sábado no es un día del horario');
  // A Wednesday at 21:00: a working day, after the usual hours.
  const dev3 = actor('dev3', 'contribuidor');
  clock = at(17, 21, 0);
  await service.create(dev3, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'El cierre mensual bloquea los asientos',
    secciones: { Descripción: 'Después del cierre, los asientos del mes no se editan.' },
  });
  clock = at(17, 21, 30);
  assert.equal((await service.checkAlerts()).filter((alert) => alert.usuario === 'dev3')[0]?.regla, 'fuera_de_horario', 'después de las 20:00 de un día hábil');
  // A read out of hours leaves no line that writes: nothing.
  clock = at(13, 12, 0);
  await service.get(actor('lia', 'lector'), { id: 'PRY-ERP' });
  clock = at(13, 12, 30);
  assert.deepEqual(
    (await service.checkAlerts()).filter((alert) => alert.usuario === 'lia'),
    [],
  );
});

test('una cuenta que llega al bloqueo de 15 minutos da una alerta «fallos repetidos»; una dirección en su límite y los tokens rechazados también (SC-2026-056, criterio 3)', async () => {
  const fail = async (user: string, address: string, when: Date, index: number) => {
    await accounts.recordAttempt({ user, address, channel: 'panel', factor: 'contrasena', success: false }, when);
    await fx.audit.record(
      {
        user: user === 'nadie' ? 'desconocido' : user,
        role: '',
        authenticated: false,
        client: 'panel',
        request_id: `fallo-${user}-${index}`,
        tool: 'iniciar_sesion',
        ids: [],
        result: 'error',
        code: 'INVALID_CREDENTIALS',
        address,
      },
      when,
    );
  };
  for (let index = 0; index < 19; index += 1) await fail('carla', '10.0.0.9', at(10, 9, index), index);
  clock = at(10, 9, 30);
  assert.deepEqual(
    (await service.checkAlerts()).filter((alert) => alert.usuario === 'carla'),
    [],
    '19 fallos: el bloqueo de 15 minutos todavía no',
  );
  await fail('carla', '10.0.0.9', at(10, 9, 25), 19);
  const [locked] = (await service.checkAlerts()).filter((alert) => alert.usuario === 'carla');
  assert.equal(locked?.regla, 'fallos_repetidos', JSON.stringify(locked));
  assert.equal(locked?.direccion, '10.0.0.9');
  assert.match(locked?.detalle ?? '', /bloqueo de 15 minutos/);
  // 30 failures of names nobody has, from one address, in 15 minutes.
  for (let index = 0; index < 30; index += 1) await fail('nadie', '10.0.0.66', at(10, 9, 31), 100 + index);
  clock = at(10, 9, 40);
  const [address] = (await service.checkAlerts()).filter((alert) => alert.direccion === '10.0.0.66');
  assert.deepEqual([address?.regla, address?.usuario], ['fallos_repetidos', undefined]);
  // More than 20 tokens rejected from an address in an hour.
  for (let index = 0; index < 21; index += 1) await service.noteRejectedToken('10.0.0.77', 'http');
  const [tokens] = (await service.checkAlerts()).filter((alert) => alert.direccion === '10.0.0.77');
  assert.match(tokens?.detalle ?? '', /21 tokens rechazados/);
  // An account with 50 failures from one address, most of them days ago: closed until an administrator opens it.
  for (let index = 0; index < 49; index += 1)
    await accounts.recordAttempt({ user: 'eva', address: '10.0.0.10', channel: 'panel', factor: 'contrasena', success: false }, at(7, 9, index));
  await fail('eva', '10.0.0.10', at(10, 9, 35), 200);
  const [closed] = (await service.checkAlerts()).filter((alert) => alert.usuario === 'eva');
  assert.match(closed?.detalle ?? '', /quedó cerrada desde 10\.0\.0\.10: 50 fallos/, JSON.stringify(closed));
});

test('una persona que lee en un día más de las entradas del umbral da una alerta «lectura masiva» (SC-2026-056)', async () => {
  const reader = actor('beto', 'lector');
  const kept = fx.config.alerts.readsPerDay;
  fx.config.alerts.readsPerDay = 3;
  try {
    clock = at(11, 10, 0);
    for (let read = 0; read < 4; read += 1) await service.get(reader, { id: 'PRY-ERP' });
    const [mass] = (await service.checkAlerts()).filter((alert) => alert.usuario === 'beto');
    assert.equal(mass?.regla, 'lectura_masiva', JSON.stringify(mass));
    assert.match(mass?.detalle ?? '', /^4 entradas leídas hoy/);
  } finally {
    fx.config.alerts.readsPerDay = kept;
  }
});

test('marcar una alerta vista exige una nota y queda en la auditoría; es del administrador de todo el servidor (SC-2026-056, criterio 4)', async () => {
  const [alert] = await alertsOf('ana');
  assert.ok(alert);
  await assert.rejects(service.markAlertSeen(ADMIN, alert.id, 'corta'), (error: KbError) => error.code === 'INVALID_ARGUMENT');
  for (const who of [actor('rev1', 'revisor'), limitedAdmin]) {
    await assert.rejects(service.markAlertSeen(who, alert.id, 'Hablé con la persona y era una migración.'), (error: KbError) => error.code === 'FORBIDDEN');
    await assert.rejects(service.listAlerts(who, {}), (error: KbError) => error.code === 'FORBIDDEN');
  }
  const seen = await service.markAlertSeen(ADMIN, alert.id, 'Hablé con la persona y era una migración.');
  assert.deepEqual([seen.vista_por, seen.nota], [ADMIN.user, 'Hablé con la persona y era una migración.']);
  await assert.rejects(service.markAlertSeen(ADMIN, alert.id, 'Otra vez la misma alerta, ya vista.'), (error: KbError) => error.code === 'INVALID_ARGUMENT');
  await assert.rejects(service.markAlertSeen(ADMIN, 'abcdefabcdef', 'Una alerta que no existe en el archivo.'), (error: KbError) => error.code === 'NOT_FOUND');
  assert.equal(
    (await service.listAlerts(ADMIN, { vistas: false })).alertas.some((one) => one.id === alert.id),
    false,
    'sale de las sin ver',
  );
  assert.equal(
    (await service.listAlerts(ADMIN, { vistas: true })).alertas.some((one) => one.id === alert.id),
    true,
  );
  const months = await fx.audit.months();
  const lines = (await Promise.all(months.map((month) => fx.audit.read(month, { tool: 'ver_alerta', limit: 100 })))).flatMap((one) => one.records);
  assert.ok(
    lines.some((line) => line.ids.includes(alert.id) && line.result === 'ok' && line.escritura === true),
    'la auditoría guarda ver_alerta',
  );
});

test('ninguna regla revoca, bloquea ni cierra sesiones (SC-2026-056, criterio 5)', async () => {
  const attempts = accounts.attempts.length;
  await fx.users.create({ user: 'dora', name: 'Dora', email: 'dora@test.local', role: 'lector', projects: ['ERP'], validDays: 30 }, clock);
  for (let minute = 0; minute < 25; minute += 1) await auditLine('dora', 'descargar_documento', at(12, 2, minute));
  clock = at(12, 2, 30);
  const raised = (await service.checkAlerts()).filter((alert) => alert.usuario === 'dora');
  assert.deepEqual(raised.map((alert) => alert.regla).sort(), ['descarga_masiva', 'fuera_de_horario']);
  assert.ok(fx.users.find('dora'), 'la cuenta sigue activa');
  assert.equal(accounts.attempts.length, attempts, 'no anota intentos: no bloquea');
  const source = await readFile(fileURLToPath(new URL('../src/service/usage-alerts.ts', import.meta.url)), 'utf8');
  assert.doesNotMatch(
    source,
    /\b(revoke\w*|end\w*Sessions?|close\w*Sessions?|delete\w*Sessions?|recordAttempt|unlock\w*|deactivate\w*)\(/,
    'el código de las alertas no llama a nada que toque cuentas o sesiones',
  );
});

test('los umbrales y el horario se cambian en caliente desde Sistema → Servidor (SC-2026-056)', () => {
  const keys = new Map(CONFIG_KEYS.map((key) => [key.key, key]));
  for (const key of ['alerts.downloadsPerHour', 'alerts.readsPerDay', 'alerts.hours.desde', 'alerts.hours.hasta', 'alerts.hours.dias']) {
    assert.equal(keys.get(key)?.applies, 'caliente', key);
  }
  assert.deepEqual(fx.config.alerts.hours.dias, ['lun', 'mar', 'mie', 'jue', 'vie']);
});

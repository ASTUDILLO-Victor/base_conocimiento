import assert from 'node:assert/strict';
import { test } from 'node:test';
import { certificateWarning, secondFactorWarning } from '../src/http/warnings.ts';
import { daysUntil, tokenNotice } from '../src/service/health.ts';
import { RejectedTokens } from '../src/service/rejected-tokens.ts';

const DAY = 86_400_000;
const now = new Date('2026-11-04T12:00:00.000Z');

test('el certificado avisa desde 30 días antes de vencer, con la fecha y los días, y distinto cuando ya venció', () => {
  const at = (days: number) => ({ subject: 'CN=kb', expiresAt: new Date(now.getTime() + days * DAY) });
  assert.equal(certificateWarning(undefined, now), undefined, 'sin TLS no hay certificado');
  assert.equal(certificateWarning(at(40), now), undefined);
  assert.equal(certificateWarning(at(30), now), undefined, 'justo 30 días todavía no');
  assert.equal(
    certificateWarning(at(10), now),
    'el certificado TLS vence el 2026-11-14 (10 día(s)): pida el nuevo, reemplace los archivos y reinicie el servidor',
  );
  assert.match(certificateWarning(at(0.5), now) ?? '', /\(0 día\(s\)\)/);
  assert.equal(certificateWarning(at(-1), now), 'el certificado TLS venció el 2026-11-03: los clientes lo rechazan; instale el nuevo y reinicie el servidor');
  assert.equal(daysUntil(new Date('2027-01-28T00:00:00.000Z'), now), 84);
});

test('el aviso del token dice los días que quedan y, desde 14, pide renovarlo; sin vencimiento no dice nada', () => {
  const at = (days: number) => new Date(now.getTime() + days * DAY).toISOString();
  assert.deepEqual(tokenNotice(undefined, now), {}, 'el primer administrador todavía no tiene token');
  assert.deepEqual(tokenNotice(at(30), now), { expira_en_dias: 30 });
  assert.deepEqual(tokenNotice(at(15), now), { expira_en_dias: 15 }, 'con 15 días todavía no avisa');
  assert.deepEqual(tokenNotice(at(14), now), { expira_en_dias: 14, aviso_token: 'Su token vence en 14 día(s): pida al administrador que lo renueve' });
  assert.deepEqual(tokenNotice(at(0.5), now), { expira_en_dias: 0, aviso_token: 'Su token vence hoy: pida al administrador que lo renueve' });
});

test('los tokens rechazados se cuentan por dirección durante una hora y se auditan una vez por dirección y minuto', () => {
  const rejected = new RejectedTokens();
  const start = now.getTime();
  assert.deepEqual(rejected.note('10.0.0.1', start), { count: 1, audit: true });
  assert.deepEqual(rejected.note('10.0.0.1', start + 1000), { count: 2, audit: false }, 'el mismo minuto no vuelve a auditar');
  assert.deepEqual(rejected.note('10.0.0.2', start + 2000), { count: 1, audit: true }, 'otra dirección sí');
  assert.deepEqual(rejected.note('10.0.0.1', start + 61_000), { count: 3, audit: true }, 'al minuto siguiente otra vez');
  assert.equal(rejected.recent(start + 61_000), 4);
  assert.equal(rejected.recent(start + 3_600_000 + 1500), 2, 'lo de hace más de una hora se olvida');
  assert.equal(rejected.recent(start + 2 * 3_600_000), 0);
});

test('con el panel en la red, kb serve nombra a quienes les falta el segundo factor; sin ninguno no dice nada (SC-2026-017)', () => {
  assert.equal(secondFactorWarning([]), undefined);
  assert.equal(
    secondFactorWarning([{ usuario: 'mcardenas', rol: 'revisor' }]),
    'el panel está en la red y mcardenas (revisor) no tiene el segundo factor activo: no entra desde otra máquina hasta activarlo desde este servidor',
  );
  assert.match(
    secondFactorWarning([
      { usuario: 'ana', rol: 'admin' },
      { usuario: 'mcardenas', rol: 'revisor' },
    ]) ?? '',
    /^el panel está en la red y ana \(admin\), mcardenas \(revisor\) no tienen el segundo factor activo: no entran desde otra máquina/,
  );
});

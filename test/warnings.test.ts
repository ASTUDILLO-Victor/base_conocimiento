import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RejectedTokens } from '../src/service/rejected-tokens.ts';
import { certificateWarning, daysUntil } from '../src/http/warnings.ts';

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

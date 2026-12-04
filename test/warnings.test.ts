import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { certificateWarning, secondFactorWarning } from '../src/http/warnings.ts';
import { certificateNotice, checkCertificate } from '../src/service/certificate.ts';
import type { KbError } from '../src/service/errors.ts';
import { daysUntil, tokenNotice } from '../src/service/health.ts';
import { RejectedTokens } from '../src/service/rejected-tokens.ts';

const DAY = 86_400_000;
const now = new Date('2026-11-04T12:00:00.000Z');

/** openssl makes the throwaway certificate; Git for Windows ships it. */
function hasOpenssl(): boolean {
  try {
    execFileSync('openssl', ['version'], { stdio: 'ignore', windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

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

test('Inicio avisa del certificado desde 30 días antes y lo muestra como problema desde 7 y una vez vencido (SC-2026-024)', () => {
  const at = (days: number) => ({ subject: 'CN=kb', expiresAt: new Date(now.getTime() + days * DAY) });
  assert.equal(certificateNotice(undefined, now), undefined, 'sin TLS no hay certificado');
  assert.equal(certificateNotice(at(30), now), undefined);
  assert.deepEqual(certificateNotice(at(29.5), now), {
    nivel: 'aviso',
    texto: 'el certificado TLS vence el 2026-12-04 (29 día(s)): pida el nuevo a TI y cámbielo en Sistema → Servidor → Configuración y reinicie',
  });
  assert.equal(certificateNotice(at(7.5), now)?.nivel, 'aviso', 'con 7 días todavía es un aviso');
  assert.equal(certificateNotice(at(6.5), now)?.nivel, 'problema');
  assert.deepEqual(certificateNotice(at(-1), now), {
    nivel: 'problema',
    texto: 'el certificado TLS venció el 2026-11-03: los clientes lo rechazan; cámbielo en Sistema → Servidor → Configuración y reinicie',
  });
});

test('un certificado nuevo se rechaza vencido o antes de su vigencia, aunque corresponda a la clave (SC-2026-024)', {
  skip: hasOpenssl() ? false : 'sin openssl para generar un certificado de prueba',
}, async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'kb-certificado-'));
  try {
    const key = path.join(dir, 'clave.pem');
    const cert = path.join(dir, 'certificado.pem');
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', cert, '-days', '2', '-subj', '/CN=kb'], {
      stdio: 'ignore',
      windowsHide: true,
    });
    const pem = await readFile(cert, 'utf8');
    const keyPem = await readFile(key);
    const info = checkCertificate(pem, keyPem, new Date());
    assert.equal(info.subject, 'CN=kb');
    assert.throws(
      () => checkCertificate(pem, keyPem, new Date(Date.now() + 3 * DAY)),
      (error: KbError) => error.code === 'INVALID_ARGUMENT' && /ya venció/.test(error.message),
    );
    assert.throws(
      () => checkCertificate(pem, keyPem, new Date(Date.now() - 3 * DAY)),
      (error: KbError) => error.code === 'INVALID_ARGUMENT' && /todavía no vale/.test(error.message),
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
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

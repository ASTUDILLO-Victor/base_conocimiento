import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import { request as httpsRequest } from 'node:https';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import type { KbConfig } from '../src/config.ts';
import { createHttpApp, listenPanel, panelExposureIssue } from '../src/http/app.ts';
import { cidrParts, isLoopback, networkCheck } from '../src/access/networks.ts';
import { createFixture, type Fixture, openService } from './helpers.ts';

/**
 * The panel on the internal network (SC-2026-017): by HTTPS, only from the networks of `admin.allowedNetworks`, and
 * by the names the configuration accepts. The address is the connection's unless `trustProxy` says otherwise.
 */

/** openssl makes the throwaway certificate; Git for Windows ships it. */
function openssl(): boolean {
  try {
    execFileSync('openssl', ['version'], { stdio: 'ignore', windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

let fx: Fixture;
let dir: string;
let ca: Buffer;
let tls: { certFile: string; keyFile: string };
const servers: Server[] = [];

before(async () => {
  fx = await createFixture();
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-panel-red-'));
  tls = { certFile: path.join(dir, 'cert.pem'), keyFile: path.join(dir, 'key.pem') };
  if (openssl()) {
    execFileSync(
      'openssl',
      [
        'req',
        '-x509',
        '-newkey',
        'rsa:2048',
        '-nodes',
        '-keyout',
        tls.keyFile,
        '-out',
        tls.certFile,
        '-days',
        '1',
        '-subj',
        '/CN=localhost',
        '-addext',
        'subjectAltName=IP:127.0.0.1,DNS:localhost',
      ],
      { stdio: 'ignore', windowsHide: true },
    );
    ca = await readFile(tls.certFile);
  }
});

after(async () => {
  await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
  await rm(dir, { recursive: true, force: true });
  await fx.cleanup();
});

/** The panel on its own HTTPS listener, as `kb serve` opens it with this configuration. */
async function panelOn(extra: Partial<KbConfig> & { networks?: string[] }): Promise<number> {
  const { networks, ...rest } = extra;
  const config: KbConfig = {
    ...fx.config,
    port: 8787,
    tls,
    admin: { enabled: true, host: '0.0.0.0', port: 0, ...(networks ? { allowedNetworks: networks } : {}) },
    ...rest,
  };
  const server = listenPanel(createHttpApp(fx.service, fx.users, config), config);
  assert.ok(server);
  servers.push(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  return (server.address() as AddressInfo).port;
}

/** A GET by HTTPS to this machine; the certificate is checked as `localhost` whatever name `Host` says. */
function get(port: number, route: string, headers: Record<string, string> = {}): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = httpsRequest({ host: '127.0.0.1', port, path: route, method: 'GET', headers, ca, servername: 'localhost' }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk: string) => {
        body += chunk;
      });
      res.on('end', () => resolve({ status: res.statusCode ?? 0, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('las redes del panel: notación CIDR, IPv4 escrita como IPv6, y sin configurar, solo esta máquina', () => {
  assert.deepEqual(cidrParts('10.0.0.0/8'), { address: '10.0.0.0', prefix: 8, family: 'ipv4' });
  assert.deepEqual(cidrParts(' ::1/128 '), { address: '::1', prefix: 128, family: 'ipv6' });
  for (const wrong of ['10.0.0.0', '10.0.0.0/33', 'red/8', '::1/129', '10.0.0.0/8/1', '']) assert.equal(cidrParts(wrong), undefined, wrong);
  const office = networkCheck(['10.0.0.0/8']);
  assert.equal(office('10.1.2.3'), true);
  assert.equal(office('::ffff:10.1.2.3'), true, 'un listener de doble pila la escribe así');
  assert.equal(office('192.168.1.5'), false);
  assert.equal(office(undefined), false);
  assert.equal(office('no es una dirección'), false);
  assert.equal(isLoopback('127.0.0.1'), true);
  assert.equal(isLoopback('::1'), true);
  assert.equal(isLoopback('::ffff:127.0.0.1'), true);
  assert.equal(isLoopback('10.1.2.3'), false);
});

test('fuera de loopback sin "tls" el servidor no arranca, con el motivo', () => {
  const config: KbConfig = { ...fx.config, admin: { enabled: true, host: '0.0.0.0', port: 8788, allowedNetworks: ['10.0.0.0/8'] } };
  const issue = panelExposureIssue(config);
  assert.match(issue ?? '', /fuera de loopback, sin "tls"/);
  assert.throws(
    () => createHttpApp(fx.service, fx.users, config),
    (error: Error) => error.message === issue,
  );
});

test('con el panel en 0.0.0.0, TLS y allowedNetworks 10.0.0.0/8: desde 10.1.2.3 entra, desde 192.168.1.5 recibe 403 FORBIDDEN_NETWORK antes del token (SC-2026-017)', {
  skip: openssl() ? false : 'sin openssl para generar un certificado de prueba',
}, async () => {
  // Behind a proxy on this same machine (trustProxy: loopback), the address is the one it forwards.
  const port = await panelOn({ networks: ['10.0.0.0/8'], trustProxy: 'loopback' });
  const inside = await get(port, '/api/admin/session', { 'x-forwarded-for': '10.1.2.3' });
  assert.equal(inside.status, 200, inside.body);
  assert.equal((await get(port, '/admin/', { 'x-forwarded-for': '10.1.2.3' })).status, 200, 'las páginas también');

  const outside = await get(port, '/api/admin/me', { 'x-forwarded-for': '192.168.1.5', authorization: 'Bearer kb_cualquiera' });
  assert.equal(outside.status, 403);
  assert.deepEqual(JSON.parse(outside.body).error.code, 'FORBIDDEN_NETWORK');
  assert.equal((await get(port, '/admin/', { 'x-forwarded-for': '192.168.1.5' })).status, 403, 'tampoco las páginas');
  assert.equal((await get(port, '/api/admin/session')).status, 403, 'la propia máquina no está en la lista configurada');

  const stranger = await get(port, '/api/admin/session', { 'x-forwarded-for': '10.1.2.3', host: `otro.example:${port}` });
  assert.equal(stranger.status, 403, 'un Host que no está en la lista');
});

/** Runs openssl quietly, as the certificates of these tests are made. */
function runOpenssl(args: string[]): void {
  execFileSync('openssl', args, { stdio: 'ignore', windowsHide: true });
}

test('«Cambiar el certificado»: uno de otra clave o con la clave privada se rechaza; uno válido va a un archivo nuevo y espera el reinicio; Inicio avisa (SC-2026-024)', {
  skip: openssl() ? false : 'sin openssl para generar un certificado de prueba',
}, async () => {
  const otherKey = path.join(dir, 'otra-clave.pem');
  const otherCert = path.join(dir, 'otro-certificado.pem');
  runOpenssl(['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', otherKey, '-out', otherCert, '-days', '1', '-subj', '/CN=otro']);
  const renewed = path.join(dir, 'renovado.pem');
  runOpenssl(['req', '-x509', '-key', tls.keyFile, '-out', renewed, '-days', '90', '-subj', '/CN=localhost']);

  // The server runs with the certificate of one day and the panel on this machine; the file says the same.
  const running: KbConfig = {
    ...fx.config,
    port: 8787,
    tls,
    admin: { enabled: true, host: '127.0.0.1', port: 0 },
    limits: { ...fx.config.limits },
    graphs: { ...fx.config.graphs },
    manualAuthor: { ...fx.config.manualAuthor },
  };
  const configFile = path.join(fx.config.configDir, 'kb.config.json');
  await writeFile(configFile, `${JSON.stringify({ vaultDir: fx.config.vaultDir, tls, admin: { enabled: true }, port: 8787 }, null, 2)}\n`, 'utf8');
  const service = await openService(fx, { config: running });
  const server = listenPanel(createHttpApp(service, fx.users, running), running);
  assert.ok(server);
  servers.push(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`;
  const token = await fx.users.create({
    user: 'certificados',
    name: 'Admin de Certificados',
    email: 'cert@test.local',
    role: 'admin',
    projects: ['*'],
    validDays: 30,
  });
  const send = async (method: string, route: string, json?: unknown) => {
    const response = await fetch(`${base}${route}`, {
      method,
      headers: { authorization: `Bearer ${token}`, ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
      body: json === undefined ? undefined : JSON.stringify(json),
    });
    // biome-ignore lint/suspicious/noExplicitAny: each call reads a different answer.
    return { status: response.status, body: (await response.json()) as any };
  };
  const before = await readFile(configFile);

  const foreign = await send('PUT', '/server/config/certificate', { certificado: await readFile(otherCert, 'utf8') });
  assert.deepEqual([foreign.status, foreign.body.error.code, foreign.body.error.details.problemas[0].campo], [400, 'INVALID_ARGUMENT', 'certificado']);
  assert.match(foreign.body.error.message, /no corresponde a la clave privada instalada/);
  const withKey = await send('PUT', '/server/config/certificate', { certificado: `${await readFile(renewed, 'utf8')}${await readFile(tls.keyFile, 'utf8')}` });
  assert.deepEqual([withKey.status, withKey.body.error.code], [400, 'INVALID_ARGUMENT']);
  assert.match(withKey.body.error.message, /clave privada/);
  const notPem = await send('PUT', '/server/config/certificate', { certificado: 'no es un certificado' });
  assert.equal(notPem.status, 400);
  assert.deepEqual(await readFile(configFile), before, 'nada rechazado toca el archivo');

  const pending = await send('PUT', '/server/config/certificate', { certificado: await readFile(renewed, 'utf8') });
  assert.equal(pending.status, 200, JSON.stringify(pending.body));
  const saved = pending.body.data as { archivo: string; vence: string; sujeto: string; pendiente_de_reinicio: string[] };
  assert.equal(path.dirname(saved.archivo), dir, 'al lado del actual');
  assert.match(path.basename(saved.archivo), /^certificado-vence-\d{4}-\d{2}-\d{2}-\d{8}T\d{6}\.pem$/);
  assert.ok(saved.pendiente_de_reinicio.includes('tls.certFile'), JSON.stringify(saved));
  assert.ok(Date.parse(saved.vence) - Date.now() > 80 * 86_400_000, 'el nuevo vence en 90 días');
  assert.equal(JSON.parse(await readFile(configFile, 'utf8')).tls.certFile, saved.archivo);
  assert.equal(JSON.parse(await readFile(configFile, 'utf8')).tls.keyFile, tls.keyFile, 'la clave privada sigue siendo la misma');
  assert.deepEqual(await readFile(tls.certFile), ca, 'el certificado actual no se toca: si el nuevo no arranca, vuelve el anterior');
  assert.equal(await readFile(saved.archivo, 'utf8'), await readFile(renewed, 'utf8'));
  assert.equal(running.tls?.certFile, tls.certFile, 'el servidor sigue con el actual hasta reiniciar');

  const view = await send('GET', '/server/config');
  assert.equal(view.status, 200);
  assert.ok(Date.parse(view.body.data.certificado.vence) - Date.now() < 2 * 86_400_000, 'el que corre: un día');
  assert.equal(view.body.data.certificado_nuevo.vence, saved.vence, 'y el que toma al reiniciar');
  const audit = await fx.audit.read((await fx.audit.months()).at(-1)!, { tool: 'cambiar_certificado' });
  assert.deepEqual(
    audit.records[0]?.cambios?.map(({ clave }) => clave),
    ['tls.certFile', 'certificado.vence'],
  );
  // The certificate that runs expires within a week: Inicio shows it as a problem, with its date.
  const status = await send('GET', '/status');
  assert.ok(
    status.body.data.problemas.some((text: string) => /^el certificado TLS vence el \d{4}-\d{2}-\d{2} \(\d día\(s\)\): pida el nuevo a TI/.test(text)),
    JSON.stringify(status.body.data.problemas),
  );
});

test('sin trustProxy la dirección es la de la conexión: una cabecera X-Forwarded-For no abre el panel (SC-2026-017)', {
  skip: openssl() ? false : 'sin openssl para generar un certificado de prueba',
}, async () => {
  const port = await panelOn({ networks: ['10.0.0.0/8'] });
  assert.equal((await get(port, '/api/admin/session', { 'x-forwarded-for': '10.1.2.3' })).status, 403);
  const local = await panelOn({});
  assert.equal((await get(local, '/api/admin/session')).status, 200, 'sin allowedNetworks, esta máquina sí');
  const named = await panelOn({ networks: ['127.0.0.0/8'], publicUrl: 'https://kb-murano.viamatica.com:8787' });
  assert.equal((await get(named, '/api/admin/session', { host: `kb-murano.viamatica.com:${named}` })).status, 200, 'el nombre de publicUrl se acepta');
});

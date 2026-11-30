import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { request as httpsRequest } from 'node:https';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import type { KbConfig } from '../src/config.ts';
import { createHttpApp, listenPanel, panelExposureIssue } from '../src/http/app.ts';
import { cidrParts, isLoopback, networkCheck } from '../src/access/networks.ts';
import { createFixture, type Fixture } from './helpers.ts';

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

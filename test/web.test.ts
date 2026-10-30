import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, readdir, readFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { createFixture, type Fixture } from './helpers.ts';

/**
 * The panel runs in the browser without a build (ADR-015): what a bundler would catch (syntax, a
 * missing module, a package outside the import map) and what the CSP would block (inline styles,
 * scripts or HTML) is checked here.
 */

const run = promisify(execFile);
const WEB = fileURLToPath(new URL('../web/', import.meta.url));
const RELATIVE_IMPORT = /(?:import|export)[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]/g;
const BARE_IMPORT = /(?:import|export)[^'"]*?from\s*['"]([^./][^'"]*)['"]/g;

let modules: string[];
let fx: Fixture;
let panel: string;
let server: Server;

async function source(file: string): Promise<string> {
  return readFile(path.join(WEB, file), 'utf8');
}

before(async () => {
  modules = (await readdir(WEB, { recursive: true })).map((name) => name.replaceAll('\\', '/')).filter((name) => name.endsWith('.js'));
  fx = await createFixture();
  const users = new UserStore(fx.config.configDir);
  await users.load();
  const config = { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  server = listenPanel(createHttpApp(fx.service, users, config), config)!;
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  panel = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('cada módulo de web/ es JavaScript válido y sus imports relativos apuntan a archivos que existen', async () => {
  assert.ok(modules.length >= 15, `se esperaban los módulos del panel, hay ${modules.length}`);
  for (const file of modules) {
    await run(process.execPath, ['--check', path.join(WEB, file)]);
    for (const [, target] of (await source(file)).matchAll(RELATIVE_IMPORT)) {
      await access(path.join(WEB, path.dirname(file), target!)).catch(() => assert.fail(`${file} importa ${target}, que no existe`));
    }
  }
});

test('solo core/html.js importa la librería, y lo que importa está en el import map', async () => {
  const importMap = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(await source('index.html'))![1]!).imports as Record<string, string>;
  for (const file of modules) {
    const bare = [...(await source(file)).matchAll(BARE_IMPORT)].map((found) => found[1]!);
    if (file === 'core/html.js') for (const specifier of bare) assert.ok(importMap[specifier], `${specifier} no está en el import map`);
    else assert.deepEqual(bare, [], `${file} importa la librería directamente`);
  }
});

test('el servidor sirve la página, sus estilos y cada destino del import map como JavaScript', async () => {
  const page = await fetch(`${panel}/admin/`);
  assert.equal(page.status, 200);
  const html = await page.text();
  const importMap = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)![1]!).imports as Record<string, string>;
  for (const [specifier, target] of Object.entries(importMap)) {
    const response = await fetch(new URL(target, `${panel}/admin/`));
    assert.equal(response.status, 200, `${specifier} → ${target}`);
    assert.match(response.headers.get('content-type') ?? '', /javascript/, specifier);
  }
  for (const [, href] of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
    assert.equal((await fetch(new URL(href!, `${panel}/admin/`))).status, 200, href);
  }
});

test('el panel no usa estilos, scripts ni HTML en línea, que la CSP bloquea', async () => {
  const html = await source('index.html');
  assert.deepEqual(
    [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)].map((found) => found[1]!.trim()),
    ['type="importmap"'],
    'el único script en línea es el import map, que la CSP admite por su hash',
  );
  assert.doesNotMatch(html, /\son[a-z]+=|\sstyle=/i);
  for (const file of modules) {
    const text = await source(file);
    assert.doesNotMatch(text, /\sstyle=/, `${file}: un atributo style lo bloquea la CSP; use una clase`);
    assert.doesNotMatch(text, /innerHTML|dangerouslySetInnerHTML/, `${file}: el contenido se muestra como texto, nunca como HTML`);
  }
});

test('htm/preact funciona con la Preact instalada', async () => {
  const { html } = await import('htm/preact');
  const node = html`<p class="kb">hola</p>` as unknown as { type: string; props: { class: string } };
  assert.deepEqual([node.type, node.props.class], ['p', 'kb']);
});

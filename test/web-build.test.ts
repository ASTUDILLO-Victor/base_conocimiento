import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const root = path.resolve(import.meta.dirname, '..');

/** The panel's budget (SC-2026-042): its stylesheet weighs at most 60 KB. */
const MAX_STYLES_BYTES = 60 * 1024;

/** What `npm run build:web` makes from today's sources, in a folder of its own. */
async function buildNow(): Promise<{ folder: string; styles: string }> {
  const folder = await mkdtemp(path.join(tmpdir(), 'kb-web-build-'));
  execFileSync(process.execPath, [path.join(root, 'scripts/build-web.mjs'), '--out', folder], { cwd: root, stdio: 'pipe' });
  return { folder, styles: await readFile(path.join(folder, 'estilos.css'), 'utf8') };
}

test('web/dist/ es lo que produce npm run build:web con las fuentes de hoy, y la hoja cumple el presupuesto (SC-2026-042, criterio 2)', async () => {
  const { folder, styles } = await buildNow();
  try {
    const kept = await readFile(path.join(root, 'web/dist/estilos.css'), 'utf8');
    // Not assert.equal: two minified stylesheets make a diff nobody reads.
    assert.ok(kept === styles, 'web/dist/estilos.css quedó viejo: corra npm run build:web y guárdelo con el cambio');
    assert.ok(Buffer.byteLength(kept) <= MAX_STYLES_BYTES, `la hoja pesa ${Buffer.byteLength(kept)} bytes, más que ${MAX_STYLES_BYTES}`);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('la hoja del panel solo toma clases de las fuentes del panel: lo que se escribe fuera de web/ no la cambia (SC-2026-042)', async () => {
  const input = await readFile(path.join(root, 'web/styles/panel.css'), 'utf8');
  assert.match(input, /@import "tailwindcss" source\(none\);/, 'sin source(none), Tailwind lee todo el repositorio');
  const sources = [...input.matchAll(/@source "\.\.\/([^"]+)";/g)].map((match) => match[1]);
  assert.deepEqual(sources.sort(), ['app.js', 'components', 'core', 'hooks', 'index.html', 'pages', 'routes.js', 'theme.js']);
});

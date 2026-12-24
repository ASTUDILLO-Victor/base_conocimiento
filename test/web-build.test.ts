import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const root = path.resolve(import.meta.dirname, '..');

/**
 * The panel's budget (SC-2026-042): its stylesheet weighs at most 100 KB. It was 60 KB until the redesign received on
 * 2026-12-23, which already weighed about 95 KB (18 KB with gzip); the administrator raised it on 2026-12-24.
 */
const MAX_STYLES_BYTES = 100 * 1024;

const DIST = path.join(root, 'web/dist');

/** Every file of a folder of the build, by name. */
async function filesOf(folder: string): Promise<Map<string, Buffer>> {
  const names = (await readdir(folder)).sort();
  return new Map(await Promise.all(names.map(async (name): Promise<[string, Buffer]> => [name, await readFile(path.join(folder, name))])));
}

test('web/dist/ es lo que produce npm run build:web con las fuentes de hoy, y la hoja cumple el presupuesto (SC-2026-042, criterio 2)', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'kb-web-build-'));
  try {
    execFileSync(process.execPath, [path.join(root, 'scripts/build-web.mjs'), '--out', folder], { cwd: root, stdio: 'pipe' });
    const [now, kept] = [await filesOf(folder), await filesOf(DIST)];
    // The names carry the hash of their content: other names, other content. Not assert.deepEqual on the bytes: two
    // minified files make a diff nobody reads.
    assert.deepEqual([...kept.keys()], [...now.keys()], 'web/dist/ quedó viejo: corra npm run build:web y guárdelo con el cambio');
    for (const [name, bytes] of now) assert.ok(kept.get(name)?.equals(bytes), `web/dist/${name} quedó viejo: corra npm run build:web`);
    const styles = [...kept].find(([name]) => /^estilos-[0-9a-f]{10}\.css$/.test(name))?.[1];
    assert.ok(styles, 'la hoja de estilos, con su huella');
    assert.ok(styles.length <= MAX_STYLES_BYTES, `la hoja pesa ${styles.length} bytes, más que ${MAX_STYLES_BYTES}`);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('npm run build:web no borra nada por un descuido con --out: sin carpeta, o una con archivos que no son de un build (SC-2026-042, criterio 11)', async () => {
  // Run from inside the folder: before the fix, `--out` with nothing after it emptied the current folder.
  const folder = await mkdtemp(path.join(tmpdir(), 'kb-web-out-'));
  try {
    await writeFile(path.join(folder, 'notas.txt'), 'lo mío');
    for (const args of [['--out'], ['--out', '--minify'], ['--out', folder], ['--out', '.']]) {
      assert.throws(
        () => execFileSync(process.execPath, [path.join(root, 'scripts/build-web.mjs'), ...args], { cwd: folder, stdio: 'pipe' }),
        (error: { stderr?: Buffer }) => /--out necesita|no son de un build/.test(String(error.stderr)),
        `${args.join(' ')}: se niega`,
      );
    }
    assert.deepEqual(await readdir(folder), ['notas.txt'], 'la carpeta queda como estaba');
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test('el panel va en un archivo: index.html carga solo lo construido, cada archivo con la huella de su contenido, y nada en línea ni de afuera (SC-2026-042, paso G)', async () => {
  const kept = await filesOf(DIST);
  const html = kept.get('index.html')?.toString('utf8') ?? '';
  const loaded = [...html.matchAll(/(?:src|href)="\.\/dist\/([^"]+)"/g)].map((m) => m[1] ?? '');
  assert.deepEqual(
    loaded.map((name) => name.replace(/-[0-9a-f]{10}\./, '-<huella>.')),
    ['theme-<huella>.js', 'estilos-<huella>.css', 'app-<huella>.js'],
    'el tema antes de la hoja, y el panel después',
  );
  for (const name of loaded) assert.ok(kept.has(name), `${name} está en web/dist/`);
  assert.deepEqual([...kept.keys()].sort(), [...loaded, 'index.html'].sort(), 'nada de más en web/dist/');
  assert.doesNotMatch(html, /importmap|<script>(?!<\/)|<style|style=/, 'nada en línea: ni el mapa de módulos');
  assert.doesNotMatch(html, /(?:src|href)="(?:https?:)?\/\//, 'nada de otro origen');
  assert.match(html, /<script type="module" src="\.\/dist\/app-[0-9a-f]{10}\.js"><\/script>/);
  // The packages go inside: nothing is left for an import map to resolve.
  const app = kept.get(loaded[2] ?? '')?.toString('utf8') ?? '';
  assert.doesNotMatch(app, /\bfrom\s*["'](?:preact|htm)/, 'preact y htm van dentro del archivo');
  assert.doesNotMatch(app, /\bimport\s*\(/, 'sin cargas aparte');
});

test('la hoja del panel solo toma clases de las fuentes del panel: lo que se escribe fuera de web/ no la cambia (SC-2026-042)', async () => {
  const input = await readFile(path.join(root, 'web/styles/panel.css'), 'utf8');
  assert.match(input, /@import "tailwindcss\/utilities\.css" layer\(utilities\) source\(none\);/, 'sin source(none), Tailwind lee todo el repositorio');
  assert.doesNotMatch(input, /@import "tailwindcss"/, 'el import entero de Tailwind lee todo el repositorio');
  const sources = [...input.matchAll(/@source "\.\.\/([^"]+)";/g)].map((match) => match[1]);
  assert.deepEqual(sources.sort(), ['app.js', 'components', 'core', 'hooks', 'index.html', 'pages', 'routes.js', 'theme.js']);
});

/** The names the light theme of web/styles/tokens.css defines: its `:root`, and `:root, [data-seccion]` (the colors of action). */
async function lightTokenNames(): Promise<Set<string>> {
  const css = (await readFile(path.join(root, 'web/styles/tokens.css'), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [...css.matchAll(/(?<=^|\})\s*:root(?:,\s*\[data-seccion\])?\s*\{([^}]*)\}/g)].map((m) => m[1] ?? '');
  return new Set(blocks.flatMap((block) => [...block.matchAll(/--([a-z0-9-]+):/g)].map((m) => m[1] ?? '')));
}

test('el tema de Tailwind es tokens.css: cada color del sistema toma el token del mismo nombre, y ningún nombre es dos cosas (SC-2026-042)', async () => {
  const input = (await readFile(path.join(root, 'web/styles/panel.css'), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const theme = /@theme inline \{([^}]*)\}/.exec(input)?.[1];
  assert.ok(theme, 'panel.css tiene un @theme inline: el valor de cada clase es el token, que cambia con la paleta y el tema');
  assert.match(input, /@theme \{\s*--color-\*: initial;\s*--color-white: #fff;\s*\}/, 'de la paleta de Tailwind queda solo el blanco');
  const tokens = await lightTokenNames();
  const colors = [...theme.matchAll(/--color-([a-z0-9-]+):\s*var\(--([a-z0-9-]+)\);/g)].map((m): [string, string] => [m[1] ?? '', m[2] ?? '']);
  assert.ok(colors.length > 25, `se esperaban los colores del sistema, hay ${colors.length}`);
  const wrong: string[] = [];
  for (const [name, token] of colors) {
    if (name !== token) wrong.push(`--color-${name} toma --${token}: van con el mismo nombre`);
    if (!tokens.has(token)) wrong.push(`--color-${name} toma --${token}, que el tema claro de tokens.css no define`);
  }
  // text-* is both a color and a size of type: one name for each (a size named like a color takes its place). A shadow
  // may share a color's name (shadow-suave): Tailwind reads --shadow-* first, and the panel colors no shadow.
  const sizes = new Set([...theme.matchAll(/--text-([a-z0-9-]+?)(?:--[a-z-]+)?:/g)].map((m) => m[1] ?? ''));
  for (const [name] of colors) if (sizes.has(name)) wrong.push(`text-${name} es a la vez un color y un tamaño de letra`);
  assert.deepEqual(wrong, []);
});

const tailwind = path.join(path.dirname(createRequire(import.meta.url).resolve('@tailwindcss/cli/package.json')), 'dist/index.mjs');

/** The stylesheet Tailwind makes from panel.css when some classes are also written, as `@source inline` does. */
function compileWith(classes: string[]): string {
  return execFileSync(process.execPath, [tailwind, '--input', '-'], {
    cwd: path.join(root, 'web/styles'),
    input: `@import "./panel.css";\n@source inline("${classes.join(' ')}");\n`,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

test('con el tema, Tailwind arma las clases del sistema y no los colores de su paleta, y dark: sigue al interruptor del panel (SC-2026-042)', () => {
  const outside = ['bg-red-500', 'text-blue-600', 'border-gray-200'];
  const css = compileWith(['bg-fondo', 'text-tinta', 'border-linea', 'text-nota', 'shadow-suave', 'text-white', 'dark:bg-superficie', ...outside]);
  for (const [rule, shape] of [
    ['bg-fondo', /\.bg-fondo \{\s*background-color: var\(--fondo\);/],
    ['text-tinta', /\.text-tinta \{\s*color: var\(--tinta\);/],
    ['border-linea', /\.border-linea \{\s*border-color: var\(--linea\);/],
    ['text-nota', /\.text-nota \{\s*font-size: 0\.75rem;\s*line-height: var\(--tw-leading, 1\.0625rem\);/],
    ['shadow-suave', /\.shadow-suave \{\s*--tw-shadow: var\(--sombra\);/],
    ['text-white', /\.text-white \{\s*color: var\(--color-white\);/],
    ['dark:bg-superficie', /\.dark\\:bg-superficie:where\(\[data-tema="oscuro"\], \[data-tema="oscuro"\] \*\) \{\s*background-color: var\(--superficie\);/],
  ] as const) {
    assert.match(css, shape, rule);
  }
  for (const rule of outside) assert.doesNotMatch(css, new RegExp(`\\.${rule} \\{`), `${rule} no es del sistema`);
  assert.match(css, /:root\[data-tema="oscuro"\] \{/, 'la hoja lleva los tokens, con el tema oscuro');
});

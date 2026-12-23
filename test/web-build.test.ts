import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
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
  assert.match(input, /@import "tailwindcss\/utilities\.css" layer\(utilities\) source\(none\);/, 'sin source(none), Tailwind lee todo el repositorio');
  assert.doesNotMatch(input, /@import "tailwindcss"/, 'el import entero de Tailwind lee todo el repositorio');
  const sources = [...input.matchAll(/@source "\.\.\/([^"]+)";/g)].map((match) => match[1]);
  assert.deepEqual(sources.sort(), ['app.js', 'components', 'core', 'hooks', 'index.html', 'pages', 'routes.js', 'theme.js']);
});

/** The tokens of the light theme of web/styles/tokens.css (the first `:root`), with their references followed. */
async function lightTokens(): Promise<Map<string, string>> {
  const css = (await readFile(path.join(root, 'web/styles/tokens.css'), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const block = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
  const raw = new Map([...block.matchAll(/--kb-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1] ?? '', (m[2] ?? '').trim()]));
  const follow = (value: string): string => {
    const reference = /^var\(--kb-([a-z0-9-]+)\)$/.exec(value);
    return reference ? follow(raw.get(reference[1] ?? '') ?? '') : value;
  };
  return new Map([...raw].map(([name, value]) => [name, follow(value)]));
}

/** The token each namespace of the theme takes, by the same name: --color-ink is --kb-ink, --text-md is --kb-size-md. */
const SAME_NAME: Array<[RegExp, (name: string) => string]> = [
  [/^color-(.+)$/, (name) => name],
  [/^text-(.+)--line-height$/, (name) => `leading-${name}`],
  [/^text-(.+)$/, (name) => `size-${name}`],
  [/^tracking-(.+)$/, (name) => `tracking-${name}`],
  [/^radius-(.+)$/, (name) => `radius-${name}`],
  [/^shadow-(.+)$/, (name) => `shadow-${name}`],
];

test('el tema de Tailwind es tokens.css: cada utilidad toma el token del mismo nombre, y cada color del sistema tiene la suya (SC-2026-042, paso B)', async () => {
  const input = await readFile(path.join(root, 'web/styles/panel.css'), 'utf8');
  const theme = /@theme inline \{([^}]*)\}/.exec(input.replace(/\/\*[\s\S]*?\*\//g, ''))?.[1];
  assert.ok(theme, 'panel.css tiene un @theme inline: el valor de cada clase es el token, que cambia con el tema');
  const tokens = await lightTokens();
  const mapped = [...theme.matchAll(/--([a-z0-9-]+):\s*var\(--kb-([a-z0-9-]+)\);/g)].map((m): [string, string] => [m[1] ?? '', m[2] ?? '']);
  assert.ok(mapped.length > 60, `se esperaba el tema entero, hay ${mapped.length} variables`);
  const wrong: string[] = [];
  for (const [variable, token] of mapped) {
    if (!tokens.has(token)) wrong.push(`--${variable} toma --kb-${token}, que tokens.css no define`);
    for (const [shape, expected] of SAME_NAME) {
      const name = shape.exec(variable)?.[1];
      if (name === undefined) continue;
      if (token !== expected(name)) wrong.push(`--${variable} toma --kb-${token}, no --kb-${expected(name)}`);
      break;
    }
  }
  // Every semantic color (what is not a primitive like navy-900) can be used as a class.
  const colors = new Set(mapped.filter(([variable]) => variable.startsWith('color-')).map(([, token]) => token));
  for (const [name, value] of tokens) {
    const primitive = /^[a-z]+-\d+$/.test(name) || name === 'white';
    if (!primitive && /^(#[0-9a-f]{6}|rgb\()/.test(value) && !colors.has(name)) wrong.push(`--kb-${name} no tiene un --color-${name} en el tema`);
  }
  // text-* is both a color and a size of type, shadow-* both a color and a shadow: one name for each.
  const named = (prefix: string) =>
    new Set(mapped.flatMap(([variable]) => (variable.startsWith(prefix) && !variable.includes('--') ? [variable.slice(prefix.length)] : [])));
  for (const name of named('color-')) {
    if (named('text-').has(name)) wrong.push(`text-${name} es a la vez un color y un tamaño de letra`);
    if (named('shadow-').has(name)) wrong.push(`shadow-${name} es a la vez un color y una sombra`);
  }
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

test('con el tema, Tailwind arma las clases del sistema y no las de su paleta, y dark: sigue al interruptor del panel (SC-2026-042, paso B)', () => {
  const outside = ['bg-red-500', 'bg-white', 'text-2xl', 'rounded-lg', 'shadow-xl'];
  const css = compileWith(['bg-page', 'text-ink', 'border-fix-spine', 'text-md', 'rounded-card', 'shadow-md', 'h-control', 'dark:bg-surface', ...outside]);
  for (const [rule, shape] of [
    ['bg-page', /\.bg-page \{\s*background-color: var\(--kb-page\);/],
    ['text-ink', /\.text-ink \{\s*color: var\(--kb-ink\);/],
    ['border-fix-spine', /\.border-fix-spine \{\s*border-color: var\(--kb-fix-spine\);/],
    ['text-md', /\.text-md \{\s*font-size: var\(--kb-size-md\);\s*line-height: var\(--tw-leading, var\(--kb-leading-md\)\);/],
    ['rounded-card', /\.rounded-card \{\s*border-radius: var\(--kb-radius-card\);/],
    ['shadow-md', /\.shadow-md \{\s*--tw-shadow: var\(--kb-shadow-md\);/],
    ['h-control', /\.h-control \{\s*height: var\(--kb-control-height\);/],
    ['dark:bg-surface', /\.dark\\:bg-surface:where\(\[data-tema="oscuro"\], \[data-tema="oscuro"\] \*\) \{\s*background-color: var\(--kb-surface\);/],
  ] as const) {
    assert.match(css, shape, rule);
  }
  for (const rule of outside) assert.doesNotMatch(css, new RegExp(`\\.${rule} \\{`), `${rule} no es del sistema`);
  assert.match(css, /:root\[data-tema="oscuro"\] \{/, 'la hoja lleva los tokens, con el tema oscuro');
});

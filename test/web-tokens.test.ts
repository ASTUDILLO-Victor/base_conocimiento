import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';

/** web/styles/tokens.css without its comments. */
async function tokensCss(): Promise<string> {
  return (await readFile(new URL('../web/styles/tokens.css', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
}

/**
 * The blocks of tokens.css by their selector, outside every @media: `:root` (the light theme of the default palette,
 * Medianoche), `:root[data-color="borgona"]` and `…="bosque"` (the other palettes), `:root[data-tema="oscuro"]` (the
 * dark theme) and `:root[data-tema="oscuro"][data-color="…"]` (the dark theme of another palette). SC-2026-042.
 */
function blocks(css: string): Map<string, Map<string, string>> {
  const outside = css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '');
  const found = new Map<string, Map<string, string>>();
  // Only the blocks whose selector is :root alone (with its attributes): `:root, [data-seccion]` sets the colors of
  // action of each section, not a theme.
  for (const m of outside.matchAll(/(?<=^|\})\s*(:root[^{,]*?)\s*\{([^}]*)\}/g)) {
    const selector = (m[1] ?? '').trim();
    const tokens = found.get(selector) ?? new Map<string, string>();
    for (const t of (m[2] ?? '').matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) tokens.set(t[1] ?? '', (t[2] ?? '').trim());
    found.set(selector, tokens);
  }
  return found;
}

/** The six themes the panel can show, each as the browser reads it: every block that applies, in order. */
async function themes(): Promise<Map<string, Map<string, string>>> {
  const all = blocks(await tokensCss());
  const of = (selector: string) => all.get(selector) ?? new Map<string, string>();
  assert.ok(all.has(':root') && all.has(':root[data-tema="oscuro"]'), 'tokens.css lleva el tema claro y el oscuro');
  const result = new Map<string, Map<string, string>>();
  for (const palette of ['medianoche', 'borgona', 'bosque']) {
    const own = palette === 'medianoche' ? [] : [of(`:root[data-color="${palette}"]`)];
    const ownDark = palette === 'medianoche' ? [] : [of(`:root[data-tema="oscuro"][data-color="${palette}"]`)];
    result.set(`${palette} claro`, new Map([...of(':root'), ...own.flatMap((block) => [...block])]));
    result.set(`${palette} oscuro`, new Map([...of(':root'), ...own.flatMap((block) => [...block]), ...of(':root[data-tema="oscuro"]'), ...ownDark.flatMap((block) => [...block])]));
  }
  return result;
}

/** WCAG 2.x relative luminance of a #rrggbb color. */
function luminance(hex: string): number {
  const [r, g, b] = (hex.slice(1).match(/../g) ?? []).map((part) => {
    const c = Number.parseInt(part, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05);
}

/**
 * Text on the backgrounds it is put on: 4.5:1 (WCAG 1.4.3). The colors of action are mixed from the color of each
 * section (color-mix): they are measured on the page itself, not here.
 */
const TEXT: Array<[string, string]> = [
  ...['tinta', 'suave', 'tenue'].flatMap((ink): Array<[string, string]> => [
    [ink, 'fondo'],
    [ink, 'superficie'],
    [ink, 'hundido'],
  ]),
  ['ok', 'superficie'],
  ['ok', 'ok-tenue'],
  ['aviso', 'superficie'],
  ['aviso', 'aviso-tenue'],
  ['error', 'superficie'],
  ['error', 'error-tenue'],
  // The counter of the menu (on marca) and the main button of Inicio (on sol); «Nuevo» goes in aviso on marca-tenue.
  ['marca-tinta', 'marca'],
  ['marca-tinta', 'sol'],
  ['aviso', 'marca-tenue'],
  ['nav-texto', 'menu-1'],
  ['nav-texto', 'menu-2'],
  ['nav-fuerte', 'menu-1'],
  ['nav-fuerte', 'menu-2'],
];

/** What shows where a control is, against what surrounds it: 3:1 (WCAG 1.4.11). */
const NON_TEXT: Array<[string, string]> = [['control', 'superficie']];

test('los colores del panel: cada texto llega a 4,5:1 y cada borde de control a 3:1, en las tres paletas, en tema claro y oscuro', async () => {
  const failures: string[] = [];
  for (const [name, theme] of await themes()) {
    for (const [pairs, minimum] of [
      [TEXT, 4.5],
      [NON_TEXT, 3],
    ] as const) {
      for (const [front, back] of pairs) {
        const [a, b] = [theme.get(front), theme.get(back)];
        assert.match(a ?? '', /^#[0-9a-f]{6}$/, `${name}: --${front} no es un color #rrggbb`);
        assert.match(b ?? '', /^#[0-9a-f]{6}$/, `${name}: --${back} no es un color #rrggbb`);
        const ratio = contrast(a ?? '', b ?? '');
        if (ratio < minimum) failures.push(`${name}: --${front} sobre --${back} da ${ratio.toFixed(2)}:1 (mínimo ${minimum}:1)`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('el tema oscuro y las paletas solo cambian colores que el tema claro ya define', async () => {
  const all = blocks(await tokensCss());
  const light = new Set(all.get(':root')?.keys() ?? []);
  const strays = [...all]
    .filter(([selector]) => selector !== ':root')
    .flatMap(([selector, tokens]) => [...tokens.keys()].filter((name) => !light.has(name)).map((name) => `${selector}: --${name}`));
  assert.deepEqual(strays, []);
});

test('con movimiento reducido, lo que se mueve cambia de una vez: tokens.css lleva la regla, fuera de toda capa (SC-2026-042)', async () => {
  const css = await tokensCss();
  const reduced = /@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?\})\s*\}/.exec(css)?.[1] ?? '';
  assert.match(reduced, /\*,\s*\*::before,\s*\*::after\s*\{/);
  assert.match(reduced, /animation-duration: 0\.01ms !important;/);
  assert.match(reduced, /transition-duration: 0\.01ms !important;/);
  assert.doesNotMatch(css, /@layer/, 'tokens.css va fuera de toda capa: su !important es la última palabra');
  // panel.css puts the other sheets in a layer: a :root of theirs would lose against the tokens, which have none.
  const styles = new URL('../web/styles/', import.meta.url);
  for (const file of (await readdir(styles)).filter((name) => name.endsWith('.css') && name !== 'tokens.css')) {
    assert.doesNotMatch(await readFile(new URL(file, styles), 'utf8'), /:root/, file);
  }
});

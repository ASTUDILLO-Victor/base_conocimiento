import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';

/** web/styles/tokens.css without its comments. */
async function tokensCss(): Promise<string> {
  return (await readFile(new URL('../web/styles/tokens.css', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
}

/** The bodies of the `:root` of the light theme and of the dark one, outside every @media (each holds a `:root` of its own). */
function themeBlocks(css: string): string[] {
  const outside = css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '');
  return [...outside.matchAll(/:root(?:\[data-tema="oscuro"\])?\s*\{([^}]*)\}/g)].map((block) => block[1] ?? '');
}

/**
 * The colors of the panel (web/styles/tokens.css), read as the browser reads them: the light theme in
 * the first `:root`, the dark one overriding it under `:root[data-tema="oscuro"]` (SC-2026-036: chosen in the
 * panel, or the system's).
 */
async function themes(): Promise<{ light: Map<string, string>; dark: Map<string, string> }> {
  const blocks = themeBlocks(await tokensCss());
  assert.equal(blocks.length, 2, 'tokens.css lleva un :root claro y otro oscuro');
  const read = (block: string) => new Map([...block.matchAll(/--kb-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1] ?? '', (m[2] ?? '').trim()]));
  const light = read(blocks[0] ?? '');
  return { light: resolved(light), dark: resolved(new Map([...light, ...read(blocks[1] ?? '')])) };
}

/**
 * The value each token takes, with its references followed (SC-2026-039: a semantic token is `var(--kb-<primitive>)`).
 * The dark theme reassigns the semantic tokens; the primitives they point to are the same in both themes.
 */
function resolved(tokens: Map<string, string>): Map<string, string> {
  const follow = (name: string, seen: string[]): string => {
    const value = tokens.get(name) ?? '';
    const reference = /^var\(--kb-([a-z0-9-]+)\)$/.exec(value);
    if (!reference) return value;
    const target = reference[1] ?? '';
    assert.ok(!seen.includes(target), `--kb-${name} se refiere a sí mismo: ${[...seen, target].join(' → ')}`);
    assert.ok(tokens.has(target), `--kb-${name} se refiere a --kb-${target}, que no está definido`);
    return follow(target, [...seen, target]);
  };
  return new Map([...tokens.keys()].map((name) => [name, follow(name, [name])]));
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

/** Text on the backgrounds it is put on: 4.5:1 (WCAG 1.4.3). */
const TEXT: Array<[string, string]> = [
  ['ink', 'page'],
  ['ink', 'surface'],
  ['ink', 'sunken'],
  ['ink', 'action-tint'],
  ['ink-muted', 'page'],
  ['ink-muted', 'surface'],
  ['ink-muted', 'sunken'],
  ['ink-subtle', 'page'],
  ['ink-subtle', 'surface'],
  ['ink-subtle', 'sunken'],
  ['action', 'page'],
  ['action', 'surface'],
  ['action', 'action-tint'],
  ['action-strong', 'surface'],
  ['on-action', 'action'],
  ['on-action', 'action-strong'],
  ['accent-ink', 'surface'],
  ['danger', 'surface'],
  ['danger', 'danger-tint'],
  ['ok', 'surface'],
  ['ok', 'ok-tint'],
  ['warn', 'surface'],
  ['warn', 'warn-tint'],
  ['nav-ink', 'nav'],
  ['nav-ink', 'nav-raised'],
  ['nav-ink', 'nav-active'],
  ['nav-ink-muted', 'nav'],
  ['nav-ink-muted', 'nav-raised'],
  // SC-2026-042: the states that had no color of their own, and the ink of each family of entries, in its badge (on its
  // tint) and in a row or a card. The spine of a family repeats what its icon and its badge say: it has no minimum.
  ...['info', 'neutral'].flatMap(
    (state): Array<[string, string]> => [
      [state, `${state}-tint`],
      [state, 'surface'],
    ],
  ),
  ...['fix', 'feat', 'dec', 'know', 'cat', 'doc'].flatMap(
    (family): Array<[string, string]> => [
      [family, `${family}-tint`],
      [family, 'surface'],
      [family, 'page'],
      [family, 'sunken'],
    ],
  ),
];

/**
 * What shows where a control is, against what surrounds it: 3:1 (WCAG 1.4.11). Fields go on cards:
 * against the page, line-control stays at 2.91:1 in the light theme.
 */
const NON_TEXT: Array<[string, string]> = [
  ['line-control', 'surface'],
  ['focus', 'page'],
  ['focus', 'surface'],
  ['accent', 'nav'],
  ['accent', 'nav-active'],
];

test('los colores del panel: cada texto llega a 4,5:1 y cada borde de control a 3:1, en tema claro y oscuro', async () => {
  const failures: string[] = [];
  for (const [name, theme] of Object.entries(await themes())) {
    for (const [pairs, minimum] of [
      [TEXT, 4.5],
      [NON_TEXT, 3],
    ] as const) {
      for (const [front, back] of pairs) {
        const [a, b] = [theme.get(front), theme.get(back)];
        assert.match(a ?? '', /^#[0-9a-f]{6}$/, `${name}: --kb-${front} no es un color #rrggbb`);
        assert.match(b ?? '', /^#[0-9a-f]{6}$/, `${name}: --kb-${back} no es un color #rrggbb`);
        const ratio = contrast(a ?? '', b ?? '');
        if (ratio < minimum) failures.push(`${name}: --kb-${front} sobre --kb-${back} da ${ratio.toFixed(2)}:1 (mínimo ${minimum}:1)`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('el tema oscuro solo cambia colores que el claro ya define', async () => {
  const [light = '', dark = ''] = themeBlocks(await tokensCss());
  const names = (block: string) => [...block.matchAll(/--kb-([a-z0-9-]+):/g)].map((m) => m[1]);
  const lightNames = new Set(names(light));
  assert.deepEqual(
    names(dark).filter((name) => !lightNames.has(name)),
    [],
  );
});

test('con movimiento reducido, lo que se mueve al actuar cambia de una vez: tokens.css pone las duraciones en 0, fuera de toda capa (SC-2026-042)', async () => {
  const reduced = /@media \(prefers-reduced-motion: reduce\) \{\s*:root \{([^}]*)\}\s*\}/.exec(await tokensCss())?.[1] ?? '';
  assert.match(reduced, /--kb-duration-fast: 0ms;/);
  assert.match(reduced, /--kb-duration: 0ms;/);
  // panel.css puts the other sheets in a layer: a :root of theirs would lose against the tokens, which have none.
  const styles = new URL('../web/styles/', import.meta.url);
  for (const file of (await readdir(styles)).filter((name) => name.endsWith('.css') && name !== 'tokens.css')) {
    assert.doesNotMatch(await readFile(new URL(file, styles), 'utf8'), /:root/, file);
  }
});

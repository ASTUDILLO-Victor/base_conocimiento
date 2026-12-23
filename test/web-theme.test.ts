import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { panelCsp } from '../src/http/admin/static.ts';

/**
 * SC-2026-036, criterion 2: the theme of the panel is chosen (light, dark or the system's), kept in the browser, and
 * the boot script and the switch decide it alike. The contrast of both themes is checked by web-tokens.test.ts.
 */

type Choice = 'claro' | 'oscuro' | 'sistema';
interface ThemeModule {
  THEME_KEY: string;
  THEME_CHOICES: Array<{ value: Choice; label: string }>;
  storedTheme(storage: unknown): Choice;
  resolveTheme(choice: Choice, systemDark: boolean): 'claro' | 'oscuro';
  chooseTheme(choice: Choice, where: { storage: unknown; root: { setAttribute(name: string, value: string): void }; systemDark: boolean }): 'claro' | 'oscuro';
}

const WEB = new URL('../web/', import.meta.url);
const theme = (await import(new URL('core/theme.js', WEB).href)) as ThemeModule;

/** A storage like the browser's, optionally one that refuses every read (a private window). */
function storage(initial: Record<string, string> = {}, refuses = false) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem(key: string) {
      if (refuses) throw new Error('SecurityError');
      return values.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (refuses) throw new Error('SecurityError');
      values.set(key, value);
    },
    removeItem(key: string) {
      values.delete(key);
    },
  };
}

/** Runs web/theme.js as the browser does before the styles, and says the theme it put on <html>. */
async function boot(store: ReturnType<typeof storage> | undefined, systemDark: boolean | undefined): Promise<string | undefined> {
  const source = await readFile(new URL('theme.js', WEB), 'utf8');
  const attributes = new Map<string, string>();
  const window = {
    get localStorage() {
      if (!store) throw new Error('SecurityError');
      return store;
    },
    ...(systemDark === undefined ? {} : { matchMedia: (query: string) => ({ matches: query === '(prefers-color-scheme: dark)' && systemDark }) }),
  };
  const document = { documentElement: { setAttribute: (name: string, value: string) => attributes.set(name, value) } };
  vm.runInNewContext(source, { window, document });
  return attributes.get('data-tema');
}

test('el interruptor elige el tema, lo recuerda en el navegador y, sin elección, sigue al sistema (SC-2026-036)', () => {
  assert.equal(theme.THEME_KEY, 'kb-tema');
  assert.deepEqual(
    theme.THEME_CHOICES.map((choice) => choice.value),
    ['sistema', 'claro', 'oscuro'],
  );
  assert.equal(theme.storedTheme(storage()), 'sistema', 'sin elección, el del sistema');
  assert.equal(theme.storedTheme(storage({ 'kb-tema': 'oscuro' })), 'oscuro');
  assert.equal(theme.storedTheme(storage({ 'kb-tema': 'violeta' })), 'sistema', 'lo que no es un tema no cuenta');
  assert.equal(theme.storedTheme(storage({}, true)), 'sistema', 'un navegador que no deja leer');
  assert.equal(theme.storedTheme(undefined), 'sistema');
  assert.equal(theme.resolveTheme('sistema', true), 'oscuro');
  assert.equal(theme.resolveTheme('sistema', false), 'claro');
  assert.equal(theme.resolveTheme('claro', true), 'claro', 'lo elegido manda sobre el sistema');
  assert.equal(theme.resolveTheme('oscuro', false), 'oscuro');

  const store = storage();
  const set = new Map<string, string>();
  const root = { setAttribute: (name: string, value: string) => set.set(name, value) };
  assert.equal(theme.chooseTheme('oscuro', { storage: store, root, systemDark: false }), 'oscuro');
  assert.equal(store.values.get('kb-tema'), 'oscuro', 'lo recuerda');
  assert.equal(set.get('data-tema'), 'oscuro');
  assert.equal(theme.chooseTheme('sistema', { storage: store, root, systemDark: false }), 'claro');
  assert.equal(store.values.has('kb-tema'), false, 'volver al del sistema olvida la elección');
  assert.equal(set.get('data-tema'), 'claro');
  assert.equal(theme.chooseTheme('oscuro', { storage: storage({}, true), root, systemDark: false }), 'oscuro', 'sin poder guardarlo, cambia igual');
});

test('el script de arranque decide el tema igual que el interruptor, antes de pintar', async () => {
  for (const stored of [undefined, 'claro', 'oscuro', 'violeta'] as const) {
    for (const systemDark of [true, false, undefined]) {
      const store = storage(stored ? { 'kb-tema': stored } : {});
      const expected = theme.resolveTheme(theme.storedTheme(store), systemDark === true);
      assert.equal(await boot(store, systemDark), expected, `guardado ${stored}, sistema oscuro ${systemDark}`);
    }
  }
  assert.equal(await boot(undefined, true), 'oscuro', 'sin poder leer el navegador, el del sistema');

  // It runs before the styles, from the panel's own folder, which the content policy admits.
  const html = await readFile(new URL('index.html', WEB), 'utf8');
  const script = html.indexOf('<script src="./theme.js"></script>');
  assert.ok(script > 0, 'index.html carga theme.js');
  assert.ok(script < html.indexOf('<link rel="stylesheet"'), 'antes de los estilos');
  assert.match(panelCsp(html), /script-src 'self'/);
});

test('la paleta oscura rige solo con data-tema="oscuro": la preferencia del sistema pasa por theme.js', async () => {
  const css = await readFile(new URL('styles/tokens.css', WEB), 'utf8');
  assert.match(css, /:root\[data-tema="oscuro"\] \{\s*color-scheme: dark;/);
  // Tailwind's dark: variant follows the same switch (SC-2026-042), not the system's preference.
  const panel = await readFile(new URL('styles/panel.css', WEB), 'utf8');
  assert.match(panel, /@custom-variant dark \(&:where\(\[data-tema="oscuro"\], \[data-tema="oscuro"\] \*\)\);/);
  for (const file of ['styles/tokens.css', 'styles/base.css', 'styles/components.css', 'styles/panel.css']) {
    assert.doesNotMatch(await readFile(new URL(file, WEB), 'utf8'), /prefers-color-scheme/, file);
  }
});

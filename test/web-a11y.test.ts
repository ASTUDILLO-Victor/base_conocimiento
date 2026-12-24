import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fieldAria, problem, PROBLEM_ID } from '../src/http/account/pages.ts';

/**
 * SC-2026-042, step F (criterion 6): every field with an error has it associated, `aria-invalid` and
 * `aria-describedby`, in the panel and in the pages the server writes; the template has «Saltar al contenido».
 */
const WEB = new URL('../web/', import.meta.url);
const load = async <T>(file: string): Promise<T> => (await import(new URL(file, WEB).href)) as T;

type VNode = { type: unknown; props: Record<string, unknown> & { children?: unknown } };
function nodesOf(node: unknown): VNode[] {
  if (Array.isArray(node)) return node.flatMap(nodesOf);
  if (!node || typeof node !== 'object' || !('props' in node)) return [];
  const vnode = node as VNode;
  return [vnode, ...nodesOf(vnode.props.children)];
}

/** The sources of the panel, without the vendored libraries and what is built. */
async function sources(): Promise<Array<{ file: string; text: string }>> {
  const found: Array<{ file: string; text: string }> = [];
  const walk = async (dir: string) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'vendor' && entry.name !== 'dist') await walk(full);
      } else if (entry.name.endsWith('.js'))
        found.push({ file: path.relative(WEB.pathname.replace(/^\/(\w:)/, '$1'), full), text: await readFile(full, 'utf8') });
    }
  };
  await walk(new URL('.', WEB).pathname.replace(/^\/(\w:)/, '$1'));
  return found;
}

test('un campo con error se lo dice a su control: inválido, y descrito por su pista y su error, además de lo que el control ya traía (SC-2026-042, paso F)', async () => {
  const { html } = await load<{ html(strings: TemplateStringsArray, ...values: unknown[]): unknown }>('core/html.js');
  const { Field, controlProps } = await load<{
    Field(props: Record<string, unknown>): VNode;
    controlProps(
      id: string,
      field: { hint?: string; error?: string },
      own: { invalid?: boolean; describedBy?: string },
    ): { invalid: boolean; describedBy?: string };
  }>('components/molecules/Field.js');
  const { Input } = await load<{ Input(props: Record<string, unknown>): VNode }>('components/atoms/Input.js');

  assert.deepEqual(controlProps('x', { hint: 'h', error: 'e' }, {}), { invalid: true, describedBy: 'x-hint x-error' });
  assert.deepEqual(controlProps('x', { hint: 'h' }, {}), { invalid: false, describedBy: 'x-hint' });
  assert.deepEqual(controlProps('x', {}, {}), { invalid: false, describedBy: undefined });
  assert.deepEqual(controlProps('x', { error: 'e' }, { describedBy: 'otra x-error' }), { invalid: true, describedBy: 'otra x-error' }, 'sin repetir');
  assert.deepEqual(controlProps('x', {}, { invalid: true }), { invalid: true, describedBy: undefined }, 'lo que el control ya decía queda');

  const field = Field({
    id: 'codigo',
    label: 'Código',
    hint: 'Seis números.',
    error: 'No es un código.',
    children: html`<${Input} id="codigo" value="" onInput=${() => {}} />`,
  });
  const control = nodesOf(field).find((node) => node.type === Input);
  assert.deepEqual([control?.props['invalid'], control?.props['describedBy']], [true, 'codigo-hint codigo-error']);
  // Each control (they keep state, so they are read, not called) puts both on the element of the page.
  for (const file of ['atoms/Input.js', 'atoms/Select.js', 'atoms/Textarea.js', 'atoms/Combobox.js']) {
    const text = await readFile(new URL(`components/${file}`, WEB), 'utf8');
    assert.match(text, /aria-invalid=\$\{invalid \? 'true' : undefined\}/, file);
    assert.match(text, /aria-describedby=\$\{describedBy\}/, file);
  }
  assert.ok(
    nodesOf(field).some((node) => node.type === 'p' && node.props['id'] === 'codigo-error'),
    'y el error está con ese id',
  );

  const native = Field({ id: 'n', label: 'N', error: 'mal', children: html`<input id="n" />` });
  const element = nodesOf(native).find((node) => node.type === 'input');
  assert.ok(!('invalid' in (element?.props ?? {})), 'a un elemento de la página no le pone atributos que no existen');
});

test('cada campo del panel nombra a su control por su id, y ningún error queda sin asociar (SC-2026-042, paso F, criterio 6)', async () => {
  const files = await sources();
  let fields = 0;
  const loose: string[] = [];
  for (const { file, text } of files) {
    for (const m of text.matchAll(/<\$\{Field\}\s+id=("[^"]*"|\$\{[^}]*\})([\s\S]*?)<\/\/>/g)) {
      fields++;
      const body = m[2] ?? '';
      const ids = [
        ...[...body.matchAll(/<\$\{[A-Z]\w*\}[^>]*?\sid=("[^"]*"|\$\{[^}]*\})/g)].map((c) => c[1]),
        // The helpers that give the control its id: UserForm's text('usuario') is user-usuario; EntryForm's picker
        // takes the id of controlId(name).
        ...[...body.matchAll(/\.\.\.\$\{text\('(\w+)'\)\}/g)].map((c) => `"user-${c[1]}"`),
        ...[...body.matchAll(/\$\{picker\('(\w+)'/g)].map((c) => `"entrada-${c[1]}"`),
        ...[...body.matchAll(/\$\{picker\(name,/g)].map(() => `${'$'}{controlId(name)}`),
      ];
      if (!ids.includes(m[1] ?? '')) loose.push(`${file}: el campo ${m[1]} no tiene un control con su id`);
    }
    // An error written apart has its id, for its control to name it; or it is the problem of a whole form (role alert).
    for (const m of text.matchAll(/<p\b[^>]*\btext-nota font-medium text-error\b[^>]*>/g)) {
      if (!/\bid=/.test(m[0]) && !/role="alert"/.test(m[0])) loose.push(`${file}: un error sin id: ${m[0].slice(0, 80)}`);
    }
  }
  assert.ok(fields > 100, `se esperaban los campos del panel, hay ${fields}`);
  assert.deepEqual(loose, []);
  const helpers = await readFile(new URL('components/organisms/UserForm.js', WEB), 'utf8');
  assert.match(helpers, /id: `user-\$\{field\}`/, 'el ayudante de UserForm sigue dando ese id');
  assert.match(
    await readFile(new URL('components/organisms/EntryForm.js', WEB), 'utf8'),
    /picker = \(name, chosen, onPick\) => html`<\$\{EntryPicker\}\s+id=\$\{controlId\(name\)\}/,
  );
});

test('las páginas que escribe el servidor asocian su problema a sus campos (SC-2026-042, paso F)', async () => {
  assert.match(problem('La contraseña es corta.'), new RegExp(`^<p id="${PROBLEM_ID}" class="error" role="alert">`));
  assert.equal(fieldAria(false), '');
  assert.equal(fieldAria(false, 'pista'), ' aria-describedby="pista"');
  assert.equal(fieldAria(true), ` aria-invalid="true" aria-describedby="${PROBLEM_ID}"`);
  assert.equal(fieldAria(true, 'pista'), ` aria-invalid="true" aria-describedby="${PROBLEM_ID} pista"`);
  for (const file of ['../src/http/account/router.ts', '../src/http/oauth/router.ts']) {
    const text = await readFile(new URL(file, import.meta.url), 'utf8');
    const inputs = [...text.matchAll(/<input id="[^"]*"[^>]*>/g)].map((m) => m[0]);
    assert.ok(inputs.length > 0, `${file}: sus campos`);
    for (const input of inputs) assert.match(input, /\$\{fieldAria\(/, `${file}: ${input.slice(0, 60)}`);
    for (const hint of text.matchAll(/<p[^>]*class="hint"[^>]*>/g)) assert.match(hint[0], /\bid="/, `${file}: una pista sin id`);
  }
});

test('la plantilla empieza por «Saltar al contenido», que lleva el foco al título de la página (SC-2026-042, paso F, criterio 6)', async () => {
  const shell = await readFile(new URL('components/templates/AppShell.js', WEB), 'utf8');
  const start = shell.slice(shell.indexOf('data-menu=${folded'));
  assert.match(start, /^[^<]*>\s*<a href=\$\{PANEL_HREF\} class="[^"]*" onClick=\$\{skipToContent\}>Saltar al contenido<\/a>/, 'el primer hijo del armazón');
  assert.match(start, /class="fixed [^"]*-translate-y-24 focus:translate-y-0/, 'fuera de la vista hasta que tiene el foco');

  const { skipToContent } = await load<{ skipToContent(event: { preventDefault(): void }): void }>('components/templates/AppShell.js');
  const { PAGE_TITLE } = await load<{ PAGE_TITLE: string }>('components/templates/PageTemplate.js');
  const focused: string[] = [];
  let prevented = false;
  const keep = (globalThis as { document?: unknown }).document;
  (globalThis as { document?: unknown }).document = { getElementById: (id: string) => ({ focus: () => focused.push(id) }) };
  try {
    skipToContent({ preventDefault: () => (prevented = true) });
  } finally {
    (globalThis as { document?: unknown }).document = keep;
  }
  assert.deepEqual([prevented, focused], [true, [PAGE_TITLE]]);
});

test('el foco con teclado se ve siempre: nada apaga el contorno salvo un campo cuyo recuadro lo dibuja por él (SC-2026-042, paso F)', async () => {
  const hidden: string[] = [];
  for (const { file, text } of await sources()) {
    for (const m of text.matchAll(/class="([^"]*)"/g)) {
      const classes = (m[1] ?? '').split(/\s+/);
      const index = m.index ?? 0;
      if (classes.includes('outline-none')) {
        // Only the field inside a box that shows the focus around it (the searches of Proyectos, Usuarios and Ctrl K).
        const before = text.slice(Math.max(0, index - 1200), index);
        const isField = /<input\s[^>]*$/.test(text.slice(Math.max(0, index - 300), index));
        if (!isField || !/focus-within:(outline-2|border-accion)/.test(before)) hidden.push(`${file}: ${classes.slice(0, 4).join(' ')}`);
      }
      if (classes.includes('focus-within:outline-none') && !classes.includes('focus-within:border-accion')) {
        hidden.push(`${file}: un recuadro que apaga su contorno sin otra marca`);
      }
    }
  }
  assert.deepEqual(hidden, []);
});

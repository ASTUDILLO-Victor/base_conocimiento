import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CATALOG_TYPES, CHANGE_TYPES, ENTRY_TYPES, KNOWLEDGE_TYPES } from '../src/knowledge/types.ts';
import { moduleViews, projectIndexBody } from '../src/knowledge/views.ts';
import { destinationOf, type PanelRouter } from './fake-browser.ts';

/**
 * The notes with their format in the panel (SC-2026-028): the Markdown converter of `web/core/markdown.js`, the nodes
 * of `Markdown.js` (never HTML), the Obsidian views as links to the same list in Entradas, and the body of a note.
 */

const WEB = fileURLToPath(new URL('../web/', import.meta.url));

interface VNode {
  type: unknown;
  props: Record<string, unknown> & { children?: unknown };
}

type Block = { kind: string; [key: string]: unknown };
type Inline = { kind: string; text?: string; id?: string; label?: string; href?: string; children?: Inline[] };

interface MarkdownModule {
  parseMarkdown(text: string): Block[];
  parseInline(text: string): Inline[];
  safeHref(href: string): string | undefined;
}

async function webModule<T>(file: string): Promise<T> {
  return (await import(pathToFileURL(path.join(WEB, file)).href)) as T;
}

function nodesOf(node: unknown): VNode[] {
  if (Array.isArray(node)) return node.flatMap(nodesOf);
  if (!node || typeof node !== 'object' || !('props' in node)) return [];
  const vnode = node as VNode;
  return [vnode, ...nodesOf(vnode.props.children)];
}

function shownText(node: unknown): string {
  if (Array.isArray(node)) return node.map(shownText).join('');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return node && typeof node === 'object' && 'props' in node ? shownText((node as VNode).props.children) : '';
}

const ofType = (root: unknown, type: string) => nodesOf(root).filter((node) => node.type === type);

/** Where a link of a note goes in the panel: its click (SC-2026-043). */
async function goesTo(link: VNode | undefined): Promise<string | undefined> {
  return destinationOf(await webModule<PanelRouter>('core/router.js'), link);
}

async function render(text: string, known?: string[], viewLink?: (name: string) => string | undefined): Promise<VNode> {
  const { Markdown } = await webModule<{ Markdown(props: { text: string; known?: string[]; viewLink?: (name: string) => string | undefined }): VNode }>(
    'components/molecules/Markdown.js',
  );
  return Markdown({ text, known, viewLink });
}

test('una tabla, una lista anidada, un bloque de código y un enlace interno salen como sus nodos (SC-2026-028)', async () => {
  const table = await render('| Código | Detalle |\n|:--|--:|\n| `a|b` | **vence** el lunes |\n| solo una celda |');
  const [cells] = ofType(table, 'table');
  assert.ok(cells, 'una tabla');
  assert.deepEqual(ofType(cells, 'th').map(shownText), ['Código', 'Detalle']);
  assert.deepEqual(
    // The alignment goes in the table of the text (SC-2026-042: group-[&]/markdown-table:text-left).
    ofType(cells, 'th').map((node) => /(?:^|:)(text-(?:left|center|right))(?: |$)/.exec(String(node.props['class'] ?? ''))?.[1]),
    ['text-left', 'text-right'],
    'la alineación de cada columna, con clases: la política de contenido no deja poner estilos en línea',
  );
  const rows = ofType(cells, 'tr').slice(1);
  assert.deepEqual(
    rows.map((tr) => ofType(tr, 'td').map(shownText)),
    [
      ['a|b', 'vence el lunes'],
      ['solo una celda', ''],
    ],
    'una barra dentro de código no parte la celda, y a una fila corta se le completan las celdas',
  );
  assert.equal(shownText(ofType(cells, 'code')[0]), 'a|b');
  assert.equal(shownText(ofType(cells, 'strong')[0]), 'vence');

  const list = await render('- uno\n  - dos\n    3. tres\n    4. cuatro\n- cinco');
  const [outer] = ofType(list, 'ul');
  assert.ok(outer);
  assert.equal((outer.props.children as unknown[]).length, 2, 'dos ítems afuera');
  const [inner] = ofType(outer, 'ul').slice(1);
  assert.ok(inner, 'una lista dentro de un ítem');
  const [numbered] = ofType(inner, 'ol');
  assert.ok(numbered, 'y una numerada dentro de esa');
  assert.equal(numbered.props['start'], 3, 'empieza donde empieza la del texto');
  assert.deepEqual(ofType(numbered, 'li').map(shownText), ['tres', 'cuatro']);

  const code = await render('Antes:\n\n```php\n$saldos = [[datosSaldos]];\necho "<b>$total</b>";\n```');
  const [pre] = ofType(code, 'pre');
  assert.ok(pre);
  assert.equal(shownText(pre), '$saldos = [[datosSaldos]];\necho "<b>$total</b>";', 'el código, tal cual');
  assert.equal(ofType(pre, 'a').length + ofType(pre, 'b').length, 0, 'dentro del código nada se convierte');

  const links = await render('Ver [[FIX-ERP-1]], [[FIX-ERP-2|la otra]], [[FIX-ERP-3 nombre-del-archivo]] y [[un nombre libre]].', ['FIX-ERP-1', 'FIX-ERP-3']);
  const anchors = ofType(links, 'a');
  assert.deepEqual(
    await Promise.all(anchors.map(async (node) => [node.props['href'], shownText(node), await goesTo(node)])),
    [
      ['./', 'FIX-ERP-1', '/entradas/FIX-ERP-1'],
      ['./', 'FIX-ERP-3 nombre-del-archivo', '/entradas/FIX-ERP-3'],
    ],
    'un enlace interno lleva a la página de su entrada, también por el nombre del archivo, que empieza con el ID',
  );
  const brokenOnes = nodesOf(links).filter((node) => String(node.props['title'] ?? '').startsWith('No hay una entrada'));
  assert.equal(brokenOnes.length, 1, 'solo el que nombra un ID que no existe: un nombre libre no se marca');
  const [broken] = brokenOnes;
  assert.ok(broken, 'el enlace a una entrada que no existe se marca como roto');
  assert.equal(shownText(broken), 'la otra (enlace roto)', 'con su texto y, para el lector de pantalla, que está roto');
  assert.ok(shownText(links).includes('un nombre libre'), 'un enlace que no nombra un ID queda como su texto');
  const unchecked = await render('[[FIX-ERP-2|la otra]]');
  assert.equal(
    await goesTo(ofType(unchecked, 'a')[0]),
    '/entradas/FIX-ERP-2',
    'sin la lista de las que existen (una propuesta, la vista previa), ninguno se marca roto',
  );

  const heading = await render('# Título\n\n### Detalle');
  assert.deepEqual(
    nodesOf(heading)
      .filter((node) => typeof node.type === 'string' && /^h[1-6]$/.test(node.type))
      .map((node) => node.type),
    ['h2', 'h4'],
    'los títulos de la nota quedan un nivel debajo del título de la página',
  );
});

test('el HTML de una nota sale como texto; un enlace solo es enlace si va a http o https, en otra pestaña y sin referente (SC-2026-028)', async () => {
  const hostile = await render(
    [
      '<script>alert(1)</script>',
      '',
      'Una imagen <img src=x onerror=alert(1)> en el texto.',
      '',
      '[pulse aquí](javascript:alert(1)) y <javascript:alert(2)> y ![x](data:image/svg+xml,hola) y [vbs](vbscript:msgbox)',
      '',
      '<iframe src="/otra/pagina"></iframe>',
    ].join('\n'),
  );
  const text = shownText(hostile);
  for (const shown of ['<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '<iframe src="/otra/pagina"></iframe>', 'pulse aquí']) {
    assert.ok(text.includes(shown), `«${shown}» se ve como texto`);
  }
  assert.deepEqual(
    nodesOf(hostile)
      .map((node) => node.type)
      .filter((type) => ['script', 'img', 'iframe', 'a'].includes(String(type))),
    [],
    'ningún elemento sale del texto de la nota',
  );

  const web = await render(
    'Ver [la guía](https://intranet.example/guia_(v2)?a=1) y https://example.org/ruta. También <https://example.net/x> (o https://example.com/p_(1)).',
  );
  const anchors = ofType(web, 'a');
  assert.deepEqual(
    anchors.map((node) => [node.props['href'], shownText(node)]),
    [
      ['https://intranet.example/guia_(v2)?a=1', 'la guía'],
      ['https://example.org/ruta', 'https://example.org/ruta'],
      ['https://example.net/x', 'https://example.net/x'],
      ['https://example.com/p_(1)', 'https://example.com/p_(1)'],
    ],
    'el punto que cierra la oración no es parte de la dirección, ni el paréntesis que la encierra; los paréntesis de la dirección, sí',
  );
  assert.ok(!shownText(web).includes('<https://') && shownText(web).endsWith('p_(1)).'), 'los signos < y > de un enlace automático no se ven');
  for (const anchor of anchors) {
    assert.equal(anchor.props['target'], '_blank');
    assert.equal(anchor.props['rel'], 'noopener noreferrer');
  }
  const nested = await render('[ver https://a.example y [[FIX-ERP-1]]](https://b.example)', ['FIX-ERP-1']);
  assert.equal(ofType(nested, 'a').length, 1, 'un enlace nunca tiene otro adentro');

  const { safeHref } = await webModule<MarkdownModule>('core/markdown.js');
  assert.deepEqual(
    ['https://x.example', 'HTTP://X.EXAMPLE/a', ' javascript:alert(1)', 'data:text/html,x', 'mailto:a@b.c', '//x.example', 'https://'].map(safeHref),
    ['https://x.example/', 'http://x.example/a', undefined, undefined, undefined, undefined, undefined],
  );
});

test('las negritas, las cursivas y el código en línea, sin tocar los nombres con guion bajo ni lo escapado (SC-2026-028)', async () => {
  const { parseInline } = await webModule<MarkdownModule>('core/markdown.js');
  const kinds = (text: string) =>
    parseInline(text).map((part) =>
      part.kind === 'text' ? part.text : `${part.kind}:${(part.children ?? []).map((child) => child.text ?? child.kind).join('')}${part.text ?? ''}`,
    );
  assert.deepEqual(kinds('**fuerte** y *suave* y ~~tachado~~'), ['strong:fuerte', ' y ', 'em:suave', ' y ', 'del:tachado']);
  assert.deepEqual(kinds('la tabla cli_saldo_mensual y la columna __id__'), ['la tabla cli_saldo_mensual y la columna ', 'strong:id']);
  assert.deepEqual(
    kinds('la columna saldo_final_ queda igual'),
    ['la columna saldo_final_ queda igual'],
    'un guion bajo pegado a una palabra no abre una cursiva',
  );
  assert.deepEqual(kinds(String.raw`\*no es cursiva\* y \[[FIX-A-1]]`), ['*no es cursiva* y [[FIX-A-1]]']);
  assert.deepEqual(kinds('*a **b** c*'), ['em:a strong c'], 'una negrita dentro de una cursiva');
  assert.deepEqual(kinds('`` a ` b ``'), ['code:a ` b'], 'el código en línea con comillas invertidas adentro');
  assert.deepEqual(
    parseInline('primera\nsegunda').map((part) => part.kind),
    ['text', 'break', 'text'],
    'el salto de línea dentro de un párrafo se conserva, como en Obsidian',
  );
});

test('un texto lleno de marcas sin cerrar se convierte en tiempo lineal (SC-2026-028)', async () => {
  const { parseMarkdown } = await webModule<MarkdownModule>('core/markdown.js');
  const hostile = ['*a ', ' _a', '~~a ', '[a ', '[[a ', '![a ', '[a](<'].map((unit) => unit.repeat(20_000)).join('\n\n');
  const started = performance.now();
  const blocks = parseMarkdown(hostile);
  const elapsed = performance.now() - started;
  assert.equal(blocks.length, 7);
  assert.ok(elapsed < 2000, `${hostile.length} caracteres en ${Math.round(elapsed)} ms: cada marca no busca su cierre hasta el final`);
  const deep = `${'>'.repeat(5000)} hondo\n\n${'- '.repeat(5000)}hondo`;
  assert.doesNotThrow(() => parseMarkdown(deep), 'ni una cita ni una lista anidadas mil veces agotan la pila');
});

test('cada vista de Obsidian que escribe el servidor, y las de los índices viejos, sale como enlace a su lista en Entradas (SC-2026-028)', async () => {
  const { parseMarkdown } = await webModule<MarkdownModule>('core/markdown.js');
  const { viewPath } = await webModule<{ viewPath(name: string, note: { id: string; type: string; project?: string }): string | undefined }>(
    'core/note-views.js',
  );
  const viewsOf = (text: string) =>
    parseMarkdown(text)
      .filter((block) => block.kind === 'view')
      .map((block) => String(block['name']));

  const module = { id: 'MOD-ERP-CXC', type: 'modulo', project: 'ERP' };
  const moduleNote = Object.values(moduleViews('erp', 'Proyectos/erp/Modulos/cxc', module.id)).join('\n\n');
  const query = (to: string | undefined) => Object.fromEntries(new URL(`http://panel${String(to).replace('/entradas', '/')}`).searchParams);
  assert.deepEqual(
    viewsOf(moduleNote).map((name) => [name, query(viewPath(name, module))]),
    [
      ['Opciones', { proyecto: 'ERP', modulo: module.id, tipo: 'opcion' }],
      ['Cambios', { proyecto: 'ERP', modulo: module.id, tipo: 'fix,funcionalidad,opcion-nueva' }],
      ['Documentos', { proyecto: 'ERP', modulo: module.id, tipo: 'documento' }],
    ],
    'las de un módulo, con lo del módulo',
  );
  assert.ok(viewPath('Opciones', module)?.startsWith('/entradas?'), 'en Entradas');

  const index = { id: 'IDX-ERP', type: 'indice', project: 'ERP' };
  const indexViews = viewsOf(projectIndexBody('ERP', 'erp'));
  assert.deepEqual(indexViews, ['Módulos', 'Opciones', 'Cambios', 'Decisiones', 'Documentos', 'Conocimiento por verificar', 'Catálogo por aceptar']);
  assert.deepEqual(
    indexViews.map((name) => query(viewPath(name, index))),
    [
      { proyecto: 'ERP', tipo: 'modulo' },
      { proyecto: 'ERP', tipo: 'opcion' },
      { proyecto: 'ERP', tipo: 'fix,funcionalidad,opcion-nueva' },
      { proyecto: 'ERP', tipo: 'decision' },
      { proyecto: 'ERP', tipo: 'documento' },
      { proyecto: 'ERP', verificacion: 'pendiente', tipo: KNOWLEDGE_TYPES.join(',') },
      { proyecto: 'ERP', verificacion: 'pendiente', tipo: CATALOG_TYPES.join(',') },
    ],
    'las de un índice, con lo del proyecto',
  );
  assert.deepEqual(
    query(viewPath('Pendientes de verificación', index)),
    { proyecto: 'ERP', verificacion: 'pendiente' },
    'los índices viejos: todo lo pendiente',
  );
  assert.equal(viewPath('Contribuciones', index), undefined, 'una vista que el panel no reproduce');
  assert.equal(viewPath('constructor', index), undefined, 'un nombre cualquiera no encuentra nada heredado');
  assert.equal(viewPath('Opciones', { id: 'USR-ana', type: 'usuario' }), undefined, 'fuera de un proyecto, ninguna');

  const shown = await render(Object.values(moduleViews('erp', 'Proyectos/erp/Modulos/cxc', module.id))[0] ?? '', [], (name) => viewPath(name, module));
  const [link] = ofType(shown, 'a');
  assert.equal(link?.props['href'], './', 'la dirección no lleva la lista (SC-2026-043)');
  assert.equal(await goesTo(link), `/entradas?proyecto=ERP&modulo=${module.id}&tipo=opcion`);
  assert.ok(shownText(shown).includes('Vista de Obsidian «Opciones»'), 'dice qué vista era');
  assert.equal(ofType(shown, 'pre').length, 0, 'ya no se ve como código');
  const unknown = await render('```base\nviews:\n  - type: table\n    name: Contribuciones\n```', [], () => undefined);
  assert.ok(shownText(unknown).includes('que el panel no reproduce'));
});

test('los grupos de tipos de Entradas son los del servidor, y dejar afuera un grupo deja afuera cada uno de sus tipos (SC-2026-028)', async () => {
  const { TYPE_GROUPS, entriesPath } = await webModule<{
    TYPE_GROUPS: Array<{ value: string; label: string }>;
    entriesPath(filters: Record<string, string>, offset: number, types?: string[]): string;
  }>('core/entry-filters.js');
  assert.deepEqual(
    TYPE_GROUPS.map((group) => group.value.split(',')),
    [[...CHANGE_TYPES], [...KNOWLEDGE_TYPES], [...CATALOG_TYPES]],
  );
  const [changes] = TYPE_GROUPS;
  assert.ok(changes);
  const chosen = new URLSearchParams(entriesPath({ tipo: changes.value }, 0, [...ENTRY_TYPES]).split('?')[1]);
  assert.equal(chosen.get('tipo'), 'fix,funcionalidad,opcion-nueva');
  const leftOut = new URLSearchParams(entriesPath({ tipo: changes.value, excluir: '1' }, 0, [...ENTRY_TYPES]).split('?')[1]);
  assert.deepEqual(
    leftOut.get('tipo')?.split(','),
    ENTRY_TYPES.filter((type) => !CHANGE_TYPES.has(type)),
  );
});

test('el cuerpo de una nota: con formato o como está escrito, sin mandar a Obsidian; la vista previa al editar una sección (SC-2026-028)', async () => {
  const { EntryBody } = await webModule<{
    EntryBody(props: {
      body: string;
      truncated: boolean;
      raw: boolean;
      onRaw: (raw: boolean) => void;
      known: string[];
      viewLink: (name: string) => string | undefined;
    }): VNode;
  }>('components/organisms/EntryBody.js');
  const body = '## Detalle\n\nLa cartera **vence** a los 90 días.';
  const toggles: boolean[] = [];
  const formatted = EntryBody({ body, truncated: false, raw: false, onRaw: (raw) => toggles.push(raw), known: [], viewLink: () => undefined });
  assert.equal(ofType(formatted, 'h3').length, 1, 'con formato');
  assert.equal(ofType(formatted, 'pre').length, 0);
  const [toggle] = nodesOf(formatted).filter((node) => node.props['id'] === 'entrada-original');
  assert.ok(toggle, 'el interruptor «Ver el texto original»');
  assert.equal(toggle.props['label'], 'Ver el texto original');
  (toggle.props['onChange'] as (checked: boolean) => void)(true);
  assert.deepEqual(toggles, [true]);
  const raw = EntryBody({ body, truncated: false, raw: true, onRaw: () => {}, known: [], viewLink: () => undefined });
  assert.equal(shownText(ofType(raw, 'pre')[0]), body, 'el Markdown tal cual');
  const cut = EntryBody({ body, truncated: true, raw: false, onRaw: () => {}, known: [], viewLink: () => undefined });
  assert.match(shownText(cut), /supera el millón de caracteres/);

  const files = (await readdir(WEB, { recursive: true })).filter((file) => file.endsWith('.js'));
  for (const file of files) {
    const text = await readFile(path.join(WEB, file), 'utf8');
    assert.doesNotMatch(text, /ábrala en Obsidian|en Obsidian, en/i, `${file}: el panel no manda a Obsidian para leer`);
  }
  const section = await readFile(path.join(WEB, 'components/organisms/SectionForm.js'), 'utf8');
  assert.match(section, /Markdown\(\{ text: drafts\[chosen\] \?\? '' \}\)/, 'la vista previa muestra lo que se está escribiendo');
});

test('la propuesta muestra el contenido propuesto completo y con formato, debajo del diff, sin mandar al vault (SC-2026-028)', async () => {
  type Detail = {
    id: string;
    ruta: string;
    version: string;
    frontmatter: Record<string, unknown>;
    body: string;
    sections: string[];
    links: { out: string[]; in: string[] };
    truncated: boolean;
  };
  const { ProposedChange } = await webModule<{ ProposedChange(props: { proposal: Detail; target: Detail | undefined }): unknown }>(
    'components/organisms/ProposalDetails.js',
  );
  const proposal: Detail = {
    id: 'PRP-ERP-1',
    ruta: '_Propuestas/PRP-ERP-1.md',
    version: 'v1',
    frontmatter: { tipo_cambio: 'reemplazar_cuerpo', estado_propuesta: 'pendiente', entrada: '[[CON-ERP-1]]' },
    body: '## Motivo\n\nOrdenar el detalle.\n\n## Contenido propuesto\n\n````markdown\n## Detalle\n\n| Código | Plazo |\n|---|---|\n| CAR-1 | 90 días |\n````\n',
    sections: ['Motivo', 'Contenido propuesto'],
    links: { out: [], in: [] },
    truncated: false,
  };
  const target: Detail = { ...proposal, id: 'CON-ERP-1', frontmatter: { titulo: 'Plazos' }, body: '## Detalle\n\nAntes.\n' };
  const shown = ProposedChange({ proposal, target });
  assert.ok(shownText(shown).includes('Cómo queda'), 'con su título');
  assert.deepEqual(ofType(shown, 'td').map(shownText), ['CAR-1', '90 días'], 'el contenido propuesto, con su tabla');
  assert.ok(
    nodesOf(shown).some((node) => node.props['title'] === 'El contenido de la entrada, del actual al propuesto'),
    'y el diff, arriba',
  );
  const cut = ProposedChange({ proposal: { ...proposal, truncated: true }, target });
  assert.match(shownText(cut), /supera el millón de caracteres/);
  assert.doesNotMatch(shownText(cut), /Obsidian|antes de decidir/);
});

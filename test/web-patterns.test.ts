import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { CHANGE_STATES, DECISION_STATES } from '../src/knowledge/types.ts';

/**
 * SC-2026-039: the patterns the pages share. Every state the schema allows has a name and a tone (green stays for
 * what a reviewer verified); the way of an entry follows its state and its verdict; «Más acciones» answers the keys
 * of a menu; a table puts a quantity to the right. What needs the browser (opening the menu, the panel of a narrow
 * screen) is walked with Playwright.
 */

interface VNode {
  type: unknown;
  props: Record<string, unknown> & { children?: unknown };
}
type Tone = 'neutral' | 'info' | 'ok' | 'warn' | 'danger' | 'brand';
type Step = { key: string; label: string; state: 'done' | 'current' | 'todo'; tone?: Tone };

const WEB = new URL('../web/', import.meta.url);
const load = async <T>(file: string): Promise<T> => (await import(new URL(file, WEB).href)) as T;

function nodesOf(node: unknown): VNode[] {
  if (Array.isArray(node)) return node.flatMap(nodesOf);
  if (!node || typeof node !== 'object' || !('props' in node)) return [];
  const vnode = node as VNode;
  return [vnode, ...nodesOf(vnode.props.children)];
}

function expand(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(expand);
  if (!node || typeof node !== 'object' || !('props' in node)) return node;
  const vnode = node as VNode;
  if (typeof vnode.type === 'function') return expand((vnode.type as (props: unknown) => unknown)(vnode.props));
  return { ...vnode, props: { ...vnode.props, children: expand(vnode.props.children) } };
}

function shownText(node: unknown): string {
  if (Array.isArray(node)) return node.map(shownText).join('');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return node && typeof node === 'object' && 'props' in node ? shownText((node as VNode).props.children) : '';
}

/** Every `enum` of a state field in the schema of the frontmatter, wherever it is declared (`estado_cambio` in `$defs`). */
async function schemaStates(): Promise<Map<string, string[]>> {
  const schema = JSON.parse(await readFile(new URL('../policy/frontmatter.schema.json', import.meta.url), 'utf8')) as unknown;
  const found = new Map<string, string[]>();
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      const values = (value as { enum?: unknown })?.enum;
      const field = key === 'estadoCambio' ? 'estado_cambio' : key;
      if (['estado', 'estado_cambio', 'estado_decision', 'estado_proyecto'].includes(field) && Array.isArray(values)) {
        found.set(field, [...new Set([...(found.get(field) ?? []), ...values.map(String)])]);
      }
      walk(value);
    }
  };
  walk(schema);
  return found;
}

test('cada estado que admite el esquema tiene su nombre y su tono; el verde queda para lo verificado (SC-2026-039)', async () => {
  const { STATUS_LOOK, statusLook } = await load<{
    STATUS_LOOK: Record<string, { label: string; tone: Tone }>;
    statusLook(value: unknown): { label: string; tone: Tone } | undefined;
  }>('core/status.js');
  const states = await schemaStates();
  assert.deepEqual([...states.keys()].sort(), ['estado', 'estado_cambio', 'estado_decision', 'estado_proyecto']);
  assert.deepEqual(states.get('estado_cambio'), [...CHANGE_STATES]);
  assert.deepEqual(states.get('estado_decision'), [...DECISION_STATES]);
  const all = [...states.values()].flat();
  assert.deepEqual(
    all.filter((value) => !STATUS_LOOK[value]),
    [],
    'un estado nuevo del esquema necesita su nombre en el panel',
  );
  for (const [value, look] of Object.entries(STATUS_LOOK)) {
    assert.ok(all.includes(value), `${value} no es un estado del esquema`);
    assert.match(look.label, /^[A-ZÁÉÍÓÚ][a-záéíóúñ ]+$/, `${value}: un nombre que se lee, no el valor`);
    assert.notEqual(look.tone, 'ok', `${value}: el verde es solo de lo verificado`);
  }
  assert.deepEqual(
    [STATUS_LOOK['reportado']?.tone, STATUS_LOOK['en-analisis']?.tone, STATUS_LOOK['resuelto']?.tone, STATUS_LOOK['descartado']?.tone],
    ['danger', 'warn', 'info', 'neutral'],
  );
  assert.equal(STATUS_LOOK['en-analisis']?.label, 'En análisis');
  assert.deepEqual(statusLook('pausado'), { label: 'pausado', tone: 'neutral' }, 'uno que el panel no conoce muestra su palabra');
  assert.equal(statusLook(''), undefined);
  assert.equal(statusLook(undefined), undefined);

  const { StatusBadge } = await load<{ StatusBadge(props: { value: unknown }): unknown }>('components/atoms/StatusBadge.js');
  const badge = nodesOf(expand(StatusBadge({ value: 'en-analisis' })));
  assert.match(String(badge[0]?.props.class ?? ''), /(^| )bg-aviso-tenue( |$)/, 'en análisis espera: ámbar');
  assert.match(String(badge[0]?.props.class ?? ''), /(^| )text-aviso( |$)/, 'en análisis espera: ámbar');
  assert.equal(shownText(badge[0]), 'En análisis');
  assert.equal(badge.filter((node) => / rounded-full bg-current( |$)/.test(String(node.props.class ?? ''))).length, 1, 'un estado lleva punto y palabra');
  assert.equal(StatusBadge({ value: undefined }), '—');

  const { EntryTable } = await load<{ EntryTable(props: { entries: unknown[] }): VNode }>('components/organisms/EntryTable.js');
  const table = nodesOf(
    expand(
      EntryTable({ entries: [{ id: 'FIX-ERP-1', titulo: 'Cobro doble', tipo: 'fix', proyecto: 'ERP', estado: 'en-analisis', verificacion: 'pendiente' }] }),
    ),
  );
  const cells = table.filter((node) => node.type === 'td');
  assert.equal(shownText(cells[3]), 'En análisis', 'la tabla dice el estado con su nombre, no con el valor');
});

test('el recorrido de una entrada sigue su estado y su veredicto (SC-2026-039)', async () => {
  const { lifecycleSteps } = await load<{ lifecycleSteps(entry: Record<string, unknown>): Step[] | undefined }>('core/status.js');
  const way = (entry: Record<string, unknown>) => lifecycleSteps(entry)?.map((step) => `${step.key}:${step.state}${step.tone ? `:${step.tone}` : ''}`);

  assert.deepEqual(way({ estado_cambio: 'reportado' }), ['reportado:current', 'en-analisis:todo', 'resuelto:todo', 'verificado:todo']);
  assert.deepEqual(way({ estado_cambio: 'en-analisis', verificacion: 'pendiente' }), [
    'reportado:done',
    'en-analisis:current',
    'resuelto:todo',
    'verificado:todo',
  ]);
  assert.deepEqual(way({ estado_cambio: 'resuelto', verificacion: 'pendiente' }), [
    'reportado:done',
    'en-analisis:done',
    'resuelto:current',
    'verificado:todo',
  ]);
  assert.deepEqual(
    way({ estado_cambio: 'resuelto', verificacion: 'verificado' }),
    ['reportado:done', 'en-analisis:done', 'resuelto:done', 'verificado:current:ok'],
    'el sello verde, al final',
  );
  assert.deepEqual(way({ estado_cambio: 'resuelto', verificacion: 'devuelta' }), [
    'reportado:done',
    'en-analisis:done',
    'resuelto:done',
    'devuelta:current:danger',
  ]);
  assert.deepEqual(
    way({ estado_cambio: 'en-analisis', verificacion: 'verificado' }),
    ['reportado:done', 'en-analisis:current', 'resuelto:todo', 'verificado:todo'],
    'la verificación cuenta solo sobre lo resuelto',
  );
  assert.deepEqual(way({ estado_cambio: 'descartado' }), ['reportado:done', 'descartado:current:neutral']);
  assert.deepEqual(way({ estado_decision: 'propuesta' }), ['propuesta:current', 'aceptada:todo']);
  assert.deepEqual(way({ estado_decision: 'aceptada' }), ['propuesta:done', 'aceptada:current:info']);
  assert.deepEqual(way({ estado_decision: 'rechazada' }), ['propuesta:done', 'rechazada:current:neutral']);
  assert.equal(way({ estado: 'vigente', verificacion: 'verificado' }), undefined, 'un conocimiento no tiene recorrido');
  assert.equal(way({ estado_cambio: 'pausado' }), undefined);

  const { LifecycleTrail } = await load<{ LifecycleTrail(props: { steps: Step[] | undefined }): VNode | null }>('components/molecules/LifecycleTrail.js');
  assert.equal(LifecycleTrail({ steps: undefined }), null);
  const trail = LifecycleTrail({ steps: lifecycleSteps({ estado_cambio: 'resuelto', verificacion: 'verificado' }) });
  assert.deepEqual([trail?.type, trail?.props['aria-label']], ['ol', 'Recorrido del estado']);
  const items = nodesOf(trail).filter((node) => node.type === 'li');
  assert.deepEqual(
    items.map((item) => [shownText(item), item.props['aria-current']]),
    [
      ['Reportado (hecho)', undefined],
      ['En análisis (hecho)', undefined],
      ['Resuelto (hecho)', undefined],
      ['Verificado (actual)', 'step'],
    ],
    'lo que es cada paso también se dice con palabras',
  );
  assert.match(String(items[3]?.props.class), /(^| )font-semibold text-ok( |$)/, 'el paso actual dice su tono: verificado, en verde');
  // The mark of the step the entry is on takes the tone of that step (SC-2026-042: by its group, the step itself).
  const mark = String(nodesOf(items[3]).find((node) => node.props['aria-hidden'] === 'true')?.props.class);
  for (const look of ['bg-ok', 'border-ok', 'w-4', 'h-4']) {
    assert.ok(mark.split(' ').includes(`group-[[aria-current=step]]/trail-step-ok:${look}`), `y su marca es el sello verde, más grande: ${look}`);
  }
});

test('«Más acciones» responde al teclado de un menú: flechas que dan la vuelta, Inicio, Fin, Escape y Tab (SC-2026-039)', async () => {
  const { menuKey } = await load<{ menuKey(key: string, index: number, length: number): unknown }>('core/menu.js');
  assert.deepEqual(menuKey('ArrowDown', 0, 3), { kind: 'move', index: 1 });
  assert.deepEqual(menuKey('ArrowDown', 2, 3), { kind: 'move', index: 0 }, 'del último vuelve al primero');
  assert.deepEqual(menuKey('ArrowUp', 0, 3), { kind: 'move', index: 2 }, 'del primero va al último');
  assert.deepEqual(menuKey('ArrowUp', -1, 3), { kind: 'move', index: 1 }, 'sin foco en un ítem, la flecha arriba va al anteúltimo');
  assert.deepEqual(menuKey('Home', 2, 3), { kind: 'move', index: 0 });
  assert.deepEqual(menuKey('End', 0, 3), { kind: 'move', index: 2 });
  assert.deepEqual(menuKey('Escape', 1, 3), { kind: 'close', refocus: true }, 'Escape devuelve el foco al botón');
  assert.deepEqual(menuKey('Tab', 1, 3), { kind: 'close', refocus: false }, 'Tab deja seguir al foco');
  assert.equal(menuKey('Enter', 1, 3), undefined, 'Enter lo hace el ítem mismo');
  assert.equal(menuKey('ArrowDown', -1, 0), undefined);
  assert.deepEqual(menuKey('Escape', -1, 0), { kind: 'close', refocus: true });
});

test('una tabla pone las cantidades a la derecha (SC-2026-039)', async () => {
  type Column = { key: string; label: string; render: (row: { n: number }) => unknown; nowrap?: boolean; numeric?: boolean };
  const { DataTable } = await load<{
    DataTable(props: { caption: string; columns: Column[]; rows: Array<{ n: number }>; rowKey: (row: { n: number }) => string; empty: string }): VNode;
  }>('components/organisms/DataTable.js');
  const table = DataTable({
    caption: 'Usuarios',
    columns: [
      { key: 'nombre', label: 'Nombre', render: () => 'Jefa' },
      { key: 'fecha', label: 'Vence', nowrap: true, render: () => '14 ene 2027' },
      { key: 'entradas', label: 'Entradas (30 días)', nowrap: true, numeric: true, render: (row) => row.n },
    ],
    rows: [{ n: 12 }],
    rowKey: (row) => String(row.n),
    empty: 'Sin usuarios.',
  });
  const cells = nodesOf(table).filter((node) => node.type === 'th' || node.type === 'td');
  // Inside its table (SC-2026-042: the group of the table, as heavy as the rule of its cells), a quantity goes right.
  const look = (cell: VNode) => {
    const classes = String(cell.props.class ?? '').split(' ');
    return [classes.includes('whitespace-nowrap') ? 'nowrap' : '', classes.some((one) => one.endsWith('/table:text-end')) ? 'end' : '']
      .filter(Boolean)
      .join(' ');
  };
  assert.deepEqual(cells.map(look), ['', 'nowrap', 'nowrap end', '', 'nowrap', 'nowrap end']);
});

test('una entrada se lee sin repetir su título y con las secciones vacías juntas en una línea (SC-2026-039)', async () => {
  const { readingBody, PLACEHOLDER } = await load<{ readingBody(body: string, title: string): { text: string; empty: string[] }; PLACEHOLDER: string }>(
    'core/reading.js',
  );
  const { PLACEHOLDER: SERVER_PLACEHOLDER } = await import('../src/knowledge/note.ts');
  assert.equal(PLACEHOLDER, SERVER_PLACEHOLDER, 'la misma marca que escribe el servidor');
  const body = [
    '# Cobro doble',
    '',
    '## Problema',
    'Se registraba dos veces.',
    '',
    '## Causa raíz',
    '_Pendiente._',
    '',
    '## Pruebas',
    '',
    '## Solución aplicada',
    '```',
    '## no es una sección',
    '```',
  ].join('\n');
  const reading = readingBody(body, 'Cobro doble');
  assert.deepEqual(reading.empty, ['Causa raíz', 'Pruebas']);
  assert.ok(!reading.text.includes('# Cobro doble'), 'el título ya es el de la página');
  assert.ok(reading.text.startsWith('## Problema'));
  assert.ok(reading.text.includes('## no es una sección'), 'dentro de un bloque de código no hay secciones');
  assert.ok(reading.text.includes('## Solución aplicada'));
  assert.equal(readingBody('# Otro título\n\nTexto', 'Cobro doble').text, '# Otro título\n\nTexto', 'un título distinto se queda');
  assert.deepEqual(readingBody('', 'Cobro doble'), { text: '', empty: [] });
  assert.deepEqual(
    readingBody('## Ejemplo\n```\n## Interna', 'Cobro doble').empty,
    [],
    'un bloque de código sin cerrar sigue hasta el final: lo que parece una sección adentro es código, y no se esconde',
  );
});

test('en Inicio, el número de cada tarea encabeza su fila (SC-2026-039)', async () => {
  const { countFirst } = await load<{ countFirst(task: { key: string; count: number; text: string; action: string }): { count?: string; rest: string } }>(
    'components/organisms/AttentionList.js',
  );
  assert.deepEqual(countFirst({ key: 'conocimiento', count: 4, text: '4 entradas de conocimiento esperan verificación', action: 'Verificar' }), {
    count: '4',
    rest: 'entradas de conocimiento esperan verificación',
  });
  assert.deepEqual(countFirst({ key: 'vault', count: 2, text: 'El vault tiene 2 problemas', action: 'Ver' }), { rest: 'El vault tiene 2 problemas' });
  assert.deepEqual(countFirst({ key: 'x', count: 1, text: '12 cosas', action: 'Ver' }), { rest: '12 cosas' }, 'el número tiene que ser el suyo');
});

test('una entrada tiene una sola acción principal; lo raro o lo que la quita va en «Más acciones», y ninguna se pierde (SC-2026-039)', async () => {
  type Plan = { main?: string; beside: string[]; more: string[] };
  const { entryActionPlan } = await load<{
    entryActionPlan(entry: { editable: boolean; editsSections: boolean; proposes: boolean; proposesFields: boolean; retires: boolean; admin: boolean }): Plan;
  }>('core/entry-actions.js');
  const all = { editable: true, editsSections: true, proposes: true, proposesFields: true, retires: true, admin: true };
  assert.deepEqual(entryActionPlan(all), {
    main: 'secciones',
    beside: ['proponer', 'proponer-campos', 'campos'],
    more: ['validar', 'auditoria', 'retirar'],
  });
  assert.deepEqual(entryActionPlan({ ...all, editsSections: false }).main, 'campos', 'sin secciones que editar, la principal es editar los campos');
  assert.ok(!entryActionPlan({ ...all, editsSections: false }).beside.includes('campos'), 'y no se repite al lado');
  assert.deepEqual(
    entryActionPlan({ editable: false, editsSections: false, proposes: false, proposesFields: false, retires: false, admin: false }),
    { beside: [], more: ['validar'] },
    'una nota que el panel no edita no tiene principal; validar siempre está',
  );
  assert.deepEqual(entryActionPlan({ ...all, admin: false, retires: false }).more, ['validar'], 'la auditoría es del administrador');
  for (const entry of [all, { ...all, editsSections: false }, { ...all, proposes: false, proposesFields: false }]) {
    const plan = entryActionPlan(entry);
    const placed = [plan.main, ...plan.beside, ...plan.more].filter(Boolean);
    assert.equal(new Set(placed).size, placed.length, 'cada acción en un solo lugar');
  }
});

test('el texto que sigue en la línea de abajo no pierde su espacio: htm quita el blanco que lleva un salto de línea', async () => {
  const { RecentSessions } = await load<{ RecentSessions(props: { sessions: object[] }): unknown }>('components/organisms/RecentSessions.js');
  const shown = shownText(RecentSessions({ sessions: [{ usuario: 'ana', rol: 'admin', direccion: '127.0.0.1', desde: '2026-12-17T10:28:00Z' }] }));
  assert.match(shown, /desde 127\.0\.0\.1/, 'la dirección va separada de «desde»');

  // A word at the end of a line and an inline element or a value at the start of the next one end up glued together:
  // the space goes on the first line, as `${' '}`.
  const inlineStart = /^\s*(<(code|strong|em|span|a|kbd|abbr|time)\b|<\$\{[A-Z]\w*\}|\$\{)/;
  const textEnd = /[\p{L}\p{N},:;»)]$/u;
  const files = (await readdir(WEB, { recursive: true })).filter((file) => file.endsWith('.js'));
  const glued: string[] = [];
  for (const file of files) {
    const lines = (await readFile(new URL(file.replaceAll('\\', '/'), WEB), 'utf8')).split(/\r?\n/);
    lines.forEach((line, index) => {
      const next = lines[index + 1];
      const code = line.trim();
      if (next === undefined || /^(\/\/|\*|\/\*|import |export |const |let |return |if |for )/.test(code)) return;
      if (textEnd.test(line.trimEnd()) && inlineStart.test(next)) {
        glued.push(`${file}:${index + 1}`);
      }
    });
  }
  assert.deepEqual(glued, []);
});

test('el panel no lee ni escribe la página en la dirección: location.hash solo en el ruteo y ningún href con #/ (SC-2026-043)', async () => {
  const files = (await readdir(WEB, { recursive: true })).map((file) => file.replaceAll('\\', '/')).filter((file) => file.endsWith('.js'));
  assert.ok(files.length > 100, 'recorre todo web/');
  const hash: string[] = [];
  const hrefs: string[] = [];
  const unrouted: string[] = [];
  let links = 0;
  for (const file of files) {
    const text = await readFile(new URL(file, WEB), 'utf8');
    if (file !== 'core/router.js' && text.includes('location.hash')) hash.push(file);
    if (/href=(\$\{\s*`#|"#\/|'#\/)/.test(text)) hrefs.push(file);
    // A link of the panel (the menu, the trail, «Más acciones», the search…) goes to its page with its own click;
    // «Saltar al contenido» stays on the page and takes the focus to its title (SC-2026-042, step F).
    for (const match of text.matchAll(/href=\$\{PANEL_HREF\}/g)) {
      links++;
      if (!/linkTo\(|\bgo\(|skipToContent\}/.test(text.slice(match.index, match.index + 400)))
        unrouted.push(`${file}:${text.slice(0, match.index).split('\n').length}`);
    }
  }
  assert.deepEqual(hash, [], 'nadie fuera del ruteo mira la dirección');
  assert.deepEqual(hrefs, [], 'ningún enlace pone la página en la dirección');
  assert.ok(links >= 10, `los enlaces del panel: ${links}`);
  assert.deepEqual(unrouted, [], 'todo enlace del panel va a su página con su clic');
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

/**
 * SC-2026-042, step E: the distribution of the panel. Inicio without a gap between blocks, without a tile left alone and
 * with the server in one line (D1 to D3); the filters of Entradas and Verificación in a bar, the rest under «Más
 * filtros» (D4); Salud with only what found something whole (D5); the figures of Indicadores never narrower than their
 * text (D6); Grafos in tabs (D7); every part of Servidor in a card (D8); a disabled button that still reads as one (D9).
 */
const WEB = new URL('../web/', import.meta.url);
const load = async <T>(file: string): Promise<T> => (await import(new URL(file, WEB).href)) as T;
const source = (file: string) => readFile(new URL(file, WEB), 'utf8');

type VNode = { type: unknown; props: Record<string, unknown> & { children?: unknown } };
function nodesOf(node: unknown): VNode[] {
  if (Array.isArray(node)) return node.flatMap(nodesOf);
  if (!node || typeof node !== 'object' || !('props' in node)) return [];
  const vnode = node as VNode;
  return [vnode, ...nodesOf(vnode.props.children)];
}
function textOf(node: unknown): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (!node || typeof node !== 'object' || !('props' in node)) return '';
  return textOf((node as VNode).props.children);
}

/** A report of a vault where nothing is wrong. */
const CLEAN = {
  entradas: 19,
  enlaces_rotos: [],
  ids_duplicados: [],
  contenido_duplicado: [],
  metadatos: [],
  adjuntos_sin_ficha: [],
  documentos_sin_archivo: [],
  documentos_modificados: [],
  problemas_de_carga: [],
  pendientes_de_verificacion: 0,
  propuestas_pendientes: [],
  resueltos_sin_evidencia: [],
  resueltos_sin_verificar: [],
  cambios_estancados: [],
  grafos_desactualizados: [],
  calculado_en: '2026-12-24T09:15:00.000Z',
  servidor: { problemas: [], avisos: [] },
};

test('Salud muestra entero solo lo que encontró algo; lo que está en cero va junto en «Todo en orden», y un grupo vacío no aparece (SC-2026-042, D5)', async () => {
  type Check = { key: string; label: string; kind: string; count: number; findings: unknown[] };
  const { healthChecks, splitChecks } = await load<{
    healthChecks(report: unknown): Check[];
    splitChecks(checks: Check[]): { found: Check[]; clean: Check[] };
  }>('core/health.js');
  const check = (key: string, count: number, findings: unknown[] = []) => ({ key, label: key, kind: 'problem', count, findings });
  const split = splitChecks([check('a', 0), check('b', 2, [{ detail: 'x' }]), check('c', 3), check('d', 0)]);
  assert.deepEqual(
    [split.found.map((one) => one.key), split.clean.map((one) => one.key)],
    [
      ['b', 'c'],
      ['a', 'd'],
    ],
    'un número sin hallazgos que listar (las entradas por verificar) también encontró algo',
  );

  const { HealthReport } = await load<{ HealthReport(props: { report: unknown }): unknown }>('components/organisms/HealthReport.js');
  const { HealthCheckResult } = await load<{ HealthCheckResult: unknown }>('components/molecules/HealthCheckResult.js');
  const { QuietChecks } = await load<{ QuietChecks: unknown }>('components/organisms/AttentionList.js');
  const shown = (report: unknown) => {
    const nodes = nodesOf(HealthReport({ report }));
    const quiet = nodes.find((node) => node.type === QuietChecks);
    return {
      whole: nodes.filter((node) => node.type === HealthCheckResult).map((node) => (node.props['check'] as Check).key),
      groups: nodes.filter((node) => node.type === 'section').map((node) => node.props['aria-labelledby']),
      quiet: ((quiet?.props['checks'] as Array<{ text: string }> | undefined) ?? []).map((one) => one.text),
      quietId: quiet?.props['id'],
    };
  };
  const all = healthChecks(CLEAN);
  const clean = shown(CLEAN);
  assert.deepEqual([clean.whole, clean.groups], [[], []], 'con todo en cero, ninguna tarjeta ni grupo');
  assert.deepEqual(
    clean.quiet,
    all.map((one) => one.label),
    'cada comprobación, por su nombre, en la lista corta',
  );
  assert.equal(clean.quietId, 'salud-en-orden', 'con su propio id: el de Inicio es otro');

  const some = shown({ ...CLEAN, enlaces_rotos: [{ id: 'FIX-ERP-1', enlaces: ['NO-EXISTE'] }], pendientes_de_verificacion: 3 });
  assert.deepEqual(some.whole, ['enlaces_rotos', 'pendientes_de_verificacion']);
  assert.deepEqual(some.groups, ['salud-problem', 'salud-pending'], 'los avisos, sin nada, no aparecen');
  assert.equal(some.quiet.length, all.length - 2);
  assert.ok(!some.quiet.includes(all.find((one) => one.key === 'enlaces_rotos')?.label ?? ''));
});

test('Grafos va en pestañas como Servidor: el revisor ve los grafos y el constructor; quien administra el servidor, también las credenciales, y un enlace abre la suya (SC-2026-042, D7)', async () => {
  const { graphTabs } = await load<{ graphTabs(wholeServer: boolean, requested?: string): { tabs: Array<{ key: string }>; opening: string } }>(
    'core/graphs.js',
  );
  const keys = (wholeServer: boolean) => graphTabs(wholeServer).tabs.map((tab) => tab.key);
  // SC-2026-065 adds «Impacto», between the graphs and the builder.
  assert.deepEqual(keys(false), ['grafos', 'impacto', 'constructor']);
  assert.deepEqual(keys(true), ['grafos', 'impacto', 'constructor', 'credenciales']);
  assert.equal(graphTabs(true).opening, 'grafos');
  assert.equal(graphTabs(true, 'credenciales').opening, 'credenciales');
  assert.equal(graphTabs(false, 'credenciales').opening, 'grafos', 'una pestaña que no tiene abre los grafos');
  assert.equal(graphTabs(true, 'otra').opening, 'grafos');
});

test('Entradas filtra desde una barra; lo demás espera cerrado en «Más filtros», que se abre si la lista llega filtrada por algo de ahí (SC-2026-042, D4)', async () => {
  const { moreFiltersSet, NO_FILTERS } = await load<{ moreFiltersSet(filters: Record<string, string>): boolean; NO_FILTERS: Record<string, string> }>(
    'core/entry-filters.js',
  );
  assert.equal(moreFiltersSet(NO_FILTERS), false);
  assert.equal(moreFiltersSet({ ...NO_FILTERS, q: 'cobro', proyecto: 'ERP', tipo: 'fix', estado: 'resuelto' }), false, 'lo de la barra no la abre');
  for (const key of ['modulo', 'excluir', 'familia', 'verificacion', 'etiqueta', 'desde', 'orden'])
    assert.equal(moreFiltersSet({ ...NO_FILTERS, [key]: 'x' }), true, `${key} la abre`);

  // The bar is the text, the project, the type and the state; the module goes with the rest.
  const entries = await source('pages/EntriesPage.js');
  const bar = entries.slice(entries.indexOf('role="search"'), entries.indexOf('<summary>Más filtros'));
  assert.deepEqual(
    [...bar.matchAll(/<\$\{Field\} id="entradas-(\w+)"/g)].map((m) => m[1]),
    ['q', 'proyecto', 'tipo', 'estado'],
  );
  const verification = await source('pages/VerificationPage.js');
  const queue = verification.slice(verification.indexOf('Filtrar el conocimiento'), verification.indexOf('<summary>Más filtros'));
  assert.deepEqual(
    [...queue.matchAll(/<\$\{Field\} id="verificacion-(\w+)"/g)].map((m) => m[1]),
    // SC-2026-062: the order of the queue (by priority or the oldest first) is a control of the queue itself.
    ['proyecto', 'tipo', 'orden', 'estado'],
  );
});

test('Inicio dice el servidor en una línea con su enlace a Servidor, que tiene ahora el vault con «Sincronizar» y «Recargar» (SC-2026-042, D3)', async () => {
  const { ServerLine } = await load<{ ServerLine(props: { report: unknown; toServer: boolean }): VNode }>('components/molecules/ServerLine.js');
  const { Link } = await load<{ Link: unknown }>('components/atoms/Link.js');
  const report = {
    iniciado: '2026-12-24T14:12:00.000Z',
    codigo: { kb_mcp: '0.1.0', carpeta: 'C:\\kb\\kb-mcp', commit: 'e80c0a0aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', rama: 'main', sin_confirmar: 0 },
  };
  const line = ServerLine({ report, toServer: true });
  assert.match(textOf(line), /^\s*Servidor en marcha desde el .+, con kb-mcp 0\.1\.0, commit e80c0a0 \(rama main\)\./);
  assert.deepEqual(
    nodesOf(line)
      .filter((node) => node.type === Link)
      .map((node) => node.props['to']),
    ['/servidor'],
  );
  assert.equal(nodesOf(ServerLine({ report, toServer: false })).filter((node) => node.type === Link).length, 0, 'sin Servidor, sin enlace');
  assert.match(
    textOf(ServerLine({ report: { iniciado: report.iniciado }, toServer: false })),
    /desde el [^,]+, \d+:\d+\./,
    'un servidor anterior no dice su código',
  );

  const { VaultMaintenance } = await load<{ VaultMaintenance(props: Record<string, unknown>): VNode }>('components/organisms/VaultMaintenance.js');
  const { Button } = await load<{ Button: unknown }>('components/atoms/Button.js');
  const clicked: string[] = [];
  const buttons = (props: Record<string, unknown>) =>
    nodesOf(
      VaultMaintenance({
        report: { vault_dir: 'C:\\kb\\vault', served_commit: 'abc', ultima_sincronizacion: report.iniciado, ...report },
        syncing: false,
        reloading: false,
        onSync: () => clicked.push('sync'),
        onReload: () => clicked.push('reload'),
        ...props,
      }),
    ).filter((node) => node.type === Button);
  const idle = buttons({});
  assert.deepEqual(
    idle.map((node) => [textOf(node.props.children), node.props['disabled']]),
    [
      ['Sincronizar', false],
      ['Recargar', false],
    ],
  );
  for (const node of idle) (node.props['onClick'] as () => void)();
  assert.deepEqual(clicked, ['sync', 'reload']);
  assert.deepEqual(
    buttons({ syncing: true }).map((node) => [node.props['busy'], node.props['disabled']]),
    [
      [true, false],
      [false, true],
    ],
    'una espera a la otra',
  );
  assert.ok(
    buttons({ disabled: true }).every((node) => node.props['disabled'] === true),
    'las dos esperan mientras el servidor reinicia',
  );

  const home = await source('pages/DashboardPage.js');
  assert.ok(!/VaultMaintenance|Recargar|Carpeta del vault/.test(home), 'el bloque del servidor ya no está en Inicio');
  assert.match(await source('pages/ServerPage.js'), /<\$\{VaultMaintenance\}/);
});

test('Inicio no deja huecos ni fichas solas: dos columnas sin nada debajo, y las fichas de grafos una bajo la otra (SC-2026-042, D1 y D2)', async () => {
  const home = await source('pages/DashboardPage.js');
  const body = home.slice(home.indexOf('{VaultOverview} report'));
  assert.equal(
    (body.match(/@min-\[50rem\]:\[grid-template-columns:minmax\(0,_1\.9fr\)_minmax\(0,_1fr\)\]/g) ?? []).length,
    1,
    'una sola franja de dos columnas',
  );
  assert.match(body, /<\/div>\s*<\/div>\s*<\/\/>`;\s*}\s*$/, 'y nada después de ella');
  const tiles = await source('components/organisms/GraphTiles.js');
  assert.ok(!/grid-template-columns|grid-cols-[2-9]/.test(tiles), 'las fichas de grafos, en una sola columna');
});

test('las cifras de Indicadores nunca quedan más angostas que su texto: la etiqueta cede el lugar (SC-2026-042, D6)', async () => {
  const { KeyValueList } = await load<{ KeyValueList(props: { items: unknown[]; figures?: boolean }): VNode }>('components/molecules/KeyValueList.js');
  const columns = (figures: boolean) => /\[grid-template-columns:[^\]]+\]/.exec(String(KeyValueList({ items: [], figures }).props['class']))?.[0];
  assert.equal(columns(false), '[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]', 'el resto del panel, como estaba');
  assert.equal(columns(true), '[grid-template-columns:minmax(6.5rem,_1fr)_auto]');
  assert.match(await source('components/organisms/IndicatorsToday.js'), /<\$\{KeyValueList\} items=\$\{items\} figures \/>/);
});

test('cada parte de Servidor va en una tarjeta, y un botón principal deshabilitado se sigue leyendo como botón (SC-2026-042, D8 y D9)', async () => {
  const card = /(^| )p-4 border rounded-xl border-linea\/70 bg-superficie( |$)/;
  for (const file of [
    'components/organisms/ServerStatus.js',
    'pages/ServerPage.js',
    'components/organisms/ConfigKeys.js',
    'components/organisms/BackupBox.js',
  ]) {
    const text = await source(file);
    for (const m of text.matchAll(/<section[^>]*class="([^"]*)"/g)) assert.match(m[1] ?? '', card, `${file}: una sección sin tarjeta`);
  }
  const { Button } = await load<{ Button(props: { disabled?: boolean; children: string }): VNode }>('components/atoms/Button.js');
  const looks = String(Button({ disabled: true, children: 'Ingresar' }).props['class']);
  assert.ok(!/disabled:opacity-/.test(looks), 'no un color lavado');
  assert.match(looks, /(^| )disabled:bg-hundido( |$)/);
  assert.match(looks, /(^| )disabled:border-control\/45( |$)/);
});

test('a 1024 px un nombre de archivo no se parte en medio de una palabra, y las migas muestran la página de arriba y la actual sin cortarla (SC-2026-042, criterio 9)', async () => {
  for (const file of ['components/organisms/DocumentTable.js', 'components/organisms/DocumentVersions.js']) {
    const cell = /key: 'archivo'[^\n]*<span class="([^"]*)">/.exec(await source(file))?.[1] ?? '';
    assert.equal(cell, 'inline-block min-w-36 wrap-anywhere', `${file}: el archivo con un ancho mínimo, como la referencia de Auditoría`);
  }
  const shell = await source('components/templates/AppShell.js');
  const bars = [...shell.matchAll(/class="(flex-1 min-w-0 max-\[59\.99rem\][^"]*)"/g)].map((m) => m[1] ?? '');
  assert.equal(bars.length, 2, 'las migas y su lugar vacío, con la misma clase');
  for (const bar of bars) {
    assert.match(bar, /(^| )max-\[79\.99rem\]:\[&_li:not\(:nth-last-child\(-n\+2\)\)\]:hidden( |$)/, 'hasta 80rem, solo las dos últimas');
    assert.match(bar, /(^| )max-\[79\.99rem\]:\[&_li:nth-last-child\(2\)::before\]:hidden( |$)/, 'sin la barra delante de la primera que queda');
    assert.match(bar, /(^| )max-\[59\.99rem\]:\[&_li:not\(:last-child\)\]:hidden( |$)/, 'debajo de 60rem, solo la actual, como estaba');
  }
});

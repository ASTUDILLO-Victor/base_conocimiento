import assert from 'node:assert/strict';
import test from 'node:test';
import { destinationOf, type PanelRouter } from './fake-browser.ts';

/**
 * SC-2026-039: the frame of the panel. The navigation is the same beside the page and inside the menu panel of a
 * narrow screen, with ids of its own in each; the theme is three buttons with an icon, the one in force pressed.
 * The panel itself (the breakpoint, Escape, the backdrop, the focus back on «Menú») is walked with Playwright.
 */

interface VNode {
  type: unknown;
  props: Record<string, unknown> & { children?: unknown };
}

const WEB = new URL('../web/', import.meta.url);
const load = async <T>(file: string): Promise<T> => (await import(new URL(file, WEB).href)) as T;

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

/** The component a node renders, called as Preact would (the shell's parts have no hooks). */
function expand(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(expand);
  if (!node || typeof node !== 'object' || !('props' in node)) return node;
  const vnode = node as VNode;
  if (typeof vnode.type === 'function') return expand((vnode.type as (props: unknown) => unknown)(vnode.props));
  return { ...vnode, props: { ...vnode.props, children: expand(vnode.props.children) } };
}

type NavProps = {
  idPrefix: string;
  groups: Array<{ group?: string; items: Array<{ path: string; label: string; icon?: string }> }>;
  counts?: Record<string, { value: number; second?: number; text: string }>;
  isCurrent: (path: string) => boolean;
  userName: string;
  userId: string;
  roleName: string;
  onSignOut: () => void;
  onAccount?: () => void;
  onClose?: () => void;
  folded?: boolean;
  onFold?: () => void;
  pinned?: Array<{ codigo: string; titulo: string; familia?: string }>;
};

test('el menú lateral es el mismo al costado y en el panel de una pantalla angosta, con sus ids propios (SC-2026-039)', async () => {
  const { SideNav } = await load<{ SideNav(props: NavProps): VNode }>('components/organisms/SideNav.js');
  const props: NavProps = {
    idPrefix: 'nav',
    groups: [
      { items: [{ path: '/', label: 'Inicio', icon: 'inicio' }] },
      { group: 'Revisión', items: [{ path: '/verificacion', label: 'Verificación', icon: 'verificacion' }] },
    ],
    counts: { '/verificacion': { value: 4, second: 3, text: '4 por verificar y 3 del catálogo' } },
    isCurrent: (path) => path === '/verificacion',
    userName: 'Jefa de Sistemas',
    userId: 'jefa',
    roleName: 'Administrador',
    onSignOut: () => {},
  };
  let closed = 0;
  const side = nodesOf(expand(SideNav(props)));
  const panel = nodesOf(expand(SideNav({ ...props, idPrefix: 'menu', onClose: () => closed++ })));

  const ids = (nodes: VNode[]) => nodes.map((node) => node.props.id).filter(Boolean);
  assert.deepEqual(ids(side), ['nav-grupo-1']);
  assert.deepEqual(ids(panel), ['menu-grupo-1'], 'el panel no repite los ids de la barra');
  assert.equal(panel.find((node) => node.props['aria-labelledby'])?.props['aria-labelledby'], 'menu-grupo-1');

  const close = (nodes: VNode[]) => nodes.find((node) => node.props['aria-label'] === 'Cerrar el menú');
  assert.equal(close(side), undefined, 'al costado no hay nada que cerrar');
  const closeButton = close(panel);
  assert.ok(closeButton, 'en el panel, «Cerrar el menú»');
  (closeButton.props.onClick as () => void)();
  assert.equal(closed, 1);

  const link = side.find((node) => node.type === 'a' && shownText(node).startsWith('Verificación'));
  assert.equal(link?.props.href, './', 'el enlace no lleva la página en la dirección (SC-2026-043)');
  assert.equal(destinationOf(await load<PanelRouter>('core/router.js'), link), '/verificacion', 'un clic, o Enter, abre la página');
  assert.deepEqual([link?.props['aria-current'], link?.props['aria-label']], ['page', 'Verificación, 4 por verificar y 3 del catálogo']);
  assert.ok(shownText(expand(SideNav(props))).includes('Administrador, jefa'));
  const named = (nodes: VNode[]) => nodes.filter((node) => node.type === 'button').map((node) => String(node.props['aria-label'] ?? shownText(node)));
  assert.deepEqual(named(side), ['Plegar el menú', 'Salir'], 'sin sesión con contraseña, «Mi cuenta» no está');
  assert.ok(!named(panel).includes('Plegar el menú'), 'el panel de una pantalla angosta no se pliega: se cierra');

  // Folded to its icons and with projects pinned (SC-2026-042): what the person chose comes from the shell.
  let folds = 0;
  const folded = nodesOf(expand(SideNav({ ...props, folded: true, onFold: () => folds++, pinned: [{ codigo: 'ERP', titulo: 'Sistema contable' }] })));
  const unfold = folded.find((node) => node.props['aria-label'] === 'Mostrar los nombres del menú');
  assert.ok(unfold, 'plegado, el botón ofrece mostrar los nombres');
  (unfold.props.onClick as () => void)();
  assert.equal(folds, 1);
  assert.ok(
    folded.some((node) => node.type === 'a' && node.props.title === 'Sistema contable'),
    'el proyecto fijado va en el menú',
  );
});

test('el tema se elige con tres botones de ícono con su nombre; el elegido queda presionado (SC-2026-039)', async () => {
  type Choice = 'sistema' | 'claro' | 'oscuro';
  const { ThemeSwitch } = await load<{ ThemeSwitch(props: { value: Choice; onChange(choice: Choice): void }): VNode }>('components/molecules/ThemeSwitch.js');
  const chosen: Choice[] = [];
  const group = ThemeSwitch({ value: 'oscuro', onChange: (choice) => chosen.push(choice) });
  assert.deepEqual([group.props.role, group.props['aria-label']], ['group', 'Tema']);
  const buttons = nodesOf(group).filter((node) => node.type === 'button');
  assert.deepEqual(
    buttons.map((button) => [button.props['aria-label'], button.props['aria-pressed'], button.props.type]),
    [
      ['Del sistema', 'false', 'button'],
      ['Claro', 'false', 'button'],
      ['Oscuro', 'true', 'button'],
    ],
  );
  for (const button of buttons) (button.props.onClick as () => void)();
  assert.deepEqual(chosen, ['sistema', 'claro', 'oscuro']);
  const icons = nodesOf(expand(group)).filter((node) => node.type === 'svg');
  assert.deepEqual(
    icons.map((icon) => icon.props['aria-hidden']),
    ['true', 'true', 'true'],
    'el ícono es decoración: el nombre lo dice el botón',
  );
});

test('bajo 960 px la página va primero: el menú lateral se esconde detrás de «Menú», y la barra superior queda fija (SC-2026-039, SC-2026-042)', async () => {
  const { readFile } = await import('node:fs/promises');
  const shell = await readFile(new URL('components/templates/AppShell.js', WEB), 'utf8');
  // SC-2026-042: what changes under 960 px (the redesign's width) is in the classes of the shell (max-[59.99rem]:).
  const classOf = (tag: string) => new RegExp(`<${tag}\\s+class="([^"]*)"`).exec(shell)?.[1] ?? '';
  assert.match(shell, /max-\[59\.99rem\]:\[grid-template:'topbar'_3\.25rem_'notice'_auto_'main'_1fr_\/_minmax\(0,_1fr\)\]/, 'sin la columna del menú');
  assert.match(classOf('aside'), /(^| )max-\[59\.99rem\]:hidden( |$)/, 'el menú lateral se esconde');
  assert.match(classOf('header'), /(^| )sticky( |$)/, 'la barra superior queda fija');
  assert.match(shell, /aria-controls="kb-menu"/, 'el botón «Menú» abre el panel');
  const menuClass = /<button\s+type="button"\s+class="([^"]*)"[^>]*?aria-controls="kb-menu"/.exec(shell)?.[1] ?? '';
  assert.match(menuClass, /(^| )hidden( |$)/, 'en una pantalla ancha, «Menú» no está');
  assert.match(menuClass, /(^| )max-\[59\.99rem\]:inline-flex( |$)/, 'y en una angosta, sí');
  assert.match(shell, /<dialog\s+class="[^"]*"\s+id="kb-menu"/, 'el panel es un diálogo modal: Escape y el foco los da el navegador');
  assert.match(shell, /useEffect\(closeMenu, \[current\]\)/, 'ir a otra página lo cierra');
  assert.match(shell, /onClose=\$\{\(\) => opener\.current\?\.focus\(\)\}/, 'y el foco vuelve a «Menú»');
});

test('los enlaces del panel siguen siendo enlaces y van a su página con un clic o con Enter, sin ella en la dirección (SC-2026-043)', async () => {
  const router = await load<PanelRouter>('core/router.js');
  const { EntryRef } = await load<{ EntryRef(props: { id: string }): VNode }>('components/atoms/EntryRef.js');
  const { Link } = await load<{ Link(props: { to: string; variant?: string; children: unknown }): VNode }>('components/atoms/Link.js');
  const { RowTitle } = await load<{ RowTitle(props: { to: string; title: string; id: string }): VNode }>('components/molecules/RowTitle.js');
  const { StatTile } = await load<{ StatTile(props: { label: string; value: number; to?: string }): VNode }>('components/molecules/StatTile.js');
  const links: Array<[VNode, string]> = [
    [EntryRef({ id: 'FIX-ERP-20990101-NADA' }), '/entradas/FIX-ERP-20990101-NADA'],
    [Link({ to: '/usuarios/nuevo', variant: 'primary', children: 'Nuevo usuario' }), '/usuarios/nuevo'],
    [nodesOf(RowTitle({ to: '/usuarios/ana', title: 'Ana', id: 'ana' })).find((node) => node.type === 'a') as VNode, '/usuarios/ana'],
    [StatTile({ label: 'Propuestas', value: 3, to: '/propuestas' }), '/propuestas'],
  ];
  for (const [link, page] of links) {
    assert.deepEqual([link.type, link.props.href], ['a', './'], `${page}: un <a> con href, que Tab alcanza y el lector anuncia como enlace`);
    assert.equal(destinationOf(router, link), page);
  }
});

test('al cambiar de página el foco pasa a su título, que el lector de pantalla anuncia (SC-2026-043, H-25)', async () => {
  const { focusPageTitle } = await load<{ focusPageTitle(doc: { getElementById(id: string): { focus(): void } | null }, id: string): boolean }>(
    'core/focus.js',
  );
  const { PAGE_TITLE } = await load<{ PAGE_TITLE: string }>('components/templates/PageTemplate.js');
  const { Heading } = await load<{ Heading(props: { id?: string; focusable?: boolean; children: unknown }): VNode }>('components/atoms/Heading.js');
  const focused: string[] = [];
  const page = { getElementById: (id: string) => (id === PAGE_TITLE ? { focus: () => focused.push(id) } : null) };
  assert.equal(focusPageTitle(page, PAGE_TITLE), true);
  assert.deepEqual(focused, [PAGE_TITLE]);
  assert.equal(focusPageTitle({ getElementById: () => null }, PAGE_TITLE), false, 'sin título, el foco queda donde estaba');
  const title = Heading({ id: PAGE_TITLE, focusable: true, children: 'Usuarios' });
  assert.deepEqual([title.props.id, title.props.tabindex], [PAGE_TITLE, '-1'], 'el título toma el foco sin sumarse al orden de Tab');

  const { readFile } = await import('node:fs/promises');
  const template = await readFile(new URL('components/templates/PageTemplate.js', WEB), 'utf8');
  assert.match(template, /<\$\{Heading\} id=\$\{PAGE_TITLE\} focusable>\$\{title\}<\/\/>/, 'toda página lleva su título con ese id');
  assert.match(template, /useTitle\(title\);/, 'y la pestaña del navegador sigue diciendo la página');
  const app = await readFile(new URL('app.js', WEB), 'utf8');
  assert.match(
    app,
    /if \(shownPath\.current === path\) return;\n\s*shownPath\.current = path;\n\s*refreshCounts\(\);\n\s*focusPageTitle\(document, PAGE_TITLE\);\n\s*\}, \[path\]\);/,
    'cada vez que cambia la página, no al cargar',
  );
});

test('la campana de la barra lleva a «Avisos» con los sin leer; la bandeja abre la entrada o la propuesta solo a quien alcanza esas páginas (SC-2026-051)', async () => {
  const { readFile } = await import('node:fs/promises');
  const shell = await readFile(new URL('components/templates/AppShell.js', WEB), 'utf8');
  assert.match(shell, /onClick=\$\{linkTo\('\/avisos'\)\}/, 'la campana va a «Avisos»');
  assert.match(shell, /aria-label=\$\{unread \? `Avisos: \$\{unread\} sin leer` : 'Avisos'\}/, 'y dice cuántos hay sin leer');
  const { NoticeList } = await load<{ NoticeList(props: Record<string, unknown>): VNode }>('components/organisms/NoticeList.js');
  const notices = [
    { id: 'AV-000000000001', tipo: 'propuesta_nueva', texto: 'rita propuso renombrar', propuesta: 'PRP-ERP-20990101-AAAA', en: '2099-01-01T12:00:00.000Z' },
    {
      id: 'AV-000000000002',
      tipo: 'devuelta',
      texto: 'rita devolvió su entrada',
      entrada: 'CON-ERP-20990101-BBBB',
      en: '2099-01-01T11:00:00.000Z',
      leido_en: '2099-01-01T11:30:00.000Z',
    },
  ];
  const reviewer = nodesOf(NoticeList({ notices, links: true, unread: new Set(['AV-000000000001']) }));
  const targets = reviewer.filter((node) => typeof node.props['to'] === 'string').map((node) => node.props['to']);
  assert.deepEqual(targets, ['/propuestas/PRP-ERP-20990101-AAAA', '/entradas/CON-ERP-20990101-BBBB']);
  assert.match(shownText(reviewer[0]), /Para revisar.*Nuevo.*rita propuso renombrar/s);
  const reader = nodesOf(NoticeList({ notices, links: false, unread: new Set() }));
  assert.equal(reader.filter((node) => typeof node.props['to'] === 'string').length, 0, 'un lector sigue sus avisos desde Claude Code');
  assert.match(shownText(NoticeList({ notices: [], links: false, unread: new Set() })), /No tiene avisos/);
});

test('la celda del asignado marca en rojo lo vencido y «Mi día» lleva a cada elemento solo a quien alcanza su página (SC-2026-052)', async () => {
  const { AssignedCell } = await load<{ AssignedCell(props: Record<string, unknown>): VNode }>('components/molecules/AssignedCell.js');
  const cell = AssignedCell({ asignado: 'rita', venceEl: '2027-01-05', vencido: true, onReassign: () => {} });
  assert.match(shownText(expand(cell)), /rita.*Venció el/s);
  assert.ok(
    nodesOf(cell).some((node) => node.props['tone'] === 'danger'),
    'en rojo',
  );
  assert.match(shownText(expand(AssignedCell({}))), /Sin asignar/);
  const { AssignedList } = await load<{ AssignedList(props: Record<string, unknown>): VNode }>('components/organisms/AssignedList.js');
  const items = [
    { id: 'PRP-ERP-20990101-AAAA', titulo: 'Renombrar', tipo: 'propuesta', proyecto: 'ERP', vence_el: '2099-01-05', vencido: false, asignado_por: 'servidor' },
  ];
  const reviewer = nodesOf(AssignedList({ items, links: true }));
  assert.deepEqual(
    reviewer.filter((node) => typeof node.props['to'] === 'string').map((node) => node.props['to']),
    ['/propuestas/PRP-ERP-20990101-AAAA'],
  );
  assert.equal(nodesOf(AssignedList({ items, links: false })).filter((node) => typeof node.props['to'] === 'string').length, 0);
  assert.match(shownText(AssignedList({ items: [], links: false })), /Nada asignado/);
});

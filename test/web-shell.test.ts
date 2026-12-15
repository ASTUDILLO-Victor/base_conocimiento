import assert from 'node:assert/strict';
import test from 'node:test';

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

  const link = side.find((node) => node.props.href === '#/verificacion');
  assert.deepEqual([link?.props['aria-current'], link?.props['aria-label']], ['page', 'Verificación, 4 por verificar y 3 del catálogo']);
  assert.ok(shownText(expand(SideNav(props))).includes('Administrador, jefa'));
  assert.deepEqual(
    side.filter((node) => node.type === 'button').map((node) => shownText(node)),
    ['Salir'],
    'sin sesión con contraseña, «Mi cuenta» no está',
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

test('bajo 1024 px la página va primero: el menú lateral se esconde detrás de «Menú» y la barra superior queda fija (SC-2026-039)', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('styles/components.css', WEB), 'utf8');
  const narrow = /@media \(max-width: 63\.98rem\) \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
  assert.match(narrow, /grid-template-areas: "topbar" "notice" "main";/, 'sin la columna del menú');
  assert.match(narrow, /\.kb-shell__side \{\s*display: none;/);
  assert.match(narrow, /\.kb-shell__menu \{\s*display: inline-flex;/);
  assert.match(narrow, /\.kb-shell__topbar \{\s*position: sticky;/);
  assert.match(css, /\.kb-shell__menu \{[^}]*display: none;/, 'en una pantalla ancha, «Menú» no está');
  const shell = await readFile(new URL('components/templates/AppShell.js', WEB), 'utf8');
  assert.match(shell, /aria-controls="kb-menu"/);
  assert.match(shell, /<dialog\s+class="kb-drawer"\s+id="kb-menu"/, 'el panel es un diálogo modal: Escape y el foco los da el navegador');
  assert.match(shell, /useEffect\(closeMenu, \[current\]\)/, 'ir a otra página lo cierra');
  assert.match(shell, /onClose=\$\{\(\) => opener\.current\?\.focus\(\)\}/, 'y el foco vuelve a «Menú»');
});

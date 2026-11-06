// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Link } from '../atoms/Link.js';

/**
 * The frame of every page behind the session: the navigation on the side, who is signed in on top,
 * a notice under it when there is one (the token of the session about to expire), and the page in the
 * middle.
 * @param {{
 *   nav: Array<{ path: string, label: string }>,
 *   current: string,
 *   userName: string,
 *   userId: string,
 *   notice?: { text: string, action?: { to: string, label: string } },
 *   onSignOut: () => void,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function AppShell({ nav, current, userName, userId, notice, onSignOut, children }) {
  const page = current.split('?')[0] ?? current;
  const isCurrent = (/** @type {string} */ path) => (path === '/' ? page === '/' : page === path || page.startsWith(`${path}/`));
  return html`<div class="kb-shell">
    <header class="kb-shell__header">
      <p class="kb-shell__brand">Base de conocimiento <span class="kb-shell__product">Panel de administración</span></p>
      <div class="kb-shell__user">
        <span>${userName} <span class="kb-muted">(${userId})</span></span>
        <${Button} variant="ghost" onClick=${onSignOut}>Salir<//>
      </div>
    </header>
    ${
      notice
        ? html`<div class="kb-shell__notice kb-banner kb-banner--warn" role="status">
            <p>${notice.text}${notice.action ? html` <${Link} to=${notice.action.to}>${notice.action.label}<//>` : null}</p>
          </div>`
        : null
    }
    <nav class="kb-shell__nav" aria-label="Secciones">
      <ul>
        ${nav.map(
          (item) => html`<li key=${item.path}>
            <a class="kb-shell__link" href=${`#${item.path}`} aria-current=${isCurrent(item.path) ? 'page' : undefined}>${item.label}</a>
          </li>`,
        )}
      </ul>
    </nav>
    <main class="kb-shell__main">${children}</main>
  </div>`;
}

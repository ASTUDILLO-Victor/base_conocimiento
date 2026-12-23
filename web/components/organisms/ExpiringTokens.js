// @ts-check
import { formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Link } from '../atoms/Link.js';
import { UserStatus } from '../molecules/UserStatus.js';

/**
 * The users whose token expires soon, each with the way to its page, where it is renewed: the new
 * token is handed in person before the old one stops working.
 * @param {{ tokens: Array<{ user: string, name: string, expires: string }> }} props
 */
export function ExpiringTokens({ tokens }) {
  return html`<ul class="grid gap-1 m-0 p-0 list-none">
    ${tokens.map(
      (token) => html`<li key=${token.user}>
        <${Link} to=${`/usuarios/${token.user}`}>${token.user}<//> · ${token.name} · vence el ${formatDateTime(token.expires)} <${UserStatus} user=${{ active: true, expires: token.expires }} />
      </li>`,
    )}
  </ul>`;
}

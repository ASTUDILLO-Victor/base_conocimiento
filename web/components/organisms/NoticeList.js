// @ts-check
import { formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Link } from '../atoms/Link.js';

/**
 * @typedef {{ id: string, tipo: string, texto: string, entrada?: string, propuesta?: string, de?: string, en: string, leido_en?: string }} Notice
 */

/** What each kind of notice is, in a word or two, and its tone (SC-2026-051). @type {Record<string, { tone: 'ok' | 'warn' | 'danger' | 'neutral', label: string }>} */
const KIND = {
  devuelta: { tone: 'danger', label: 'Devuelta' },
  verificada: { tone: 'ok', label: 'Verificada' },
  reportada: { tone: 'warn', label: 'Reportada' },
  propuesta_aprobada: { tone: 'ok', label: 'Propuesta aprobada' },
  propuesta_rechazada: { tone: 'danger', label: 'Propuesta rechazada' },
  propuesta_nueva: { tone: 'warn', label: 'Para revisar' },
  por_verificar: { tone: 'warn', label: 'Para verificar' },
  pregunta: { tone: 'neutral', label: 'Pregunta' },
};

/**
 * Each person's notices (SC-2026-051), the newest first: what happened, when, and where to see it. The entry or the
 * proposal opens only for whoever reaches those pages (`links`: a reviewer or an administrator); a contributor or a
 * reader follows them from Claude Code. Those unread when the page opened carry «Nuevo».
 * @param {{ notices: Notice[], links: boolean, unread: ReadonlySet<string> }} props
 */
export function NoticeList({ notices, links, unread }) {
  if (!notices.length)
    return html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">No tiene avisos. Aquí aparece lo que le toca: una entrada suya devuelta, una propuesta que espera su revisión, una pregunta.</p>`;
  return html`<ul class="grid gap-1 p-0 list-none">
    ${notices.map((notice) => {
      const kind = KIND[notice.tipo] ?? { tone: 'neutral', label: notice.tipo };
      const target = notice.propuesta && links ? `/propuestas/${notice.propuesta}` : notice.entrada && links ? `/entradas/${notice.entrada}` : undefined;
      return html`<li key=${notice.id}>
        <${Badge} tone=${kind.tone} dot=${true}>${kind.label}<//>${unread.has(notice.id) ? html` <${Badge} tone="warn">Nuevo<//>` : null} ${notice.texto}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${formatDateTime(notice.en)}${target ? html` · <${Link} to=${target}>Abrir<//>` : null}
        </p>
      </li>`;
    })}
  </ul>`;
}

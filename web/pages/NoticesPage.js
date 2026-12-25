// @ts-check
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { NoticeList } from '../components/organisms/NoticeList.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { html, useEffect, useState } from '../core/html.js';
import { hasRole } from '../core/roles.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';

/**
 * @typedef {import('../components/organisms/NoticeList.js').Notice} Notice
 */

/**
 * «Avisos» (SC-2026-051), for every role, from the bell of the top bar: the own notices, the newest first. Opening the
 * page reads them: those unread are marked read on the server and keep «Nuevo» until the page is left.
 */
export function NoticesPage() {
  const session = useSession();
  /** @type {import('../hooks/useApi.js').ApiState<{ no_leidos: number, avisos: Notice[] }>} */
  const notices = useApi('/me/avisos');
  const [unread, setUnread] = useState(/** @type {ReadonlySet<string>} */ (new Set()));
  const data = notices.data;

  useEffect(() => {
    const fresh = (data?.avisos ?? []).filter((notice) => !notice.leido_en).map((notice) => notice.id);
    if (!fresh.length) return;
    setUnread((current) => new Set([...current, ...fresh]));
    // Read means seen: a failure here only leaves them unread for the next time.
    api.post('/me/avisos/leidos', { ids: fresh }).catch(() => undefined);
  }, [data]);

  return html`<${PageTemplate} title="Avisos" description="Lo que pasó y le toca: sus entradas, sus propuestas, lo que espera su revisión y las preguntas sobre lo que escribió.">
    ${notices.error ? html`<${ErrorBanner} ...${notices.error} onRetry=${notices.reload} />` : null}
    ${
      data
        ? html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${NoticeList} notices=${data.avisos} links=${hasRole(session?.user.role ?? '', 'revisor')} unread=${unread} />
          </section>`
        : notices.loading
          ? html`<${Spinner} label="Cargando los avisos" />`
          : null
    }
  <//>`;
}

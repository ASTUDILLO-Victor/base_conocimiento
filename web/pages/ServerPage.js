// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { SecretForm } from '../components/organisms/SecretForm.js';
import { ServerStatus } from '../components/organisms/ServerStatus.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { html, useState } from '../core/html.js';
import { SECRET_FIELDS, secretProblem, waitForServer } from '../core/server.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { showToast } from '../hooks/useToast.js';

/** @typedef {import('../core/server.js').ServerView} ServerView */

/**
 * Sistema → Servidor (SC-2026-023), the administrator's: how the server runs and what its supervisor did, «Reiniciar»
 * and the secrets it starts with. Restarting and replacing a secret ask for the session confirmed with the second
 * factor (the panel asks for the code by itself); while the server restarts, the page says so and comes back when the
 * server answers again. A server started by hand says so, with both actions off.
 */
export function ServerPage() {
  /** @type {import('../hooks/useApi.js').ApiState<ServerView>} */
  const server = useApi('/server');
  const view = server.data;
  const [asking, setAsking] = useState(/** @type {'reiniciar' | string | null} */ (null));
  const [restarting, setRestarting] = useState(false);
  const [values, setValues] = useState(/** @type {Record<string, string>} */ ({}));
  const [problems, setProblems] = useState(/** @type {Record<string, string | undefined>} */ ({}));

  /** After the answer the server goes down and comes back: the page waits, and reads it again. */
  const comeBack = async () => {
    setRestarting(true);
    const back = await waitForServer(() => api.get('/me'));
    setRestarting(false);
    showToast(
      back
        ? { kind: 'ok', title: 'El servidor volvió', detail: 'Arrancó otra vez, con el constructor de grafos.' }
        : {
            kind: 'error',
            title: 'El servidor no volvió en 3 minutos',
            detail: 'Mire las últimas líneas del registro en esta página cuando responda, o servidor.log en la máquina.',
          },
    );
    server.reload();
  };
  const restart = useAction(async () => {
    await api.post('/server/restart');
    void comeBack();
  });
  const replace = useAction(async (/** @type {string} */ name) => {
    await api.put(`/server/secrets/${name}`, { valor: values[name] ?? '' });
    setValues((current) => ({ ...current, [name]: '' }));
    void comeBack();
  });

  const confirm = async () => {
    const what = asking;
    setAsking(null);
    if (what === 'reiniciar') await restart.run();
    else if (what) await replace.run(what);
  };
  /** @param {string} name */
  const askReplace = (name) => {
    const problem = secretProblem(values[name] ?? '');
    setProblems((current) => ({ ...current, [name]: problem }));
    if (!problem) setAsking(name);
  };

  const off = !view?.supervisado;
  const field = SECRET_FIELDS.find((one) => one.name === asking);
  let content = server.loading && !view ? html`<${Spinner} label="Cargando el servidor" />` : null;
  if (view) {
    content = html`${
      restarting
        ? html`<div class="kb-banner kb-banner--warn" role="status"><p class="kb-banner__title">El servidor está reiniciando</p><p class="kb-banner__detail">La página vuelve sola cuando responda.</p></div>`
        : null
    }
      ${
        off
          ? html`<div class="kb-banner kb-banner--warn" role="note">
              <p class="kb-banner__title">Este servidor se lanzó a mano</p>
              <p class="kb-banner__detail">
                Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
                máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
              </p>
            </div>`
          : null
      }
      ${view.aviso ? html`<p class="kb-banner kb-banner--warn" role="note">${view.aviso}</p>` : null}
      <${ServerStatus} view=${view} />
      <section class="kb-stack kb-stack--tight" aria-labelledby="servidor-secretos">
        <${Heading} level=${2} id="servidor-secretos">Secretos de arranque<//>
        <p class="kb-muted">Se reemplazan, nunca se leen: el supervisor los guarda sellados para su cuenta de Windows y reinicia el servidor con ellos.</p>
        ${SECRET_FIELDS.map(
          (one) => html`<${SecretForm}
            key=${one.name}
            field=${one}
            value=${values[one.name] ?? ''}
            error=${problems[one.name]}
            busy=${replace.busy}
            disabled=${off || restarting}
            onInput=${(/** @type {string} */ value) => {
              setValues((current) => ({ ...current, [one.name]: value }));
              setProblems((current) => ({ ...current, [one.name]: undefined }));
            }}
            onSubmit=${() => askReplace(one.name)}
          />`,
        )}
      </section>`;
  }

  const actions = html`<${Button} variant="secondary" busy=${restart.busy} disabled=${off || restarting} onClick=${() => setAsking('reiniciar')}>Reiniciar<//>
    <${Button} variant="secondary" disabled=${restarting} onClick=${server.reload}>Actualizar<//>`;
  return html`<${PageTemplate}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios y los secretos con que arranca. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${view ? actions : null}
  >
    ${server.error && !restarting ? html`<${ErrorBanner} ...${server.error} onRetry=${server.reload} />` : null}
    ${content}
    <${ConfirmDialog}
      id="servidor-confirmar"
      open=${asking !== null}
      title=${asking === 'reiniciar' ? '¿Reiniciar el servidor?' : `¿Reemplazar «${field?.label ?? ''}»?`}
      description=${
        asking === 'reiniciar'
          ? 'El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos. Durante ese minuto nadie entra.'
          : 'El supervisor guarda el valor nuevo y reinicia el servidor con él. Si es la contraseña de la base y está mal, el servidor no podrá abrir las cuentas.'
      }
      confirmLabel=${asking === 'reiniciar' ? 'Reiniciar' : 'Reemplazar y reiniciar'}
      tone="danger"
      busy=${restart.busy || replace.busy}
      onConfirm=${confirm}
      onCancel=${() => setAsking(null)}
    />
  <//>`;
}

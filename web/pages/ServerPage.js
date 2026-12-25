// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { CertificateBox } from '../components/organisms/CertificateBox.js';
import { ConfigKeys } from '../components/organisms/ConfigKeys.js';
import { SecretForm } from '../components/organisms/SecretForm.js';
import { ServerStatus } from '../components/organisms/ServerStatus.js';
import { VaultMaintenance } from '../components/organisms/VaultMaintenance.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { formatDate } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { certificateProblem, configDraft, configValueOf, SECRET_FIELDS, secretProblem, waitForServer } from '../core/server.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';
import { useVaultActions } from '../hooks/useVaultActions.js';
import { ServerBackupTab } from './ServerBackupTab.js';
import { helpFor } from '../core/help.js';

/** @typedef {import('../core/server.js').ServerView} ServerView */
/** @typedef {import('../core/server.js').ServerConfigView} ServerConfigView */

const TABS = [
  { key: 'estado', label: 'Estado' },
  { key: 'configuracion', label: 'Configuración' },
  { key: 'respaldo', label: 'Respaldo' },
];

/**
 * Sistema → Servidor (SC-2026-023), the administrator's: how the server runs and what its supervisor did, «Reiniciar»
 * and the secrets it starts with. Restarting and replacing a secret ask for the session confirmed with the second
 * factor (the panel asks for the code by itself); while the server restarts, the page says so and comes back when the
 * server answers again. A server started by hand says so, with both actions off. The tab «Configuración»
 * (SC-2026-024) shows every key of `kb.config.json` and changes them, one at a time, and the TLS certificate; what
 * waits for a restart says so, next to «Reiniciar». The tab «Respaldo» (SC-2026-025) is the backup the server makes itself.
 * «Estado» also holds the vault the server serves, with «Sincronizar» and «Recargar», which were a block of Inicio; every
 * part of it is a card (SC-2026-042, D3 and D8). `?pestana=` opens a tab: Salud sends there to fix a notice (SC-2026-044).
 * @param {{ params?: Record<string, string> }} props
 */
export function ServerPage({ params = {} }) {
  const [tab, setTab] = useState(TABS.some((one) => one.key === params['pestana']) ? (params['pestana'] ?? 'estado') : 'estado');
  /** @type {import('../hooks/useApi.js').ApiState<ServerView>} */
  const server = useApi('/server');
  /** @type {import('../hooks/useApi.js').ApiState<ServerConfigView>} */
  const config = useApi(tab === 'configuracion' ? '/server/config' : null);
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').VaultReport>} */
  const status = useApi(tab === 'estado' ? '/status' : null);
  const vault = useVaultActions(status.reload);
  const view = server.data;
  const [asking, setAsking] = useState(/** @type {'reiniciar' | string | null} */ (null));
  const [restarting, setRestarting] = useState(false);
  const [values, setValues] = useState(/** @type {Record<string, string>} */ ({}));
  const [problems, setProblems] = useState(/** @type {Record<string, string | undefined>} */ ({}));
  const [editing, setEditing] = useState(/** @type {string | null} */ (null));
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState(/** @type {string | undefined} */ (undefined));
  const [certificate, setCertificate] = useState(/** @type {File | null} */ (null));
  const [certificateError, setCertificateError] = useState(/** @type {string | undefined} */ (undefined));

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
    config.reload();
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

  const saveKey = useSubmit(async (/** @type {string} */ key, /** @type {unknown} */ value) => {
    /** @type {{ aplicadas: string[], pendiente_de_reinicio: string[] }} */
    const result = await api.put('/server/config', { cambios: { [key]: value } });
    setEditing(null);
    showToast(
      result.aplicadas.length
        ? { kind: 'ok', title: 'Configuración guardada', detail: `${key}: el servidor ya la usa.` }
        : { kind: 'ok', title: 'Configuración guardada', detail: `${key}: se aplica al reiniciar el servidor.` },
    );
    config.reload();
    return result;
  });
  const changeCertificate = useSubmit(async (/** @type {string} */ text) => {
    /** @type {{ vence: string }} */
    const result = await api.put('/server/config/certificate', { certificado: text });
    setCertificate(null);
    showToast({ kind: 'ok', title: 'Certificado guardado', detail: `Vence el ${formatDate(result.vence)}; el servidor lo toma al reiniciar.` });
    config.reload();
    return result;
  });

  const confirm = async () => {
    const what = asking;
    setAsking(null);
    if (what === 'reiniciar') await restart.run();
    else if (what) await replace.run(what);
  };
  /** @param {string} name */
  const askReplace = (name) => {
    const problem = secretProblem(values[name] ?? '', name);
    setProblems((current) => ({ ...current, [name]: problem }));
    if (!problem) setAsking(name);
  };
  /** @param {string} key */
  const edit = (key) => {
    const item = config.data?.claves.find((one) => one.clave === key);
    if (!item) return;
    setEditing(key);
    setDraft(configDraft(item));
    setDraftError(undefined);
    saveKey.clear();
  };
  const save = () => {
    const item = config.data?.claves.find((one) => one.clave === editing);
    if (!item) return;
    const parsed = configValueOf(item.tipo, draft);
    setDraftError(parsed.error);
    if (parsed.error === undefined) void saveKey.submit(item.clave, parsed.value);
  };
  const toDefault = () => {
    setDraftError(undefined);
    if (editing) void saveKey.submit(editing, null);
  };
  const sendCertificate = async () => {
    if (!certificate) return;
    const text = await certificate.text();
    const problem = certificateProblem(text);
    setCertificateError(problem);
    if (!problem) await changeCertificate.submit(text);
  };
  const keyError = draftError ?? (saveKey.failure && editing ? (saveKey.failure.fields[editing] ?? saveKey.failure.error.detail) : undefined);
  const certificateFailure = changeCertificate.failure;
  const shownCertificateError =
    certificateError ?? (certificateFailure ? (certificateFailure.fields['certificado'] ?? certificateFailure.error.detail) : undefined);

  const off = !view?.supervisado;
  const field = SECRET_FIELDS.find((one) => one.name === asking);
  let state = server.loading && !view ? html`<${Spinner} label="Cargando el servidor" />` : null;
  if (view) {
    state = html`${
      off
        ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este servidor se lanzó a mano</p>
            <p class="mt-0.5 text-nota">
              Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
              máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
            </p>
          </div>`
        : null
    }
      ${view.aviso ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${view.aviso}</p>` : null}
      <${ServerStatus} view=${view} />
      ${status.error ? html`<${ErrorBanner} ...${status.error} onRetry=${status.reload} />` : null}
      ${
        status.data
          ? html`<${VaultMaintenance}
              report=${status.data}
              syncing=${vault.sync.busy}
              reloading=${vault.reload.busy}
              onSync=${vault.sync.run}
              onReload=${vault.reload.run}
              disabled=${restarting}
            />`
          : null
      }
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-secretos">
        <${Heading} level=${2} id="servidor-secretos">Secretos de arranque<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se reemplazan, nunca se leen: el supervisor los guarda sellados para su cuenta de Windows y reinicia el servidor con ellos.</p>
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

  const settings = config.data;
  const pending = settings?.pendiente_de_reinicio ?? [];
  let configuration = config.loading && !settings ? html`<${Spinner} label="Cargando la configuración" />` : null;
  if (settings) {
    configuration = html`${
      pending.length
        ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${pending.length === 1 ? 'Un cambio espera un reinicio' : `${pending.length} cambios esperan un reinicio`}</p>
            <p class="mt-0.5 text-nota">
              ${pending.join(', ')}. «Reiniciar» los aplica; si el servidor no arranca con ellos, su supervisor vuelve a la configuración anterior.
            </p>
          </div>`
        : null
    }
      <${CertificateBox}
        current=${settings.certificado}
        next=${settings.certificado_nuevo}
        file=${certificate}
        error=${shownCertificateError}
        busy=${changeCertificate.busy}
        now=${Date.now()}
        onFile=${(/** @type {File | null} */ file) => {
          setCertificate(file);
          setCertificateError(undefined);
          changeCertificate.clear();
        }}
        onSubmit=${() => void sendCertificate()}
      />
      <${ConfigKeys}
        view=${settings}
        editing=${editing}
        draft=${draft}
        error=${keyError}
        busy=${saveKey.busy}
        onEdit=${edit}
        onDraft=${(/** @type {string} */ text) => {
          setDraft(text);
          setDraftError(undefined);
        }}
        onSave=${save}
        onDefault=${toDefault}
        onCancel=${() => setEditing(null)}
      />`;
  }

  const actions = html`<${Button} variant="secondary" busy=${restart.busy} disabled=${off || restarting} onClick=${() => setAsking('reiniciar')}>Reiniciar<//>
    <${Button}
      variant="secondary"
      disabled=${restarting}
      onClick=${() => {
        server.reload();
        config.reload();
        status.reload();
      }}
      >Actualizar<//
    >`;
  // The tab «Respaldo» shows its own errors.
  const failure = tab === 'estado' ? server.error : tab === 'configuracion' ? config.error : null;
  return html`<${PageTemplate}
    help=${helpFor('/servidor')}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios, los secretos con que arranca, su configuración y su respaldo. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${view ? actions : null}
  >
    ${
      restarting
        ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El servidor está reiniciando</p><p class="mt-0.5 text-nota">La página vuelve sola cuando responda.</p></div>`
        : null
    }
    ${failure && !restarting ? html`<${ErrorBanner} ...${failure} onRetry=${tab === 'estado' ? server.reload : config.reload} />` : null}
    <${Tabs} id="servidor" label="Partes del servidor" tabs=${TABS} current=${tab} onChange=${setTab}>
      ${tab === 'estado' ? state : tab === 'configuracion' ? configuration : html`<${ServerBackupTab} />`}
    <//>
    <${ConfirmDialog}
      id="servidor-confirmar"
      open=${asking !== null}
      title=${asking === 'reiniciar' ? '¿Reiniciar el servidor?' : `¿Reemplazar «${field?.label ?? ''}»?`}
      description=${
        asking === 'reiniciar'
          ? 'El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos y la configuración guardada. Durante ese minuto nadie entra.'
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

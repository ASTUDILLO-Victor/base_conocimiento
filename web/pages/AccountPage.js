// @ts-check
import { Button } from '../components/atoms/Button.js';
import { RouteList } from '../components/organisms/InductionRoute.js';
import { Input } from '../components/atoms/Input.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { BackupCodesReveal } from '../components/organisms/BackupCodesReveal.js';
import { KitInstall } from '../components/organisms/KitInstall.js';
import { OwnSessions } from '../components/organisms/OwnSessions.js';
import { OwnWork } from '../components/organisms/OwnWork.js';
import { SecondFactorManage } from '../components/organisms/SecondFactorManage.js';
import { SecondFactorSetup } from '../components/organisms/SecondFactorSetup.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { saveFile } from '../core/documents.js';
import { hostsLineFor } from '../core/kit.js';
import { navigate } from '../core/router.js';
import { isPasswordSession } from '../core/session.js';
import { html, useState } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';
import { changePassword, confirmSecondFactor, useSession } from '../hooks/useSession.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';
import { homeFor } from '../routes.js';
import { AbsenceForm } from '../components/molecules/AbsenceForm.js';
import { Heading } from '../components/atoms/Heading.js';
import { hasRole } from '../core/roles.js';

/**
 * «Mi cuenta» (ADR-023): the owner changes its password, giving the current one, and sets up its second
 * factor. A session opened with a temporary password lands here and goes nowhere else until it is
 * changed; one whose role needs a second factor not set up yet, until it is. The policy is the server's;
 * the panel only checks that the new password was typed twice the same. Every role downloads the kit of
 * Claude Code here (SC-2026-033): a contributor or a reader reaches only this page of the panel. Since
 * SC-2026-026, every role also sets up, renews or removes its second factor, sees its open sessions and closes
 * the others; a contributor or a reader follows its proposals and what came back to it.
 */
export function AccountPage() {
  // The routes of induction of the person's projects (SC-2026-061): what to read first.
  /** @type {import('../hooks/useApi.js').ApiState<{ rutas: Array<{ proyecto: string, titulo: string, ruta: import('../core/induction.js').RouteView[] }> }>} */
  const routes = useApi('/me/rutas');
  /** @type {import('../hooks/useApi.js').ApiState<{ borradores: Array<{ id: string, titulo: string, tipo: string, proyecto: string, rama: string }> }>} */
  const drafts = useApi('/me/borradores');
  const session = useSession();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetida, setRepetida] = useState('');
  const [mismatch, setMismatch] = useState('');
  const [setup, setSetup] = useState(/** @type {import('../components/organisms/SecondFactorSetup.js').SecondFactorKey | null} */ (null));
  const [codes, setCodes] = useState(/** @type {string[] | null} */ (null));
  const enrolling = Boolean(session?.mustEnroll);
  const limited = Boolean(session?.mustChange) || enrolling;
  const full = isPasswordSession(session) && !limited;
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').AccountStatus>} */
  const account = useApi(full ? '/me/cuenta' : null);
  /** @type {import('../hooks/useApi.js').ApiState<{ sesiones: import('../components/organisms/OwnSessions.js').OwnSession[] }>} */
  const sessions = useApi(full ? '/me/sessions' : null);
  // Every role (SC-2026-050): a reviewer who also writes sees here what was sent back to them and their proposals.
  /** @type {import('../hooks/useApi.js').ApiState<{ total: number, propuestas: import('../components/organisms/OwnWork.js').OwnProposal[] }>} */
  const proposals = useApi(full ? '/me/propuestas' : null);
  /** @type {import('../hooks/useApi.js').ApiState<{ devueltas: import('../components/organisms/OwnWork.js').ReturnedEntry[] }>} */
  const returned = useApi(full ? '/me/devueltas' : null);
  // A reviewer marks itself away (SC-2026-052): its record says until when.
  const reviewer = full && hasRole(session?.user.role ?? '', 'revisor');
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').PanelUser>} */
  const me = useApi(reviewer ? '/me' : null);
  const closeOthers = useSubmit(async () => {
    const { cerradas } = /** @type {{ cerradas: number }} */ (await api.post('/me/sessions/close-others'));
    showToast({ kind: 'ok', title: cerradas === 1 ? 'Se cerró la otra sesión' : `Se cerraron ${cerradas} sesiones`, detail: 'Esta sigue abierta.' });
    sessions.reload();
  });
  const manageFactor = useSubmit(async (/** @type {'codigos' | 'quitar'} */ action, /** @type {string} */ contrasena, /** @type {string} */ codigo) => {
    if (action === 'codigos') {
      const renewed = /** @type {{ codigos_respaldo: string[] }} */ (await api.post('/me/segundo-factor/codigos', { contrasena, codigo }));
      setCodes(renewed.codigos_respaldo);
      return;
    }
    await api.post('/me/segundo-factor/quitar', { contrasena, codigo });
    showToast({ kind: 'ok', title: 'Se quitó su segundo factor', detail: 'Puede configurar uno nuevo ahora mismo, en esta página.' });
    account.reload();
  });
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/kit.js').KitInfo>} */
  const kitInfo = useApi(session && !limited ? '/me/kit/info' : null);
  const download = useSubmit(async () => {
    const file = await api.download('/me/kit');
    saveFile(file.blob, kitInfo.data?.archivo ?? 'kb-kit.zip');
  });
  const kit = html`<${KitInstall}
    info=${kitInfo.data ?? null}
    hostsLine=${hostsLineFor(kitInfo.data?.servidor ?? null, location.hostname)}
    busy=${download.busy}
    failure=${download.failure?.error ?? kitInfo.error ?? null}
    onDownload=${() => download.submit()}
  />`;
  const start = useSubmit(async () => {
    setSetup(await api.post('/me/segundo-factor'));
  });
  const confirm = useSubmit(async (/** @type {string} */ codigo) => {
    setCodes(await confirmSecondFactor(codigo));
    setSetup(null);
    showToast({ kind: 'ok', title: 'Segundo factor configurado', detail: 'Desde ahora, el ingreso pide el código de la aplicación.' });
  });
  const save = useSubmit(async () => {
    await changePassword(actual, nueva);
    showToast({ kind: 'ok', title: 'Contraseña cambiada', detail: 'Las demás sesiones abiertas con su usuario se cerraron.' });
    const current = session?.user;
    if (current) navigate(homeFor(current.role));
  });

  if (!isPasswordSession(session)) {
    return html`<${PageTemplate} title="Mi cuenta">
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Este servidor entra al panel con el token de cada persona: las contraseñas se usan cuando las cuentas viven en la base de datos.</p>
      ${kit}
    <//>`;
  }

  const submit = async (/** @type {Event} */ event) => {
    event.preventDefault();
    if (nueva !== repetida) {
      setMismatch('No coincide con la contraseña nueva.');
      return;
    }
    setMismatch('');
    await save.submit();
  };
  const fields = save.failure?.fields ?? {};

  if (codes) {
    const done = () => {
      setCodes(null);
      account.reload();
      const current = session?.user;
      if (enrolling && current) navigate(homeFor(current.role));
    };
    return html`<${PageTemplate} title="Mi cuenta"><${BackupCodesReveal} codes=${codes} onDone=${done} /><//>`;
  }

  const factor = account.data;
  const secondFactor =
    enrolling || (factor && factor.segundo_factor !== 'activo')
      ? html`<${SecondFactorSetup}
          required=${enrolling || Boolean(factor?.segundo_factor_obligatorio)}
          setup=${setup}
          busy=${start.busy || confirm.busy}
          failure=${confirm.failure ?? start.failure}
          onStart=${() => start.submit()}
          onConfirm=${(/** @type {string} */ codigo) => confirm.submit(codigo)}
        />`
      : factor
        ? html`<${SecondFactorManage}
            left=${factor.codigos_respaldo ?? 0}
            required=${factor.segundo_factor_obligatorio}
            busy=${manageFactor.busy}
            failure=${manageFactor.failure}
            onSubmit=${(/** @type {'codigos' | 'quitar'} */ action, /** @type {string} */ contrasena, /** @type {string} */ codigo) =>
              manageFactor.submit(action, contrasena, codigo)}
          />`
        : null;
  const own = full
    ? html`${
        sessions.data
          ? html`<${OwnSessions}
              sessions=${sessions.data.sesiones}
              tokenExpires=${session?.user.expires}
              busy=${closeOthers.busy}
              failure=${closeOthers.failure}
              onCloseOthers=${() => closeOthers.submit()}
            />`
          : null
      }
      ${
        proposals.data && returned.data
          ? html`<${OwnWork} returned=${returned.data.devueltas} proposals=${proposals.data.propuestas} total=${proposals.data.total} />`
          : null
      }
      ${
        me.data
          ? html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${Heading} level=${2} id="ausencia-titulo">Ausencia<//>
              <${AbsenceForm} user=${me.data.user} until=${me.data.ausente_hasta} onSaved=${me.reload} />
            </section>`
          : null
      }
      ${[account, sessions, proposals, returned].map((state) => (state.error ? html`<${ErrorBanner} ...${state.error} onRetry=${state.reload} />` : null))}`
    : null;

  if (enrolling) return html`<${PageTemplate} title="Mi cuenta">${secondFactor}<//>`;

  return html`<${PageTemplate} title="Mi cuenta">
    ${
      drafts.data?.borradores.length
        ? html`<section class="group/stack grid gap-3 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="borradores">
            <h2 id="borradores" class="mt-0 mb-0 leading-6 font-titulo text-[1.0625rem]">Borradores para completar</h2>
            <p class="m-0 text-nota text-suave">Integraciones suyas a la rama principal: complete la causa y la solución con /kb:cerrar o en la entrada.</p>
            <ul class="m-0 grid gap-1.5 pl-5">
              ${drafts.data.borradores.map(
                (draft) =>
                  html`<li key=${draft.id}><span class="font-semibold">${draft.id}</span> · ${draft.titulo}<span class="block text-nota text-suave">${draft.proyecto} · ${draft.rama || 'sin rama'}</span></li>`,
              )}
            </ul>
          </section>`
        : null
    }
    ${
      routes.data?.rutas.length
        ? html`<section class="group/stack grid gap-3 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="para-empezar">
            <h2 id="para-empezar" class="mt-0 mb-0 leading-6 font-titulo text-[1.0625rem]">Para empezar</h2>
            ${routes.data.rutas.map(
              (project) => html`<div key=${project.proyecto} class="grid gap-1.5">
                <h3 class="m-0 text-cuerpo font-semibold">${project.titulo} (${project.proyecto})</h3>
                <${RouteList} route=${project.ruta} linkOf=${(/** @type {string} */ id) => `/consulta/${id}`} />
              </div>`,
            )}
          </section>`
        : null
    }
    ${
      session?.mustChange
        ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Su contraseña es temporal</p>
            <p class="mt-0.5 text-nota">Elija una contraseña propia para seguir usando el panel.</p>
          </div>`
        : null
    }
    <form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${submit}>
      <input type="text" name="usuario" autocomplete="username" value=${session?.user.user ?? ''} readOnly=${true} hidden=${true} />
      ${save.failure ? html`<${ErrorBanner} ...${save.failure.error} />` : null}
      <${Field} id="actual" label=${session?.mustChange ? 'Contraseña temporal' : 'Contraseña actual'} error=${fields['actual'] ?? ''}>
        <${Input} id="actual" type="password" value=${actual} onInput=${setActual} autocomplete="current-password" invalid=${Boolean(fields['actual'])} required autofocus />
      <//>
      <${Field}
        id="nueva"
        label="Contraseña nueva"
        hint="Al menos 12 caracteres, sin el nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura."
        error=${fields['nueva'] ?? ''}
      >
        <${Input}
          id="nueva"
          type="password"
          value=${nueva}
          onInput=${setNueva}
          autocomplete="new-password"
          invalid=${Boolean(fields['nueva'])}
          describedBy="nueva-hint"
          required
        />
      <//>
      <${Field} id="repetida" label="Repita la contraseña nueva" error=${mismatch}>
        <${Input} id="repetida" type="password" value=${repetida} onInput=${setRepetida} autocomplete="new-password" invalid=${Boolean(mismatch)} required />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} type="submit" busy=${save.busy} disabled=${actual === '' || nueva === '' || repetida === ''}>Cambiar la contraseña<//>
      </div>
    </form>
    ${secondFactor}
    ${own}
    ${session?.mustChange ? null : kit}
  <//>`;
}

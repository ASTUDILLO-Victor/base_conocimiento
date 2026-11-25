// @ts-check
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { ContractPreview } from '../components/organisms/ContractPreview.js';
import { ContractRulesForm } from '../components/organisms/ContractRulesForm.js';
import { api } from '../core/api.js';
import { describeError } from '../core/errors.js';
import { ruleValues, toContractRules, toProjectContracts, validateRules } from '../core/graphs.js';
import { html, useEffect, useState } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').GraphConfigView} GraphConfigView
 * @typedef {import('../core/types.js').ContractsPreview} ContractsPreview
 * @typedef {import('../core/graphs.js').RuleValues} RuleValues
 */

/** How long the form waits after the last keystroke before asking for the preview. */
const PREVIEW_DELAY_MS = 600;

/**
 * The «Contratos» tab of a project of two or more repositories with a graph, the administrator's: its
 * rules, and the preview the server computes with them without saving, asked again a moment after each
 * change while the rules are valid.
 * @param {{ code: string }} props
 */
export function ProjectContractsTab({ code }) {
  /** @type {import('../hooks/useApi.js').ApiState<GraphConfigView>} */
  const config = useApi('/graphs/config');
  const saved = config.data?.proyectos[code]?.contratos ?? {};
  const savedText = JSON.stringify(saved);
  const [values, setValues] = useState(/** @type {RuleValues | null} */ (null));
  const [preview, setPreview] = useState(/** @type {ContractsPreview | undefined} */ (undefined));
  const [asking, setAsking] = useState(false);
  const [previewError, setPreviewError] = useState(/** @type {ReturnType<typeof describeError> | null} */ (null));

  // The form starts from the saved rules, and again after saving them.
  useEffect(() => {
    if (config.data) setValues(ruleValues(JSON.parse(savedText)));
  }, [config.data, savedText]);

  const errors = values ? validateRules(values) : {};
  const valid = Object.keys(errors).length === 0;
  const rules = values && valid ? toContractRules(values) : undefined;
  const draft = rules && JSON.stringify(rules) !== savedText ? JSON.stringify(rules) : undefined;

  useEffect(() => {
    if (!values || !valid) return undefined;
    let current = true;
    const timer = setTimeout(
      () => {
        setAsking(true);
        api.post('/graphs/contracts/preview', { project: code, ...(draft ? { reglas: JSON.parse(draft) } : {}) }).then(
          (answer) => {
            if (!current) return;
            setPreview(answer);
            setPreviewError(null);
            setAsking(false);
          },
          (failure) => {
            if (!current) return;
            setPreviewError(describeError(failure));
            setAsking(false);
          },
        );
      },
      preview ? PREVIEW_DELAY_MS : 0,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [code, draft, valid, values === null]);

  const save = useSubmit(async () => {
    if (!config.data || !rules) return;
    await api.put(`/graphs/config/proyectos/${code}`, toProjectContracts(config.data.proyectos[code]?.repos ?? [], rules));
    showToast({ kind: 'ok', title: 'Reglas guardadas', detail: 'El constructor arma la capa con ellas en su próximo ciclo.' });
    config.reload();
  });

  if (config.error) return html`<${ErrorBanner} ...${config.error} onRetry=${config.reload} />`;
  if (!preview && previewError) return html`<${ErrorBanner} ...${previewError} onRetry=${config.reload} />`;
  if (!values || !preview) return html`<${Spinner} label="Cargando las reglas" />`;
  return html`${previewError ? html`<${ErrorBanner} ...${previewError} />` : null}
    <${ContractPreview} preview=${preview} loading=${asking} now=${Date.now()} />
    <${ContractRulesForm}
      values=${values}
      detected=${preview.predeterminadas}
      errors=${errors}
      busy=${save.busy}
      error=${save.failure?.error ?? null}
      onChange=${(/** @type {keyof RuleValues} */ field, /** @type {string} */ value) => setValues((current) => (current ? { ...current, [field]: value } : current))}
      onSubmit=${() => (valid ? save.submit() : undefined)}
    />`;
}

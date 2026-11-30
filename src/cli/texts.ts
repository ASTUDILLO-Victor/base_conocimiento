import type { KbError, Suggestion } from '../service/errors.ts';

/** What to do next, in the words of the CLI. Suggestions that only apply to the agent have no hint here. */
export const HINTS: Partial<Record<Suggestion, string>> = {
  nueva_version_documento: 'Para cargar una versión nueva use "kb doc actualizar <DOC-id> <archivo>".',
  indicar_version: 'Indique la versión nueva con --version <versión>.',
  inicializar_vault: 'Cree el vault con "kb init --vault <carpeta>".',
  forzar_subida: 'Si la reducción es correcta (se quitó código o cambió .graphifyignore), repita la subida con --forzar.',
  confirmar: 'En el panel, confirme con el código de su segundo factor y repita la operación; en la consola del servidor ("kb usuarios …") no hace falta.',
};

/** The error as the CLI prints it: code and fact, the hint when there is one, then the details. */
export function describeError(error: KbError): string {
  const hint = error.suggestion ? HINTS[error.suggestion] : undefined;
  return [`[${error.code}] ${error.message}`, ...(hint ? [hint] : []), ...(error.details ? [JSON.stringify(error.details, null, 2)] : [])].join('\n');
}

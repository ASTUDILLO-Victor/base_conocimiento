// @ts-check

/**
 * The rules of a document, checked in the panel before sending its file, and the addresses the API
 * takes it at. They repeat the server's (src/knowledge/documents.ts and the schemas of
 * src/http/admin/schemas.ts): the server also checks the content of the file, and has the last word.
 *
 * @typedef {{ proyecto: string, modulo: string, titulo: string, resumen: string, version: string, fecha: string, clase: string, responsable: string, revisar_el: string }} DocumentValues
 * @typedef {{ version: string, notas: string }} VersionValues
 * @typedef {Partial<Record<'archivo' | keyof DocumentValues | keyof VersionValues, string>>} DocumentErrors
 * @typedef {{ formatos: string[], maxBytes: number }} FileLimits
 */

/** Office formats whose purpose is to carry macros: never accepted. */
const MACRO_FORMATS = new Set(['docm', 'dotm', 'xlsm', 'xltm', 'xlam', 'pptm', 'potm', 'ppsm', 'sldm']);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const SIZE = new Intl.NumberFormat('es', { maximumFractionDigits: 1 });
export const MAX_SUMMARY = 2000;
const MAX_VERSION = 20;
const MAX_FILE_NAME = 200;
/**
 * The summary and the notes travel in the query, beside the file: written as the address carries them
 * (an accent takes six characters, a curly quote nine), they must leave room in the request line,
 * which the server cuts at 16 KB.
 */
const MAX_ENCODED = 8000;

/** Whether `text` still fits in the address once encoded. @param {string} text */
function fitsInQuery(text) {
  return new URLSearchParams({ text: text.trim() }).toString().length - 'text='.length <= MAX_ENCODED;
}

const TOO_MANY_SYMBOLS = 'Tiene demasiados símbolos o tildes para enviarlo con el archivo: acórtelo, o complételo después en la ficha.';

/** Where the preview of a PDF is asked (SC-2026-068). @param {string} id */
export function previewPath(id) {
  return `/documents/${encodeURIComponent(id)}/vista`;
}

/** @param {string} fileName */
export function extensionOf(fileName) {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : '';
}

/** The title the server proposes for a file: `Manual_de_usuario v2.docx` → `Manual de usuario v2`. @param {string} fileName */
export function titleFromFileName(fileName) {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const extension = extensionOf(base);
  const stem = extension ? base.slice(0, -(extension.length + 1)) : base;
  return stem.replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** `1 536` bytes as «1,5 KB». @param {unknown} bytes */
export function formatBytes(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${SIZE.format(bytes / 1024)} KB`;
  return `${SIZE.format(bytes / (1024 * 1024))} MB`;
}

/**
 * What is wrong with a file before sending it: its format, its size. Whether its content matches its
 * extension, has macros or a secret, only the server can tell.
 * @param {{ name: string, size: number }} file
 * @param {FileLimits} limits
 * @returns {string | undefined}
 */
export function fileProblem(file, { formatos, maxBytes }) {
  const extension = extensionOf(file.name);
  if (file.name.length > MAX_FILE_NAME) return `El nombre del archivo tiene más de ${MAX_FILE_NAME} caracteres: acórtelo antes de subirlo.`;
  if (MACRO_FORMATS.has(extension)) return `.${extension} es un formato con macros: no se acepta.`;
  if (!formatos.includes(extension)) return `No se aceptan archivos .${extension || '(sin extensión)'}. Se aceptan: ${formatos.join(', ')}.`;
  if (file.size === 0) return 'El archivo está vacío.';
  if (file.size > maxBytes) return `Pesa ${formatBytes(file.size)} y el máximo es ${formatBytes(maxBytes)}.`;
  return undefined;
}

/** The values of the form of a new document; the project and the module may come chosen. @param {string} [proyecto] @param {string} [modulo] */
export function documentValues(proyecto = '', modulo = '') {
  return { proyecto, modulo, titulo: '', resumen: '', version: '1', fecha: '', clase: '', responsable: '', revisar_el: '' };
}

/**
 * What is wrong in the form of a new document, by field. Without a title, the one of the file name
 * counts, as the server does.
 * @param {DocumentValues} values
 * @param {{ name: string, size: number } | null} file
 * @param {FileLimits} limits
 * @returns {DocumentErrors}
 */
export function validateDocument(values, file, limits) {
  /** @type {DocumentErrors} */
  const errors = {};
  const problem = file ? fileProblem(file, limits) : 'Elija el archivo.';
  if (problem) errors.archivo = problem;
  if (!values.proyecto) errors.proyecto = 'Elija el proyecto.';
  const title = values.titulo.trim() || (file ? titleFromFileName(file.name) : '');
  if (file && (title.length < 3 || title.length > 120)) errors.titulo = 'Escriba un título de 3 a 120 caracteres.';
  if (values.resumen.trim().length > MAX_SUMMARY) errors.resumen = `Escriba hasta ${MAX_SUMMARY} caracteres.`;
  else if (!fitsInQuery(values.resumen)) errors.resumen = TOO_MANY_SYMBOLS;
  if (values.version.trim().length > MAX_VERSION) errors.version = `Escriba hasta ${MAX_VERSION} caracteres.`;
  if (values.fecha && !DAY.test(values.fecha)) errors.fecha = 'Indique una fecha.';
  if (values.revisar_el && !DAY.test(values.revisar_el)) errors.revisar_el = 'Indique una fecha.';
  return errors;
}

/**
 * The version after `current` when it is a plain number, as the server numbers it; otherwise the new
 * one has to be given.
 * @param {unknown} current
 */
export function nextVersion(current) {
  return typeof current === 'string' && /^\d+$/.test(current) ? String(Number(current) + 1) : undefined;
}

/**
 * What is wrong in the form of a new version, by field.
 * @param {VersionValues} values
 * @param {{ name: string, size: number } | null} file
 * @param {FileLimits} limits
 * @param {unknown} current The version the document has.
 * @returns {DocumentErrors}
 */
export function validateVersion(values, file, limits, current) {
  /** @type {DocumentErrors} */
  const errors = {};
  const problem = file ? fileProblem(file, limits) : 'Elija el archivo de la nueva versión.';
  if (problem) errors.archivo = problem;
  const version = values.version.trim();
  if (!version && nextVersion(current) === undefined) errors.version = `La versión actual es «${String(current)}»: indique la nueva.`;
  else if (version && version === String(current)) errors.version = `La versión ${version} ya es la actual.`;
  else if (version.length > MAX_VERSION) errors.version = `Escriba hasta ${MAX_VERSION} caracteres.`;
  if (values.notas.trim().length > MAX_SUMMARY) errors.notas = `Escriba hasta ${MAX_SUMMARY} caracteres.`;
  else if (!fitsInQuery(values.notas)) errors.notas = TOO_MANY_SYMBOLS;
  return errors;
}

/** @param {Record<string, string>} values */
function query(values) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value.trim()) params.set(key, value.trim());
  return params.toString();
}

/**
 * Where a new document is sent: its file goes in the body, the rest in the query.
 * @param {DocumentValues} values
 * @param {string} fileName
 */
export function registerPath(values, fileName) {
  return `/documents?${query({
    project: values.proyecto,
    fileName,
    modulo: values.modulo,
    titulo: values.titulo,
    resumen: values.resumen,
    version: values.version,
    fecha_documento: values.fecha,
    // SC-2026-049: what it is, who keeps it up to date and when it is reviewed again.
    clase: values.clase ?? '',
    responsable: values.responsable ?? '',
    revisar_el: values.revisar_el ?? '',
  })}`;
}

/**
 * Where a new version of document `id` is sent.
 * @param {string} id
 * @param {VersionValues} values
 * @param {string} fileName
 */
export function versionPath(id, values, fileName) {
  return `/documents/${id}/versions?${query({ fileName, version: values.version, notas: values.notas })}`;
}

/**
 * Where the file of document `id` is downloaded: the current one, or the one of the version left by `commit`
 * (SC-2026-029).
 * @param {string} id
 * @param {string} [commit]
 */
export function fileOfVersion(id, commit) {
  return commit ? `/documents/${id}/archivo?${query({ commit })}` : `/documents/${id}/archivo`;
}

/**
 * The name a downloaded file is saved with, from `Content-Disposition` (`filename*=UTF-8''…`).
 * @param {string} disposition
 */
export function fileNameFrom(disposition) {
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1];
  if (!encoded) return 'documento';
  try {
    return decodeURIComponent(encoded);
  } catch {
    return 'documento';
  }
}

/**
 * Hands a downloaded file to the browser, which saves it as `fileName`.
 * @param {Blob} blob
 * @param {string} fileName
 */
export function saveFile(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  // The browser has taken the file by the next turn; the URL is not needed after that.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

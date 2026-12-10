import { createHash } from 'node:crypto';
import { documentText, MAX_INFLATED_BYTES, reviewOf, type TextPart, TooLargeToReview, UnreadableDocument } from './office-text.ts';
import { mayHaveSecrets, scanSecrets } from './secrets.ts';
import { WINDOWS_RESERVED } from './text.ts';
import type { Entry } from './types.ts';

/**
 * Whether a note names its attachment as a file of its own `doc/` folder, as the server always writes it, and not as a
 * path that leaves it: a note edited by hand could point a download or a restore at another project's file
 * (SC-2026-029).
 */
export function namesOwnAttachment(frontmatter: Record<string, unknown>): boolean {
  const archivo = String(frontmatter['archivo'] ?? '');
  return /^doc\/[^/\\]+$/.test(archivo) && archivo !== 'doc/.' && archivo !== 'doc/..';
}

/** Vault path of a document's attachment: `archivo` is relative to the folder that owns `doc/`. */
export function documentFilePath(document: Pick<Entry, 'path' | 'frontmatter'>): string {
  const noteFolder = document.path.slice(0, document.path.lastIndexOf('/'));
  return `${noteFolder}/${String(document.frontmatter['archivo'] ?? '').replace(/^doc\//, '')}`;
}

/**
 * Attachments of a project or module (`doc/`): manuals, specifications, spreadsheets, decks, test
 * documents. They are stored untouched, so only formats on this list are accepted, and the content
 * must match the extension (an executable renamed to `.pdf` is rejected). Macros are never accepted.
 */
type Signature = 'pdf' | 'zip' | 'ole' | 'png' | 'jpeg' | 'gif' | 'webp' | 'rtf' | 'text';

const FORMATS: Record<string, Signature> = {
  pdf: 'pdf',
  docx: 'zip',
  xlsx: 'zip',
  pptx: 'zip',
  vsdx: 'zip',
  odt: 'zip',
  ods: 'zip',
  odp: 'zip',
  doc: 'ole',
  xls: 'ole',
  ppt: 'ole',
  png: 'png',
  jpg: 'jpeg',
  jpeg: 'jpeg',
  gif: 'gif',
  webp: 'webp',
  rtf: 'rtf',
  txt: 'text',
  csv: 'text',
  drawio: 'text',
};

/** Office formats whose purpose is to carry macros. */
const MACRO_FORMATS = new Set(['docm', 'dotm', 'xlsm', 'xltm', 'xlam', 'pptm', 'potm', 'ppsm', 'sldm']);

const MAGIC: Record<Exclude<Signature, 'text' | 'webp'>, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d],
  zip: [0x50, 0x4b, 0x03, 0x04],
  ole: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
  png: [0x89, 0x50, 0x4e, 0x47],
  jpeg: [0xff, 0xd8, 0xff],
  gif: [0x47, 0x49, 0x46, 0x38],
  rtf: [0x7b, 0x5c, 0x72, 0x74, 0x66],
};

export const SUPPORTED_FORMATS = Object.keys(FORMATS);

export interface DocumentInspection {
  formato: string;
  sha256: string;
  tamano_bytes: number;
  problems: string[];
}

function startsWith(bytes: Uint8Array, prefix: number[]): boolean {
  return prefix.every((value, index) => bytes[index] === value);
}

function contains(bytes: Uint8Array, text: string, encoding: 'latin1' | 'utf16le' = 'latin1'): boolean {
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).includes(Buffer.from(text, encoding));
}

function signatureMatches(signature: Signature, bytes: Uint8Array): boolean {
  if (signature === 'text') return !bytes.subarray(0, 64 * 1024).includes(0);
  if (signature === 'webp') return startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && Buffer.from(bytes.subarray(8, 12)).toString('latin1') === 'WEBP';
  return startsWith(bytes, MAGIC[signature]);
}

/**
 * Macro storage: the VBA project of Office files (zip entry or OLE stream name) and the Basic
 * libraries of OpenDocument files. Names only, so the document text cannot trigger a false positive.
 */
function hasMacros(signature: Signature, bytes: Uint8Array): boolean {
  if (signature === 'zip') return contains(bytes, 'vbaProject.bin') || contains(bytes, 'Basic/script-lc.xml');
  if (signature === 'ole') return contains(bytes, '_VBA_PROJECT', 'utf16le');
  return false;
}

export function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : '';
}

/** At most this many secrets are listed: the person learns where to look, not every one. */
const MAX_SECRET_PROBLEMS = 20;

/**
 * Where the secret scan found something in a document that is not plain text (SC-2026-029): the part of the document,
 * and the cell or the paragraph when it is known. A document that cannot be read, or that uncompresses beyond the
 * limit, is not taken: what it holds could not be reviewed.
 */
function secretProblems(formato: string, bytes: Uint8Array, maxInflated: number): string[] {
  let parts: TextPart[];
  try {
    parts = documentText(formato, bytes, maxInflated);
  } catch (error) {
    if (error instanceof TooLargeToReview) return [`al descomprimirse supera ${Math.round(maxInflated / (1024 * 1024))} MB y no se puede revisar`];
    if (error instanceof UnreadableDocument) return [`no se pudo leer su contenido para revisarlo (${error.message})`];
    throw error;
  }
  const problems = new Set<string>();
  for (const { part, text, lineLabel } of parts) {
    if (!mayHaveSecrets(text)) continue;
    for (const finding of scanSecrets(text)) {
      const label = lineLabel?.(finding.line);
      problems.add(`posible secreto (${finding.pattern}) en ${part}${label ? `, ${label}` : ''}`);
    }
  }
  return [...problems].slice(0, MAX_SECRET_PROBLEMS);
}

/** Checks an attachment before it is stored; `problems` is empty when it can be accepted. */
export function inspectDocument(fileName: string, bytes: Uint8Array, maxBytes: number, maxInflated = MAX_INFLATED_BYTES): DocumentInspection {
  const formato = extensionOf(fileName);
  const problems: string[] = [];
  const signature = FORMATS[formato];
  if (MACRO_FORMATS.has(formato)) problems.push(`.${formato} es un formato con macros; no se aceptan`);
  else if (!signature) problems.push(`formato .${formato || '(sin extensión)'} no permitido; se aceptan: ${SUPPORTED_FORMATS.join(', ')}`);
  if (bytes.byteLength === 0) problems.push('el archivo está vacío');
  if (bytes.byteLength > maxBytes) problems.push(`supera el límite de ${Math.round(maxBytes / (1024 * 1024))} MB`);
  if (signature && bytes.byteLength > 0) {
    if (!signatureMatches(signature, bytes)) problems.push(`el contenido no corresponde a un archivo .${formato}`);
    else if (hasMacros(signature, bytes)) problems.push('el documento contiene macros; no se aceptan');
    else if (signature === 'text') {
      // Plain-text attachments are readable, so they get the same secret scan as notes.
      for (const finding of scanSecrets(Buffer.from(bytes).toString('utf8'))) {
        problems.push(`posible secreto (${finding.pattern}) en la línea ${finding.line}`);
      }
    } else if (reviewOf(formato)) problems.push(...secretProblems(formato, bytes, maxInflated));
  }
  return { formato, sha256: createHash('sha256').update(bytes).digest('hex'), tamano_bytes: bytes.byteLength, problems };
}

/** File name safe for the vault (Windows rules), keeping the original name as far as possible. */
export function attachmentFileName(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const extension = extensionOf(base);
  const stem = (extension ? base.slice(0, -(extension.length + 1)) : base)
    .normalize('NFC')
    // biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what this replaces.
    .replace(/[<>:"|?*\u0000-\u001f]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '');
  const safeStem = WINDOWS_RESERVED.test(stem) || !stem ? `documento-${stem || 'sin-nombre'}` : stem;
  return extension ? `${safeStem.slice(0, 100)}.${extension}` : safeStem.slice(0, 100);
}

/** Title proposed from a file name: `Manual_de_usuario v2.docx` → `Manual de usuario v2`. */
export function titleFromFileName(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const extension = extensionOf(base);
  const stem = extension ? base.slice(0, -(extension.length + 1)) : base;
  return stem.replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

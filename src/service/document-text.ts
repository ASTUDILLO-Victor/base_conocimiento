import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { documentFilePath, namesOwnAttachment } from '../knowledge/documents.ts';
import { isValidId } from '../knowledge/ids.ts';
import { documentText } from '../knowledge/office-text.ts';
import { stripAccents } from '../knowledge/text.ts';
import type { Entry } from '../knowledge/types.ts';
import type { ServiceContext } from './context.ts';

/**
 * The text of the documents (SC-2026-068): what the server extracts of each file, kept apart in
 * `<configDir>/documentos-texto/<ID>.txt` (never in the vault, in git nor in a backup), with the sum of the file it came
 * from on its first line. It is derived: a file missing or of another sum is made again when it is asked for.
 */

export const TEXT_DIR = 'documentos-texto';
/** The text kept of a document, at most. */
const MAX_TEXT = 2_000_000;
/** The characters a fragment shows around what matched. */
const AROUND = 80;
/** The texts one search may extract; the rest are made by the warm-up at start, and meanwhile match by their card. */
export const MAX_EXTRACTIONS_PER_SEARCH = 10;

/** Where the text of document `id` is kept; an ID that is not one never names a file (a note edited by hand). */
function textFile(ctx: ServiceContext, id: string): string {
  if (!isValidId(id)) throw new Error(`«${id}» no es un ID: su texto no se guarda`);
  return path.join(ctx.deps.config.configDir, TEXT_DIR, `${id}.txt`);
}

/** The next turn of the event loop: a long extraction lets the other requests go first. */
const nextTurn = () => new Promise<void>((resolve) => setImmediate(resolve));

/**
 * The text of a document's file: the one kept, or made again (and kept) when it is missing or of another file. With a
 * budget, a text not kept is made only while the budget lasts; past it the answer is undefined (not made yet).
 */
export async function documentTextOf(ctx: ServiceContext, entry: Entry, budget?: { left: number }): Promise<string | undefined> {
  if (!isValidId(entry.id)) return '';
  const sum = String(entry.frontmatter['sha256'] ?? '');
  const file = textFile(ctx, entry.id);
  const kept = await readFile(file, 'utf8').catch(() => undefined);
  if (kept !== undefined) {
    const cut = kept.indexOf('\n');
    if (cut >= 0 && kept.slice(0, cut) === sum) return kept.slice(cut + 1);
  }
  if (budget) {
    if (budget.left <= 0) return undefined;
    budget.left--;
  }
  // A note edited by hand must not point the text at another project's file.
  if (!namesOwnAttachment(entry.frontmatter)) return '';
  const bytes = await ctx.deps.repo.readBytes(documentFilePath(entry));
  if (!bytes) return '';
  await nextTurn();
  let text = '';
  try {
    text = documentText(String(entry.frontmatter['formato'] ?? ''), bytes)
      .map((part) => part.text)
      .join('\n')
      .slice(0, MAX_TEXT);
  } catch {
    // A file that cannot be read has no text to search; its card still can be.
    text = '';
  }
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${randomBytes(4).toString('hex')}.tmp`;
  try {
    await writeFile(temporary, `${sum}\n${text}`, 'utf8');
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
  return text;
}

/** Keeps the text of a document right after it is uploaded or restored; a failure is only logged: it is made when asked. */
export async function indexDocumentText(ctx: ServiceContext, id: string): Promise<void> {
  const entry = ctx.deps.index.get(id);
  if (entry?.type !== 'documento') return;
  await documentTextOf(ctx, entry).catch((error: unknown) => console.error('[kb] texto del documento:', error));
}

/** Makes, one by one and in the background, the texts not kept yet (at start): a search then finds them all. */
export async function warmDocumentTexts(ctx: ServiceContext): Promise<number> {
  let made = 0;
  for (const entry of ctx.deps.index.list({ types: ['documento'] })) {
    const budget = { left: 1 };
    await documentTextOf(ctx, entry, budget).catch((error: unknown) => console.error(`[kb] texto de ${entry.id}:`, error));
    if (budget.left === 0) made++;
    await nextTurn();
  }
  return made;
}

/** Text compared without case or accents. */
const fold = (text: string) => stripAccents(text).toLowerCase();

/** Whether every word (already folded) is in the text: cheap, one pass over the folded text. */
export function textHasWords(text: string, words: readonly string[]): boolean {
  if (!words.length || !text) return false;
  const folded = fold(text);
  return words.every((word) => folded.includes(word));
}

/**
 * A fragment of the original text around the first word (already folded), or undefined when the text lacks a word. It
 * reads only a window around where the folded text has it, character by character, so a position is one in the original.
 */
export function textMatch(text: string, words: readonly string[]): string | undefined {
  if (!textHasWords(text, words)) return undefined;
  const word = words[0]!;
  const near = fold(text).indexOf(word);
  // Folding may change a length here and there: the window is wide enough to find the word again in the original.
  const from = Math.max(0, near - AROUND * 4);
  const chars = [...text.slice(from, near + word.length + AROUND * 4)];
  const folded = chars.map((char) => fold(char) || char.toLowerCase());
  const joined = folded.join('');
  const at = Math.max(0, joined.indexOf(word));
  let length = 0;
  let index = 0;
  while (index < folded.length && length + folded[index]!.length <= at) length += folded[index++]!.length;
  const start = Math.max(0, index - AROUND);
  const end = Math.min(chars.length, index + word.length + AROUND);
  const before = from + start > 0 ? '…' : '';
  const after = end < chars.length || from + chars.join('').length < text.length ? '…' : '';
  return `${before}${chars.slice(start, end).join('').replace(/\s+/g, ' ').trim()}${after}`;
}

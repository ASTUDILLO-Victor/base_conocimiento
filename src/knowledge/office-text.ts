import { inflateRawSync, inflateSync, constants as zlib } from 'node:zlib';

/**
 * The text of a document that is not plain text, for the secret scan (SC-2026-029), with no library: the office
 * formats that are a ZIP of XML (Word, Excel, PowerPoint, Visio and OpenDocument) are read whole; RTF is text with
 * control words; PDF and the old binary formats of Office are read in part, from the strings that can be seen in them.
 * Images are not read.
 */

/** A part of a document with its text, named as the person who uploads it would look for it. */
export interface TextPart {
  /** «el cuerpo del documento», «la hoja «Datos»», «la diapositiva 3». */
  part: string;
  text: string;
  /** What a line of `text` is, when it says more than the part: the cell of a sheet, the paragraph of the body. */
  lineLabel?: (line: number) => string | undefined;
}

/** What the parts of an office file can grow to once uncompressed, all together; a document beyond it is not taken. */
export const MAX_INFLATED_BYTES = 100 * 1024 * 1024;

/** The document uncompresses beyond `MAX_INFLATED_BYTES`: a ZIP bomb, or a file too large to be reviewed. */
export class TooLargeToReview extends Error {}
/** The container could not be read: a ZIP without its directory, encrypted parts, an unknown compression. */
export class UnreadableDocument extends Error {}

const ZIP_FORMATS = new Set(['docx', 'xlsx', 'pptx', 'vsdx', 'odt', 'ods', 'odp']);
const PARTIAL_FORMATS = new Set(['pdf', 'doc', 'xls', 'ppt']);
/** A directory with more entries than this is not an office file anybody wrote by hand. */
const MAX_ZIP_ENTRIES = 50_000;

/** Whether the secret scan can read a format: whole, in part, or not at all (images). */
export function reviewOf(formato: string): 'completo' | 'parcial' | undefined {
  if (ZIP_FORMATS.has(formato) || formato === 'rtf') return 'completo';
  return PARTIAL_FORMATS.has(formato) ? 'parcial' : undefined;
}

/** The parts of a document with their text, or none for a format that is not read. */
export function documentText(formato: string, bytes: Uint8Array, maxInflated = MAX_INFLATED_BYTES): TextPart[] {
  const buffer = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const budget = { left: maxInflated };
  if (ZIP_FORMATS.has(formato)) return zipText(formato, new Zip(buffer, budget));
  if (formato === 'rtf') return [{ part: 'el documento', text: rtfText(buffer.toString('latin1')) }];
  if (formato === 'pdf') return [{ part: 'el contenido del PDF', text: pdfText(buffer, budget) }];
  if (formato === 'doc' || formato === 'xls' || formato === 'ppt') return [{ part: 'el contenido del documento', text: visibleStrings(buffer) }];
  return [];
}

// ---------------------------------------------------------------- ZIP

interface ZipEntry {
  method: number;
  flags: number;
  compressedSize: number;
  offset: number;
}

/** The entries of a ZIP by name, from its central directory; each one uncompressed on demand, within the budget. */
class Zip {
  private readonly entries = new Map<string, ZipEntry>();
  private readonly bytes: Buffer;
  private readonly budget: { left: number };

  constructor(bytes: Buffer, budget: { left: number }) {
    this.bytes = bytes;
    this.budget = budget;
    const end = this.endOfDirectory();
    const count = bytes.readUInt16LE(end + 10);
    if (count > MAX_ZIP_ENTRIES) throw new TooLargeToReview(`${count} partes`);
    let at = bytes.readUInt32LE(end + 16);
    for (let index = 0; index < count; index++) {
      if (at + 46 > bytes.length || bytes.readUInt32LE(at) !== 0x02014b50) throw new UnreadableDocument('directorio del ZIP incompleto');
      const nameLength = bytes.readUInt16LE(at + 28);
      const name = bytes.toString('utf8', at + 46, at + 46 + nameLength);
      this.entries.set(name, {
        flags: bytes.readUInt16LE(at + 8),
        method: bytes.readUInt16LE(at + 10),
        compressedSize: bytes.readUInt32LE(at + 20),
        offset: bytes.readUInt32LE(at + 42),
      });
      at += 46 + nameLength + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32);
    }
  }

  /** The end-of-directory record: in the last 64 KB plus its own 22 bytes, read backwards. */
  private endOfDirectory(): number {
    const lowest = Math.max(0, this.bytes.length - 65_557);
    for (let at = this.bytes.length - 22; at >= lowest; at--) {
      if (this.bytes.readUInt32LE(at) === 0x06054b50) return at;
    }
    throw new UnreadableDocument('sin directorio del ZIP');
  }

  names(): string[] {
    return [...this.entries.keys()];
  }

  /** The text of an entry, or undefined when the ZIP does not have it. */
  text(name: string): string | undefined {
    const entry = this.entries.get(name);
    if (!entry) return undefined;
    // Bit 0: the entry is encrypted, and its bytes say nothing.
    if (entry.flags & 1) throw new UnreadableDocument(`${name} está cifrada`);
    const { bytes } = this;
    if (entry.offset + 30 > bytes.length || bytes.readUInt32LE(entry.offset) !== 0x04034b50)
      throw new UnreadableDocument(`${name} no está donde dice el directorio`);
    const start = entry.offset + 30 + bytes.readUInt16LE(entry.offset + 26) + bytes.readUInt16LE(entry.offset + 28);
    const data = bytes.subarray(start, start + entry.compressedSize);
    let raw: Buffer;
    if (entry.method === 0) raw = data;
    else if (entry.method === 8) raw = inflateWithin(() => inflateRawSync(data, { maxOutputLength: Math.max(1, this.budget.left) }), name);
    else throw new UnreadableDocument(`${name} usa una compresión desconocida (${entry.method})`);
    this.budget.left -= raw.length;
    if (this.budget.left < 0) throw new TooLargeToReview(name);
    return raw.toString('utf8');
  }
}

/** Runs an inflate bounded by `maxOutputLength`: beyond it, the document is too large to review. */
function inflateWithin(inflate: () => Buffer, what: string): Buffer {
  try {
    return inflate();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ERR_BUFFER_TOO_LARGE') throw new TooLargeToReview(what);
    throw new UnreadableDocument(`${what} no se puede descomprimir`);
  }
}

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };

/**
 * The text of an XML part: a paragraph (of Word, of the drawings of PowerPoint, of OpenDocument) or a line break ends a
 * line, a tab is a tab, and every other tag goes away, so the runs a word is split into join again.
 */
export function xmlText(xml: string): string {
  return xml
    .replace(/<\/(?:w:p|a:p|text:p|text:h)>|<(?:w:br|w:cr|a:br|text:line-break)\b[^>]*\/>/g, '\n')
    .replace(/<(?:w:tab|text:tab)\b[^>]*\/>/g, '\t')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
      if (name[0] !== '#') return ENTITIES[name] ?? whole;
      const code = name[1] === 'x' || name[1] === 'X' ? Number.parseInt(name.slice(2), 16) : Number.parseInt(name.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    });
}

/** The value of an attribute in a tag's text, without parsing the XML. */
function attribute(tag: string, name: string): string | undefined {
  return new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
}

/** The parts a relationships file points to, by id, as paths of the ZIP relative to `folder`. */
function relationships(zip: Zip, file: string, folder: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const [tag] of (zip.text(file) ?? '').matchAll(/<Relationship\b[^>]*>/g)) {
    const id = attribute(tag, 'Id');
    const target = attribute(tag, 'Target');
    if (id && target) found.set(id, resolvePath(folder, target));
  }
  return found;
}

/** `../notesSlides/n1.xml` from `ppt/slides`: `ppt/notesSlides/n1.xml`; an absolute target starts at the root. */
function resolvePath(folder: string, target: string): string {
  const parts = target.startsWith('/') ? [] : folder.split('/').filter(Boolean);
  for (const piece of target.split('/')) {
    if (piece === '..') parts.pop();
    else if (piece && piece !== '.') parts.push(piece);
  }
  return parts.join('/');
}

/** The number in a part's file name (`slide12.xml` → 12), to keep parts in their order. */
function numberIn(name: string): number {
  return Number(/(\d+)\.xml$/.exec(name)?.[1] ?? 0);
}

function sortedMatching(zip: Zip, pattern: RegExp): string[] {
  return zip
    .names()
    .filter((name) => pattern.test(name))
    .sort((a, b) => numberIn(a) - numberIn(b));
}

function zipText(formato: string, zip: Zip): TextPart[] {
  switch (formato) {
    case 'docx':
      return wordText(zip);
    case 'xlsx':
      return excelText(zip);
    case 'pptx':
      return powerPointText(zip);
    case 'vsdx':
      return sortedMatching(zip, /^visio\/pages\/page\d+\.xml$/).map((name, index) => ({
        part: `la página ${index + 1} del dibujo`,
        text: xmlText(zip.text(name) ?? ''),
      }));
    default:
      return openDocumentText(formato, zip);
  }
}

function wordText(zip: Zip): TextPart[] {
  const parts: TextPart[] = [];
  const body = zip.text('word/document.xml');
  if (body !== undefined) parts.push({ part: 'el cuerpo del documento', text: xmlText(body), lineLabel: (line) => `párrafo ${line}` });
  const others: Array<[RegExp, string]> = [
    [/^word\/header\d*\.xml$/, 'un encabezado'],
    [/^word\/footer\d*\.xml$/, 'un pie de página'],
    [/^word\/footnotes\.xml$/, 'las notas al pie'],
    [/^word\/endnotes\.xml$/, 'las notas finales'],
    [/^word\/comments\.xml$/, 'los comentarios'],
  ];
  for (const [pattern, part] of others) {
    for (const name of sortedMatching(zip, pattern)) parts.push({ part, text: xmlText(zip.text(name) ?? '') });
  }
  return parts;
}

/**
 * Each cell with text is a line, labeled with its sheet and its reference: the shared strings, the strings written in
 * the cell and the formulas. A string nobody uses in a sheet is still read, as «las celdas de texto».
 */
function excelText(zip: Zip): TextPart[] {
  const shared = [...(zip.text('xl/sharedStrings.xml') ?? '').matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((match) => xmlText(match[1] ?? ''));
  const used = new Set<number>();
  const sheets = relationships(zip, 'xl/_rels/workbook.xml.rels', 'xl');
  const parts: TextPart[] = [];
  for (const [tag] of (zip.text('xl/workbook.xml') ?? '').matchAll(/<sheet\b[^>]*>/g)) {
    const path = sheets.get(attribute(tag, 'r:id') ?? '');
    const xml = path ? zip.text(path) : undefined;
    if (xml === undefined) continue;
    const lines: string[] = [];
    const cells: string[] = [];
    for (const match of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attributes = ` ${match[1] ?? ''}`;
      const inner = match[2] ?? '';
      const reference = attribute(attributes, 'r') ?? '';
      const kind = attribute(attributes, 't');
      const value = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1];
      const formula = /<f\b[^>]*>([\s\S]*?)<\/f>/.exec(inner)?.[1];
      let text: string | undefined;
      if (kind === 's' && value !== undefined) {
        used.add(Number(value));
        text = shared[Number(value)];
      } else if (kind === 'inlineStr') text = xmlText(/<is>([\s\S]*?)<\/is>/.exec(inner)?.[1] ?? '');
      else if (kind === 'str' && value !== undefined) text = xmlText(value);
      for (const found of [text, formula === undefined ? undefined : xmlText(formula)]) {
        if (!found) continue;
        lines.push(found.replace(/\r?\n/g, ' '));
        cells.push(reference);
      }
    }
    parts.push({
      part: `la hoja «${xmlText(attribute(tag, 'name') ?? '')}»`,
      text: lines.join('\n'),
      lineLabel: (line) => (cells[line - 1] ? `celda ${cells[line - 1]}` : undefined),
    });
  }
  const unused = shared.filter((_, index) => !used.has(index));
  if (unused.length) parts.push({ part: 'las celdas de texto', text: unused.map((text) => text.replace(/\r?\n/g, ' ')).join('\n') });
  for (const name of sortedMatching(zip, /^xl\/comments\d*\.xml$/)) parts.push({ part: 'los comentarios', text: xmlText(zip.text(name) ?? '') });
  return parts;
}

/** The slides in the order of the presentation, each with its notes; a slide the presentation does not list is still read. */
function powerPointText(zip: Zip): TextPart[] {
  const targets = relationships(zip, 'ppt/_rels/presentation.xml.rels', 'ppt');
  const ordered = [...(zip.text('ppt/presentation.xml') ?? '').matchAll(/<p:sldId\b[^>]*>/g)]
    .map(([tag]) => targets.get(attribute(tag, 'r:id') ?? ''))
    .filter((path): path is string => path !== undefined);
  const slides = [...new Set([...ordered, ...sortedMatching(zip, /^ppt\/slides\/slide\d+\.xml$/)])];
  const parts: TextPart[] = [];
  slides.forEach((slide, index) => {
    const xml = zip.text(slide);
    if (xml === undefined) return;
    parts.push({ part: `la diapositiva ${index + 1}`, text: xmlText(xml) });
    const folder = slide.slice(0, slide.lastIndexOf('/'));
    const file = slide.slice(slide.lastIndexOf('/') + 1);
    for (const path of relationships(zip, `${folder}/_rels/${file}.rels`, folder).values()) {
      if (/\/notesSlides\/notesSlide\d+\.xml$/.test(path))
        parts.push({ part: `las notas de la diapositiva ${index + 1}`, text: xmlText(zip.text(path) ?? '') });
    }
  });
  for (const name of sortedMatching(zip, /^ppt\/comments\/[^/]+\.xml$/)) parts.push({ part: 'los comentarios', text: xmlText(zip.text(name) ?? '') });
  return parts;
}

/** A sheet of a spreadsheet or a slide of a presentation by its name; a text document is its body and its page styles. */
function openDocumentText(formato: string, zip: Zip): TextPart[] {
  const content = zip.text('content.xml') ?? '';
  const parts: TextPart[] = [];
  if (formato === 'ods' || formato === 'odp') {
    const element = formato === 'ods' ? 'table:table' : 'draw:page';
    const pattern = new RegExp(`<${element}\\b([^>]*)>([\\s\\S]*?)</${element}>`, 'g');
    let index = 0;
    for (const match of content.matchAll(pattern)) {
      index++;
      const name = xmlText(attribute(` ${match[1] ?? ''}`, formato === 'ods' ? 'table:name' : 'draw:name') ?? '');
      parts.push({ part: formato === 'ods' ? `la hoja «${name}»` : `la diapositiva ${index}`, text: xmlText(match[2] ?? '') });
    }
    if (!index) parts.push({ part: 'el contenido del documento', text: xmlText(content) });
  } else {
    parts.push({ part: 'el cuerpo del documento', text: xmlText(content), lineLabel: (line) => `párrafo ${line}` });
  }
  const styles = zip.text('styles.xml');
  if (styles !== undefined) parts.push({ part: 'los encabezados y pies de página', text: xmlText(styles) });
  return parts;
}

// ---------------------------------------------------------------- RTF

/**
 * The text of an RTF: line ends of the file do not count (RTF ignores them), `\par` ends a paragraph, a `\'e1` is its
 * character, and the control words and braces go away.
 */
export function rtfText(rtf: string): string {
  return rtf
    .replace(/\r?\n/g, '')
    .replace(/\\par\b ?/g, '\n')
    .replace(/\\'([0-9a-f]{2})/gi, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)))
    .replace(/\\[a-z]+-?\d* ?/gi, '')
    .replace(/\\([\\{}])/g, '$1')
    .replace(/[{}]/g, '');
}

// ---------------------------------------------------------------- PDF and the old binary formats

/**
 * Runs of 4 to 4.096 printable characters, as single bytes and (unless told not to) as UTF-16: what can be read of a binary file. A longer
 * run is cut in pieces (an unbounded one overflows the stack of the regular expression on megabytes of the same byte).
 */
const RUN = /[\x20-\x7e\xa0-\xff\t]{4,4096}/g;
export function visibleStrings(bytes: Buffer, utf16 = true): string {
  const runs: string[] = [];
  for (const match of bytes.toString('latin1').matchAll(RUN)) runs.push(match[0]);
  for (const offset of utf16 ? [0, 1] : []) {
    const even = bytes.subarray(offset, offset + ((bytes.length - offset) & ~1));
    for (const match of even.toString('utf16le').matchAll(RUN)) runs.push(match[0]);
  }
  return runs.join('\n');
}

/** Streams of a PDF that are not text: images, font programs, color profiles and cross-reference tables. */
const NOT_TEXT =
  /\/Subtype\s*\/(?:Image|Type1C|CIDFontType0C|OpenType)\b|\/Length[123]\b|\/Type\s*\/XRef\b|\/Alternate\b|\/(?:ASCII85Decode|ASCIIHexDecode|LZWDecode|DCTDecode|JPXDecode|CCITTFaxDecode|JBIG2Decode)\b/;

/**
 * What can be read of a PDF without its fonts: the strings of the file as it is (links, metadata, forms) and, from each
 * compressed stream of content, the strings it shows, one line for each text block. Images, fonts and the like are not
 * uncompressed. A text whose font maps its own codes (common with embedded fonts) does not come out as letters, and is
 * not read. The review is partial already: when the streams exceed the budget, the rest is left unread instead of
 * refusing the file, and the budget still bounds the memory.
 */
function pdfText(bytes: Buffer, budget: { left: number }): string {
  // The text of a PDF is never UTF-16 outside its strings: the single bytes are enough, and twice as fast.
  const lines = [visibleStrings(bytes, false)];
  // The streams read, for the codes of their fonts once every ToUnicode is known (SC-2026-068).
  const contents: string[] = [];
  const text = bytes.toString('latin1');
  for (const match of text.matchAll(/(?<!end)stream\r?\n/g)) {
    const start = (match.index ?? 0) + match[0].length;
    const end = text.indexOf('endstream', start);
    if (end < 0) break;
    const dictionary = text.slice(Math.max(0, text.lastIndexOf('obj', match.index ?? 0)), match.index ?? 0);
    if (!/\/FlateDecode\b/.test(dictionary) || NOT_TEXT.test(dictionary)) continue;
    let raw: Buffer;
    try {
      raw = inflateWithin(
        () => inflateSync(bytes.subarray(start, end), { maxOutputLength: Math.max(1, budget.left), finishFlush: zlib.Z_SYNC_FLUSH }),
        'un flujo del PDF',
      );
    } catch (error) {
      if (error instanceof TooLargeToReview) break;
      // A stream that does not inflate is one more thing that is not read; the rest of the file still is.
      continue;
    }
    budget.left -= raw.length;
    const content = raw.toString('latin1');
    contents.push(content);
    lines.push(shownStrings(content), visibleStrings(raw, false));
    if (budget.left <= 0) break;
  }
  // A font that maps its own codes (Identity-H, as browsers and word processors print) says how in its ToUnicode.
  const map = toUnicodeMap(contents.filter((content) => content.includes('begincmap')));
  if (map.size) for (const content of contents) if (!content.includes('begincmap')) lines.push(mappedStrings(content, map));
  return lines.join('\n');
}

/** A hex string of a CMap as the text it stands for: UTF-16BE, four digits each. */
function utf16Hex(hex: string): string {
  const digits = hex.replace(/\s+/g, '');
  let text = '';
  for (let at = 0; at + 4 <= digits.length; at += 4) text += String.fromCharCode(Number.parseInt(digits.slice(at, at + 4), 16));
  return text;
}

/** The codes a PDF's fonts may map, at most, all together: past it the rest are left out (SC-2026-068). */
export const MAX_CMAP_CODES = 65_536;

/**
 * The text between each `open` and the next `close`, in one pass with indexOf: a block never closed ends the scan, so a
 * file made to repeat `open` costs no more than its size.
 */
function blocksBetween(text: string, open: string, close: string): string[] {
  const blocks: string[] = [];
  let from = 0;
  for (;;) {
    const begin = text.indexOf(open, from);
    if (begin < 0) break;
    const finish = text.indexOf(close, begin + open.length);
    if (finish < 0) break;
    blocks.push(text.slice(begin + open.length, finish));
    from = finish + close.length;
  }
  return blocks;
}

/** The text blocks (`BT … ET`) of a content stream, in one pass over its operators. */
function textBlocks(content: string): string[] {
  const blocks: string[] = [];
  let open = -1;
  for (const operator of content.matchAll(/\b(?:BT|ET)\b/g)) {
    if (operator[0] === 'BT') open = operator.index + 2;
    else if (open >= 0) {
      blocks.push(content.slice(open, operator.index));
      open = -1;
    }
  }
  return blocks;
}

/**
 * The codes the fonts of a PDF map to letters (SC-2026-068): the `bfchar` and `bfrange` of their ToUnicode CMaps, merged
 * for the file, by the code in upper-case hex as the content stream writes it. Codes are of one or two bytes, a range
 * changes only its last byte (as the PDF reference says), and the map stops at MAX_CMAP_CODES.
 */
export function toUnicodeMap(cmaps: readonly string[]): Map<string, string> {
  const map = new Map<string, string>();
  const full = () => map.size >= MAX_CMAP_CODES;
  const codeWidth = (hex: string) => hex.length === 2 || hex.length === 4;
  for (const cmap of cmaps) {
    for (const block of blocksBetween(cmap, 'beginbfchar', 'endbfchar')) {
      for (const pair of block.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
        if (full()) return map;
        if (codeWidth(pair[1]!)) map.set(pair[1]!.toUpperCase(), utf16Hex(pair[2]!));
      }
    }
    for (const block of blocksBetween(cmap, 'beginbfrange', 'endbfrange')) {
      for (const range of block.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(?:<([0-9A-Fa-f]+)>|\[([^\]]*)\])/g)) {
        const width = range[1]!.length;
        if (!codeWidth(range[1]!) || range[2]!.length !== width) continue;
        const first = Number.parseInt(range[1]!, 16);
        const last = Number.parseInt(range[2]!, 16);
        if (!(last >= first) || last - first > 0xff) continue;
        const code = (value: number) => value.toString(16).toUpperCase().padStart(width, '0');
        if (range[3] !== undefined) {
          const base = Number.parseInt(range[3], 16);
          for (let value = first; value <= last && !full(); value++) map.set(code(value), String.fromCharCode(base + value - first));
        } else {
          let value = first;
          for (const item of (range[4] ?? '').matchAll(/<([0-9A-Fa-f]+)>/g)) {
            if (value > last || full()) break;
            map.set(code(value++), utf16Hex(item[1]!));
          }
        }
        if (full()) return map;
      }
    }
  }
  return map;
}

/** The hex strings a content stream shows inside each text block, through the codes of its fonts. */
export function mappedStrings(content: string, map: ReadonlyMap<string, string>): string {
  const width = map.keys().next().value?.length ?? 4;
  const blocks: string[] = [];
  for (const block of textBlocks(content)) {
    let text = '';
    for (const hex of block.matchAll(/<([0-9A-Fa-f\s]+)>/g)) {
      const digits = hex[1]!.replace(/\s+/g, '').toUpperCase();
      for (let at = 0; at + width <= digits.length; at += width) text += map.get(digits.slice(at, at + width)) ?? '';
    }
    if (text) blocks.push(text);
  }
  return blocks.join('\n');
}

/** The literal strings a content stream shows, joined inside each text block (`BT … ET`). */
function shownStrings(content: string): string {
  const blocks: string[] = [];
  for (const block of textBlocks(content)) {
    blocks.push([...block.matchAll(/\((?:\\[\s\S]|[^\\)])*\)/g)].map(([literal]) => unescapePdf(literal.slice(1, -1))).join(''));
  }
  return blocks.join('\n');
}

function unescapePdf(literal: string): string {
  return literal.replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (_, code: string) => {
    if (/^[0-7]/.test(code)) return String.fromCharCode(Number.parseInt(code, 8));
    return ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' } as Record<string, string>)[code] ?? code;
  });
}

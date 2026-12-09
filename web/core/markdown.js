// @ts-check

/**
 * Markdown as plain data (SC-2026-028): what the panel shows of a note with its format. It covers what the notes of
 * the vault use — headings, paragraphs, lists (nested too), tables, code blocks, quotes, emphasis, inline code, links
 * and wikilinks — and nothing more. It never produces HTML: `components/molecules/Markdown.js` turns this data into
 * nodes, so the HTML a note carries shows as the text it is. An Obsidian view (a `base` code block) comes out as a
 * `view` block with its name, for the panel to link to the same list.
 *
 * @typedef {'left' | 'center' | 'right' | ''} Align
 * @typedef {{ kind: 'text', text: string }
 *   | { kind: 'code', text: string }
 *   | { kind: 'strong' | 'em' | 'del', children: Inline[] }
 *   | { kind: 'link', href: string, children: Inline[] }
 *   | { kind: 'entry', id: string, label: string }
 *   | { kind: 'break' }} Inline
 *   A `link` is always `http` or `https`; an `entry` is a wikilink, whose `id` is empty when its target is not an ID.
 * @typedef {{ kind: 'heading', level: number, children: Inline[] }
 *   | { kind: 'paragraph', children: Inline[] }
 *   | { kind: 'code', language: string, text: string }
 *   | { kind: 'view', name: string, text: string }
 *   | { kind: 'quote', children: Block[] }
 *   | { kind: 'list', ordered: boolean, start: number, items: Block[][] }
 *   | { kind: 'table', align: Align[], head: Inline[][], rows: Inline[][][] }
 *   | { kind: 'rule' }} Block
 */

const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE = /^ {0,3}> ?(.*)$/;
const LIST = /^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/;
const SEPARATOR_CELL = /^:?-+:?$/;
const BLANK = /^[ \t]*$/;
/** The target of a wikilink that names an entry: its first word is an ID (a file name starts with it). */
const ID_TARGET = /^[A-Z]{2,5}-[A-Za-z0-9._-]+$/;
const PUNCTUATION = /[!-/:-@[-`{-~]/;
const WORD = /[\p{L}\p{N}]/u;
const URL_START = /https?:\/\/[^\s<>]+/y;
const AUTOLINK = /<(https?:\/\/[^\s<>]+)>/y;
/** Deeper than this, a quote, a list or an emphasis is text: a note cannot exhaust the browser's stack. */
const MAX_DEPTH = 24;
/** The longest address or title of a link: past it, a `(` is text, so a note full of them converts fast. */
const MAX_LINK = 2000;

/** A line, or an empty one past the end. @param {string[]} lines @param {number} at */
const lineAt = (lines, at) => lines[at] ?? '';

/** @param {string} line */
const isBlank = (line) => BLANK.test(line);

/** @param {string} line */
function indentOf(line) {
  let count = 0;
  while (line[count] === ' ') count++;
  return count;
}

/**
 * An address the panel links to: only `http` and `https`, so `javascript:` or `data:` never become a link.
 * @param {string} href
 * @returns {string | undefined}
 */
export function safeHref(href) {
  const trimmed = href.trim();
  if (!/^https?:\/\//i.test(trimmed)) return undefined;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The cells of a table row, split at each `|` that is not escaped nor inside inline code.
 * @param {string} line
 */
function cellsOf(line) {
  let text = line.trim();
  if (text.startsWith('|')) text = text.slice(1);
  if (text.endsWith('|') && !text.endsWith('\\|')) text = text.slice(0, -1);
  /** @type {string[]} */
  const cells = [];
  let current = '';
  let at = 0;
  while (at < text.length) {
    const char = text[at];
    if (char === '\\' && at + 1 < text.length) {
      current += text.slice(at, at + 2);
      at += 2;
    } else if (char === '`') {
      const run = runLength(text, at, '`');
      const close = closingRun(text, at + run, run);
      const end = close < 0 ? at + run : close + run;
      current += text.slice(at, end);
      at = end;
    } else if (char === '|') {
      cells.push(current.trim());
      current = '';
      at++;
    } else {
      current += char;
      at++;
    }
  }
  cells.push(current.trim());
  return cells;
}

/** Whether a table starts at this line: a row with `|` and, under it, the separator with as many cells. */
function tableAt(/** @type {string[]} */ lines, /** @type {number} */ at) {
  const head = lineAt(lines, at);
  const separator = lineAt(lines, at + 1);
  if (!head.includes('|') || !separator.includes('-')) return false;
  const cells = cellsOf(separator);
  return cells.every((cell) => SEPARATOR_CELL.test(cell)) && cells.length === cellsOf(head).length;
}

/** Whether a line starts a block other than a paragraph, and so ends the paragraph before it. */
function startsBlock(/** @type {string[]} */ lines, /** @type {number} */ at) {
  const line = lineAt(lines, at);
  return FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line) || LIST.test(line) || tableAt(lines, at);
}

/** @param {string} cell @returns {Align} */
function alignOf(cell) {
  const left = cell.startsWith(':');
  const right = cell.endsWith(':');
  if (left && right) return 'center';
  if (right) return 'right';
  return left ? 'left' : '';
}

/** The name of an Obsidian view, from the `name:` of its first view. @param {string} text */
function viewName(text) {
  return /^[ \t]*name:[ \t]*(.+?)[ \t]*$/m.exec(text)?.[1] ?? '';
}

/**
 * A list from this line: the items with the same marker kind at the same indentation. What is indented under an item
 * is part of it (a nested list, a second paragraph, a code block); a line that is not indented continues its text.
 * @param {string[]} lines
 * @param {number} start
 * @param {number} depth
 * @returns {{ block: Block, next: number }}
 */
function listAt(lines, start, depth) {
  const first = /** @type {RegExpExecArray} */ (LIST.exec(lineAt(lines, start)));
  const indent = (first[1] ?? '').length;
  const ordered = /\d/.test(first[2] ?? '');
  /** @type {Block[][]} */
  const items = [];
  let at = start;
  while (at < lines.length) {
    const marker = LIST.exec(lineAt(lines, at));
    if (!marker || (marker[1] ?? '').length !== indent || /\d/.test(marker[2] ?? '') !== ordered || RULE.test(lineAt(lines, at))) break;
    const content = indent + (marker[2] ?? '').length + 1;
    const own = [marker[3] ?? ''];
    at++;
    while (at < lines.length) {
      const line = lineAt(lines, at);
      if (isBlank(line)) {
        let next = at + 1;
        while (next < lines.length && isBlank(lineAt(lines, next))) next++;
        if (next < lines.length && indentOf(lineAt(lines, next)) > indent) {
          for (; at < next; at++) own.push('');
          continue;
        }
        break;
      }
      const lead = indentOf(line);
      if (lead > indent) {
        own.push(line.slice(Math.min(lead, content)));
      } else if (!startsBlock(lines, at) && !isBlank(own[own.length - 1] ?? '')) {
        own.push(line.trim());
      } else {
        break;
      }
      at++;
    }
    items.push(blocksOf(own, depth + 1));
  }
  return { block: { kind: 'list', ordered, start: ordered ? Number.parseInt(first[2] ?? '1', 10) : 1, items }, next: at };
}

/**
 * The blocks of some lines of Markdown.
 * @param {string[]} lines
 * @param {number} depth
 * @returns {Block[]}
 */
function blocksOf(lines, depth) {
  /** @type {Block[]} */
  const blocks = [];
  let at = 0;
  while (at < lines.length) {
    const line = lineAt(lines, at);
    if (isBlank(line)) {
      at++;
      continue;
    }
    const fence = FENCE.exec(line);
    const mark = fence?.[1] ?? '';
    const info = fence?.[2] ?? '';
    if (fence && !(mark.startsWith('`') && info.includes('`'))) {
      const language = info.trim().split(/\s+/)[0] ?? '';
      const closing = new RegExp(`^ {0,3}${mark.startsWith('`') ? '`' : '~'}{${mark.length},}[ \\t]*$`);
      /** @type {string[]} */
      const code = [];
      at++;
      while (at < lines.length && !closing.test(lineAt(lines, at))) code.push(lineAt(lines, at++));
      at++;
      const text = code.join('\n');
      blocks.push(language === 'base' ? { kind: 'view', name: viewName(text), text } : { kind: 'code', language, text });
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({ kind: 'heading', level: (heading[1] ?? '#').length, children: parseInline(heading[2] ?? '') });
      at++;
      continue;
    }
    if (RULE.test(line)) {
      blocks.push({ kind: 'rule' });
      at++;
      continue;
    }
    if (depth < MAX_DEPTH && QUOTE.test(line)) {
      /** @type {string[]} */
      const quoted = [];
      for (let match = QUOTE.exec(lineAt(lines, at)); at < lines.length && match; match = QUOTE.exec(lineAt(lines, ++at))) quoted.push(match[1] ?? '');
      blocks.push({ kind: 'quote', children: blocksOf(quoted, depth + 1) });
      continue;
    }
    if (depth < MAX_DEPTH && LIST.test(line)) {
      const { block, next } = listAt(lines, at, depth);
      blocks.push(block);
      at = next;
      continue;
    }
    if (tableAt(lines, at)) {
      const head = cellsOf(line);
      const align = cellsOf(lineAt(lines, at + 1)).map(alignOf);
      /** @type {Inline[][][]} */
      const rows = [];
      at += 2;
      while (at < lines.length && !isBlank(lineAt(lines, at)) && lineAt(lines, at).includes('|')) {
        const cells = cellsOf(lineAt(lines, at++));
        rows.push(head.map((_, column) => parseInline(cells[column] ?? '')));
      }
      blocks.push({ kind: 'table', align, head: head.map((cell) => parseInline(cell)), rows });
      continue;
    }
    /** @type {string[]} */
    const paragraph = [line.trim()];
    at++;
    while (at < lines.length && !isBlank(lineAt(lines, at)) && !startsBlock(lines, at)) paragraph.push(lineAt(lines, at++).trim());
    blocks.push({ kind: 'paragraph', children: parseInline(paragraph.join('\n')) });
  }
  return blocks;
}

/**
 * The blocks of a note's body.
 * @param {string} text
 * @returns {Block[]}
 */
export function parseMarkdown(text) {
  const lines = text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/^\t+/, (tabs) => '    '.repeat(tabs.length)));
  return blocksOf(lines, 0);
}

/** How many times `char` repeats from `at`. @param {string} text @param {number} at @param {string} char */
function runLength(text, at, char) {
  let end = at;
  while (text[end] === char) end++;
  return end - at;
}

/** Where a run of exactly `length` backticks starts after `from`, or -1. @param {string} text @param {number} from @param {number} length */
function closingRun(text, from, length) {
  let at = text.indexOf('`', from);
  while (at >= 0) {
    const run = runLength(text, at, '`');
    if (run === length) return at;
    at = text.indexOf('`', at + run);
  }
  return -1;
}

/**
 * Where the delimiter that closes an emphasis opened at `from` starts, or -1: not after a space, and, for `_`, not
 * inside a word. A single `*` or `_` skips the doubled ones, which belong to a strong emphasis inside it.
 * @param {string} text
 * @param {number} from
 * @param {string} mark
 */
function closingMark(text, from, mark) {
  let at = text.indexOf(mark, from);
  while (at >= 0) {
    const char = mark[0];
    const before = text[at - 1] ?? ' ';
    const after = text[at + mark.length] ?? ' ';
    const doubled = mark.length === 1 && (after === char || before === char);
    const inWord = char === '_' && WORD.test(after);
    if (!/\s/.test(before) && !doubled && !inWord && at > from) return at;
    at = text.indexOf(mark, at + (doubled ? runLength(text, at, char) : 1));
  }
  return -1;
}

/**
 * Where the `]` that closes each `[` of the text is, by nesting, in one pass: a text full of `[` does not look for each
 * one's end.
 * @param {string} text
 * @returns {Map<number, number>}
 */
function bracketPairs(text) {
  /** @type {Map<number, number>} */
  const pairs = new Map();
  /** @type {number[]} */
  const open = [];
  for (let at = 0; at < text.length; at++) {
    const char = text[at];
    if (char === '\\') at++;
    else if (char === '[') open.push(at);
    else if (char === ']') {
      const start = open.pop();
      if (start !== undefined) pairs.set(start, at);
    }
  }
  return pairs;
}

/**
 * The destination of a link right after its text (`(url)`, `(<url>)`, with or without a title), and where it ends.
 * @param {string} text
 * @param {number} at the position of `(`
 * @returns {{ href: string, end: number } | undefined}
 */
function destinationAt(text, at) {
  if (text[at] !== '(') return undefined;
  let position = at + 1;
  while (text[position] === ' ') position++;
  let href = '';
  if (text[position] === '<') {
    const close = text.slice(position, position + MAX_LINK).indexOf('>');
    if (close < 0) return undefined;
    href = text.slice(position + 1, position + close);
    position += close + 1;
  } else {
    let depth = 0;
    const start = position;
    const end = Math.min(text.length, start + MAX_LINK);
    for (; position < end; position++) {
      const char = text[position];
      if (char === '\\') position++;
      else if (/\s/.test(char ?? '')) break;
      else if (char === '(') depth++;
      else if (char === ')') {
        if (depth === 0) break;
        depth--;
      }
    }
    href = text.slice(start, position);
  }
  while (text[position] === ' ') position++;
  const quote = text[position];
  if (quote === '"' || quote === "'") {
    const close = text.slice(position + 1, position + 1 + MAX_LINK).indexOf(quote);
    if (close < 0) return undefined;
    position += close + 2;
    while (text[position] === ' ') position++;
  }
  return text[position] === ')' ? { href, end: position + 1 } : undefined;
}

/**
 * The inline parts of a paragraph, a heading or a cell. A line break inside a paragraph is kept, as Obsidian does.
 * Inside the text of a link nothing else becomes a link: a link never holds another.
 * @param {string} text
 * @param {boolean} [inLink]
 * @param {number} [depth] how many emphases or links hold this text
 * @returns {Inline[]}
 */
export function parseInline(text, inLink = false, depth = 0) {
  if (depth > MAX_DEPTH) return text ? [{ kind: 'text', text }] : [];
  /** @type {Inline[]} */
  const out = [];
  // Where each closing delimiter was looked for in vain: looking for it further on finds nothing either, so a text
  // full of unclosed delimiters converts in linear time instead of looking to its end from each one.
  /** @type {Map<string, number>} */
  const missing = new Map();
  /** @param {string} key @param {number} from @param {() => number} find */
  const closing = (key, from, find) => {
    const missed = missing.get(key);
    if (missed !== undefined && from >= missed) return -1;
    const found = find();
    if (found < 0) missing.set(key, Math.min(from, missed ?? from));
    return found;
  };
  /** @type {Map<number, number> | undefined} */
  let brackets;
  /** Where the `]` of the `[` at `open` is, or -1. @param {number} open */
  const closingBracket = (open) => {
    brackets ??= bracketPairs(text);
    return brackets.get(open) ?? -1;
  };
  let buffer = '';
  const flush = () => {
    if (buffer) out.push({ kind: 'text', text: buffer });
    buffer = '';
  };
  /** @param {Inline} part */
  const push = (part) => {
    flush();
    out.push(part);
  };
  let at = 0;
  while (at < text.length) {
    const char = text[at];
    const next = text[at + 1] ?? '';
    if (char === '\\' && PUNCTUATION.test(next)) {
      buffer += next;
      at += 2;
      continue;
    }
    if (char === '\n' || (char === '\\' && next === '\n')) {
      buffer = buffer.replace(/ +$/, '');
      push({ kind: 'break' });
      at += char === '\n' ? 1 : 2;
      while (text[at] === ' ') at++;
      continue;
    }
    if (char === '`') {
      const run = runLength(text, at, '`');
      const close = closing(`code${run}`, at + run, () => closingRun(text, at + run, run));
      if (close < 0) {
        buffer += '`'.repeat(run);
        at += run;
        continue;
      }
      let code = text.slice(at + run, close).replace(/\n/g, ' ');
      if (code.length > 1 && code.startsWith(' ') && code.endsWith(' ') && code.trim()) code = code.slice(1, -1);
      push({ kind: 'code', text: code });
      at = close + run;
      continue;
    }
    const embed = char === '!' && next === '[' && text[at + 2] === '[';
    if (!inLink && ((char === '[' && next === '[') || embed)) {
      const open = at + (embed ? 3 : 2);
      const close = closing(']]', open, () => text.indexOf(']]', open));
      const inner = close < 0 ? '' : text.slice(open, close);
      if (inner.trim() && !inner.includes('\n')) {
        const bar = inner.indexOf('|');
        const target = (bar < 0 ? inner : inner.slice(0, bar)).trim();
        const alias = bar < 0 ? '' : inner.slice(bar + 1).trim();
        const word = (target.split('#')[0] ?? '').trim().split(/\s+/)[0] ?? '';
        push({ kind: 'entry', id: ID_TARGET.test(word) ? word : '', label: alias || target });
        at = close + 2;
        continue;
      }
    }
    const image = char === '!' && next === '[';
    if (!inLink && (char === '[' || image)) {
      const open = at + (image ? 2 : 1);
      const close = closingBracket(open - 1);
      const destination = close < 0 ? undefined : destinationAt(text, close + 1);
      if (destination) {
        const label = text.slice(open, close);
        const href = safeHref(destination.href);
        // An image is its link, since the panel draws none; a link to anything but the web is its text.
        const children = image ? [{ kind: /** @type {const} */ ('text'), text: label || destination.href }] : parseInline(label, true, depth + 1);
        if (href) push({ kind: 'link', href, children });
        else {
          flush();
          out.push(...children);
        }
        at = destination.end;
        continue;
      }
    }
    if (!inLink && char === '<') {
      AUTOLINK.lastIndex = at;
      const auto = AUTOLINK.exec(text);
      const address = auto?.[1] ?? '';
      const href = auto ? safeHref(address) : undefined;
      if (auto && href) {
        push({ kind: 'link', href, children: [{ kind: 'text', text: address }] });
        at += auto[0].length;
        continue;
      }
    }
    if (!inLink && char === 'h' && !WORD.test(text[at - 1] ?? '')) {
      URL_START.lastIndex = at;
      const bare = URL_START.exec(text);
      if (bare) {
        let url = bare[0].replace(/[.,:;!?'"*_~]+$/, '');
        while (url.endsWith(')') && (url.match(/\(/g) ?? []).length < (url.match(/\)/g) ?? []).length) url = url.slice(0, -1);
        const href = safeHref(url);
        if (href) {
          push({ kind: 'link', href, children: [{ kind: 'text', text: url }] });
          at += url.length;
          continue;
        }
      }
    }
    if ((char === '~' && next === '~') || char === '*' || char === '_') {
      const double = next === char;
      const mark = double ? char + char : char;
      const after = text[at + mark.length] ?? ' ';
      const opens = !/\s/.test(after) && !(char === '_' && WORD.test(text[at - 1] ?? '')) && !(!double && after === char);
      const close = opens ? closing(mark, at + mark.length, () => closingMark(text, at + mark.length, mark)) : -1;
      if (close > at + mark.length) {
        const kind = /** @type {'del' | 'strong' | 'em'} */ (char === '~' ? 'del' : double ? 'strong' : 'em');
        push({ kind, children: parseInline(text.slice(at + mark.length, close), inLink, depth + 1) });
        at = close + mark.length;
        continue;
      }
      buffer += mark;
      at += mark.length;
      continue;
    }
    buffer += char;
    at++;
  }
  flush();
  return out;
}

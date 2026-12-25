import { parse, stringify } from 'yaml';
import { stripAccents } from './text.ts';
import type { Frontmatter } from './types.ts';

const FRONTMATTER_BLOCK = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;
const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const FENCE = /^(`{3,}|~{3,})/;
const WIKILINK = /\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|[^[\]]*)?\]\]/g;
/** A code span: a run of backticks up to the next run of the same length, within a paragraph (no blank line). */
const INLINE_CODE = /(?<!`)(`+)(?!`)(?:[^\n]|\n(?![ \t]*\n))*?(?<!`)\1(?!`)/g;

export class NoteFormatError extends Error {}

export interface ParsedNote {
  frontmatter: Frontmatter;
  body: string;
}

export function normalizeNewlines(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

export function parseNote(raw: string): ParsedNote {
  const match = FRONTMATTER_BLOCK.exec(normalizeNewlines(raw));
  if (!match) throw new NoteFormatError('La nota no tiene un bloque de frontmatter YAML');
  let data: unknown;
  try {
    // YAML 1.2 core schema: dates stay strings, which is what the JSON Schema expects.
    data = parse(match[1] ?? '', { schema: 'core' });
  } catch (error) {
    throw new NoteFormatError(`Frontmatter YAML inválido: ${(error as Error).message}`);
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new NoteFormatError('El frontmatter debe ser un mapa YAML');
  }
  return { frontmatter: data as Frontmatter, body: (match[2] ?? '').replace(/^\n+/, '') };
}

export function serializeNote(frontmatter: Frontmatter, body: string): string {
  const yaml = stringify(frontmatter, { lineWidth: 0 });
  return `---\n${yaml}---\n\n${body.trim()}\n`;
}

export interface Section {
  title: string;
  level: number;
  /** Line index of the heading. */
  line: number;
  /** Line index where the section ends (exclusive). */
  end: number;
}

export function normalizeTitle(title: string): string {
  return stripAccents(title).trim().toLowerCase();
}

export function listSections(body: string): Section[] {
  const lines = body.split('\n');
  const sections: Section[] = [];
  let fence: string | undefined;
  lines.forEach((line, index) => {
    const fenceMatch = FENCE.exec(line.trim());
    if (fenceMatch) {
      const marker = fenceMatch[1]!;
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = undefined;
      return;
    }
    if (fence) return;
    const heading = HEADING.exec(line);
    if (heading) sections.push({ title: heading[2]!, level: heading[1]!.length, line: index, end: lines.length });
  });
  for (let i = 0; i < sections.length; i++) {
    const current = sections[i]!;
    const next = sections.slice(i + 1).find((candidate) => candidate.level <= current.level);
    if (next) current.end = next.line;
  }
  return sections;
}

/**
 * The section a name refers to: never the title of the note (level 1), and the shallowest heading with
 * that name, first in the note among those, so a `### Pruebas` nested somewhere does not catch the text
 * meant for `## Pruebas`.
 */
function findSection(body: string, title: string): Section | undefined {
  const wanted = normalizeTitle(title);
  return listSections(body)
    .filter((section) => section.level > 1 && normalizeTitle(section.title) === wanted)
    .sort((a, b) => a.level - b.level)[0];
}

export function getSection(body: string, title: string): string | undefined {
  const section = findSection(body, title);
  if (!section) return undefined;
  return body
    .split('\n')
    .slice(section.line + 1, section.end)
    .join('\n')
    .trim();
}

function ownContentEnd(section: Section, body: string): number {
  // Content of a section stops at its first subsection, so replacing it keeps nested headings.
  const child = listSections(body).find((candidate) => candidate.line > section.line && candidate.line < section.end);
  return child ? child.line : section.end;
}

/**
 * Puts `content` as the whole own content of the section (its subsections stay). Only the lines of
 * that section change: blank lines elsewhere, such as inside a code block of another section, are kept.
 */
export function replaceSection(body: string, title: string, content: string): string {
  const section = findSection(body, title);
  if (!section) return appendNewSection(body, title, content);
  const lines = body.split('\n');
  const end = ownContentEnd(section, body);
  lines.splice(section.line + 1, end - section.line - 1, ...withBlankLines(content));
  return `${lines.join('\n').trim()}\n`;
}

export function appendToSection(body: string, title: string, content: string): string {
  const section = findSection(body, title);
  if (!section) return appendNewSection(body, title, content);
  const lines = body.split('\n');
  const end = ownContentEnd(section, body);
  const existing = lines
    .slice(section.line + 1, end)
    .join('\n')
    .trim();
  const merged = isPlaceholder(existing) ? content.trim() : `${existing}\n\n${content.trim()}`;
  lines.splice(section.line + 1, end - section.line - 1, ...withBlankLines(merged));
  return `${lines.join('\n').trim()}\n`;
}

/** The lines that go between a heading and the next one: the text with a blank line on each side, or one blank line when there is no text. */
function withBlankLines(content: string): string[] {
  const text = content.trim();
  return text ? ['', text, ''] : [''];
}

function appendNewSection(body: string, title: string, content: string): string {
  return `${[body.trim(), `## ${title.trim()}`, content.trim()].filter(Boolean).join('\n\n')}\n`;
}

export const PLACEHOLDER = '_Pendiente._';

function isPlaceholder(text: string): boolean {
  return text === '' || text === PLACEHOLDER;
}

/**
 * `text` with `change` applied to what is not code. A `[[…]]` in a fenced block or a code span is code,
 * not a link, as Obsidian reads it: an agent writing `const [[a]] = rows` links nothing.
 */
function outsideCode(text: string, change: (prose: string) => string): string {
  const parts: string[] = [];
  let prose = '';
  let fence: string | undefined;
  const flush = () => {
    let last = 0;
    for (const span of prose.matchAll(INLINE_CODE)) {
      parts.push(change(prose.slice(last, span.index)), span[0]);
      last = span.index + span[0].length;
    }
    parts.push(change(prose.slice(last)));
    prose = '';
  };
  for (const line of text.split(/(?<=\n)/)) {
    const marker = FENCE.exec(line.trim())?.[1];
    if (fence) {
      parts.push(line);
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = undefined;
    } else if (marker) {
      flush();
      fence = marker;
      parts.push(line);
    } else {
      prose += line;
    }
  }
  flush();
  return parts.join('');
}

export function extractLinks(text: string): string[] {
  const links: string[] = [];
  outsideCode(text, (prose) => {
    for (const match of prose.matchAll(WIKILINK)) links.push(match[1]!.trim());
    return prose;
  });
  return links;
}

export function linksFromFrontmatter(frontmatter: Frontmatter): string[] {
  const links: string[] = [];
  const visit = (value: unknown): void => {
    if (typeof value === 'string') links.push(...extractLinks(value));
    else if (Array.isArray(value)) value.forEach(visit);
  };
  Object.values(frontmatter).forEach(visit);
  return links;
}

/** The note a path or a link target names: its last segment, without `.md`. */
export function noteName(target: string): string {
  return target.split('/').pop()!.replace(/\.md$/, '');
}

/** How a link finds its note: by note name, in any case. */
export function linkKey(target: string): string {
  return noteName(target).toLowerCase();
}

/** Points every wikilink to the note named `from` at the note named `to`, keeping heading and alias; code stays as written. */
export function relink(text: string, from: string, to: string): string {
  return outsideCode(text, (prose) =>
    prose.replace(/\[\[([^[\]|#]+)((?:#[^[\]|]*)?(?:\|[^[\]]*)?)\]\]/g, (link, target: string, rest: string) =>
      linkKey(target.trim()) === linkKey(from) ? `[[${to}${rest}]]` : link,
    ),
  );
}

/**
 * Takes away every wikilink to the note named `from`, leaving its text: the alias if it has one, otherwise what it
 * named (SC-2026-044). Code stays as written.
 */
export function unlink(text: string, from: string): string {
  return outsideCode(text, (prose) =>
    prose.replace(/\[\[([^[\]|#]+)((?:#[^[\]|]*)?)(?:\|([^[\]]*))?\]\]/g, (link, target: string, _heading: string, alias: string | undefined) =>
      linkKey(target.trim()) === linkKey(from) ? (alias ?? target).trim() : link,
    ),
  );
}

export function wikilink(target: string, alias?: string): string {
  return alias ? `[[${target}|${alias.replace(/[[\]|]/g, '')}]]` : `[[${target}]]`;
}

/** First wikilink target of a frontmatter value, if any. */
export function linkTarget(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  return extractLinks(value)[0];
}

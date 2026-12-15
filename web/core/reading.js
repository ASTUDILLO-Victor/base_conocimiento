// @ts-check

/** What the server writes in a section nobody filled yet (src/knowledge/note.ts, PLACEHOLDER). */
export const PLACEHOLDER = '_Pendiente._';

/**
 * The body of a note as the page shows it to be read (SC-2026-039): the title that opens it is already the title of
 * the page, so it goes; the sections still empty («_Pendiente._», or nothing) go too, and their names come apart, to
 * say in one line what is missing. «Ver el texto original» still shows the note as it is written.
 * @param {string} body
 * @param {string} title
 * @returns {{ text: string, empty: string[] }}
 */
export function readingBody(body, title) {
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  const first = lines.findIndex((line) => line.trim() !== '');
  if (first >= 0 && /^#\s/.test(lines[first] ?? '') && (lines[first] ?? '').replace(/^#\s+/, '').trim() === title.trim()) {
    lines.splice(first, 1);
  }
  /** @type {string[]} */
  const kept = [];
  /** @type {string[]} */
  const empty = [];
  let fenced = false;
  /** @type {{ heading: string, name: string, lines: string[] } | null} */
  let section = null;
  const close = () => {
    if (!section) return;
    const content = section.lines.join('\n').trim();
    if (content === '' || content === PLACEHOLDER) empty.push(section.name);
    else kept.push(section.heading, ...section.lines);
    section = null;
  };
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      close();
      section = { heading: line, name: heading[1] ?? '', lines: [] };
    } else if (section) {
      section.lines.push(line);
    } else {
      kept.push(line);
    }
  }
  close();
  return { text: kept.join('\n').replace(/^\n+/, ''), empty };
}

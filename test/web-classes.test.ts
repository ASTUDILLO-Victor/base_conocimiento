import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';

const WEB = path.resolve(import.meta.dirname, '../web');

/** The panel's own sources: its scripts and its page, not what is built (dist) nor its fonts. */
async function sources(): Promise<Array<{ file: string; text: string }>> {
  const found: Array<{ file: string; text: string }> = [];
  for (const name of await readdir(WEB, { recursive: true })) {
    const file = name.replaceAll('\\', '/');
    if (!/\.(js|html)$/.test(file) || file.startsWith('dist/')) continue;
    found.push({ file, text: await readFile(path.join(WEB, file), 'utf8') });
  }
  return found;
}

/** The roots of Tailwind's utilities: one of them glued to an interpolation (`bg-${tone}`) is a class put together. */
const UTILITY =
  /(?<![\w-])(?:bg|text|border|p[xytrbl]?|m[xytrbl]?|w|h|size|min-w|max-w|min-h|max-h|gap(?:-[xy])?|rounded|shadow|font|grid-cols|grid-rows|col-span|row-span|flex|items|justify|self|content|place|z|top|left|right|bottom|inset|ring|outline|fill|stroke|opacity|leading|tracking|decoration|accent|order|basis|overflow|whitespace|cursor|animate|duration|ease|transition|translate|rotate|scale|aspect|list|align|before|after|group|peer)-\$\{/;

test('cada clase del panel está escrita entera, y no hay estilos en línea ni HTML armado como texto (SC-2026-042, criterio 4)', async () => {
  const problems: string[] = [];
  const files = await sources();
  assert.ok(files.length > 150, `se esperaban las fuentes del panel, hay ${files.length}`);
  for (const { file, text } of files) {
    // Tailwind finds a class only written whole: in class=${`…`} an interpolation never touches a letter, a digit or a dash.
    for (const m of text.matchAll(/class=\$\{`((?:[^`\\]|\\.)*)`\}/g)) {
      if (/[\w\-:/\]]\$\{|\}[\w-]/.test(m[1] ?? '')) problems.push(`${file}: clase armada por partes: ${m[0].slice(0, 90)}`);
    }
    const glued = UTILITY.exec(text);
    if (glued) problems.push(`${file}: clase armada por partes: ${text.slice(glued.index, glued.index + 40)}`);
    // The sheet of components of before is gone: no kb- class is left.
    const old = /(?<![-\w])kb-[a-z][a-z0-9]*(?:__|--)[a-z]/.exec(text) ?? /class="[^"]*(?<![-\w])kb-[a-z]/.exec(text);
    if (old) problems.push(`${file}: clase de la hoja de antes: ${old[0].slice(0, 60)}`);
    // The browser policy admits no inline style (style-src 'self'), and no HTML goes in as text.
    if (/\sstyle=|\.style\.|setAttribute\(\s*['"]style/.test(text)) problems.push(`${file}: estilo en línea`);
    if (/innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML/.test(text)) problems.push(`${file}: HTML armado como texto`);
  }
  assert.deepEqual(problems, []);
});

// Builds web/dist/ from the panel's sources (SC-2026-042): the stylesheet, with the Tailwind CLI; the panel's JavaScript
// and its packages (preact, htm) in one minified file, with esbuild (step G); web/theme.js, minified; and index.html,
// which loads them. Every file but index.html carries the hash of its content in its name, so the server lets the
// browser keep it without asking again. What is built is kept in the repository, so the server serves fixed files and
// installing it never compiles; test/web-build.test.ts fails when web/dist/ is not what this script makes from today's
// sources.
// Usage: node scripts/build-web.mjs [--out <folder>]   (web/dist by default; the folder is emptied first)
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import * as esbuild from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);
const tailwind = path.join(path.dirname(require.resolve('@tailwindcss/cli/package.json')), 'dist/index.mjs');

const at = process.argv.indexOf('--out');
const out = at > 0 ? path.resolve(process.argv[at + 1] ?? '') : path.join(root, 'web/dist');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

/** `name-<hash>.ext`: the first ten hexadecimal digits of the SHA-256 of what the file holds. */
const hashed = (name, ext, content) => `${name}-${createHash('sha256').update(content).digest('hex').slice(0, 10)}${ext}`;
const written = [];
const write = (name, content) => {
  writeFileSync(path.join(out, name), content);
  written.push(name);
};

// The styles. Tailwind reads the sources panel.css names (web/dist is not one of them).
const css = execFileSync(process.execPath, [tailwind, '--input', 'web/styles/panel.css', '--minify'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
  maxBuffer: 16 * 1024 * 1024,
});
const styles = hashed('estilos', '.css', css);
write(styles, css);

// The panel in one file: its modules and those of its packages, as the import map of web/index.html resolved them.
const bundle = await esbuild.build({
  entryPoints: [path.join(root, 'web/app.js')],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  minify: true,
  charset: 'utf8',
  legalComments: 'eof',
  write: false,
  logLevel: 'silent',
});
const [code] = bundle.outputFiles;
const app = hashed('app', '.js', code.contents);
write(app, code.contents);

// The theme before the styles, as a classic script (it runs before the page paints).
const theme = await esbuild.transform(readFileSync(path.join(root, 'web/theme.js'), 'utf8'), { minify: true, charset: 'utf8', target: 'es2022' });
const themeName = hashed('theme', '.js', theme.code);
write(themeName, theme.code);

// The page: what web/index.html loads, by its new names; the import map goes, since nothing is left to resolve.
const replace = (text, find, to) => {
  if (!find.test(text)) throw new Error(`web/index.html ya no tiene ${find}`);
  return text.replace(find, to);
};
let html = readFileSync(path.join(root, 'web/index.html'), 'utf8');
html = replace(html, /<script src="\.\/theme\.js"><\/script>/, `<script src="./dist/${themeName}"></script>`);
html = replace(html, /<link rel="stylesheet" href="\.\/dist\/estilos\.css" \/>/, `<link rel="stylesheet" href="./dist/${styles}" />`);
html = replace(html, /\n\s*<script type="importmap">[\s\S]*?<\/script>/, '');
html = replace(html, /<script type="module" src="\.\/app\.js"><\/script>/, `<script type="module" src="./dist/${app}"></script>`);
write('index.html', html);

for (const name of written) console.log(`web: ${path.join(path.relative(root, out), name)}`);

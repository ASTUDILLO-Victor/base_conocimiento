// Builds web/dist/ from the panel's sources (SC-2026-042): the stylesheet, with the Tailwind CLI. What is built is kept
// in the repository, so the server serves fixed files and installing it never compiles; test/web-build.test.ts fails when
// web/dist/ is not what this script makes from today's sources.
// Usage: node scripts/build-web.mjs [--out <folder>]   (web/dist by default)
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);
const tailwind = path.join(path.dirname(require.resolve('@tailwindcss/cli/package.json')), 'dist/index.mjs');

const at = process.argv.indexOf('--out');
const out = at > 0 ? path.resolve(process.argv[at + 1] ?? '') : path.join(root, 'web/dist');
mkdirSync(out, { recursive: true });

execFileSync(process.execPath, [tailwind, '--input', 'web/styles/panel.css', '--output', path.join(out, 'estilos.css'), '--minify'], {
  cwd: root,
  stdio: ['ignore', 'ignore', 'pipe'],
});
console.log(`web: ${path.join(path.relative(root, out), 'estilos.css')}`);

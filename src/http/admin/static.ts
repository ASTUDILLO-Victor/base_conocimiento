import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import express, { type RequestHandler, type Response, Router } from 'express';
import { acceptedEncoding, COMPRESS_FROM_BYTES, compressed } from '../middleware.ts';

/**
 * `/admin`: the panel. Its page is `web/dist/index.html`, which `npm run build:web` writes with the panel in one file
 * (SC-2026-042, step G); without it, `web/index.html` and the modules as they are (ADR-015), as before.
 */

const IMPORT_MAP = /<script type="importmap">([\s\S]*?)<\/script>/;

/**
 * A file of the build, with the hash of its content in its name (`dist/app-2af2c54d78.js`): another content is another
 * name, so the browser keeps it a year without asking again. Everything else asks each time (`no-cache`, with its ETag).
 */
export const HASHED_FILE = /^\/dist\/[a-z]+-[0-9a-f]{10}\.(?:js|css)$/;
const FOREVER = 'public, max-age=31536000, immutable';

/** The packages the import map points to, served from `node_modules` without copying them. */
const VENDOR = ['preact', 'htm'];

/**
 * Only the panel's own files run: no inline script but the import map, admitted by its hash, and no
 * inline styles, frames, plugins or requests to other origins. The font is the panel's own file too.
 */
export function panelCsp(html = ''): string {
  const importMap = IMPORT_MAP.exec(html)?.[1];
  const scripts = importMap === undefined ? "'self'" : `'self' 'sha256-${createHash('sha256').update(importMap).digest('base64')}'`;
  return [
    "default-src 'none'",
    `script-src ${scripts}`,
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

/** The folder of an installed package, or undefined while it is not installed. */
function packageDir(name: string): string | undefined {
  const require = createRequire(import.meta.url);
  try {
    return path.dirname(require.resolve(`${name}/package.json`));
  } catch {
    try {
      // A package that does not export its package.json: from its entry point up to its folder.
      const entry = require.resolve(name);
      return entry.slice(0, entry.lastIndexOf(`${path.sep}node_modules${path.sep}${name}${path.sep}`) + `${path.sep}node_modules${path.sep}${name}`.length);
    } catch {
      return undefined;
    }
  }
}

/** Each file of the panel compressed once per version on disk and encoding, as long as the server runs. */
const packedFiles = new Map<string, { mtime: number; bytes: Buffer }>();

/** The text files of the panel and of its packages, by extension; the rest (fonts, images) goes as it is. */
const TEXT_TYPES: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

/** What sets the headers of a file that is really sent, with its path on disk. */
type OnSend = (res: Response, file: string) => void;

/**
 * The panel's text files (scripts, styles, drawings) compressed with br or gzip when the client takes one and they pass
 * 1 KB (SC-2026-041): 1 MB of scripts and styles goes in a fraction. Only a file inside `root`, with no part of its path
 * starting with a dot (no `..`, no hidden file): anything else goes on to `express.static`, which decides as always.
 */
function compressedFiles(root: string, onSend?: OnSend): RequestHandler {
  const base = path.resolve(root);
  return async (req, res, next) => {
    const encoding = req.method === 'GET' || req.method === 'HEAD' ? acceptedEncoding(req) : undefined;
    let relative: string;
    try {
      relative = decodeURIComponent(req.path);
    } catch {
      next();
      return;
    }
    const file = path.resolve(base, `.${relative}`);
    const hidden = relative.includes('\0') || relative.split(/[\\/]/).some((part) => part.startsWith('.'));
    const type = TEXT_TYPES[path.extname(file).toLowerCase()];
    if (!encoding || hidden || !type || !file.startsWith(`${base}${path.sep}`)) {
      next();
      return;
    }
    const info = await stat(file).catch(() => undefined);
    if (!info?.isFile() || info.size <= COMPRESS_FROM_BYTES) {
      next();
      return;
    }
    const key = `${encoding}:${file}`;
    let packed = packedFiles.get(key);
    if (packed?.mtime !== info.mtimeMs) {
      packed = { mtime: info.mtimeMs, bytes: compressed(await readFile(file), encoding) };
      packedFiles.set(key, packed);
    }
    onSend?.(res, file);
    res.vary('Accept-Encoding').set('Content-Encoding', encoding).type(type).send(packed.bytes);
  };
}

export function createAdminStatic(webDir: string): Router {
  const router = Router();
  const files = { index: false, dotfiles: 'deny', etag: true } as const;
  const base = path.resolve(webDir);
  // A year only for a file of the build that is really sent: a 404 with the shape of its name (the new page asking
  // for a file not there yet, in the middle of an update) asks again next time instead of staying broken a year.
  const forever: OnSend = (res, file) => {
    if (HASHED_FILE.test(`/${path.relative(base, file).split(path.sep).join('/')}`)) res.set('Cache-Control', FOREVER);
  };
  router.use((_req, res, next) => {
    res.set({ 'Content-Security-Policy': panelCsp(), 'X-Frame-Options': 'DENY', 'Cache-Control': 'no-cache' });
    next();
  });
  router.get('/', async (req, res, next) => {
    // Relative URLs in the page resolve against /admin/, so /admin redirects there.
    if (!req.originalUrl.split('?')[0]!.endsWith('/')) {
      res.redirect(302, '/admin/');
      return;
    }
    const html =
      (await readFile(path.join(webDir, 'dist', 'index.html'), 'utf8').catch(() => undefined)) ??
      (await readFile(path.join(webDir, 'index.html'), 'utf8').catch(() => undefined));
    if (html === undefined) {
      next();
      return;
    }
    res.set('Content-Security-Policy', panelCsp(html)).type('html').send(html);
  });
  for (const name of VENDOR) {
    const dir = packageDir(name);
    if (dir) router.use(`/vendor/${name}`, compressedFiles(dir), express.static(dir, files));
  }
  router.use(compressedFiles(webDir, forever), express.static(webDir, { ...files, setHeaders: forever }));
  return router;
}

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import express, { Router } from 'express';

/** `/admin`: the panel's pages, served as they are from `web/` (ADR-015: no build). */

const IMPORT_MAP = /<script type="importmap">([\s\S]*?)<\/script>/;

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

export function createAdminStatic(webDir: string): Router {
  const router = Router();
  const files = { index: false, dotfiles: 'deny', etag: true } as const;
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
    const html = await readFile(path.join(webDir, 'index.html'), 'utf8').catch(() => undefined);
    if (html === undefined) {
      next();
      return;
    }
    res.set('Content-Security-Policy', panelCsp(html)).type('html').send(html);
  });
  for (const name of VENDOR) {
    const dir = packageDir(name);
    if (dir) router.use(`/vendor/${name}`, express.static(dir, files));
  }
  router.use(express.static(webDir, files));
  return router;
}

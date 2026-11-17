import { createHash } from 'node:crypto';
import type { RequestHandler, Response } from 'express';

/**
 * The pages the server writes itself, for whoever reaches it without the panel (ADR-023, U-D6): setting
 * a new password now, signing in an agent (OAuth) later. Plain HTML without scripts: every value goes
 * escaped, and the only style is this one, allowed by its hash. The colors are the panel's.
 */

const STYLE = [
  ':root{color-scheme:light dark;--bg:#f4f6fa;--surface:#fff;--border:#dde3ec;--text:#0f1b33;--muted:#4f5d75;--accent:#1652c8;--accent-text:#fff;--danger:#c2312a;--danger-soft:#fce9e7}',
  '@media (prefers-color-scheme:dark){:root{--bg:#0b1220;--surface:#111a2c;--border:#24314a;--text:#e8edf6;--muted:#a6b2c7;--accent:#6e9bff;--accent-text:#0a1e46;--danger:#ff7b72;--danger-soft:#3a1513}}',
  '*{box-sizing:border-box}',
  'body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1rem;background:var(--bg);color:var(--text);font:.875rem/1.25rem "Segoe UI",system-ui,sans-serif}',
  'main{width:100%;max-width:26rem;padding:2rem;background:var(--surface);border:1px solid var(--border);border-radius:14px}',
  '.brand{margin:0 0 .5rem;color:var(--muted);font-size:.6875rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}',
  'h1{margin:0 0 1rem;font-size:1.125rem;line-height:1.625rem}',
  'p{margin:0 0 1rem}',
  'label{display:block;margin:0 0 .25rem;font-weight:600}',
  'input{display:block;width:100%;margin:0 0 1rem;padding:.5rem .75rem;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text);font:inherit}',
  'input:focus,button:focus{outline:2px solid var(--accent);outline-offset:2px}',
  'button{width:100%;padding:.625rem 1rem;border:0;border-radius:10px;background:var(--accent);color:var(--accent-text);font:inherit;font-weight:600;cursor:pointer}',
  '.hint{margin:-.75rem 0 1rem;color:var(--muted);font-size:.8125rem;line-height:1.125rem}',
  '.error{padding:.75rem;border-radius:10px;background:var(--danger-soft);color:var(--danger)}',
  'button.secondary{margin-top:.5rem;background:transparent;color:var(--accent);border:1px solid var(--border)}',
].join('');

/**
 * What these pages may use: their own style and nothing else; forms only to this server, and to
 * `formTargets` when the server answers a form by sending the browser there (browsers check the
 * redirect too); never inside a frame.
 */
export function pageCsp(formTargets: readonly string[] = []): string {
  return [
    "default-src 'none'",
    `style-src 'sha256-${createHash('sha256').update(STYLE).digest('base64')}'`,
    "base-uri 'none'",
    `form-action ${["'self'", ...formTargets].join(' ')}`,
    "frame-ancestors 'none'",
  ].join('; ');
}

export const PAGE_CSP = pageCsp();

/**
 * The headers of these pages. `same-origin`, not the server's usual `no-referrer`: with it a browser
 * sends `Origin: null` with a form, and the server refuses it as it refuses any other site. The pages
 * load nothing from elsewhere, so their address goes, as `Referer`, only to this same server.
 */
export function pageHeaders(csp = PAGE_CSP): RequestHandler {
  return (_req, res, next) => {
    res.set({ 'Content-Security-Policy': csp, 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
    next();
  };
}

export function sendPage(res: Response, status: number, title: string, body: string): void {
  res.status(status).type('html').send(page(title, body));
}

/** Text made safe for HTML, in an element or in an attribute between double quotes. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

/** A whole page; `body` is HTML whose values whoever built it already escaped. */
export function page(title: string, body: string): string {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="same-origin">
<title>${escapeHtml(title)} · Base de conocimiento</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<p class="brand">Viamatica · Base de conocimiento</p>
<h1>${escapeHtml(title)}</h1>
${body}
</main>
</body>
</html>
`;
}

/** A problem, said to whoever is reading the page. */
export function problem(text: string): string {
  return `<p class="error" role="alert">${escapeHtml(text)}</p>`;
}

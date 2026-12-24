import { createHash } from 'node:crypto';
import type { RequestHandler, Response } from 'express';

/**
 * The pages the server writes itself, for whoever reaches it without the panel (ADR-023, U-D6): setting
 * a new password now, signing in an agent (OAuth) later. Plain HTML without scripts: every value goes
 * escaped, and the only style is this one, allowed by its hash. The theme is the panel's (SC-2026-042, step F): the
 * colors of `web/styles/tokens.css` (Medianoche, light and dark), its type and its shapes; a field's border is the
 * panel's control color, at 3:1, and a test keeps the two equal.
 */

export const PAGE_STYLE = [
  ':root{color-scheme:light dark;--bg:#f6f7f9;--surface:#ffffff;--line:#e3e6ed;--control:#858d9e;--text:#182033;--muted:#4d576b;--accent:#274472;--accent-text:#ffffff;--danger:#a02b3a;--danger-soft:#f9e8ea}',
  '@media (prefers-color-scheme:dark){:root{--bg:#0d1320;--surface:#151d2e;--line:#263149;--control:#77829a;--text:#eceff5;--muted:#b3bccd;--accent:color-mix(in oklab,#274472 42%,white);--accent-text:#0e1420;--danger:#f0a3ab;--danger-soft:#3d1d25}}',
  '*{box-sizing:border-box}',
  'body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1rem;background:var(--bg);color:var(--text);font:.875rem/1.375rem "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif}',
  'main{width:100%;max-width:26rem;padding:2rem;background:var(--surface);border:1px solid var(--line);border-radius:.75rem;box-shadow:0 1px 2px rgb(16 26 47/4%),0 3px 12px rgb(16 26 47/4%)}',
  '.brand{margin:0 0 .5rem;color:var(--muted);font-size:.75rem;font-weight:600}',
  'h1{margin:0 0 1rem;font:400 1.4375rem/1.75rem "Marcellus","Plus Jakarta Sans",Georgia,serif}',
  'p{margin:0 0 1rem}',
  'label{display:block;margin:0 0 .25rem;font-size:.75rem;font-weight:600}',
  'input{display:block;width:100%;min-height:2.125rem;margin:0 0 1rem;padding:.25rem .625rem;border:1px solid var(--control);border-radius:.5rem;background:var(--surface);color:var(--text);font:inherit}',
  'input[aria-invalid=true]{border-color:var(--danger)}',
  ':focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
  'button{width:100%;min-height:2.125rem;padding:.25rem .75rem;border:1px solid transparent;border-radius:.5rem;background:var(--accent);color:var(--accent-text);font:inherit;font-weight:600;cursor:pointer}',
  '.hint{margin:-.75rem 0 1rem;color:var(--muted);font-size:.75rem;line-height:1.0625rem}',
  '.error{padding:.625rem .875rem;border-radius:.5rem;background:var(--danger-soft);color:var(--danger);font-weight:500}',
  'button.secondary{margin-top:.5rem;background:var(--surface);color:var(--text);border-color:var(--control)}',
].join('');

/**
 * What these pages may use: their own style and nothing else; forms only to this server, and to
 * `formTargets` when the server answers a form by sending the browser there (browsers check the
 * redirect too); never inside a frame.
 */
export function pageCsp(formTargets: readonly string[] = []): string {
  return [
    "default-src 'none'",
    `style-src 'sha256-${createHash('sha256').update(PAGE_STYLE).digest('base64')}'`,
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
<style>${PAGE_STYLE}</style>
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

/** The id of the problem of a page: its fields name it in `aria-describedby` (SC-2026-042, step F). */
export const PROBLEM_ID = 'problema';

/** A problem, said to whoever is reading the page. */
export function problem(text: string): string {
  return `<p id="${PROBLEM_ID}" class="error" role="alert">${escapeHtml(text)}</p>`;
}

/**
 * What a field of these pages says of itself: after a refusal it is invalid and the problem describes it, with its own
 * hint (by id) when it has one; so a screen reader says them with the field (SC-2026-042, step F).
 */
export function fieldAria(refused: boolean, hintId?: string): string {
  const ids = [refused ? PROBLEM_ID : '', hintId ?? ''].filter(Boolean).join(' ');
  return `${refused ? ' aria-invalid="true"' : ''}${ids ? ` aria-describedby="${ids}"` : ''}`;
}

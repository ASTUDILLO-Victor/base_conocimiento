/**
 * The one form a repository's address takes (SC-2026-015): `https://<server>/<path>`, with no user, password, query
 * or fragment, and nothing git could read as an option or as another transport. The project's card (created or
 * edited, in the panel or by MCP), the graphs' configuration, the wizard and the builder check it with this same
 * function before the address is kept or reaches git.
 */

const SCHEME = 'https://';

/** What is wrong with `url` as a repository's address, in a few words; nothing when it has the one form allowed. */
export function repoUrlProblem(url: string): string | undefined {
  const text = url.trim();
  if (!text) return 'está vacía';
  if (text.startsWith('-')) return 'empieza con «-», que git leería como una opción';
  if (/[\s\p{Cc}\\]/u.test(text)) return 'tiene espacios, barras invertidas o caracteres de control';
  if (text.slice(0, SCHEME.length).toLowerCase() !== SCHEME) return 'no empieza con https://';
  if (text.includes('?') || text.includes('#')) return 'lleva una consulta («?») o un fragmento («#»)';
  if (text.slice(SCHEME.length).split('/')[0]!.includes('@')) return 'lleva un usuario o una contraseña';
  // Before the URL parser resolves them (SC-2026-041): `a/../b` would name another repository than the one written.
  const segments = text.slice(SCHEME.length).split('/').slice(1);
  const decoded = segments.map((segment) => {
    try {
      return decodeURIComponent(segment);
    } catch {
      return segment;
    }
  });
  if (decoded.some((segment) => segment === '.' || segment === '..')) return 'tiene segmentos «.» o «..» en la ruta';
  if (segments.slice(0, -1).some((segment) => segment === '')) return 'tiene «//» en la ruta';
  let parsed: URL;
  try {
    parsed = new URL(text);
  } catch {
    return 'no es una dirección válida';
  }
  if (!parsed.pathname.replace(/^\/+|\/+$/g, '')) return 'no dice la ruta del repositorio en el servidor';
  return undefined;
}

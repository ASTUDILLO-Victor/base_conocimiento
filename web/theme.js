// The theme before the first paint (SC-2026-036): the one chosen in this browser, or the system's. A classic script,
// loaded before the styles, so a dark system never sees the light theme for an instant; web/core/theme.js reads and
// writes the same key, and test/web-theme.test.ts checks both decide alike.
{
  let chosen = null;
  try {
    chosen = window.localStorage.getItem('kb-tema');
  } catch {
    chosen = null;
  }
  const systemDark = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = chosen === 'oscuro' || (chosen !== 'claro' && systemDark);
  document.documentElement.setAttribute('data-tema', dark ? 'oscuro' : 'claro');
}

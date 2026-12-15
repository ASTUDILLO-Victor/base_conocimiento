// @ts-check

/**
 * The theme of the panel (SC-2026-036): light, dark, or the system's. The choice is kept in this browser under
 * `kb-tema` (nothing kept is the system's); `<html data-tema>` says the one in force, and web/theme.js applies it
 * before the first paint with the same rule.
 * @typedef {'claro' | 'oscuro'} Theme
 * @typedef {Theme | 'sistema'} ThemeChoice
 * @typedef {{ getItem(key: string): string | null, setItem(key: string, value: string): void, removeItem(key: string): void }} ThemeStorage
 */

export const THEME_KEY = 'kb-tema';

/** @type {Array<{ value: ThemeChoice, label: string }>} */
export const THEME_CHOICES = [
  { value: 'sistema', label: 'Del sistema' },
  { value: 'claro', label: 'Claro' },
  { value: 'oscuro', label: 'Oscuro' },
];

/**
 * What this browser chose; a storage that fails or holds something else is the system's.
 * @param {ThemeStorage | undefined} storage
 * @returns {ThemeChoice}
 */
export function storedTheme(storage) {
  try {
    const value = storage?.getItem(THEME_KEY);
    return value === 'claro' || value === 'oscuro' ? value : 'sistema';
  } catch {
    return 'sistema';
  }
}

/**
 * The theme in force for a choice: the chosen one, or the system's.
 * @param {ThemeChoice} choice
 * @param {boolean} systemDark
 * @returns {Theme}
 */
export function resolveTheme(choice, systemDark) {
  if (choice === 'claro' || choice === 'oscuro') return choice;
  return systemDark ? 'oscuro' : 'claro';
}

/**
 * Keeps a choice (the system's forgets the key) and puts its theme in force on `root`.
 * @param {ThemeChoice} choice
 * @param {{ storage: ThemeStorage | undefined, root: { setAttribute(name: string, value: string): void }, systemDark: boolean }} where
 * @returns {Theme}
 */
export function chooseTheme(choice, { storage, root, systemDark }) {
  try {
    if (choice === 'sistema') storage?.removeItem(THEME_KEY);
    else storage?.setItem(THEME_KEY, choice);
  } catch {
    // A browser that keeps nothing still changes the theme of this page.
  }
  const theme = resolveTheme(choice, systemDark);
  root.setAttribute('data-tema', theme);
  return theme;
}

/** The browser's storage, or undefined where it cannot be read (a private window that refuses it). */
export function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Whether the system asks for the dark theme now. */
export function systemPrefersDark() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Follows the system while the choice is the system's: a change of the system's theme changes the panel's at once.
 * @returns {() => void} what stops following it
 */
export function followSystem() {
  if (typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    const storage = browserStorage();
    if (storedTheme(storage) === 'sistema') chooseTheme('sistema', { storage, root: document.documentElement, systemDark: query.matches });
  };
  query.addEventListener('change', apply);
  return () => query.removeEventListener('change', apply);
}

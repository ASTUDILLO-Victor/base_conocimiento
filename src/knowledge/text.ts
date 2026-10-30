/** Text rules shared by slugs, titles, search and file names. */

/** The text without accents or diacritics: "crédito" → "credito", "año" → "ano". */
export function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

/** File names Windows reserves for devices, alone or followed by an extension: CON, con.pdf, LPT1.v2.txt. */
export const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

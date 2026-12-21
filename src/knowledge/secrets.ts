/** A check of one kind of secret: whether `text` carries one. Each takes time in proportion to the text (SC-2026-041). */
type Detector = (text: string) => boolean;

const byRegex =
  (pattern: RegExp): Detector =>
  (text) =>
    pattern.test(text);

/** A character a word is made of, as `\b` of a regular expression without the `u` flag reads it. */
const WORD = /[A-Za-z0-9_]/;
/** A run of what the segments of a JWT are made of (base64url), with the dots between them. */
const SEGMENTS_RUN = /[0-9A-Za-z_.-]+/g;

/**
 * A JWT, as `\beyJ[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{5,}` reads it, in one pass: that expression
 * tries again from each `eyJ` to the end of the run, which on a line of 80,000 characters took seconds. A JWT lies in
 * a run of base64url characters and dots; its header starts at an `eyJ` that has no character of a word before it
 * (the start of the run, a dot or a `-`), and runs to the next dot.
 */
function hasJwt(text: string): boolean {
  for (const [run] of text.matchAll(SEGMENTS_RUN)) {
    const parts = run.split('.');
    for (let index = 0; index + 2 < parts.length; index++) {
      if (parts[index + 1]!.length < 10 || parts[index + 2]!.length < 5) continue;
      const header = parts[index]!;
      for (let at = header.indexOf('eyJ'); at !== -1; at = header.indexOf('eyJ', at + 1)) {
        // The first `eyJ` that starts a word gives the longest header: if it is too short, the others are too.
        if (at > 0 && header[at - 1] !== '-') continue;
        if (header.length - at - 3 >= 10) return true;
        break;
      }
    }
  }
  return false;
}

/** What a URL scheme is made of, ignoring case. */
const SCHEME = /[a-z0-9+.-]/i;
const LETTER = /[a-z]/i;
const NOT_USER = /[\s:/@]/;
const NOT_PASSWORD = /[\s@/]/;

/**
 * An address with a user and a password, as `\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@]+:[^\s@/]{3,}@` (ignoring case) reads it,
 * from each `://`: the expression tried again from every letter before it, which on a line of `a.a.a.…` grew with the
 * square of its length. Before the `://`, a scheme that starts a word with a letter; after it, a user up to a `:`, and
 * at least three characters up to an `@`.
 */
function hasUrlWithCredentials(text: string): boolean {
  for (let at = text.indexOf('://'); at !== -1; at = text.indexOf('://', at + 1)) {
    let schemeStarts = false;
    for (let start = at - 1; start >= 0 && SCHEME.test(text[start]!); start--) {
      if (LETTER.test(text[start]!) && (start === 0 || !WORD.test(text[start - 1]!))) {
        schemeStarts = true;
        break;
      }
    }
    if (!schemeStarts) continue;
    let end = at + 3;
    while (end < text.length && !NOT_USER.test(text[end]!)) end++;
    if (end === at + 3 || text[end] !== ':') continue;
    const password = end + 1;
    end = password;
    while (end < text.length && !NOT_PASSWORD.test(text[end]!)) end++;
    if (end - password >= 3 && text[end] === '@') return true;
  }
  return false;
}

const SECRET_PATTERNS: Record<string, Detector> = {
  clave_privada: byRegex(/-----BEGIN [A-Z ]*PRIVATE KEY-----/),
  clave_aws: byRegex(/\bAKIA[0-9A-Z]{16}\b/),
  token_gitlab: byRegex(/\bglpat-[0-9A-Za-z_-]{20,}/),
  token_github: byRegex(/\bgh[pousr]_[0-9A-Za-z]{30,}/),
  token_npm: byRegex(/\bnpm_[0-9A-Za-z]{30,}/),
  // The system's own: personal (kb_), panel session (kbp_), OAuth access, refresh and code (kba_, kbr_, kbc_), upload ticket (kbu_).
  token_kb: byRegex(/\bkb[pacru]?_[0-9A-Za-z_-]{40,}/),
  jwt: hasJwt,
  url_con_credenciales: hasUrlWithCredentials,
  asignacion_password: byRegex(/(password|passwd|pwd|contrase[ñn]a|mysql_pass)\s*[:=]\s*["']?[^\s"'<>`]{4,}/i),
  asignacion_clave_o_token: byRegex(/(api[_-]?key|secret|token)\s*[:=]\s*["']?[A-Za-z0-9_-]{16,}/i),
};

export interface SecretFinding {
  pattern: string;
  line: number;
}

/**
 * Whether some pattern matches anywhere in `text`: one pass per pattern instead of one per line, for the megabytes of a
 * document (SC-2026-029). Whatever `scanSecrets` finds on a line it finds here too, so a `false` means none.
 */
export function mayHaveSecrets(text: string): boolean {
  return Object.values(SECRET_PATTERNS).some((detect) => detect(text));
}

/** Reports which pattern matched and where, never the matched value. */
export function scanSecrets(text: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  text.split('\n').forEach((line, index) => {
    for (const [pattern, detect] of Object.entries(SECRET_PATTERNS)) {
      if (detect(line)) findings.push({ pattern, line: index + 1 });
    }
  });
  return findings;
}

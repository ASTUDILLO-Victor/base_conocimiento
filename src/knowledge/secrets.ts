const SECRET_PATTERNS: Record<string, RegExp> = {
  clave_privada: /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  clave_aws: /\bAKIA[0-9A-Z]{16}\b/,
  token_gitlab: /\bglpat-[0-9A-Za-z_-]{20,}/,
  token_github: /\bgh[pousr]_[0-9A-Za-z]{30,}/,
  token_npm: /\bnpm_[0-9A-Za-z]{30,}/,
  // The system's own: personal (kb_), panel session (kbp_), OAuth access, refresh and code (kba_, kbr_, kbc_), upload ticket (kbu_).
  token_kb: /\bkb[pacru]?_[0-9A-Za-z_-]{40,}/,
  jwt: /\beyJ[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{5,}/,
  url_con_credenciales: /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@]+:[^\s@/]{3,}@/i,
  asignacion_password: /(password|passwd|pwd|contrase[ñn]a|mysql_pass)\s*[:=]\s*["']?[^\s"'<>`]{4,}/i,
  asignacion_clave_o_token: /(api[_-]?key|secret|token)\s*[:=]\s*["']?[A-Za-z0-9_-]{16,}/i,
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
  return Object.values(SECRET_PATTERNS).some((regex) => regex.test(text));
}

/** Reports which pattern matched and where, never the matched value. */
export function scanSecrets(text: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  text.split('\n').forEach((line, index) => {
    for (const [pattern, regex] of Object.entries(SECRET_PATTERNS)) {
      if (regex.test(line)) findings.push({ pattern, line: index + 1 });
    }
  });
  return findings;
}

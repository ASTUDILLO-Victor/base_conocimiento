export const ROLES = ['lector', 'contribuidor', 'revisor', 'admin'] as const;

export type Role = (typeof ROLES)[number];

const LEVEL: Record<Role, number> = { lector: 0, contribuidor: 1, revisor: 2, admin: 3 };

export function hasRole(role: Role, minimum: Role): boolean {
  return LEVEL[role] >= LEVEL[minimum];
}

/** Reviewers and administrators verify, approve and administer: they need a second factor (ADR-023). */
export function secondFactorRequired(role: Role): boolean {
  return hasRole(role, 'revisor');
}

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

/** The authenticated caller of an operation. `authenticated` is false only in local stdio development. */
export interface Actor {
  user: string;
  name: string;
  email: string;
  role: Role;
  projects: ReadonlySet<string> | 'all';
  authenticated: boolean;
  /** When the token expires (ISO 8601); absent for the first administrator, who has no token yet. */
  expires?: string;
  client?: string;
  /** True when an automated agent (MCP transport) acts on the user's behalf: its entries are recorded as `origen: ia`. */
  agent: boolean;
  /** A service account (ADR-023): a script, never a person. */
  service?: boolean;
  /** The panel session it came with, as the hash of its token in hex (SC-2026-016): what a confirmation is kept for. */
  session?: string;
}

export function canAccessProject(actor: Actor, projectCode: string | undefined): boolean {
  if (actor.projects === 'all') return true;
  return projectCode !== undefined && actor.projects.has(projectCode);
}

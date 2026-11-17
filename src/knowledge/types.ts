export const ENTRY_TYPES = [
  'proyecto',
  'indice',
  'modulo',
  'opcion',
  'arquitectura',
  'decision',
  'conocimiento',
  'fix',
  'funcionalidad',
  'opcion-nueva',
  'documento',
  'usuario',
  'propuesta',
  'tabla',
] as const;

export type EntryType = (typeof ENTRY_TYPES)[number];

export const ID_PREFIX: Record<EntryType, string> = {
  proyecto: 'PRY',
  indice: 'IDX',
  modulo: 'MOD',
  opcion: 'OPC',
  arquitectura: 'ARQ',
  decision: 'DEC',
  conocimiento: 'CON',
  fix: 'FIX',
  funcionalidad: 'FUN',
  'opcion-nueva': 'ONV',
  documento: 'DOC',
  usuario: 'USR',
  propuesta: 'PRP',
  tabla: 'TBL',
};

/** Types identified by prefix-project-date-suffix instead of a semantic name. */
export const RECORD_TYPES: ReadonlySet<EntryType> = new Set<EntryType>([
  'decision',
  'conocimiento',
  'fix',
  'funcionalidad',
  'opcion-nueva',
  'documento',
  'propuesta',
]);

/** Types an agent may create through MCP; projects, documents and users are created by the administrator. */
export const AGENT_CREATABLE_TYPES = [
  'modulo',
  'opcion',
  'arquitectura',
  'decision',
  'conocimiento',
  'fix',
  'funcionalidad',
  'opcion-nueva',
] as const satisfies readonly EntryType[];

export type AgentCreatableType = (typeof AGENT_CREATABLE_TYPES)[number];

export const CHANGE_TYPES: ReadonlySet<EntryType> = new Set<EntryType>(['fix', 'funcionalidad', 'opcion-nueva']);

/**
 * The knowledge a reviewer checks. Users, proposals and the generated indexes are born `verificacion: pendiente` too, but nobody
 * verifies them; the map of the database is born `no-verificable`: it is read from the database itself (ADR-024).
 */
const NOT_VERIFIED: ReadonlySet<EntryType> = new Set<EntryType>(['usuario', 'propuesta', 'indice', 'tabla']);
export const VERIFIABLE_TYPES: readonly EntryType[] = ENTRY_TYPES.filter((type) => !NOT_VERIFIED.has(type));

/**
 * The states of a change and of a decision; `policy/frontmatter.schema.json` lists the same values.
 * A change is never `verificado`: verification is a person's verdict in `verificacion` (ADR-018, ADR-020).
 */
export const CHANGE_STATES = ['reportado', 'en-analisis', 'resuelto', 'descartado'] as const;
export const DECISION_STATES = ['propuesta', 'aceptada', 'reemplazada', 'rechazada'] as const;

/** What a proposal asks for; `policy/frontmatter.schema.json` lists the same values. */
export const CHANGE_KINDS = ['crear', 'eliminar', 'archivar', 'reemplazar_cuerpo', 'renombrar', 'mover', 'otro'] as const;
export type ChangeKind = (typeof CHANGE_KINDS)[number];

/** States that take an entry out of the current reading: entering or leaving one is a retirement, as sensitive as a deletion. */
export const INACTIVE_STATES: ReadonlySet<string> = new Set(['obsoleto', 'archivado']);

/** The frontmatter field that holds the state, for the types that have one. */
export const STATE_FIELD: Partial<Record<EntryType, 'estado_cambio' | 'estado_decision'>> = {
  fix: 'estado_cambio',
  funcionalidad: 'estado_cambio',
  decision: 'estado_decision',
};

export type Frontmatter = Record<string, unknown>;

export interface Entry {
  id: string;
  type: EntryType;
  /** Vault-relative path with forward slashes. */
  path: string;
  frontmatter: Frontmatter;
  body: string;
  /** SHA-256 of the raw file content; used for optimistic concurrency. */
  version: string;
  title: string;
  projectCode?: string;
  moduleId?: string;
  updated?: string;
  /** Raw wikilink targets found in frontmatter and body. */
  links: string[];
}

export function isEntryType(value: unknown): value is EntryType {
  return typeof value === 'string' && (ENTRY_TYPES as readonly string[]).includes(value);
}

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
  // SC-2026-058: what someone asked to have documented.
  'solicitud',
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
  solicitud: 'SOL',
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
  'solicitud',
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
 * What a reviewer checks, in two classes (SC-2026-018). **Knowledge** is what someone learned in a task: each entry is
 * opened and judged on its own. The **catalog** describes what exists (projects, modules, options, documents), is often
 * loaded in batches and is accepted by group after a sample. Users, proposals, the generated indexes and the map of the
 * database (ADR-024) are born `no-verificable`: nobody verifies them.
 */
export const KNOWLEDGE_TYPES = ['fix', 'funcionalidad', 'decision', 'conocimiento', 'opcion-nueva', 'arquitectura'] as const satisfies readonly EntryType[];
export const CATALOG_TYPES = ['proyecto', 'modulo', 'opcion', 'documento'] as const satisfies readonly EntryType[];
export const VERIFICATION_CLASSES = ['conocimiento', 'catalogo'] as const;
export type VerificationClass = (typeof VERIFICATION_CLASSES)[number];
export const VERIFIABLE_TYPES: readonly EntryType[] = [...KNOWLEDGE_TYPES, ...CATALOG_TYPES];

/** The class of a type in the verification queue; undefined for a type nobody verifies. */
export function verificationClassOf(type: EntryType): VerificationClass | undefined {
  if ((KNOWLEDGE_TYPES as readonly EntryType[]).includes(type)) return 'conocimiento';
  if ((CATALOG_TYPES as readonly EntryType[]).includes(type)) return 'catalogo';
  return undefined;
}

/**
 * The verdicts of a reviewer (SC-2026-019), each with a note of what was checked: **verificado**, what was checked;
 * **devuelta**, what is wrong or missing, back to its author; **no-verificable**, why there is no way to check it.
 */
export const VERDICTS = ['verificado', 'devuelta', 'no-verificable'] as const;
export type Verdict = (typeof VERDICTS)[number];
/** The answers to a point of the checklist of a verdict (SC-2026-062): yes, no, or it does not apply. */
export const CONTROL_ANSWERS = ['si', 'no', 'no_aplica'] as const;
export type ControlAnswer = (typeof CONTROL_ANSWERS)[number];
export const CONTROL_ANSWER_TEXT: Readonly<Record<ControlAnswer, string>> = { si: 'Sí', no: 'No', no_aplica: 'No aplica' };
/** The note of a verdict: enough to say what was checked, never a whole report. */
export const VERDICT_NOTE = { min: 20, max: 2000 } as const;

/** The types of a class. */
export function typesOfClass(kind: VerificationClass): readonly EntryType[] {
  return kind === 'conocimiento' ? KNOWLEDGE_TYPES : CATALOG_TYPES;
}

/**
 * The states of a change and of a decision; `policy/frontmatter.schema.json` lists the same values.
 * A change is never `verificado`: verification is a person's verdict in `verificacion` (ADR-018, ADR-020).
 */
export const CHANGE_STATES = ['reportado', 'en-analisis', 'resuelto', 'descartado'] as const;
export const DECISION_STATES = ['propuesta', 'aceptada', 'reemplazada', 'rechazada'] as const;

/**
 * What a new proposal asks for; approving it applies it (SC-2026-022). `cambiar_campos` runs the field operations of
 * update_entry, `retirar` makes the entry obsolete (and names the one that replaces it), `reactivar` brings a retired or
 * archived entry back, and `marcar_restringida` puts or takes off the restriction and the compliance flags.
 */
export const PROPOSABLE_CHANGE_KINDS = [
  'crear',
  'eliminar',
  'archivar',
  'reemplazar_cuerpo',
  'renombrar',
  'mover',
  'cambiar_campos',
  'retirar',
  'reactivar',
  'marcar_restringida',
] as const;
/**
 * What a proposal asks for, the ones of before included: `otro` is no longer proposed (it changed no note, and whoever
 * approved it made the change by hand), and the ones that exist are still read. `policy/frontmatter.schema.json` lists the
 * same values.
 */
export const CHANGE_KINDS = [...PROPOSABLE_CHANGE_KINDS, 'otro'] as const;
export type ChangeKind = (typeof CHANGE_KINDS)[number];

/** States that take an entry out of the current reading: entering or leaving one is a retirement, as sensitive as a deletion. */
export const INACTIVE_STATES: ReadonlySet<string> = new Set(['obsoleto', 'archivado']);

/**
 * A draft written from a merge in GitLab (SC-2026-060): its responsible completes it; until then it is not current, so
 * no search of the agents nor any queue shows it.
 */
export function isIntegrationDraft(frontmatter: Record<string, unknown>): boolean {
  return frontmatter['estado'] === 'borrador' && frontmatter['origen'] === 'integracion';
}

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

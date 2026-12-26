export type KbErrorCode =
  | 'INVALID_ARGUMENT'
  | 'NOT_FOUND'
  | 'WRONG_PROJECT'
  | 'AMBIGUOUS_ID'
  | 'FORBIDDEN'
  | 'VERSION_CONFLICT'
  | 'VALIDATION_FAILED'
  | 'SECRET_DETECTED'
  | 'POSSIBLE_DUPLICATE'
  | 'SENSITIVE_CHANGE'
  | 'TOO_LARGE'
  | 'WRITE_FAILED'
  | 'VAULT_NOT_INITIALIZED'
  /** User and password do not match, or the account has none (ADR-023): the same answer either way (S6). */
  | 'INVALID_CREDENTIALS'
  /** The password was right and the account has a second factor: send it again with the code. */
  | 'TOTP_REQUIRED'
  /** Too many failed sign-ins of that name or from that address; `details` says until when. */
  | 'ACCOUNT_LOCKED'
  /** Too many passwords being checked at once: try again in a few seconds. */
  | 'BUSY'
  /** Passwords exist only with the accounts in the database ("auth.database"). */
  | 'NOT_CONFIGURED'
  /** The code graph uploaded has far fewer nodes than the current one: it is kept unless the upload is forced. */
  | 'GRAPH_SHRUNK'
  /** The server runs the graph builder itself (SC-2026-010): a builder apart is not taken. */
  | 'BUILDER_MANAGED'
  /** Another builder holds the mirrors' folder: stop it first. */
  | 'BUILDER_LOCKED'
  /** The graphs' wizard needs the builder the server runs, which is off (SC-2026-014): turn it on in the panel. */
  | 'BUILDER_OFF'
  /** The builder could not answer the wizard: GitLab refused or did not answer, or the builder did not answer in time. */
  | 'BUILDER_ERROR'
  /** An operation of high risk needs a session confirmed with the second factor in the last minutes (SC-2026-016). */
  | 'CONFIRMATION_REQUIRED'
  /** With the panel on the network, a role that needs a second factor and has none active gets no session from another machine: it sets it up on the server (SC-2026-017). */
  | 'SECOND_FACTOR_ON_SERVER'
  /** A group of the catalog is accepted only after the reviewer opened its whole sample (SC-2026-018). */
  | 'INCOMPLETE_SAMPLE'
  /** Whoever wrote or last edited an entry does not verify it (SC-2026-019): it may return it, or mark it unverifiable. */
  | 'OWN_ENTRY'
  /** The kit is handed out with the address the team reaches the server at (SC-2026-033): without `publicUrl`, there is none to give. */
  | 'NO_PUBLIC_URL'
  /** More reports of entries than a person makes in an hour (SC-2026-034): wait a while. */
  | 'TOO_MANY_REPORTS'
  /** The commits a resolved change declares are not on its branch (SC-2026-020): it is not verified, it is returned. */
  | 'EVIDENCE_NOT_FOUND'
  /** The server was started by hand, not by its supervisor (SC-2026-023): nothing restarts it or keeps its secrets. */
  | 'NOT_SUPERVISED'
  /** A change of the panel's address or networks would leave out the session that makes it (SC-2026-024). */
  | 'LOCKS_OUT_SESSION'
  /** The backup goes always encrypted (SC-2026-025): without its passphrase there is no backup. */
  | 'NO_BACKUP_KEY'
  /** A backup or a test of a restore is already running: one at a time. */
  | 'BACKUP_RUNNING'
  /** The last active administrator of every project keeps the role and its access from the panel (SC-2026-026). */
  | 'LAST_ADMIN'
  /** A project or module that still holds modules, entries or documents is archived, not removed (SC-2026-027). */
  | 'NOT_EMPTY'
  /** A document goes back to a version only with that version's file, as it was registered (SC-2026-029); without it, nothing changes. */
  | 'ATTACHMENT_NOT_IN_HISTORY'
  /** Another git works on the vault right now (SC-2026-031): freeing it waits until it ends. */
  | 'GIT_RUNNING'
  /** What a repair of Salud was asked for is no longer found (SC-2026-031): someone fixed it, or it changed. */
  | 'FINDING_GONE'
  /** A git of the vault did not answer in its time and was cut (SC-2026-041): nothing was applied, the lock is free; retry. */
  | 'GIT_TIMEOUT'
  /** A retired project takes no new entries (SC-2026-064): it is reopened with an approved proposal first. */
  | 'PROJECT_RETIRED'
  /** A project with open proposals or entries in verification is not closed (SC-2026-064): those are resolved first. */
  | 'PROJECT_HAS_PENDING'
  /** The preview is only of a PDF (SC-2026-068): another file is downloaded. */
  | 'UNSUPPORTED_MEDIA_TYPE';

/**
 * What the caller can do about an error, as data. The service states the fact in the message and never
 * names a tool, a parameter of a channel or a command: the MCP server, the CLI and the panel each turn
 * the suggestion into a hint in their own vocabulary.
 */
export const SUGGESTIONS = [
  /** The entry already exists: update it instead of creating another. */
  'actualizar_existente',
  /** Very similar entries exist: update one of them, or retry allowing similar ones. */
  'actualizar_o_permitir_similares',
  /** The change needs a reviewer: propose it. */
  'proponer',
  /** Changing the title needs a reviewer: propose a rename. */
  'proponer_renombrar',
  /** The new entry carries sensitive content: propose its creation, a reviewer writes it. */
  'proponer_crear',
  /** The entry is not sensitive: create it directly, it is published at once. */
  'crear_directamente',
  /** Retiring an entry needs a reviewer: propose to archive it. */
  'proponer_archivar',
  /** Other entries link to this one: archiving keeps their links; deleting breaks them. */
  'archivar_en_vez_de_eliminar',
  /** The entry changed since it was read: read it again and reapply the change. */
  'releer',
  /** The content of the entry changed since the proposal was made: a reviewer or its author updates it over the current version. */
  'actualizar_propuesta',
  /** Making an entry obsolete needs a reviewer: propose to retire it, naming the one that replaces it if there is one. */
  'proponer_retirar',
  /** Bringing back a retired or archived entry needs a reviewer: propose to reactivate it. */
  'proponer_reactivar',
  /** The change is not sensitive: it needs no proposal, update_entry applies it at once. */
  'editar_directamente',
  /** That attachment is already registered: upload it as a new version of its document. */
  'nueva_version_documento',
  /** The current version is not a number: state the new one. */
  'indicar_version',
  /** There is no vault yet: create it. */
  'inicializar_vault',
  /** The repository belongs to another project: write there instead. */
  'usar_proyecto_del_repositorio',
  /** No project declares the repository: an administrator has to add it to the project's card. */
  'registrar_repositorio',
  /** The repository's project exists but the user has no access to it: an administrator has to grant it. */
  'pedir_acceso',
  /** The module of an entry changes only through a move proposal. */
  'proponer_mover',
  /** The confidentiality and the compliance flags change only through a proposal to restrict or lift the restriction (SC-2026-041). */
  'proponer_restringir',
  /** The field links other entries: add the relation by ID instead of writing the field. */
  'usar_relacion',
  /** Only an administrator can fix it (an ID in two files, a note the server cannot read): tell them. */
  'avisar_administrador',
  /** The entry breaks the schema or the vault rules: fix the fields `details.problemas` lists and retry. */
  'corregir_campos',
  /** The content carries a credential: remove it, keep the name of the variable, and retry. */
  'quitar_secretos',
  /** The content exceeds a size limit: shorten it or split it, and retry. */
  'acortar',
  /** The path derived from the title does not fit the vault: retry with a shorter or different title. */
  'cambiar_titulo',
  /** The write failed for a reason outside the content: retry, then tell the administrator. */
  'reintentar',
  /** Verifying and approving are acts of a person, never of an agent acting for one: ask them to do it in the panel. */
  'revisar_como_persona',
  /** A change declared resolved lacks its evidence (`details.faltan`): give the repository, the branch and the commits, or declare it en-analisis. */
  'declarar_evidencia',
  /** Reopening or discarding a change is explained: repeat the update with the reason, which goes to the history. */
  'indicar_motivo',
  /** The new code graph is much smaller than the current one: if that is right (code removed, ignore rules changed), upload it again forcing it. */
  'forzar_subida',
  /** There is no code graph of that project, repository or branch: go on with the local code, and tell an administrator. */
  'usar_codigo_local',
  /** A repository has graphs of several branches and none is the main one, or no repository has the branch asked for: repeat naming a branch (`details.ramas`, `details.omitidos`) or a repository. */
  'elegir_grafo',
  /** An operation of high risk needs a recent confirmation of the session: confirm it with the second factor and repeat it (SC-2026-016). */
  'confirmar',
  /** The entry cannot be verified as it is (its commits are not on its branch, SC-2026-020): return it to its author. */
  'devolver',
] as const;

export type Suggestion = (typeof SUGGESTIONS)[number];

export class KbError extends Error {
  readonly code: KbErrorCode;
  readonly details?: unknown;
  readonly suggestion?: Suggestion;

  constructor(code: KbErrorCode, message: string, details?: unknown, suggestion?: Suggestion) {
    super(message);
    this.code = code;
    this.details = details;
    this.suggestion = suggestion;
  }
}

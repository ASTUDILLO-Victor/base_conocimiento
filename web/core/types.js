// @ts-check
/**
 * What the administration API answers in `data`, as the panel reads it. Types only: no page imports
 * this module at run time.
 *
 * @typedef {{ user: string, name: string, email: string, role: string, projects: string[], created: string, expires: string, active: boolean, service?: boolean }} PanelUser
 * @typedef {{ usuario: PanelUser, token: string }} IssuedToken A user and its new token, which the server returns only once.
 * @typedef {{ usuario: PanelUser, contrasena: string }} IssuedPassword A user and its temporary password (ADR-023), returned only once.
 * @typedef {{ usuario: string, enlace: string, vence: string, reinicia_segundo_factor: boolean }} IssuedReset A link for a user to choose a new password (ADR-023), returned only once.
 * @typedef {{ usuario: string, contrasena: 'ninguna' | 'temporal' | 'propia', fallos: number, bloqueo?: { hasta: string | null }, segundo_factor: 'ninguno' | 'pendiente' | 'activo', segundo_factor_obligatorio: boolean, codigos_respaldo?: number }} AccountStatus The panel password of a user, its lock and its second factor.
 * @typedef {{
 *   limites: { maxBodyBytes: number, maxDocumentBytes: number, maxOperations: number },
 *   formatos: string[],
 *   roles: string[],
 *   tipos: string[],
 *   tipos_creables: string[],
 *   secciones: Record<string, string[]>,
 * }} PanelConfig
 * @typedef {{
 *   id: string,
 *   codigo: string,
 *   titulo: string,
 *   actualizado?: string,
 *   familia?: string,
 *   repositorios?: string[],
 *   modulos?: number,
 *   documentos?: number,
 *   pendientes_de_verificacion?: number,
 * }} ProjectSummary A project in the list, with how much it holds.
 * @typedef {{ path: string, message: string }} LoadProblem
 * @typedef {{
 *   served_commit: string,
 *   entradas: number,
 *   problemas_de_carga: LoadProblem[],
 *   ultima_sincronizacion?: string,
 *   problemas: string[],
 *   avisos: string[],
 * }} VaultStatus What stops the server from working (git blocked, audit chain broken…) and what deserves a look, as texts.
 * @typedef {VaultStatus & {
 *   pendientes_de_verificacion: number,
 *   propuestas_pendientes: number,
 *   resueltos_sin_evidencia: number,
 *   resueltos_sin_verificar: number,
 *   cambios_estancados: number,
 *   cambios_sin_commit: number,
 *   archivos_sin_commit: string[],
 *   tokens_por_vencer: Array<{ user: string, name: string, expires: string }>,
 *   vault_dir: string,
 *   iniciado?: string,
 * }} VaultReport
 * @typedef {{ confirmados: string[], commit?: string }} SyncResult
 * @typedef {{
 *   entradas: number,
 *   enlaces_rotos: Array<{ id: string, enlaces: string[] }>,
 *   ids_duplicados: Array<{ id: string, paths: string[] }>,
 *   contenido_duplicado: string[][],
 *   metadatos: Array<{ id: string, problemas: Array<{ field: string, message: string }> }>,
 *   adjuntos_sin_ficha: string[],
 *   documentos_sin_archivo: string[],
 *   documentos_modificados: string[],
 *   problemas_de_carga: LoadProblem[],
 *   pendientes_de_verificacion: number,
 *   propuestas_pendientes: string[],
 *   resueltos_sin_evidencia: string[],
 *   resueltos_sin_verificar: string[],
 *   cambios_estancados: string[],
 *   grafos_desactualizados: string[],
 * }} HealthData
 * @typedef {{
 *   ts: string,
 *   user: string,
 *   role: string,
 *   authenticated: boolean,
 *   client?: string,
 *   request_id?: string,
 *   tool: string,
 *   ids: string[],
 *   result: 'ok' | 'error',
 *   code?: string,
 *   commit?: string,
 *   served?: string,
 *   prev: string,
 *   hash: string,
 * }} AuditRecord
 * @typedef {{ total: number, registros: AuditRecord[], next_cursor?: string, meses?: string[] }} AuditEvents One page of the records of a month, or of one reference in every month (`meses`: where they are).
 * @typedef {{ ok: boolean, records: number, brokenAt?: string, saltadas: string[] }} AuditVerification
 * @typedef {{
 *   id: string,
 *   titulo: string,
 *   tipo: string,
 *   proyecto?: string,
 *   modulo?: string,
 *   estado?: string,
 *   verificacion?: string,
 *   actualizado?: string,
 *   version: string,
 * }} EntrySummary An entry in a list; `version` is the one an update states.
 * @typedef {EntrySummary & { score: number, fragmento: string }} SearchHit
 * @typedef {{ total: number, entries: EntrySummary[], next_cursor?: string }} EntryList
 * @typedef {{ total: number, results: SearchHit[], next_cursor?: string }} SearchResults
 * @typedef {{
 *   id: string,
 *   ruta: string,
 *   version: string,
 *   frontmatter: Record<string, unknown>,
 *   body: string,
 *   sections: string[],
 *   links: { out: string[], in: string[] },
 *   truncated: boolean,
 * }} EntryDetail
 * @typedef {{ id: string, ruta: string, version: string, commit?: string, sin_cambios: boolean }} EntryUpdate
 * @typedef {{ sha: string, date: string, author: string, email: string, subject: string, operation?: string }} CommitInfo
 * @typedef {{ diff: string, truncated: boolean }} Diff
 * @typedef {{ ruta: string, commits: CommitInfo[], diff?: Diff }} EntryHistory
 * @typedef {{ id: string, titulo: string, similitud: number }} SimilarEntry
 * @typedef {{ valid: boolean, errors: Array<{ field: string, message: string }>, similar: SimilarEntry[] }} EntryValidation
 * @typedef {EntrySummary & {
 *   archivo?: string,
 *   formato?: string,
 *   version_documento?: string,
 *   tamano_bytes?: number,
 *   fecha_documento?: string,
 * }} DocumentSummary A document in a list; `version` stays the version of its note.
 * @typedef {{ total: number, documentos: DocumentSummary[], next_cursor?: string }} DocumentList
 * @typedef {{ id: string, ruta: string, archivo: string, sha256: string, commit: string }} RegisteredDocument
 * @typedef {{ id: string, version: string, archivo: string, sha256: string, commit: string }} DocumentVersion
 * @typedef {EntrySummary & { codigo_modulo?: string, repositorio?: string, rama_principal?: string }} ModuleCard A module as get_project lists it.
 * @typedef {ModuleCard & { opciones: number }} ModuleSummary
 * @typedef {{
 *   ficha: EntrySummary & { frontmatter: Record<string, unknown>, secciones: string[] },
 *   otros_proyectos: string[],
 *   modulos_del_repositorio: ModuleCard[],
 *   modulos: ModuleCard[],
 *   cambios_recientes: EntrySummary[],
 *   decisiones_vigentes: EntrySummary[],
 *   documentos: EntrySummary[],
 *   pendientes_de_verificacion: number,
 * }} ProjectOverview What `GET /projects/:codigo` answers, as get_project.
 * @typedef {{ ruta: string, commits: CommitInfo[] }} ProjectHistory
 * @typedef {EntrySummary & {
 *   estado_propuesta?: string,
 *   tipo_cambio?: string,
 *   entrada?: string,
 *   tipo_entrada?: string,
 *   titulo_propuesto?: string,
 *   solicitante?: string,
 *   revisado_por?: string,
 * }} ProposalSummary
 * @typedef {{ total: number, propuestas: ProposalSummary[], next_cursor?: string }} ProposalList
 * @typedef {{ id: string, ruta: string, estado: string, commit: string, enlaces_entrantes?: string[], aviso?: string, sugerencia?: string }} ProposalCreated
 *   A proposal just made; deleting a linked entry also brings the entries that link to it and a notice.
 */
export {};

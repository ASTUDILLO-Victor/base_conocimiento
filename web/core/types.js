// @ts-check
/**
 * What the administration API answers in `data`, as the panel reads it. Types only: no page imports
 * this module at run time.
 *
 * @typedef {{ user: string, name: string, email: string, role: string, projects: string[], created: string, expires: string, active: boolean }} PanelUser
 * @typedef {{ usuario: PanelUser, token: string }} IssuedToken A user and its new token, which the server returns only once.
 * @typedef {{
 *   limites: { maxBodyBytes: number, maxDocumentBytes: number, maxOperations: number },
 *   formatos: string[],
 *   roles: string[],
 *   tipos: string[],
 *   tipos_creables: string[],
 *   secciones: Record<string, string[]>,
 * }} PanelConfig
 * @typedef {{ id: string, codigo: string, titulo: string }} ProjectSummary
 * @typedef {{ path: string, message: string }} LoadProblem
 * @typedef {{ served_commit: string, entradas: number, problemas_de_carga: LoadProblem[], ultima_sincronizacion?: string }} VaultStatus
 * @typedef {VaultStatus & {
 *   pendientes_de_verificacion: number,
 *   propuestas_pendientes: number,
 *   cambios_sin_commit: number,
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
 * @typedef {{ total: number, registros: AuditRecord[], next_cursor?: string }} AuditEvents One page of the records of a month.
 * @typedef {{ ok: boolean, records: number, brokenAt?: string }} AuditVerification
 */
export {};

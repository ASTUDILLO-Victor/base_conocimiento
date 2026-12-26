// @ts-check
/**
 * What the administration API answers in `data`, as the panel reads it. Types only: no page imports
 * this module at run time.
 *
 * @typedef {'proyectos' | 'documentos' | 'entradas' | 'propuestas' | 'verificacion' | 'usuarios' | 'auditoria' | 'salud' | 'grafos' | 'indicadores' | 'servidor'} Section
 *   A section of the panel, as `data-seccion` names it: it gives what is inside its own color (SC-2026-042, web/styles/tokens.css).
 * @typedef {{ cargo?: string, area?: string, telefono?: string, responsable?: string, vinculo?: string, fin_acceso?: string }} PersonData What is known about a person (SC-2026-049); the phone, the position and the area reach only an administrator.
 * @typedef {{ user: string, name: string, email: string, role: string, projects: string[], created: string, expires: string, active: boolean, service?: boolean, datos?: PersonData, ausente_hasta?: string, revision?: import('../components/organisms/AccessReviewCard.js').AccessReview }} PanelUser
 * @typedef {{ usuario: PanelUser, token: string }} IssuedToken A user and its new token, which the server returns only once.
 * @typedef {{ usuario: PanelUser, token?: string, enlace?: string, vence?: string }} CreatedUser A new user and, once, its token, the link of its first sign-in or both (SC-2026-026).
 * @typedef {{ usuario: PanelUser, contrasena: string }} IssuedPassword A user and its temporary password (ADR-023), returned only once.
 * @typedef {{ usuario: string, enlace: string, vence: string, reinicia_segundo_factor: boolean }} IssuedReset A link for a user to choose a new password (ADR-023), returned only once.
 * @typedef {{ usuario: string, contrasena: 'ninguna' | 'temporal' | 'propia', fallos: number, bloqueo?: { hasta: string | null, direccion: string }, segundo_factor: 'ninguno' | 'pendiente' | 'activo', segundo_factor_obligatorio: boolean, codigos_respaldo?: number }} AccountStatus The panel password of a user, its lock and its second factor.
 * @typedef {{
 *   limites: { maxBodyBytes: number, maxDocumentBytes: number, maxOperations: number },
 *   formatos: string[],
 *   roles: string[],
 *   tipos: string[],
 *   tipos_creables: string[],
 *   secciones: Record<string, string[]>,
 *   areas?: string[],
 * }} PanelConfig
 * @typedef {{
 *   id: string,
 *   codigo: string,
 *   titulo: string,
 *   actualizado?: string,
 *   familia?: string,
 *   area?: string,
 *   criticidad?: string,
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
 *   conocimiento_por_verificar?: number,
 *   catalogo_por_aceptar?: number,
 *   propuestas_pendientes: number,
 *   resueltos_sin_evidencia: number,
 *   resueltos_sin_verificar: number,
 *   cambios_estancados: number,
 *   documentos_para_revisar?: number,
 *   cambios_sin_commit: number,
 *   archivos_sin_commit: string[],
 *   tokens_por_vencer: Array<{ user: string, name: string, expires: string }>,
 *   personas_sin_kit?: number,
 *   personas_frenadas?: number,
 *   accesos_por_revisar?: number,
 *   vencen_este_mes?: number,
 *   alertas_sin_ver?: number,
 *   solicitudes_viejas?: number,
 *   mapas_viejos?: number,
 *   borradores_por_completar?: number,
 *   integraciones_sin_entrada?: number,
 *   sin_integrar?: number,
 *   vault_dir: string,
 *   iniciado?: string,
 *   codigo?: CodeVersion,
 * }} VaultReport
 * @typedef {{
 *   kb_mcp: string,
 *   carpeta: string,
 *   commit?: string,
 *   rama?: string,
 *   commits?: number,
 *   sin_confirmar?: number,
 *   problema?: string,
 * }} CodeVersion What code the server runs, as its folder was when it started: without `commit`, the folder is no git repository and `problema` says why.
 * @typedef {{ confirmados: string[], commit?: string }} SyncResult
 * @typedef {{ a: string, b: string, motivos: Array<'incidencia' | 'commits'>, incidencia?: string[], commits?: string[] }} LookAlike Two changes
 * that look like one (SC-2026-035): the same incident or a shared commit, and neither names the other.
 * @typedef {{
 *   entradas: number,
 *   enlaces_rotos: Array<{ id: string, enlaces: string[] }>,
 *   ids_duplicados: Array<{ id: string, paths: string[] }>,
 *   contenido_duplicado: string[][],
 *   metadatos: Array<{ id: string, ruta?: string, problemas: Array<{ field: string, message: string }> }>,
 *   adjuntos_sin_ficha: string[],
 *   documentos_sin_archivo: string[],
 *   documentos_modificados: string[],
 *   documentos_para_revisar?: string[],
 *   vencidos?: string[],
 *   problemas_de_carga: LoadProblem[],
 *   pendientes_de_verificacion: number,
 *   propuestas_pendientes: string[],
 *   resueltos_sin_evidencia: string[],
 *   resueltos_sin_verificar: string[],
 *   cambios_estancados: string[],
 *   grafos_desactualizados: string[],
 *   accesos_sin_revisar?: string[],
 *   ruta_con_elementos_no_vigentes?: Array<{ proyecto: string, elementos: string[] }>,
 *   mapa_viejo?: Array<{ proyecto: string, importado_en: string, dias: number }>,
 *   integraciones_sin_entrada?: Array<{ merge: string, proyecto: string, rama_origen: string, autor_correo: string, titulo: string, fecha: string }>,
 *   integraciones_sin_acceso?: Array<{ repositorio: string, proyecto: string, motivo: string, desde: string }>,
 *   entradas_parecidas?: LookAlike[],
 *   calculado_en?: string,
 *   commit?: string,
 *   servidor?: { problemas: Array<ServerNotice | string>, avisos: Array<ServerNotice | string>, vault?: { codigo: string, detalle: string, liberable: boolean } },
 * }} HealthData `calculado_en`, `commit` and `servidor` come with the report of Salud (SC-2026-031), not with `audit_vault`.
 * @typedef {{ codigo: string, texto: string, accion?: string }} ServerNotice A problem or a warning of the server with its code and
 * what the panel offers to do about it (SC-2026-044); a server of before sends only the text.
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
 *   address?: string,
 *   counts?: Record<string, number>,
 *   confirmada?: true,
 *   veredicto?: string,
 *   cambios?: Array<{ clave: string, antes: unknown, despues: unknown }>,
 *   v?: 2,
 *   prev: string,
 *   hash: string,
 * }} AuditRecord `address`: where the request came from; `v: 2`: chained with the key (SC-2026-032).
 * @typedef {{ total: number, registros: AuditRecord[], next_cursor?: string, meses?: string[] }} AuditEvents One page of the records of a month, or of a reference, an entry or some days in every month (`meses`: where they are).
 * @typedef {{
 *   ok: boolean,
 *   records: number,
 *   brokenAt?: string,
 *   motivo?: string,
 *   saltadas: string[],
 *   con_clave_desde?: string,
 *   anclas: number,
 * }} AuditVerification
 * @typedef {{
 *   id: string,
 *   titulo: string,
 *   tipo: string,
 *   proyecto?: string,
 *   modulo?: string,
 *   estado?: string,
 *   verificacion?: string,
 *   confianza?: string,
 *   motivo_devolucion?: string,
 *   actualizado?: string,
 *   version: string,
 * }} EntrySummary An entry in a list; `version` is the one an update states; `confianza`, how far to lean on it (SC-2026-021).
 * @typedef {EntrySummary & { score: number, fragmento: string }} SearchHit
 * @typedef {{ total: number, entries: EntrySummary[], next_cursor?: string, aviso?: string }} EntryList
 * @typedef {{ total: number, results: SearchHit[], next_cursor?: string, aviso?: string }} SearchResults A search: `total` counts the results with every word; the page can end with some that have most of them.
 * @typedef {{
 *   id: string,
 *   ruta: string,
 *   version: string,
 *   frontmatter: Record<string, unknown>,
 *   body: string,
 *   sections: string[],
 *   links: { out: string[], in: string[] },
 *   truncated: boolean,
 *   lecturas?: number,
 *   ultima_lectura?: string,
 *   reportes?: EntryReport[],
 *   evidencia?: { estado: string, faltan?: string[], motivo?: string, comprobada_en?: string },
 *   delicada?: boolean,
 *   aprobaciones?: Array<{ por: string, fecha: string }>,
 *   integracion?: { estado: string, faltan?: string[], equivalentes?: Array<{ commit: string, en: string }>, motivo?: string, comprobada_en?: string },
 *   aviso?: string,
 *   reemplazada_por?: string,
 *   vigencia?: import('./proposals.js').Standing,
 *   contiene?: number,
 *   revisar_en?: string,
 *   revision_vencida?: boolean,
 *   lista_control?: string[],
 *   tabla_cambiada?: { tabla: string, fecha: string },
 * }} EntryDetail For a reviewer, also how much it is read and what its consumers reported (SC-2026-034); a change with
 * commits, what the server found of them (SC-2026-020); a project or a module, how many entries it holds (SC-2026-027);
 * verified knowledge, when it is reviewed again and whether that day came (SC-2026-035).
 * @typedef {{ resultado: 'util' | 'incorrecta' | 'desactualizada', nota?: string, por: string, en: string, atendido?: { por: string, en: string } }} EntryReport
 * @typedef {{ id: string, ruta: string, version: string, commit?: string, sin_cambios: boolean }} EntryUpdate
 * @typedef {{ sha: string, date: string, author: string, email: string, subject: string, operation?: string }} CommitInfo
 * @typedef {{ diff: string, truncated: boolean }} Diff
 * @typedef {{ ruta: string, commits: CommitInfo[], diff?: Diff, next_cursor?: string }} EntryHistory With `next_cursor`, there are older commits (SC-2026-027).
 * @typedef {{ id: string, titulo: string, tipo: string, proyecto?: string, eliminada_por: string, eliminada_en: string, commit: string, propuesta?: string, motivo?: string }} DeletedEntry
 *   An entry of the papelera (SC-2026-027).
 * @typedef {{ results: DeletedEntry[], next_cursor?: string }} DeletedList
 * @typedef {{ id: string, titulo: string, estado: string | null, verificacion: string | null, nombrada_por: number }} ModuleOption
 *   An option of a module, with how many entries name it (SC-2026-027).
 * @typedef {{ id: string, titulo: string, similitud: number }} SimilarEntry
 * @typedef {{ valid: boolean, errors: Array<{ field: string, message: string }>, similar: SimilarEntry[] }} EntryValidation
 * @typedef {EntrySummary & {
 *   archivo?: string,
 *   formato?: string,
 *   version_documento?: string,
 *   tamano_bytes?: number,
 *   fecha_documento?: string,
 *   revisar_el?: string,
 *   coincide_en?: 'ficha' | 'archivo',
 *   fragmento?: string,
 * }} DocumentSummary A document in a list; `version` stays the version of its note.
 * @typedef {{ total: number, documentos: DocumentSummary[], next_cursor?: string }} DocumentList
 * @typedef {{ id: string, ruta: string, archivo: string, sha256: string, commit: string }} RegisteredDocument
 * @typedef {{ id: string, version: string, archivo: string, sha256: string, commit: string }} DocumentVersion
 * @typedef {{
 *   commit: string,
 *   fecha: string,
 *   por: string,
 *   version: string,
 *   archivo: string,
 *   tamano_bytes: number,
 *   sha256: string,
 *   nota?: string,
 * }} DocumentVersionItem A version of a document in its history (SC-2026-029): the commit where its file changed.
 * @typedef {{ versiones: DocumentVersionItem[] }} DocumentVersions
 * @typedef {{
 *   proyecto: string,
 *   esquema: string | null,
 *   generado_en: string | null,
 *   importado_en?: string | null,
 *   tablas: number,
 *   con_descripcion: number,
 *   nombradas: number,
 * }} DatabaseSummary The map of a project's database (SC-2026-030): `tablas` 0 when it has none.
 * @typedef {{
 *   id: string,
 *   nombre: string,
 *   clase: string,
 *   prefijo: string,
 *   columnas: number,
 *   descripcion: boolean,
 *   nombrada_por: number,
 * }} DatabaseTable A table of the map, with how many entries name it.
 * @typedef {{ total: number, prefijos: Array<{ prefijo: string, tablas: number }>, tablas: DatabaseTable[], next_cursor?: string }} DatabaseTables
 * @typedef {{
 *   proyecto: string,
 *   esquema: string,
 *   reemplaza?: string,
 *   extraido_en: string,
 *   tablas: number,
 *   rutinas: number,
 *   nuevas: string[],
 *   cambiadas: string[],
 *   obsoletas: string[],
 *   sin_cambios: number,
 *   descripciones_conservadas: number,
 *   comentarios_omitidos: Array<{ tabla: string, columna?: string }>,
 *   simulacion: boolean,
 *   afectadas?: Array<{ tabla: string, cambio: string, columnas?: { agregadas: string[], cambiadas: string[], quitadas: string[] }, entradas: Array<{ id: string, titulo: string, tipo: string, confianza: string }> }>,
 *   commit?: string,
 * }} SchemaImport What an import of the map did, or would do with `simulacion`.
 * @typedef {EntrySummary & { codigo_modulo?: string, repositorio?: string, rama_principal?: string }} ModuleCard A module as get_project lists it.
 * @typedef {ModuleCard & { opciones: number }} ModuleSummary
 * @typedef {{
 *   ruta_induccion?: import('./induction.js').RouteView[],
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
 *   verificacion_entrada?: string,
 *   dias_en_espera?: number,
 *   asignado?: string,
 *   vence_el?: string,
 *   vencido?: boolean,
 * }} ProposalSummary A proposal in a list, with how far its entry is verified (SC-2026-022) and, while pending, how
 *   many days it has been waiting (SC-2026-050).
 * @typedef {{ total: number, propuestas: ProposalSummary[], next_cursor?: string }} ProposalList
 * @typedef {{ id: string, ruta: string, estado: string, commit: string, enlaces_entrantes?: string[], aviso?: string, sugerencia?: string }} ProposalCreated
 *   A proposal just made; deleting a linked entry also brings the entries that link to it and a notice.
 *
 * The code graphs (SC-2026-006).
 * @typedef {'construyendo' | 'en_cola' | 'fallido' | 'sin_enviar' | 'construido'} GraphState
 * @typedef {'liviano' | 'pesado'} BuilderLane A heavy build takes one of the few workers that may run them (SC-2026-013).
 * @typedef {{
 *   proyecto: string, repo: string, rama: string, commit?: string, inicio: string, duracion_ms: number,
 *   resultado: 'construido' | 'sin_cambios' | 'error', de_cero: boolean, origen: 'sondeo' | 'panel' | 'webhook', error?: string,
 *   etapas?: { git_ms: number, graphify_ms?: number, servidor_ms?: number }, carril?: BuilderLane,
 * }} BuilderJob One run of the builder over a repository, with how long each stage took.
 * @typedef {{ proyecto: string, repo: string, pedido_en: string, pedido_por: string, entregado_en?: string, modo?: 'reconstruir' | 'actualizar' }} RebuildRequest
 *   A «rebuild now» (from scratch) or «update now» waiting for its job.
 * @typedef {{ desde: string, fase: 'revisar' | 'construir', carril?: BuilderLane, de_cero?: boolean, estimado_ms?: number }} RunningWork
 *   What the builder does with a repository now: asking GitLab, or building since `desde`.
 * @typedef {RunningWork & { proyecto: string, repo: string }} RunningJob A repository the builder works on.
 * @typedef {{ proyecto: string, repo: string, motivo: 'pedido' | 'cambio' | 'revision' | 'programada', fase: 'revisar' | 'construir', desde: string }} QueuedJob
 *   A repository waiting in the builder's queue, and why.
 * @typedef {{
 *   proyecto: string, repo: string, repositorio: string, rama: string, activo: boolean, estado: GraphState,
 *   grafo?: { commit: string, fecha_commit?: string, enviado_en: string, dias_sin_enviar: number, nodos: number, aristas: number, graphify?: string },
 *   ultimo_trabajo?: BuilderJob, pedido?: RebuildRequest, en_curso?: RunningWork, ultima_construccion_ms?: number,
 * }} GraphRow A graph, or an active repository without one yet (no `grafo`).
 * @typedef {{
 *   dias_aviso: number,
 *   grafos: GraphRow[],
 *   resumen: { grafos: number, mas_viejo?: { proyecto: string, repo: string, rama: string, enviado_en: string }, construyendo: number, en_cola: number, fallidos: number, sin_enviar: number },
 * }} GraphsOverview What `GET /graphs` answers.
 * @typedef {{
 *   latido?: string, esperado: boolean, sin_latido: boolean, minutos_sin_latido: number, graphify?: string,
 *   gitlab?: { estado: 'ok' | 'falla', en: string }, espejos_bytes?: number, disco_libre_bytes?: number,
 *   constructor: BuilderSettings,
 *   cola: RebuildRequest[], en_curso: RunningJob[], en_espera: QueuedJob[], trabajos: BuilderJob[], webhook: { activo: boolean },
 *   credenciales?: { cargadas: number, rechazadas: number, por_vencer: number },
 * }} BuilderOverview What `GET /graphs/builder` answers: the builder as its last report left it.
 * @typedef {{
 *   intervaloMinutos: number, paralelo: number, pesados: number, umbralPesadoMinutos: number, ventana: { desde: string, hasta: string },
 *   registros: number, reconstruirCadaDias: number, horaReconstruccion: number, encendido: boolean, espejos?: string, graphify?: string,
 * }} BuilderSettings How the builder works: how often and how many at once, its lanes and its window (SC-2026-013).
 * @typedef {{ modo: 'periodica' | 'a_pedido', minutos?: number }} ProjectRevision When the builder looks at a project's repositories.
 * @typedef {{
 *   id: string, alcance: string, usuario: string, nota?: string, vence_en?: string, dias_para_vencer?: number,
 *   cargada_por: string, cargada_en: string, repos: string[],
 *   gitlab?: { estado: 'aceptada' | 'rechazada' | 'sin_respuesta', en: string },
 * }} GitlabCredential A GitLab credential of the builder (SC-2026-011), as the panel sees it: never its token.
 * @typedef {{ modo: 'panel' | 'cuenta', credenciales: GitlabCredential[], sin_credencial: string[], sugeridos: string[] }} CredentialsView
 *   What `GET /graphs/credentials` answers. Without credentials (`cuenta`) the builder uses its account's own.
 * @typedef {'encendido' | 'detenido' | 'reiniciando' | 'fallo'} ProcessState
 * @typedef {'encender' | 'detener' | 'reiniciar'} ProcessAction
 * @typedef {{
 *   estado: ProcessState, pid?: number, desde?: string, intento?: number, proximo_intento?: string, mensaje?: string,
 *   espejos: string, graphify: { programa: string, version?: string }, registro: string[],
 * }} BuilderProcess What `GET /graphs/builder/process` answers: the builder the server runs (SC-2026-010).
 * @typedef {'node-ts' | 'node-ts-vendor' | 'angular' | 'gateway' | 'php' | 'personalizado'} GraphProfile
 * @typedef {{ activo: boolean, rama?: string, perfil: GraphProfile, excluir?: string[] }} RepoGraphSettings
 * @typedef {{
 *   repositorio: string, configurado: boolean, activo: boolean, rama?: string, perfil?: GraphProfile, excluir?: string[],
 *   rama_efectiva: string | null, perfil_sugerido?: GraphProfile,
 * }} RepoGraphView A repository of the card as the configuration shows it: configured, or inactive with a suggested profile.
 * @typedef {{
 *   servicios?: Record<string, string>,
 *   variables?: { repo?: string, archivo?: string, patron?: string },
 *   consumidores?: { carpeta?: string, extensiones?: string[], excluir?: string[] },
 *   anclas?: Record<string, string>,
 *   gateway?: { repo?: string, archivo?: string, ruta?: string, entrada?: string },
 *   proxy?: { repo?: string, archivo?: string, claves?: Record<string, string> },
 *   manuales?: ManualContract[],
 * }} ContractRules The rules of a project's contracts; what is left out takes the detected value.
 * @typedef {{
 *   desde: { repo: string, nodo: string }, hacia: { repo: string, nodo: string },
 *   relacion: 'HTTP_CALL' | 'EVENT' | 'QUEUE' | 'SHARED_DB', nota?: string,
 * }} ManualContract A contract declared by hand in the wizard (SC-2026-014): what the rules do not see.
 * @typedef {{ id: string, label: string, archivo: string, linea: string }} FoundNode A node of a graph, to choose it.
 * @typedef {{
 *   repositorio: string, nombre: string, configurado: boolean, activo: boolean, rama?: string, rama_efectiva: string | null,
 *   perfil: GraphProfile, excluir?: string[], credencial: string | null, grafo?: { rama: string, commit: string, nodos: number },
 * }} WizardRepo A repository of the card as the wizard shows it.
 * @typedef {{
 *   proyecto: string, paso: number, constructor: { encendido: boolean, corre: boolean }, ventana: { desde: string, hasta: string },
 *   credenciales: number, repos: WizardRepo[], revision?: ProjectRevision, contratos?: ContractRules, tope_bytes: number,
 * }} WizardView What `GET /graphs/wizard/:codigo` answers (SC-2026-014).
 * @typedef {{
 *   repositorio: string, nuevo: boolean, estado: 'responde' | 'sin_rama' | 'sin_credencial' | 'rechazada' | 'sin_respuesta',
 *   rama?: string, commit?: string, alcance?: string, mensaje?: string,
 * }} WizardProbe Whether GitLab answers for a repository, and why not.
 * @typedef {{ repositorio: string, ramas: string[], por_omision: string | null, sugerida: string | null }} WizardBranches The branches of a repository.
 * @typedef {{
 *   repositorio: string, perfil: GraphProfile, lineas_perfil: string[], rama: string, commit: string, archivos: number, codigo: number,
 *   entran: number, salen: number, carpetas: Array<{ ruta: string, entran: number, salen: number, ejemplos: { entran: string[], salen: string[] } }>,
 *   perfil_detectado: GraphProfile, ignore_propio?: string[], terceros: Array<{ patron: string, archivos: number }>,
 *   bytes_estimados: number, tope_bytes: number,
 * }} WizardPreview What a profile and some exclusions would leave in a repository's graph.
 * @typedef {{
 *   servicios: Record<string, string>,
 *   variables: { repo: string, archivo: string, patron: string },
 *   consumidores: { carpeta: string, extensiones: string[], excluir: string[] },
 *   anclas: Record<string, string>,
 *   gateway: { repo: string, archivo: string, ruta: string, entrada: string },
 *   proxy: { repo: string, archivo: string, claves: Record<string, string> },
 * }} ResolvedRules Every rule with a value: the detected ones.
 * @typedef {{
 *   version: number,
 *   constructor: BuilderOverview['constructor'],
 *   perfiles: GraphProfile[],
 *   contenido_perfiles: Record<GraphProfile, string[]>,
 *   proyectos: Record<string, { repos: RepoGraphView[], contratos?: ContractRules, revision?: ProjectRevision }>,
 *   huerfanos: Array<RepoGraphSettings & { proyecto: string, repositorio: string }>,
 * }} GraphConfigView What `GET /graphs/config` answers.
 * @typedef {{
 *   aristas: number, aristas_por_tipo: { HTTP_CALL: number, GATEWAY_ROUTE: number, DEV_PROXY: number }, env_gap: number,
 *   repo_fallback: number, a_ausentes: number, ausentes: string[],
 *   anclas_faltantes: Array<{ repo: string, archivo: string | null, para: 'origen' | 'destino' | 'proxy' }>,
 * }} ContractReport
 * @typedef {{
 *   proyecto: string, reglas: ContractRules, predeterminadas: ResolvedRules, borrador: boolean, fuentes_cambian: string[],
 *   fuentes_en?: string, ultimo?: ContractReport,
 *   vista?: ContractReport & { sin_declarar: Array<{ repo: string, variable: string, archivo: string, linea: number }>, repos: string[] },
 * }} ContractsPreview What `POST /graphs/contracts/preview` answers.
 */
export {};

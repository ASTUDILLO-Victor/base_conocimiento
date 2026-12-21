/**
 * What each operation and each channel of the audit trail is called in the panel (SC-2026-032): the filters offer
 * them by these names, and the table shows them, instead of the internal ones. A test reads the code and checks that
 * every operation that writes an audit line is here; one that is not is shown by its internal name.
 */

/** Each operation that leaves an audit line, by its internal name (`tool`). */
export const OPERATIONS: Readonly<Record<string, string>> = {
  // Knowledge
  create_entry: 'Creó una entrada',
  update_entry: 'Editó una entrada',
  verificar_entrada: 'Dio un veredicto sobre una entrada',
  restore_version: 'Volvió a una versión anterior de una entrada',
  propose_change: 'Propuso un cambio',
  review_proposal: 'Resolvió una propuesta',
  actualizar_propuesta: 'Actualizó una propuesta',
  aceptar_grupo: 'Aceptó un grupo del catálogo',
  reportar_entrada: 'Reportó una entrada',
  validate_entry: 'Validó una entrada',
  comprobar_evidencia: 'Comprobó la evidencia de una entrada',
  crear_proyecto: 'Creó un proyecto',
  edicion_manual: 'Se confirmó una edición hecha en Obsidian',
  reparar_salud: 'Reparó un hallazgo de Salud',
  nota_que_no_carga: 'Abrió una nota que no carga',
  // Reading knowledge
  search_knowledge: 'Buscó en la base',
  get_entry: 'Leyó una entrada',
  get_project: 'Leyó un proyecto',
  get_related: 'Buscó entradas relacionadas',
  get_change_history: 'Leyó el historial de una entrada',
  list_entries: 'Listó entradas',
  listar_proyectos: 'Listó los proyectos',
  listar_modulos: 'Listó los módulos',
  listar_opciones: 'Listó las opciones',
  listar_propuestas: 'Listó las propuestas',
  listar_tablas: 'Listó las tablas',
  listar_documentos: 'Listó los documentos',
  cola_verificacion: 'Vio la cola de verificación',
  cola_revision: 'Vio lo que hay que revisar de nuevo',
  grupos_catalogo: 'Vio los grupos del catálogo',
  ver_eliminadas: 'Vio la papelera',
  ver_evidencia: 'Vio la evidencia de una entrada',
  ver_mis_propuestas: 'Vio sus propuestas',
  ver_mis_devueltas: 'Vio lo que le devolvieron',
  resumen_bd: 'Vio el resumen de la base de datos',
  vista_contratos: 'Vio los contratos',
  // Documents
  registrar_documento: 'Registró un documento',
  actualizar_documento: 'Actualizó un documento',
  descargar_documento: 'Descargó un documento',
  versiones_documento: 'Vio las versiones de un documento',
  request_upload: 'Pidió subir un documento',
  importar_bd: 'Importó el mapa de la base de datos',
  // Users and accounts
  crear_usuario: 'Creó un usuario',
  editar_usuario: 'Editó un usuario',
  revocar_usuario: 'Revocó un usuario',
  desbloquear_usuario: 'Desbloqueó a un usuario',
  renovar_token: 'Renovó un token',
  fijar_contrasena_temporal: 'Dio una contraseña temporal',
  emitir_restablecimiento: 'Emitió un enlace para restablecer la contraseña',
  restablecer_contrasena: 'Restableció la contraseña con un enlace',
  cambiar_contrasena: 'Cambió la contraseña',
  configurar_segundo_factor: 'Empezó a configurar el segundo factor',
  confirmar_segundo_factor: 'Confirmó el segundo factor',
  quitar_segundo_factor: 'Quitó el segundo factor',
  renovar_codigos_respaldo: 'Renovó los códigos de respaldo',
  reparar_identidad: 'Pasó lo firmado con un nombre a un usuario',
  migrar_usuarios: 'Migró los usuarios a la base',
  listar_usuarios: 'Listó los usuarios',
  ver_usuario: 'Vio un usuario',
  ver_cuenta: 'Vio su cuenta',
  ver_sesiones: 'Vio sus sesiones',
  ver_sesiones_recientes: 'Vio las sesiones recientes',
  ver_avisos_seguridad: 'Vio los avisos de seguridad',
  ver_kit: 'Vio el kit',
  descargar_kit: 'Descargó el kit',
  ver_uso_kit: 'Vio el uso del kit',
  // Signing in
  iniciar_sesion: 'Inició sesión en el panel',
  confirmar_sesion: 'Confirmó la sesión con el segundo factor',
  cerrar_sesion: 'Cerró la sesión',
  cerrar_sesiones: 'Cerró sesiones',
  autenticar: 'Usó un token que no sirve',
  autorizar_cliente: 'Conectó Claude Code (OAuth)',
  registrar_cliente: 'Se registró un cliente de OAuth',
  emitir_token_oauth: 'Se emitió un token de Claude Code',
  renovar_token_oauth: 'Se renovó un token de Claude Code',
  revocar_token_oauth: 'Se devolvió un token de Claude Code',
  reuso_detectado: 'Se usó dos veces un código de OAuth',
  listar_clientes: 'Listó los clientes de OAuth',
  quitar_cliente: 'Quitó un cliente de OAuth',
  // Server
  sincronizar: 'Sincronizó el vault',
  vault: 'El vault se bloqueó o se liberó',
  recargar_indice: 'Recargó el índice',
  estado_del_vault: 'Vio el estado del vault',
  salud: 'Vio Salud',
  audit_vault: 'Revisó la consistencia del vault',
  ver_servidor: 'Vio el servidor',
  ver_configuracion: 'Vio la configuración del servidor',
  cambiar_configuracion: 'Cambió la configuración del servidor',
  configuracion_revertida: 'Se volvió a la configuración anterior',
  cambiar_certificado: 'Cambió el certificado',
  reemplazar_secreto: 'Reemplazó un secreto del servidor',
  reiniciar_servidor: 'Reinició el servidor',
  ver_respaldos: 'Vio los respaldos',
  pedir_respaldo: 'Pidió un respaldo',
  respaldar: 'Se hizo un respaldo',
  pedir_prueba_respaldo: 'Pidió probar un respaldo',
  probar_respaldo: 'Se probó un respaldo',
  programar_respaldo: 'Programó el respaldo',
  purgar_cuentas: 'Se borraron los intentos de ingreso y las sesiones vencidas',
  ver_indicadores: 'Vio los indicadores',
  informe_del_mes: 'Vio el informe del mes',
  // Audit trail
  leer_auditoria: 'Leyó la auditoría',
  meses_de_auditoria: 'Vio los meses de la auditoría',
  exportar_auditoria: 'Exportó la auditoría',
  verificar_auditoria: 'Comprobó la cadena de la auditoría',
  // Code graphs
  graph_list: 'Listó los grafos desde el MCP',
  graph_query: 'Consultó un grafo',
  graph_path: 'Buscó un camino en un grafo',
  graph_explain: 'Pidió la explicación de un nodo',
  buscar_nodos: 'Buscó nodos en un grafo',
  listar_grafos: 'Listó los grafos desde el panel',
  ver_grafos: 'Vio los grafos',
  vista_previa_grafo: 'Vio la vista previa de un grafo',
  subir_grafo: 'Subió un grafo',
  borrar_grafo: 'Borró un grafo',
  reconstruir_grafos: 'Pidió reconstruir grafos',
  plan_grafos: 'Vio el plan de los grafos',
  configurar_grafos: 'Configuró los grafos',
  ver_config_grafos: 'Vio la configuración de los grafos',
  ver_asistente_grafos: 'Abrió el asistente de grafos',
  probar_repositorios: 'Probó los repositorios',
  ramas_repositorio: 'Vio las ramas de un repositorio',
  cargar_credencial_gitlab: 'Cargó una credencial de GitLab',
  reemplazar_credencial_gitlab: 'Reemplazó una credencial de GitLab',
  quitar_credencial_gitlab: 'Quitó una credencial de GitLab',
  ver_credenciales_gitlab: 'Vio las credenciales de GitLab',
  ver_constructor: 'Vio el constructor de grafos',
  estado_constructor: 'Vio el estado del constructor',
  ver_proceso_constructor: 'Vio el proceso del constructor',
  encender_constructor: 'Encendió el constructor',
  detener_constructor: 'Detuvo el constructor',
  reiniciar_constructor: 'Reinició el constructor',
};

/** Each channel a request comes from (`client`), as the panel names it. */
export const CHANNELS: Readonly<Record<string, string>> = {
  http: 'MCP',
  stdio: 'MCP local',
  cli: 'CLI',
  panel: 'Panel',
  api: 'API (documentos y grafos)',
  oauth: 'Ingreso de Claude Code (OAuth)',
  cuenta: 'Cuenta (contraseña y restablecer)',
  scheduler: 'Servidor',
  constructor: 'Constructor de grafos',
};

/** The name of an operation: its label, or its internal name when it has none. */
export function operationLabel(tool: string): string {
  return OPERATIONS[tool] ?? tool;
}

/** The lists the filters of the panel offer, sorted by what a person reads. */
export function auditCatalog(): { operaciones: Array<{ nombre: string; etiqueta: string }>; canales: Array<{ nombre: string; etiqueta: string }> } {
  const list = (labels: Readonly<Record<string, string>>) =>
    Object.entries(labels)
      .map(([nombre, etiqueta]) => ({ nombre, etiqueta }))
      .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, 'es'));
  return { operaciones: list(OPERATIONS), canales: list(CHANNELS) };
}

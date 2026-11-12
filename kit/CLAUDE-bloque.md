## Base de conocimiento (MCP `kb`)
- Identifique el proyecto con `get_project` y la URL del repositorio (`git remote get-url origin`), no por el nombre del repositorio. Antes de investigar un problema, busque en la base con `search_knowledge` o `get_project`: puede que otro desarrollador ya lo haya resuelto.
- Al cerrar una tarea, registre lo resuelto (fix, funcionalidad, decisión o conocimiento) con `create_entry` en ese proyecto, con la URL en `repositorio` y el estado real en `estado`, y enlace en `afecta` el módulo u opción. Un fix o una funcionalidad `resuelto` lleva en `campos` la rama en `rama` y los commits ya subidos en `commits`; sin commit subido o sin probar, va en-analisis. Si la entrada ya existe, complétela con `update_entry`.
- Nunca guarde contraseñas, tokens ni datos personales.
- Con el kit instalado: `/kb:contexto <tarea>` al empezar una tarea y `/kb:cerrar` al terminarla; los documentos se suben con `/kb:doc`.

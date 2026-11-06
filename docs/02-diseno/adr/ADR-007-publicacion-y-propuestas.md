---
id: ADR-007
tipo: decision
titulo: Publicación inmediata de lo no sensible, propuestas para lo sensible y perfiles por rol
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-007 — Publicación inmediata, propuestas para lo sensible y perfiles por rol

## Contexto
Cada desarrollador, desde su Claude Code, consulta lo que dejaron los demás y aporta lo suyo; la base
debe actualizarse con cada aporte. El requerimiento pide escritura solo con permisos explícitos,
propuestas para revisión y ninguna operación destructiva por defecto. Si todo espera revisión, la
base se estanca; si nada se revisa, se degrada.

## Decisión
- **Bajo riesgo → publicación inmediata**: crear una entrada, completar o agregar secciones, fijar
  campos no protegidos y agregar relaciones se escriben y se commitean al instante, con
  `verificacion: pendiente`. La verificación es asíncrona (cola en Bases).
- **Sensible → propuesta**: eliminar, renombrar o mover, quitar más del 20 % del cuerpo,
  reemplazarlo entero, contenido no `interna` o banderas de cumplimiento en `true`. Se crea una nota
  `PRP-…` en `_Propuestas/` y un revisor la aprueba o rechaza en persona desde el panel de
  administración (ADR-018; hasta el 2026-11-05 existía la herramienta MCP `review_proposal`).
  Desde el 2026-11-06 el camino está completo también para crear: una entrada nueva con contenido
  sensible no se publica (`SENSITIVE_CHANGE` con `proponer_crear`) sino que se propone con
  `tipo_cambio: crear`; al aprobarla, el revisor la escribe a nombre de quien la propuso. Lo no
  sensible no se propone: se crea directamente (`crear_directamente`), para que la revisión
  voluntaria no estanque la base. El mismo día entró **archivar** a la lista de lo sensible
  (`tipo_cambio: archivar`; cambiar `estado` hacia o desde `archivado` u `obsoleto` por `set_field`
  responde `SENSITIVE_CHANGE`): retirar una entrada tiene el mismo control que borrarla, y se
  revierte con `restore_version`. Al proponer `eliminar`, la respuesta y la propuesta nombran las
  entradas que la enlazan y sugieren archivar; al aprobar, la resolución deja constancia de los
  enlaces rotos. Y `mover` mueve de carpeta una opción o un documento, con su adjunto, sin cambiar
  nombre ni ID.
- Nunca vía MCP: `_Sistema/`, `.obsidian/`, la configuración del servidor ni la gestión de usuarios.
- **Roles** (definidos en la configuración del servidor): lector, contribuidor, revisor y admin.
  Las herramientas se registran **por sesión según el rol**: un lector no ve las de escritura.
  En Claude Code, las de escritura llevan confirmación "ask".

## Consecuencias
- (+) La base se actualiza con cada aporte; todo queda en el historial con autor; cualquier cambio se revierte.
- (+) Lo riesgoso nunca entra sin revisión.
- (−) Puede entrar contenido no verificado: se mitiga con `verificacion: pendiente`, la cola de
  revisión y `POSSIBLE_DUPLICATE`.

## Evidencia
Escenario descrito por el usuario el 2026-10-28.

## Alternativas
- **Revisión previa de todo**: la base se estanca. Descartada como regla general.
- **Escritura libre sin clasificación**: las eliminaciones y reescrituras quedarían sin control. Descartada.

---
id: SC-2026-058-preguntar-a-la-base-y-solicitudes
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-24
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 24
depende_de: [SC-2026-051, SC-2026-053]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/knowledge/ (esquema y plantillas)   # el tipo nuevo «solicitud» (SOL-…)
  - kb-mcp/src/service/ (búsqueda, solicitudes)    # preguntar reúsa searchKnowledge; el ciclo de una solicitud
  - kb-mcp/src/mcp/tools.ts                        # pedir y listar solicitudes por MCP
  - kb-mcp/src/http/admin/ (router, schemas)       # las mismas rutas para el panel
  - kb-mcp/web/ (Preguntar, Solicitudes)           # la pantalla de preguntar y la lista de solicitudes
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-058 — Preguntar a la base y las solicitudes de conocimiento

## Problema
Quien busca algo y no lo encuentra no tiene a quién pedirlo: la búsqueda devuelve cero resultados o solo hipótesis sin
verificar, y ahí termina. Lo que falta documentar no queda anotado en ningún lugar, ni hay forma de que otra persona lo
tome. La auditoría del 2026-12-23 propone «Preguntar a la base» y «Solicitudes de conocimiento».

## Evidencia
- `search_knowledge` ya ordena por confianza: lo verificado sube, y cada resultado trae su `confianza`
  (`src/mcp/tools.ts:44-47`); admite `solo_verificadas` (`:34`, `:57`).
- `searchKnowledge` conoce el `total` y avisa cuando la página trae entradas sin verificar
  (`src/service/entries.ts:333-342`, `unverifiedNotice` en `:273`). Cuando no hay nada, no ofrece ningún paso.
- Lo más cercano a pedir es `propose_change` (exige el contenido ya escrito, `src/mcp/tools.ts:213`) y `report_entry`
  (sobre una entrada que existe, `:159-165`).
- El uso se cuenta sin guardar qué se buscó (`src/usage/usage.ts:7-10`): la política es no guardar el texto de las
  búsquedas (SC-2026-034).
- Las SC-2026-030 y SC-2026-035 dejaron fuera usar un modelo de lenguaje (generar descripciones, comparar por
  significado).

## Comportamiento esperado
- **Preguntar** (panel, para todos los roles con la SC-2026-053): la persona escribe su pregunta y recibe las tres
  entradas **verificadas** mejor puntuadas, cada una con su fragmento, su confianza, su fecha de veredicto y el enlace: la
  respuesta son esas fuentes. Si no hay ninguna verificada, lo dice así («No hay una entrada verificada sobre esto») y
  muestra, aparte y marcadas, las sin verificar.
- **Pedir el tema**: en ese caso ofrece «Pedir este tema». La persona escribe el título de lo que necesita (no se guarda
  la búsqueda: se guarda lo que ella decide pedir), elige el proyecto y crea una **solicitud** `SOL-<PRY>-<fecha>-<4>` en
  el vault, `abierta`, con quién la pidió.
- **El ciclo**: cualquier contribuidor o más la **toma** (`tomada`, con su nombre); la **resuelve** enlazando la entrada
  que responde (`resuelta`, con `respondida_por: [[ID]]`); un revisor puede **descartarla** con motivo. Quien la pidió
  recibe un aviso en cada paso (SC-2026-051).
- **Solicitudes** (panel): la lista por proyecto y estado, con días abierta y quién la tiene; Inicio cuenta las abiertas
  de más de 14 días. Por MCP: `request_knowledge` (pedir) y `list_requests` (ver y tomar), para que Claude Code ofrezca
  pedir el tema cuando `search_knowledge` no encuentra nada verificado.

## Contrato
```yaml
- Ficha nueva: tipo solicitud, id SOL-<PRY>-<AAAAMMDD>-<4>, estado_solicitud: abierta | tomada | resuelta | descartada,
  solicitante, tomada_por?, respondida_por? ([[ID]]), motivo_descarte?
- GET  /api/admin/ask?q=&proyecto=          → { verificadas: [máx. 3], sin_verificar: [...], total }
- POST /api/admin/requests { proyecto, titulo, detalle? }
- POST /api/admin/requests/:id/{tomar | resolver { entrada } | descartar { motivo }}
- GET  /api/admin/requests?proyecto=&estado=
- MCP: request_knowledge, list_requests (y take_request)
```

## Criterios de aceptación
1. `[mecanico]` preguntar devuelve como máximo tres entradas verificadas, con fragmento y enlace; nunca mezcla una sin
   verificar en esa lista.
2. `[mecanico]` sin entradas verificadas, la respuesta lo dice y ofrece pedir el tema; la pregunta no queda guardada en
   ningún archivo ni en la auditoría.
3. `[mecanico]` una solicitud pasa de abierta a tomada y a resuelta con la entrada que responde; resolver sin una entrada
   que exista se rechaza.
4. `[mecanico]` descartar pide un motivo y un rol de revisor o más.
5. `[mecanico]` `request_knowledge` crea la misma solicitud que el panel, con el mismo esquema.
6. `[manual]` en el servidor real: preguntar algo sin respuesta verificada, pedir el tema, tomarlo con otra cuenta y
   resolverlo con una entrada nueva.

## Alcance
- La pantalla Preguntar, las solicitudes (vault, API, panel, MCP) y su conteo en Inicio.

## Fuera de alcance
- Redactar una respuesta con un modelo de lenguaje.
- Contar las búsquedas sin resultado: es la SC-2026-059.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **¿Un modelo de lenguaje que redacte la respuesta?** Iría contra la línea de las SC-2026-030 y SC-2026-035.
   **Recomendación**: no; la respuesta son las entradas verificadas con sus fuentes. Redactar lo hace el Claude Code de
   cada persona, que ya lee la base por MCP.
2. **¿Solicitud en el vault o en un archivo del servidor?** **Recomendación**: en el vault, como una ficha más (historial
   en git, visible en Obsidian, enlazable desde la entrada que la responde).
3. **¿Quién puede tomarla?** **Recomendación**: un contribuidor o más del proyecto; con la SC-2026-052, el titular la ve
   primero en «Mi día».

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), funciones nuevas «Preguntar a la base» y
  «Solicitudes de conocimiento» (página 3). Relacionadas: SC-2026-021 (confianza), SC-2026-034 (uso sin texto),
  SC-2026-030 y SC-2026-035 (sin modelos), SC-2026-051 (avisos), SC-2026-053 (consulta para lectores), SC-2026-059.
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.

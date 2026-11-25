---
id: SC-2026-006-panel-de-grafos
tipo: cambio
clase: funcion
estado: verificada
nivel: medio
autor: vastudillo                 # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-25
programa: Etapa 6 replanteada — grafos de código
paso: R6
horas: 16
depende_de: [SC-2026-002, SC-2026-004]
repos: [kb-mcp]
modulos:
  - kb-mcp/web/routes.js
  - kb-mcp/web/pages/ProjectDetailPage.js
  - kb-mcp/web/pages/DashboardPage.js
  - kb-mcp/web/pages/GraphsPage.js             # nueva: /grafos
  - kb-mcp/web/core/graphs.js                  # nueva: reglas puras de presentación
  - kb-mcp/web/components/organisms/           # GraphRepoTable, GraphRepoForm, ContractRulesForm, ContractPreview, GraphsOverview, BuilderStatus, BuilderJobs
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/test/web.test.ts
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false               # usa la sesión del panel y los roles revisor/admin que ya existen
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-006 — Administrar los grafos, los contratos y el constructor desde el panel

## Problema
Hoy un grafo solo se sube, lista o borra por la CLI o la API; su configuración y el estado del constructor no se ven en
ningún lado. El usuario pidió que todo lo del grafo se administre desde el panel, sin depender de Claude ni de scripts.

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- `web/routes.js:43-61`: tabla de rutas; el menú sigue su orden y `test/web.test.ts:201` fija las etiquetas
  (`Inicio … Auditoría, Salud`). «Proyectos» (`:44`) es `role: 'admin'`; «Entradas», «Propuestas» y «Verificación»
  (`:51-56`) son `role: 'revisor'`.
- `src/http/auth.ts:185-190`: `requirePanelAccess` deja entrar al panel a revisores y administradores (ADR-018).
- `web/pages/ProjectDetailPage.js:24-29`: pestañas `ficha`, `modulos`, `documentos`, `historial`; `:47-51` cada pestaña
  pide sus datos al elegirse (`useApi`, `web/hooks/useApi.js:26`).
- `web/pages/DashboardPage.js:97` muestra `VaultOverview` (`web/components/organisms/VaultOverview.js:21`, fichas
  `StatTile`) y `:122` `HealthSummary`.
- `web/core/health.js:116-119`: la comprobación `grafos_desactualizados` ya existe (G4b, `ff36a23`) como aviso.
- Piezas reutilizables: `Tabs` (`web/components/molecules/Tabs.js:17`), `StatTile` (`StatTile.js:15`),
  `ConfirmDialog` (`ConfirmDialog.js:24`), `CopyField` (`CopyField.js:17`), `DataTable`
  (`web/components/organisms/DataTable.js:18`).
- `src/http/admin/router.ts:228-248`: rutas de proyectos del panel, modelo para las de grafos.
- Humo en navegador: `~/.claude/projects/.../herramientas/humo-ui.mjs` (Playwright), fuera del repo.

## Comportamiento esperado
1. **Proyecto → «Grafos»** (pestaña nueva, admin): una fila por repositorio de la ficha con activo (los nuevos,
   inactivos con el perfil sugerido), rama (por omisión la `rama_principal` del módulo), perfil y exclusiones extra;
   estado: commit construido, fecha, nodos, duración y último error. El perfil se elige de la lista de plantillas
   (`node-ts`, `node-ts-vendor`, `angular`, `gateway`, `personalizado`), cuyo contenido se muestra sin editar, y debajo
   van las exclusiones extra, una por línea (con `personalizado`, solo esas). Botones **Reconstruir ahora**
   (`POST /api/admin/graphs/rebuild`, de SC-2026-004) y **Borrar grafo** (con `ConfirmDialog`). Guardar escribe la
   configuración de SC-2026-002.
2. **Proyecto → «Contratos»** (admin; solo si el proyecto tiene más de un repositorio con grafo): las reglas de SC-2026-003 con
   sus valores detectados marcados como tales, y la vista previa del último resultado: aristas por tipo
   (`HTTP_CALL`, `GATEWAY_ROUTE`, `DEV_PROXY`), servicios sin repositorio, variables usadas y no declaradas
   (`env_gap`), anclas no encontradas. Al editar el mapa servicio → repositorio o las anclas, la vista previa se
   recalcula en el servidor con las últimas fuentes que reportó el constructor (solo nombres), sin guardar; si se cambia
   de dónde se leen las fuentes (repositorio o archivo), el resultado llega en el ciclo siguiente del constructor.
3. **Sistema → «Grafos»** (`/grafos`, después de «Salud», revisor o más), en dos bloques:
   - los grafos de todos los proyectos que el usuario ve: proyecto, repositorio, rama, commit, antigüedad, nodos y estado;
   - el constructor: último latido, versión de graphify, cola, últimos trabajos con su `origen` (sondeo, panel, webhook)
     y su registro, si la credencial de GitLab funciona (nunca la credencial), cuánto ocupan los espejos y el disco
     libre, y el webhook como «sin activar» hasta SC-2026-005 (precisión del 2026-11-25).
   El revisor ve todo en solo lectura; los botones (reconstruir, borrar) aparecen solo al admin.
   Mientras haya algo en cola o construyéndose, la página se refresca sola cada 15 s y se detiene cuando no queda nada;
   además tiene un botón «Actualizar».
4. **Inicio**: una ficha «Grafos: N · el más viejo hace X» que lleva a `/grafos`, aunque todo esté al día; y fichas de
   aviso para grafos sin enviar (`grafos_desactualizados`), construcciones fallidas y constructor sin latido, cada una
   a su pantalla.

## Criterios de aceptación
1. `[mecanico]` `node --test test/web.test.ts` sale 0, con casos nuevos: el menú del admin termina en `…, Salud,
   Grafos` y el del revisor incluye «Grafos»; en `/grafos` el revisor no tiene botones de acción; la pestaña
   «Contratos» aparece solo con dos o más repositorios con grafo; `web/core/graphs.js` da etiqueta y tono por estado
   (construido, construyendo, en cola, fallido, sin enviar) y dice cuándo refrescar solo (algo en cola o
   construyéndose) y cuándo no.
2. `[mecanico]` `npm run check` sale 0 (incluye `tsc -p tsconfig.web.json` y la regla de textos sin voseo).
3. `[mecanico]` `node <herramientas>/mutar.mjs . <herramientas>/mutaciones-sc006.json` detecta todas las filas.
4. `[manual]` Humo con Playwright contra un `kb serve` temporal: cambiar rama y perfil de un repositorio, pedir
   «Reconstruir ahora» y verlo en la cola; borrar un grafo pasando por la confirmación.
5. ~~`[manual]` El secreto del webhook se ve al generarlo y al recargar la página ya no.~~ Pasa a SC-2026-005
   (decisión del 2026-11-25: el webhook espera a TI y sin él no hay dónde guardar el secreto).

## Alcance
- Las dos pestañas del proyecto, la página «Grafos», las fichas de Inicio, `web/core/graphs.js` y las rutas de
  lectura del panel que falten (`GET /api/admin/graphs`, `GET /api/admin/graphs/builder`,
  `POST /api/admin/graphs/contracts/preview` con `{ project, reglas? }`: sin reglas, el último resultado; con reglas en
  borrador, el recálculo sin guardar), además de las de SC-2026-002/004/005.

## Fuera de alcance
- Dibujar el grafo (el `graph.html` de graphify) o consultarlo desde el panel: eso es del MCP `kb-grafos`.
- Subir un `graph.json` desde el panel: lo hace el constructor (o la CLI).
- Que el revisor edite algo o vea las pestañas del proyecto (siguen siendo del admin, como «Proyectos»).
- Actualización en vivo (WebSocket): basta el refresco cada 15 s mientras hay trabajo y el botón.

## UI
- Rol: admin en las pestañas del proyecto; revisor o más en `/grafos`, con las acciones solo para el admin.
  Contenedor-presentacional como el resto: las páginas piden datos con `useApi` y los organismos solo muestran; la
  lógica pura va en `web/core/graphs.js` para probarla sin navegador.
- Organismos nuevos: `GraphRepoTable`, `GraphRepoForm`, `ContractRulesForm`, `ContractPreview`, `GraphsOverview`,
  `BuilderStatus`, `BuilderJobs`; moléculas existentes, sin dependencias nuevas.

## Para revisar (contestado el 2026-11-23)
1. ¿«Constructor» en Sistema o sección propia? **Una página «Grafos» (`/grafos`) en Sistema** con los grafos de todos
   los proyectos y el constructor; configuración y contratos siguen en las pestañas del proyecto.
2. ¿El revisor ve los grafos? **Sí, en `/grafos` y en solo lectura** (decisión de SC-2026-002); el revisor no ve
   «Proyectos», por eso la página aparte.
3. ¿Perfil en texto libre o plantillas? **Plantilla de la lista + exclusiones extra**, una por línea.
4. ¿Refresco? **Solo cada 15 s mientras haya algo en cola o construyéndose**, más el botón.
5. ¿Inicio muestra los grafos al día? **Sí**: «Grafos: N · el más viejo hace X», con enlace a `/grafos`.

## Precisiones al implementar (2026-11-25)
- **El secreto del webhook pasa a SC-2026-005** (lo eligió el usuario): generarlo, guardarlo y su criterio 5 van con el
  webhook, que espera a TI. Aquí el bloque del webhook dice «sin activar».
- **La credencial de GitLab**: el constructor no la informaba. Su estado (`POST /api/graphs/status`) lleva un campo
  opcional nuevo con el resultado de su último `git ls-remote` (entró o no, y cuándo), nunca la credencial ni la URL con
  ella; el panel muestra «funciona», «falla» o «sin datos».

## Trazas
- `C:\Users\vastudillo\Desktop\base_conocimiento\analisis-grafos.md` §4.3 (pantallas) y §9 (decisiones 1–9).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, sección Etapa 6 y su «Replanteo».
- Hecho antes: G1 `c439cb1`, G2 `678aaa5`, G3 `a29c1b3`, G4a `25f4352`, G4b `ff36a23` (aviso que esta spec muestra).
- Specs relacionadas: SC-2026-002 (configuración), SC-2026-003 (contratos), SC-2026-004 (constructor), SC-2026-005 (webhook).
- Implementación en dos pasos (2026-11-25). **SC-006a, el servidor y las reglas puras**: `src/service/graph-panel.ts`
  (`graphsOverview`, `builderOverview`, `previewContracts`, `GRAPH_STATES`, `silenceMinutes`), rutas `GET /api/admin/graphs`,
  `GET …/graphs/builder`, `DELETE …/graphs` (el «Borrar» de las pantallas; antes solo estaba en `/api/graphs`) y
  `POST …/graphs/contracts/preview`; `GET …/graphs/config` suma `contenido_perfiles`. El estado del constructor suma
  `gitlab` (lo informa `src/builder/builder.ts`: `ok` si un `git ls-remote` respondió, aunque la rama no exista
  —`MissingBranchError` en `git.ts`—; `falla` si ninguno) y `pedidos[].entregado_en`, que anota el primer plan que entrega
  un «reconstruir ahora»: así el panel distingue **en cola** de **construyendo**, que el servidor no podía saber.
  `GraphStore.fileIndexOf` arma el índice de archivos de un grafo desde su compacto (la vista previa recalcula con
  `buildContracts` sin espejos), y `rulesReadingSources` (en `rules.ts`) dice qué reglas cambian lo que lee el
  constructor (`variables`, `consumidores`, `gateway` salvo la entrada, `proxy` solo por sus claves).
  `web/core/graphs.js` lleva estados, refresco, fichas de Inicio y los formularios con los cuerpos que acepta la API.
  **SC-006b, las pantallas**: `web/pages/GraphsPage.js` (`/grafos`), `ProjectGraphsTab.js` y `ProjectContractsTab.js`
  (pestañas del proyecto), organismos `GraphsOverview` (la tabla de `/grafos` y de la pestaña; hace de `GraphRepoTable`),
  `GraphRepoForm`, `ContractRulesForm`, `ContractPreview`, `BuilderStatus`, `BuilderJobs`, `GraphTiles`; hooks
  `useAutoRefresh` y `useGraphActions`; ícono `grafos`. Precisiones: «sin latido» = sin informes en
  `máx(60, 3 × intervaloMinutos)` minutos y solo si hay repositorios activos; la ficha de grafos sin enviar lleva a
  Salud (donde está `grafos_desactualizados`) y las de fallidos y sin latido a `/grafos`.
- Pruebas: `test/graph-panel.test.ts` 8/8, `test/builder-gitlab.test.ts` 2/2, `test/web.test.ts` 55/55 (4 nuevas:
  estados y fichas, formularios contra la API, el revisor sin botones; el menú con «Grafos»), `test/builder.test.ts` 7/7.
  **Criterio 4** (2026-11-25): `herramientas/humo-grafos.mjs` en Edge contra un `kb serve` temporal, 7/7 sin errores en
  la consola: ficha de Inicio, pestaña Grafos, Contratos con vista previa «Sin guardar» y guardado, cambio de rama y
  perfil, «Reconstruir» visto en cola en `/grafos`, «Borrar» con la confirmación, y el revisor sin botones.
- Criterios 2 y 3 (2026-11-25): `npm run check` 524/524 (batería con `--test-concurrency=4`, 25 min). Mutaciones 40/40
  (`herramientas/mutaciones-sc006.json`). El criterio 5 pasó a SC-2026-005.

---
id: SC-2026-006-panel-de-grafos
tipo: cambio
clase: funcion
estado: borrador
nivel: medio
autor: vastudillo                 # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-19
programa: Etapa 6 replanteada — grafos de código
paso: R6
horas: 16
depende_de: [SC-2026-002, SC-2026-004]
repos: [kb-mcp]
modulos:
  - kb-mcp/web/routes.js
  - kb-mcp/web/pages/ProjectDetailPage.js
  - kb-mcp/web/pages/DashboardPage.js
  - kb-mcp/web/pages/BuilderPage.js            # nueva
  - kb-mcp/web/core/graphs.js                  # nueva: reglas puras de presentación
  - kb-mcp/web/components/organisms/           # GraphRepoTable, GraphRepoForm, ContractRulesForm, ContractPreview, BuilderStatus, BuilderJobs
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/test/web.test.ts
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false               # usa la sesión del panel y el rol admin que ya existen
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-006 — Administrar los grafos, los contratos y el constructor desde el panel

## Problema
Hoy un grafo solo se sube, lista o borra por la CLI o la API; su configuración y el estado del constructor no se ven en
ningún lado. El usuario pidió que todo lo del grafo se administre desde el panel, sin depender de Claude ni de scripts.

## Evidencia (verificada contra el código el 2026-11-19)
- `web/routes.js:43-61`: tabla de rutas; el menú sigue su orden y `test/web.test.ts:201` fija las etiquetas
  (`Inicio … Auditoría, Salud`).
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
1. **Proyecto → «Grafos»** (pestaña nueva): una fila por repositorio de la ficha con activo, rama (por omisión la
   `rama_principal` del módulo), perfil de exclusión, subcarpetas a excluir o separar; estado: commit construido, fecha,
   nodos, duración y último error. Botones **Reconstruir ahora** (`POST /api/admin/graphs/rebuild`, de SC-2026-004) y **Borrar grafo**
   (con `ConfirmDialog`). Guardar escribe la configuración de SC-2026-002.
2. **Proyecto → «Contratos»** (solo si el proyecto tiene más de un repositorio con grafo): las reglas de SC-2026-003 con
   sus valores detectados marcados como tales, y la vista previa del último resultado: aristas por tipo
   (`HTTP_CALL`, `GATEWAY_ROUTE`, `DEV_PROXY`), servicios sin repositorio, variables usadas y no declaradas
   (`env_gap`), anclas no encontradas. Al editar el mapa servicio → repositorio o las anclas, la vista previa se
   recalcula en el servidor con las últimas fuentes que reportó el constructor (solo nombres), sin guardar; si se cambia
   de dónde se leen las fuentes (repositorio o archivo), el resultado llega en el ciclo siguiente del constructor.
3. **Sistema → «Constructor»** (`/constructor`, después de «Salud»): último latido, versión de graphify, cola, últimos
   trabajos con su registro, si la credencial de GitLab funciona (nunca la credencial), dirección del webhook y su
   secreto, que se muestra una sola vez al generarlo.
4. **Inicio**: fichas de grafos sin enviar (`grafos_desactualizados`), construcciones fallidas y constructor sin latido;
   cada una lleva a su pantalla.

## Criterios de aceptación
1. `[mecanico]` `node --test test/web.test.ts` sale 0, con casos nuevos: el menú del admin termina en `…, Salud,
   Constructor`; la pestaña «Contratos» aparece solo con dos o más repositorios con grafo; `web/core/graphs.js` da
   etiqueta y tono por estado (construido, construyendo, en cola, fallido, sin enviar).
2. `[mecanico]` `npm run check` sale 0 (incluye `tsc -p tsconfig.web.json` y la regla de textos sin voseo).
3. `[mecanico]` `node <herramientas>/mutar.mjs . <herramientas>/mutaciones-sc006.json` detecta todas las filas.
4. `[manual]` Humo con Playwright contra un `kb serve` temporal: cambiar rama y perfil de un repositorio, pedir
   «Reconstruir ahora» y verlo en la cola; borrar un grafo pasando por la confirmación.
5. `[manual]` El secreto del webhook se ve al generarlo y al recargar la página ya no.

## Alcance
- Las dos pestañas del proyecto, la página «Constructor», las fichas de Inicio, `web/core/graphs.js` y las rutas de
  lectura del panel que falten (`GET /api/admin/graphs`, `GET /api/admin/graphs/builder`,
  `POST /api/admin/graphs/contracts/preview` con `{ project, reglas? }`: sin reglas, el último resultado; con reglas en
  borrador, el recálculo sin guardar), además de las de SC-2026-002/004/005.

## Fuera de alcance
- Dibujar el grafo (el `graph.html` de graphify) o consultarlo desde el panel: eso es del MCP `kb-grafos`.
- Subir un `graph.json` desde el panel: lo hace el constructor (o la CLI).
- Acceso de revisores: todo es solo para el administrador en esta versión.
- Actualización en vivo (WebSocket): el estado se refresca al entrar o con un botón.

## UI
- Rol: admin en todas las pantallas nuevas. Contenedor-presentacional como el resto: las páginas piden datos con
  `useApi` y los organismos solo muestran; la lógica pura va en `web/core/graphs.js` para probarla sin navegador.
- Organismos nuevos: `GraphRepoTable`, `GraphRepoForm`, `ContractRulesForm`, `ContractPreview`, `BuilderStatus`,
  `BuilderJobs`; moléculas existentes, sin dependencias nuevas.

## Para revisar
1. ¿«Constructor» va solo en Sistema, o conviene una sección «Grafos» propia que junte proyectos y constructor?
2. ¿Los revisores deberían ver la pestaña «Grafos» en solo lectura?
3. ¿El perfil de exclusión se edita como texto libre o solo con plantillas (Node/TS, Angular, gateway, PHP) más
   agregados?
4. ¿El estado se refresca solo cada 30 s mientras hay trabajos en curso, o alcanza con un botón?
5. ¿Inicio muestra los grafos aunque estén al día (por ejemplo «10 grafos, el más viejo de hace 2 h»)?

## Trazas
- `C:\Users\vastudillo\Desktop\base_conocimiento\analisis-grafos.md` §4.3 (pantallas) y §9 (decisiones 1–9).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, sección Etapa 6 y su «Replanteo».
- Hecho antes: G1 `c439cb1`, G2 `678aaa5`, G3 `a29c1b3`, G4a `25f4352`, G4b `ff36a23` (aviso que esta spec muestra).
- Specs relacionadas: SC-2026-002 (configuración), SC-2026-003 (contratos), SC-2026-004 (constructor), SC-2026-005 (webhook).

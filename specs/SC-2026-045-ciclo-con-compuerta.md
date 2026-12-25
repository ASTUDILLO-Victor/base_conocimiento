---
id: SC-2026-045-ciclo-con-compuerta
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-21
actualizada: 2026-12-25
programa: Etapa 8 — pedido del 21/12
paso: A (integración y «mi trabajo», en el servidor) y B (trazabilidad y seguimiento, en el panel)
horas: 28
depende_de: [SC-2026-019, SC-2026-020, SC-2026-042]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/evidence-check.ts, src/knowledge/evidence-cache.ts   # la integración, junto a la evidencia
  - kb-mcp/src/service/work.ts (nuevo)         # «mi trabajo»: qué tiene abierto cada persona y si frena
  - kb-mcp/src/service/entries.ts, src/mcp/tools.ts, src/mcp/envelope.ts
  - kb-mcp/src/http/admin/router.ts, schemas.ts, src/config.ts
  - kb-mcp/web/pages/EntryDetailPage.js, web/pages/TrackingPage.js (nueva), web/routes.js, web/pages/DashboardPage.js
  - kb-mcp/docs/02-diseno/ciclo-del-conocimiento.md, docs/02-diseno/adr/ADR-026-compuerta-en-gitlab.md (nuevo)
cumplimiento:
  datos_personales: false       # nombra a personas del equipo por su usuario, como la cola de hoy
  datos_pago: false
  toca_auth: false
  toca_multitenencia: true      # lo que se ve de cada persona, dentro de los proyectos de quien mira
requiere_aprobacion_humana: true
---

# SC-2026-045 — El ciclo con compuerta: verificar, integrar y recién entonces seguir

## Problema
Se pidió trazabilidad de la verificación y de las propuestas, que el desarrollador no siga hasta que lo suyo esté
verificado, y que una vez verificado se vuelva a subir y se revise que quedó en GitLab. El servidor ya traza casi todo,
pero no sabe decir «esta persona tiene esto abierto», no comprueba que lo verificado llegó a la rama principal y no
junta la historia de un cambio en un solo lugar.

Decisiones del 2026-12-21: el tope es **3** cambios propios esperando a QA (4); el veredicto se da **en el panel** (5); el
bloqueo en GitLab queda **diseñado, sin activar** (6).

## Evidencia (verificada sobre `main` = `e3398b3`)
- **Lo que ya hay.** `src/service/evidence-check.ts:51-81`: el servidor pregunta al constructor si los commits declarados
  están en la rama declarada (`comprobada`, `no-encontrada`, `sin-acceso`); `:139-149`: un «verificado» se rechaza si no
  están. `src/service/entries.ts:465,493-497`: lo devuelto vuelve a su autor (`devueltas` en `get_project`). El veredicto
  lo da una persona en el panel, con nota, y nadie verifica lo propio (`entries.ts:979-998`, ADR-018).
- **No hay integración.** `evidence-check.ts` pregunta por `rama`, la de trabajo. Nadie pregunta por la `rama_principal`
  de la ficha: `/kb:cerrar` solo avisa al registrar si un commit todavía no está en ella.
- **No hay «qué tengo abierto».** `get_project` da `devueltas`; lo resuelto propio que espera a QA, o lo verificado sin
  integrar, no lo da nadie.
- **No frena.** `kit/plugins/kb/agents/orquestador.md:13-14`: ante algo devuelto, el agente «propone» corregirlo.
- **La historia está repartida**: el historial de la nota (git), la auditoría y el resultado de la evidencia, cada uno en
  su página.
- **Datos reales al 2026-12-21**: 60 correcciones y funcionalidades de seis proyectos, 54 verificadas. Cuatro de MV3
  registradas ese día, con sus commits comprobados, esperan veredicto.
- **El panel solo se abre desde esta PC** (`127.0.0.1:8788`): hoy QA no puede dar un veredicto desde su equipo.

## Comportamiento esperado
**El ciclo**

```
registra «resuelto» → commits en su rama (comprobado) → QA prueba → veredicto en el panel
        ↑                                                              │
        └── «devuelta»: corrige y vuelve a subir ──────────────────────┤
                                                                       ▼
                                  «verificada» → integra a la rama principal → comprobado: «integrada»
```

**Paso A — en el servidor**
- **Integración.** Para cada corrección o funcionalidad verificada con evidencia, el servidor comprueba con el
  constructor si sus commits están en la rama principal (la del módulo o, si no tiene, la del proyecto). Resultado:
  `integrada`, `pendiente` (con los commits que faltan), `sin-rama-principal` (la ficha no la dice) o `sin-acceso` (el
  repositorio no tiene espejo, o el constructor está detenido). Se vuelve a comprobar cada hora mientras esté
  `pendiente`. Es un dato derivado, como la evidencia: no escribe en la nota ni cambia el veredicto.
- **«Mi trabajo».** El servidor dice de cada persona qué tiene abierto:
  - `devueltas`: lo que QA le devolvió y no corrigió;
  - `sin_evidencia`: resueltos cuyos commits no aparecen en su rama;
  - `sin_integrar`: verificados hace más de 2 días que no llegaron a la rama principal;
  - `esperando_qa`: resueltos que esperan veredicto.
- **Frenado.** Una persona está frenada si tiene algo en las tres primeras listas, o más de **3** en la cuarta. La
  respuesta trae `frenado` y, en palabras, por qué y qué hacer con cada cosa.
- **El servidor informa; no rechaza.** Registrar sigue permitido estando frenado: lo que frena es el agente
  (SC-2026-046). Negar el registro haría que el trabajo se deje de anotar.
- **Configurable** desde Sistema → Servidor → Configuración, sin reiniciar: el tope (0 a 50; con 0, cualquier cambio
  esperando a QA frena) y los días de gracia para integrar (0 a 30).

**Paso B — en el panel**
- **Trazabilidad de un cambio.** En la entrada, una línea de tiempo con todo, en orden: registrada (quién, cuándo, con qué
  estado), cada cambio de estado, la evidencia comprobada, cada veredicto con su nota y su autor, cada corrección tras
  una devolución, y la integración. En una propuesta: quién propuso y por qué, quién decidió, cuándo y con qué
  comentario, y el commit que la aplicó.
- **Seguimiento** (página nueva en Revisión, para revisores y administradores): una fila por persona con lo que espera a
  QA y hace cuánto, lo devuelto, lo verificado sin integrar, y si está frenada. Se filtra por proyecto. Cada número abre
  la lista.
- **Inicio** suma a «Requiere su atención»: cuántas personas están frenadas y cuántos cambios verificados siguen sin
  integrar.
- **La entrada** muestra la integración junto a la evidencia, con «Comprobar ahora».

**El bloqueo en GitLab, diseñado y sin activar.** Un ADR deja escrito cómo se impide el merge a la rama principal hasta el
«verificado»: qué token hace falta, qué se ajusta en cada repositorio y qué pasa si este servidor está apagado.

## Contrato
```yaml
- MCP get_my_work()                                # todos los roles; solo lo propio
    → { frenado: boolean, motivos: string[], tope: number,
        devueltas: Item[], sin_evidencia: Item[], sin_integrar: Item[], esperando_qa: Item[] }
      Item: { id, titulo, proyecto, desde, dias, detalle? }
- MCP get_project: agrega mi_trabajo: { frenado, motivos }   # el resumen, para /kb:contexto
- GET /api/admin/work?proyecto=&usuario=            # revisor: una fila por persona, dentro de sus proyectos
- GET /api/admin/entries/:id/timeline               # revisor: la trazabilidad
- GET /api/admin/entries/:id/integration, POST …/integration/check   # como la evidencia
- list_entries, la cola y la ficha: agregan integracion: { estado, faltan?, comprobada_en }
- kb.config.json: workflow.maxWaitingQa (0 a 50, por omisión 3, caliente);
                  workflow.integrationGraceDays (0 a 30, por omisión 2, caliente)
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/evidence-check.test.ts` sale 0: una entrada verificada con sus commits en la rama
   principal da `integrada`; con uno que falta, `pendiente` y lo nombra; sin rama principal en la ficha y sin espejo, sus
   dos estados; una pendiente se vuelve a preguntar a la hora y una integrada no.
2. `[mecanico]` `node --test test/service.test.ts test/mcp-tools.test.ts` sale 0: `get_my_work` trae solo lo propio; con
   una devuelta, `frenado` es verdadero; con tres esperando a QA no, con cuatro sí; con el tope en 0, una sola frena;
   los motivos dicen qué hacer.
3. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: el seguimiento muestra a un revisor solo personas y cambios
   de sus proyectos; la línea de tiempo trae registro, evidencia, veredictos e integración en orden.
4. `[mecanico]` `node --test test/config.test.ts test/server-config.test.ts` sale 0: las dos claves se cambian en caliente
   y rechazan valores fuera de rango.
5. `[mecanico]` `node --test test/web.test.ts` sale 0: la línea de tiempo, la página Seguimiento y los dos números de
   Inicio.
6. `[mecanico]` `node --test test/texts.test.ts` sale 0: `ciclo-del-conocimiento.md` describe el ciclo y el ADR existe.
7. `[mecanico]` `npm run check` sale 0.
8. `[manual]` en el servidor real, con un cambio verdadero: se registra resuelto, QA lo verifica desde su equipo, aparece
   «sin integrar», se integra a la rama principal y pasa a «integrada»; la línea de tiempo lo cuenta entero.

## Alcance
- Lo de «Comportamiento esperado»; `ciclo-del-conocimiento.md`, `contratos-mcp.md`, `docs/04` y el ADR-026.

## Fuera de alcance
- Que el agente frene: SC-2026-046.
- Activar el bloqueo en GitLab.
- Abrir el panel a la red para QA: es configuración (`admin.host`, `admin.allowedNetworks`, `publicUrl`), no código; tiene
  que estar hecho antes del criterio 8.
- Veredictos desde un agente: se decidió que no.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 4 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Integraciones que cambian el commit** (squash, cherry-pick): el commit de la rama principal no es el declarado.
   **Recomendación**: comprobar por contenido además de por identificador (lo que hace `git cherry`), y decir en la
   entrada cómo se reconoció.
2. **De quién es un cambio**: ¿de quien lo registró o de su `responsable`? **Recomendación**: de quien lo registró, que es a
   quien se le devuelve hoy.
3. **Tope por proyecto**: **Recomendación**: uno solo para todo el servidor, por ahora; se agrega por proyecto si hace
   falta.
4. **Días de gracia para integrar**: **Recomendación**: 2.

## Trazas
- 2026-12-21: borrador. Decisiones 4, 5 y 6 del usuario ese día. Origen: la sección 5 de
  `analisis-pedido-2026-12-21.md`.
- 2026-12-24: la «Auditoría del panel Base de conocimiento» del 2026-12-23 pide «Mi día» por persona y borradores
  automáticos desde GitLab: van en SC-2026-052 y SC-2026-060, que se apoyan en «mi trabajo» y en la integración
  comprobada de esta spec. Esta spec conserva su alcance.
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: **implementada** en `etapa-7` (sesión autónoma, pasos A y B); falta el criterio 8 manual.
  - **La integración**: el constructor responde una pregunta nueva, `integracion` (`integratedCommits` en
    `src/builder/git.ts`): trae la rama principal y dice qué commits llegaron, los mismos o equivalentes. Recomendación 1:
    como la historia del constructor no guarda los archivos (`--filter=tree:0`), «por contenido» se reconoce por lo que un
    commit conserva al aplicarse otra vez (quién lo escribió, cuándo y su asunto) o por la línea «cherry picked from
    commit»; la entrada dice cuál commit lo trajo. Un squash que reescribe el asunto no se reconoce (queda escrito en
    `ciclo-del-conocimiento.md`). El servidor (`src/service/integration.ts`) lo pregunta para cada cambio verificado con
    evidencia, con la rama principal del módulo (por `modulo` o lo que afecta, una opción por su módulo) o del proyecto,
    y lo guarda aparte en `integracion.json` (`src/knowledge/integration-cache.ts`), como la evidencia: `integrada`,
    `pendiente`, `sin-rama-principal` o `sin-acceso`. Se vuelve a preguntar cada hora mientras no esté integrada, después
    de cada escritura de la entrada y con «Comprobar ahora».
  - **«Mi trabajo»** (`src/service/work.ts`): `get_my_work` por MCP (todos los roles, solo lo propio), `mi_trabajo` en
    `get_project`, `GET /work` (Seguimiento) y `personas_frenadas` y `sin_integrar` en `/status` para Inicio. Un cambio es
    de quien lo registró (recomendación 2). Frena algo devuelto, sin evidencia (sin los tres campos o con commits que no
    están en su rama) o verificado sin integrar pasados los días de gracia, o más cambios esperando a QA que el tope. El
    servidor informa y no rechaza registros.
  - **La configuración**: `workflow.maxWaitingQa` (0 a 50, 3) y `workflow.integrationGraceDays` (0 a 30, 2;
    recomendación 4), en caliente. Un tope para todo el servidor (recomendación 3).
  - **La trazabilidad** (`src/service/timeline.ts`, `GET /entries/:id/timeline`): se arma del historial de la nota
    (registro, estados, commits, veredictos con su nota y su autor, correcciones tras una devolución; en una propuesta,
    quién propuso con su motivo, quién decidió con su comentario y el commit que la aplicó) más la evidencia y la
    integración comprobadas.
  - **El panel**: la entrada muestra «Integración» (con «Comprobar ahora») y «Trazabilidad» al revisor; la página nueva
    Revisión → Seguimiento (`TrackingPage`), con el filtro por proyecto y cada número desplegable; Inicio suma las
    personas frenadas y lo verificado sin integrar; ayuda de la sección.
  - **Documentos**: `ciclo-del-conocimiento.md` (la sección del ciclo con compuerta), `contratos-mcp.md` (`get_my_work`,
    `my_notices`, que faltaba desde SC-2026-051, y `mi_trabajo`), `docs/04-panel-administracion.md` y
    `ADR-026-compuerta-en-gitlab.md` (diseñada y sin activar).
  - **Pruebas**: `evidence-check.test.ts` (criterio 1, sobre el «GitLab» local: pendiente, integrada al hacer el merge,
    por cherry-pick, sin rama principal y sin espejo), `service.test.ts` y `mcp-tools.test.ts` (criterio 2),
    `admin-api.test.ts` (criterio 3, con un constructor de prueba), `config.test.ts` y `server-config.test.ts` (criterio
    4), `web.test.ts` (criterio 5) y `texts.test.ts` (criterio 6); se ajustaron las del menú y el conteo de herramientas.
  - **Mutaciones**: 26/26 detectadas (`herramientas/mutaciones-sc045.json`): la integración (solo lo verificado, la
    hora, lo integrado que no se repregunta, la rama del módulo y la del proyecto, la equivalencia), «mi trabajo» (el
    tope, el frenado, solo lo propio, la devuelta, el resumen de `get_project` y el conteo de Inicio), el alcance del
    seguimiento, la línea de tiempo (el orden, los veredictos, la integración), la ruta, la configuración, la herramienta
    MCP y las piezas del panel.

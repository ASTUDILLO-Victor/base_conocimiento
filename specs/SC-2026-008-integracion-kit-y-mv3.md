---
id: SC-2026-008-integracion-kit-y-mv3
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo                 # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-25
programa: Etapa 6 replanteada — grafos de código
paso: R8
horas: 8
depende_de: [SC-2026-001]
repos: [kb-mcp, AmbienteErpIA (mv3-kit, sin git), roster-mv3 (sin git)]
modulos:
  - kb-mcp/kit/plugins/kb/skills/contexto/SKILL.md
  - kb-mcp/kit/plugins/kb/agents/orquestador.md
  - kb-mcp/kit/plugins/kb/.claude-plugin/plugin.json
  - kb-mcp/kit/instalar.ps1
  - AmbienteErpIA/guarda/tooling-agentes/tooling/{cablear-repos,doctor}.mjs   # antes, sincronizar desde .claude/tooling/
  - AmbienteErpIA/guarda/skills/alta-repo/SKILL.md
  - AmbienteErpIA/guarda/plantilla-CLAUDE-raiz.md
  - AmbienteErpIA/guarda/Install-EngramObsidianGraphify.ps1
  - AmbienteErpIA/guarda/metodologia-specs/{plantillas/spec-cambio.md,checklists/dor-spec-cambio.md,METODOLOGIA.md}
  - AmbienteErpIA/kit-mv3/comun/{VERSION.txt,manifest.json,settings-template.json}
  - agentes/roster-mv3/instalar/claude-payload/{agents/mv3-rastreador.md,agents/mv3-implementador.md,agents/mv3-verificador.md,settings.json}
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false               # el instalador reusa la cabecera con KB_TOKEN que ya existe
  toca_multitenencia: false
requiere_aprobacion_humana: true  # AmbienteErpIA y el roster no tienen git: zip de respaldo antes de tocar
---

# SC-2026-008 — El kit `kb` y el mv3-kit consultan el MCP `kb-grafos`; graphify local pasa a opcional

## Problema
Los agentes consultan hoy el grafo local de cada PC (`graphify query`, `graphify-cross/*.json`) y la metodología de
specs exige `generar_contratos.py`. Con el MCP `kb-grafos` (SC-2026-001) y los contratos centrales (SC-2026-003) eso
queda viejo: cada PC mantiene 676 MB, Python y un grafo que envejece sin aviso.

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- **La fuente del mv3-kit está atrasada** (2026-11-23): `AmbienteErpIA/.claude/tooling/cablear-repos.mjs` (19/11 13:40,
  con `--topologia`, C4 de `hipocampo/specs/SC-2026-003b`) y `.claude/tooling/doctor.mjs` difieren de
  `guarda/tooling-agentes/tooling/{cablear-repos,doctor}.mjs` (11/11), que es lo que se empaqueta.
- **Programa que se cruza**: `AmbienteErpIA/hipocampo/specs/SC-2026-003a` (en implementación: entre otras cosas, el
  doctor da por frescos grafos atrasados), `003b` y `003c` (lista: topología, `CLAUDE.md`, skills) tocan las mismas
  piezas que esta spec.
- `kit/plugins/kb/skills/contexto/SKILL.md:53`: el Context Pack solo usa el grafo si hay `graphify-out/graph.json` local.
- `kit/plugins/kb/.claude-plugin/plugin.json:3`: versión `0.8.0`. `kit/instalar.ps1:59` (`claude mcp get kb`) y
  `:119-123` (`claude mcp add … kb`): el instalador solo conoce el MCP `kb`.
- Roster (`agentes/roster-mv3/instalar/claude-payload/`): `agents/mv3-rastreador.md:51` «Regla 3 — El grafo primero,
  el grep último», `:60-74` CLI de graphify, `:79` prohíbe leer `graphify-cross/merged-graph.json`;
  `agents/mv3-implementador.md:38,53`; `agents/mv3-verificador.md:114` (`graphify . --update`) y `:121` (verifica
  sobre `graphify-cross/contracts-graph.json`); `settings.json:15-17` niega `Read` de los `graph.json`.
- `AmbienteErpIA/guarda/tooling-agentes/tooling/cablear-repos.mjs:18` (`graphify claude install`) y `:42` (`FIRMA`);
  `doctor.mjs:182-190` exige graphify; `guarda/skills/alta-repo/SKILL.md:3,28-31` construye el grafo local;
  `guarda/plantilla-CLAUDE-raiz.md:105` manda a `/graphify query`; `guarda/Install-EngramObsidianGraphify.ps1:169-181`
  instala graphify; `kit-mv3/comun/VERSION.txt:2` versión `3.3.1`.
- Metodología: `guarda/metodologia-specs/plantillas/spec-cambio.md:38` (clave `engram:`, Engram retirado) y `:64`
  (criterio con `generar_contratos.py`); `checklists/dor-spec-cambio.md:14` (DoR #4 con `generar_contratos.py`);
  `METODOLOGIA.md:33,102,181`.
- V2: sección `## graphify` en `C:\xampp\htdocs\muranov2_erp\CLAUDE.md:145`, `muranov2_erp2\CLAUDE.md:145`,
  `muranov2_erp_asm\CLAUDE.md:111`, `muranov2_erp_bvg\CLAUDE.md:1`, `muranov2_erp_casav\CLAUDE.md:61`,
  `muranov1_erp_fidu\CLAUDE.md:63`.

## Comportamiento esperado
1. **Kit `kb` 0.9.0**: `/kb:contexto` suma la sección **Grafo**: si `kb-grafos` está conectado y el proyecto tiene
   grafo, usa `graph_query` con los términos de la tarea y `graph_path` entre los símbolos nombrados, e informa rama,
   commit y días (y si el código local es más nuevo); con `usar_codigo_local` o sin el MCP cae a `graphify-out` local
   y, si no hay, a Grep, sin error. `kb:orquestador` sigue el mismo orden. `kit/instalar.ps1` pregunta si se agrega
   `kb-grafos` (`$Url/grafos/mcp`, misma cabecera), con «no» por omisión mientras solo MV3 tenga grafos (SC-2026-001);
   `-ConGrafos` lo agrega sin preguntar, y si ya está no lo toca.
2. **mv3-kit 3.4.0**. Antes de editar: zip de respaldo de las tres fuentes; sincronizar
   `guarda/tooling-agentes/tooling/` desde `.claude/tooling/` (la copia viva, más nueva) y revisar contra
   `hipocampo/specs/SC-2026-003a`–`c` qué ya cambió, para no pisarlo. El instalador del mv3-kit registra `kb-grafos`
   sin preguntar. La Regla 3 del rastreador consulta primero
   `mcp__kb-grafos__*` (sin `repositorio`: la unión con contratos) y el grafo local solo si existe y es más nuevo; el
   implementador busca consumidores con `graph_query`; el verificador comprueba contratos con `graph_summary` /
   `graph_query` sobre `_contratos` (o el panel) en vez de `contracts-graph.json`; `doctor` verifica `kb-grafos`
   conectado y marca graphify local como OPCIONAL; `cablear-repos` y los instaladores instalan graphify solo con
   `--con-graphify`; `alta-repo` da de alta el repo en el grafo central (URL en la ficha y activarlo en el panel).
   `generar_contratos.py` y `construir-grafo-cross.ps1` quedan marcados como obsoletos y no se instalan por omisión
   (se borran en SC-2026-009). Se mantiene en `settings.json` el `deny` de `Read` sobre los `graph.json` locales.
3. **Metodología**: DoR #4 y la plantilla piden «los contratos centrales no muestran `env_gap` nuevo ni ancla
   perdida»; la clave `engram:` de la plantilla se reemplaza por `kb:` (opcional: el ID de la entrada de la base que
   registra lo resuelto, que completa `/kb:cerrar`).
4. **V2**: la sección `## graphify` de los seis `CLAUDE.md` pasa a nombrar `kb-grafos` primero. La spec trae el texto;
   el commit lo hace cada equipo en su repo y el administrador comprueba que quedó.

## Criterios de aceptación
1. `[mecanico]` `node --test test/kit.test.ts` sale 0 (las herramientas `graph_*` que nombran las skills existen en
   el MCP `kb-grafos`).
2. `[mecanico]` `claude plugin validate --strict kit/plugins/kb` sale 0.
3. `[mecanico]` `rg -n "generar_contratos|engram:" AmbienteErpIA/guarda/metodologia-specs/plantillas AmbienteErpIA/guarda/metodologia-specs/checklists`
   sale 1 (sin coincidencias).
4. `[mecanico]` antes de empaquetar, `diff -q` entre `guarda/tooling-agentes/tooling/X` y `.claude/tooling/X` solo
   muestra los cambios de esta spec (ninguna mejora del 19/11 perdida).
5. `[mecanico]` `python empaquetar.py` en AmbienteErpIA arma `mv3-kit-v3.4.0.zip` y sale 0; `node .claude/tooling/doctor.mjs`
   en el workspace dice «ambiente LISTO» con `kb-grafos` OK.
6. `[manual]` `claude -p "/kb:contexto …"` en un repo de MV3: con `kb-grafos` trae la sección Grafo con rama, commit y
   días; sin él, cae a Grep sin error.

## Alcance
- Kit `kb` 0.9.0 (skill, agente, instalador), mv3-kit 3.4.0 (fuentes de `kit-mv3`, `guarda`, roster), metodología de
  specs y el texto propuesto para los `CLAUDE.md` de V2.

## Fuera de alcance
- El MCP `kb-grafos` en sí (SC-2026-001) y los contratos (SC-2026-003).
- Borrar los `graphify-out` locales o desinstalar graphify de las PCs.
- El zip Linux del mv3-kit (a `guarda-linux` le sigue faltando `verificar-ambiente.md`).
- Engram en manuales y runbooks fuera de la metodología de specs.
- Commitear en los repos de V2: lo hace cada equipo.
- Borrar `generar_contratos.py` y `construir-grafo-cross.ps1`: SC-2026-009.
- Lo que resuelven `hipocampo/specs/SC-2026-003a`–`c`: se respeta, no se rehace.

## Para revisar (contestado el 2026-11-23)
1. ¿El instalador agrega `kb-grafos` por omisión? **No: pregunta, con «no» por omisión** (SC-2026-001); `-ConGrafos`
   lo agrega sin preguntar; el mv3-kit lo registra solo.
2. ¿`engram:` se quita o pasa a `kb:`? **Pasa a `kb:`, opcional**, con el ID de la entrada que registra `/kb:cerrar`:
   cada spec queda unida a su registro en la base.
3. ¿Quién cambia los `CLAUDE.md` de V2? **Cada equipo, en su repo**, con el texto de la spec; el administrador comprueba.
4. ¿Se borran ya los scripts de contratos? **No: en SC-2026-009**; la prueba de SC-2026-003 usa `generar_contratos.py`
   para el resultado esperado. En 3.4.0 quedan obsoletos y sin instalar.
5. ¿Sigue el `deny` de `Read` sobre los `graph.json` locales? **Sí**: pesan hasta 85 MB y graphify local sigue como opcional.

## Trazas
- `C:\Users\vastudillo\Desktop\base_conocimiento\analisis-grafos.md` §7 y decisiones 5 y 9.
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md` (era G7 de la Etapa 6; K8 hizo mv3-kit 3.3.0).
- Hecho antes: G3 `a29c1b3` (herramientas `graph_*`), G4a `25f4352` (unión con contratos).
- Specs relacionadas: SC-2026-001 (MCP `kb-grafos`), SC-2026-003 (contratos), SC-2026-009 (cierre).
- **SC-008a, el kit `kb` 0.9.0** (2026-11-25): `/kb:contexto` suma el paso y la sección **Grafo** (primero `kb-grafos`
  con `graph_query`, `graph_path` y `graph_explain`, con rama, commit, `dias_desde_commit` y cuántos commits más nuevo es
  el código local por `git rev-list --count`; con `usar_codigo_local` o sin el servidor, el grafo local si existe y si
  no Grep, sin error); el informe pasa a diez secciones; `kb:orquestador` consulta en el mismo orden durante el cambio;
  `plugin.json` 0.9.0; README. El instalador ya preguntaba por `kb-grafos` desde SC-2026-001. Criterio 1:
  `test/kit.test.ts` con una prueba nueva (las `graph_*` que nombran existen en `kb-grafos`, el orden central → local,
  la sección Grafo); criterio 2: `claude plugin validate --strict kit/plugins/kb` en verde.
- **Hallazgo al empezar SC-008b** (2026-11-25): AmbienteErpIA está en pleno trabajo de otra sesión. El programa
  `hipocampo/specs/SC-2026-003a` está en implementación (29 tareas hechas, 36 pendientes; `tasks.md` y siete
  `.claude/tooling/*.mjs` cambiaron el mismo 25/11 entre las 13:46 y las 13:52), y ya armó un **mv3-kit 3.4.0** en
  `Desktop\kitv3` (T23, con `sincronizar-kit.mjs`, que vuelca `.claude/` al payload, a la espera de su gate humano).
  Además invierte en los contratos locales (`generar_contratos.py` con `topologia.json`, `contratos-desde-codigo.mjs`)
  y quita `engram:` de la plantilla (T-lint-specs). `diff -rq .claude/tooling guarda/tooling-agentes/tooling` muestra
  más de una docena de archivos distintos, no solo `cablear-repos` y `doctor`.

### SC-008b pasa al programa hipocampo (decisión del usuario, 2026-11-25)
Para no pisar el trabajo en curso, esta sesión no toca AmbienteErpIA ni el roster: la sesión del programa
`hipocampo/specs/SC-2026-003a`–`c` mete estos cambios como tareas en su próximo mv3-kit (el 3.4.0 de `Desktop\kitv3` o
el que siga). Esta spec queda `en-implementacion` hasta que ese kit salga; sus criterios 3 a 6 se comprueban sobre él.

1. **Instalador del mv3-kit**: registra `kb-grafos` sin preguntar (`claude mcp add --transport http --scope user
   kb-grafos <servidor>/grafos/mcp`, con la misma cabecera de `KB_TOKEN` que `kb`, o sin cabecera con OAuth, como
   `kit/instalar.ps1` de kb-mcp); si ya está, no lo toca.
2. **`mv3-rastreador.md`** (Regla 3, `:51` y `:60-74`): primero `mcp__kb-grafos__graph_query`, `graph_path` y
   `graph_explain` sin `repositorio` (la unión de los repositorios con los contratos), anotando rama, commit y días;
   el grafo local solo si existe y es más nuevo; Grep al final. Su `tools` suma `mcp__kb-grafos__*`.
3. **`mv3-implementador.md`** (`:38`, `:53`): los consumidores de lo que cambia, con `graph_query` y, desde un
   endpoint, `graph_path`.
4. **`mv3-verificador.md`** (`:114`, `:121`): los contratos con `graph_summary` o `graph_query` y `repositorio:
   _contratos` (o Proyecto → Contratos del panel) en vez de `graphify-cross/contracts-graph.json`; `graphify . --update`
   deja de ser obligatorio.
5. **`doctor.mjs`**: «kb-grafos conectado» (`claude mcp get kb-grafos`) como OK o FALTA; graphify local, los grafos
   por repo y el cross pasan a OPCIONAL (no hacen fallar el ambiente).
6. **`cablear-repos.mjs`** e instaladores (`Install-EngramObsidianGraphify.ps1:169-181`): graphify solo con
   `--con-graphify`.
7. **`alta-repo/SKILL.md`** (`:3`, `:28-31`): dar de alta el repo en el grafo central (su URL en la ficha del proyecto
   en la kb y activarlo en Proyecto → Grafos del panel) en vez de construir el grafo local.
8. **`plantilla-CLAUDE-raiz.md`** (`:105`): el routing nombra `kb-grafos` primero.
9. **Metodología**: DoR #4 (`checklists/dor-spec-cambio.md:14`) y el criterio de la plantilla
   (`plantillas/spec-cambio.md:64`) piden «los contratos centrales (Proyecto → Contratos del panel, o `graph_query`
   sobre `_contratos`) no muestran `env_gap` nuevo ni ancla perdida» en vez de `generar_contratos.py`; la clave
   `engram:` (`:38`) pasa a `kb:`, opcional, con el ID que registra `/kb:cerrar`; `METODOLOGIA.md:33,102,181` igual.
10. **`generar_contratos.py` y `construir-grafo-cross.ps1`** quedan obsoletos y fuera de la instalación por omisión (se
    borran en SC-2026-009). El programa hoy los mejora (`topologia.json`, `contratos-desde-codigo.mjs`): lo que agregue
    a la topología (servicios, rutas, ausentes explicados) se lleva como reglas a Proyecto → Contratos (SC-2026-003),
    que es lo que lee el constructor.
11. Se mantiene el `deny` de `Read` sobre los `graph.json` locales (`settings.json:15-17`).

### Texto para los `CLAUDE.md` de V2 (008c)
Reemplaza la sección `## graphify` de `muranov2_erp`, `muranov2_erp2`, `muranov2_erp_asm`, `muranov2_erp_bvg`,
`muranov2_erp_casav` y `muranov1_erp_fidu` (en inglés, como el bloque que escribe graphify). Lo commitea cada equipo en
su repo; el administrador comprueba con `rg -n "kb-grafos" CLAUDE.md` en cada uno.

```markdown
## graphify

The project's code graph is served by the `kb-grafos` MCP server, built from GitLab by the team's graph builder,
when the server is connected and the project has a graph. This repository may also have a local one at graphify-out/.

Rules:
- For codebase questions, first use the `kb-grafos` tools when they are available: `graph_query` with the project
  code and the question, `graph_path` between two symbols, `graph_explain` for one. Each answer gives the branch,
  commit and age of the graph: the local code may be newer, so confirm recent changes with grep.
- If `kb-grafos` is not connected, or it answers that the project has no graph (`usar_codigo_local`), use the local
  graph when graphify-out/graph.json exists: `graphify query "<question>"`, `graphify path "<A>" "<B>"`,
  `graphify explain "<concept>"`. Do not build one if it is missing.
- Read graphify-out/GRAPH_REPORT.md only for a broad architecture review, and never read graph.json directly: it is large.
- Whoever keeps a local graph refreshes it with `graphify update .` (AST only, no API cost).
```

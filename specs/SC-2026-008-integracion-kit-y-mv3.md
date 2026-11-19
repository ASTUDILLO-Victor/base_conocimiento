---
id: SC-2026-008-integracion-kit-y-mv3
tipo: cambio
clase: funcion
estado: borrador
nivel: medio
autor: vastudillo                 # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-19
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
  - AmbienteErpIA/guarda/tooling-agentes/tooling/{cablear-repos,doctor}.mjs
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

## Evidencia (verificada contra el código el 2026-11-19)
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
   y, si no hay, a Grep, sin error. `kb:orquestador` sigue el mismo orden. `kit/instalar.ps1` agrega `kb-grafos`
   (`$Url/grafos/mcp`, misma cabecera) solo si falta, y acepta `-SinGrafos`.
2. **mv3-kit 3.4.0** (zip de respaldo de las tres fuentes antes de editar): la Regla 3 del rastreador consulta primero
   `mcp__kb-grafos__*` (sin `repositorio`: la unión con contratos) y el grafo local solo si existe y es más nuevo; el
   implementador busca consumidores con `graph_query`; el verificador comprueba contratos con `graph_summary` /
   `graph_query` sobre `_contratos` (o el panel) en vez de `contracts-graph.json`; `doctor` verifica `kb-grafos`
   conectado y marca graphify local como OPCIONAL; `cablear-repos` y los instaladores instalan graphify solo con
   `--con-graphify`; `alta-repo` da de alta el repo en el grafo central (URL en la ficha y activarlo en el panel).
3. **Metodología**: DoR #4 y la plantilla piden «los contratos centrales no muestran `env_gap` nuevo ni ancla
   perdida»; la clave `engram:` sale de la plantilla.
4. **V2**: la sección `## graphify` de los seis `CLAUDE.md` pasa a nombrar `kb-grafos` primero (texto propuesto en la
   spec; aplicarlo es un commit en cada repo).

## Criterios de aceptación
1. `[mecanico]` `node --test test/kit.test.ts` sale 0 (las herramientas `graph_*` que nombran las skills existen en
   el MCP `kb-grafos`).
2. `[mecanico]` `claude plugin validate --strict kit/plugins/kb` sale 0.
3. `[mecanico]` `rg -n "generar_contratos|engram:" AmbienteErpIA/guarda/metodologia-specs/plantillas AmbienteErpIA/guarda/metodologia-specs/checklists`
   sale 1 (sin coincidencias).
4. `[mecanico]` `python empaquetar.py` en AmbienteErpIA arma `mv3-kit-v3.4.0.zip` y sale 0; `node .claude/tooling/doctor.mjs`
   en el workspace dice «ambiente LISTO» con `kb-grafos` OK.
5. `[manual]` `claude -p "/kb:contexto …"` en un repo de MV3: con `kb-grafos` trae la sección Grafo con rama, commit y
   días; sin él, cae a Grep sin error.

## Alcance
- Kit `kb` 0.9.0 (skill, agente, instalador), mv3-kit 3.4.0 (fuentes de `kit-mv3`, `guarda`, roster), metodología de
  specs y el texto propuesto para los `CLAUDE.md` de V2.

## Fuera de alcance
- El MCP `kb-grafos` en sí (SC-2026-001) y los contratos (SC-2026-003).
- Borrar los `graphify-out` locales o desinstalar graphify de las PCs.
- El zip Linux del mv3-kit (a `guarda-linux` le sigue faltando `verificar-ambiente.md`).
- Engram en manuales y runbooks fuera de la metodología de specs.

## Para revisar
1. ¿`kit/instalar.ps1` agrega `kb-grafos` por omisión (con `-SinGrafos` para no hacerlo) o solo si se pide?
2. ¿La clave `engram:` se quita o se reemplaza por `kb:` con el ID de la entrada en la base?
3. ¿Los `CLAUDE.md` de V2 (versionados en cada repo) los cambia el administrador con un commit por repo o cada equipo?
4. ¿`generar_contratos.py` y `construir-grafo-cross.ps1` se borran ahora o quedan hasta cerrar la etapa (SC-2026-009)?
5. ¿Se mantiene la prohibición de `Read` sobre los `graph.json` locales en `settings.json`?

## Trazas
- `C:\Users\vastudillo\Desktop\base_conocimiento\analisis-grafos.md` §7 y decisiones 5 y 9.
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md` (era G7 de la Etapa 6; K8 hizo mv3-kit 3.3.0).
- Hecho antes: G3 `a29c1b3` (herramientas `graph_*`), G4a `25f4352` (unión con contratos).
- Specs relacionadas: SC-2026-001 (MCP `kb-grafos`), SC-2026-003 (contratos), SC-2026-009 (cierre).

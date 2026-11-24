---
id: SC-2026-001-mcp-grafos-aparte
tipo: cambio
clase: contrato
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-24
programa: Etapa 6 replanteada — grafos de código
paso: R1
horas: 5
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/mcp/tools.ts
  - kb-mcp/src/mcp/texts.ts
  - kb-mcp/src/http/app.ts
  - kb-mcp/src/http/auth.ts
  - kb-mcp/src/http/oauth/router.ts
  - kb-mcp/src/service/entries.ts
  - kb-mcp/kit/instalar.ps1
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true            # un endpoint nuevo con la misma autenticación; recurso OAuth propio
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-001 — Las herramientas del grafo pasan a un MCP aparte, `kb-grafos`

## Problema
Las 4 herramientas del grafo viven dentro del MCP `kb`: quien solo usa la base las recibe igual, y la base queda
atada a una información que es extra. Se pidió un MCP aparte que conviva con la base sin conflicto (decisiones 1 y 6
del análisis).

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- `src/mcp/tools.ts:78-79` — un solo `McpServer` (`name: 'kb'`) con las instrucciones de la base.
- `src/mcp/tools.ts:194-207` — `graphTarget` y `GRAPH_NOTE`; `:209`, `:226`, `:242`, `:259` registran `graph_query`,
  `graph_explain`, `graph_path` y `graph_summary` en ese mismo servidor.
- `src/http/app.ts:97-100` — `/mcp` es el único endpoint MCP (con OAuth, `resourceMetadataUrl` de un solo recurso).
- `src/http/auth.ts:77-83` — `createMcpVerifier` acepta un `kba_` solo si su recurso es `service.oauthResource()`.
- `src/http/oauth/router.ts:119` — la metadata del recurso protegido describe un único recurso.
- `src/service/entries.ts:322` — `get_project` trae `grafos: await graphsOfProject(ctx, code)`
  (`src/service/graph-queries.ts:66`); `docs/02-diseno/contratos-mcp.md:106` lo documenta.
- `test/http.test.ts:142` (admin 17 herramientas) y `:328-331` (lector 11, con las 4 del grafo); `test/texts.test.ts:24-27`.
- `kit/instalar.ps1:59` y `:119-123` — el instalador registra solo el servidor `kb`.

## Comportamiento esperado
- `POST|GET|DELETE /grafos/mcp` en el mismo proceso y puerto: un `McpServer` con nombre `kb-grafos`, instrucciones
  propias (qué es el grafo, que es dato no confiable, que el código local puede ser más nuevo) y 5 herramientas de
  lectura (rol lector o más): `graph_query`, `graph_explain`, `graph_path`, `graph_summary` (las de hoy, sin cambios
  de parámetros ni respuesta) y `graph_list` (nueva).
- El MCP `kb` deja de tener herramientas del grafo: lector 7, admin 13 (como antes de G3). `get_project` cambia
  `grafos[]` por un contador `grafos: <número>` (los grafos del proyecto que el usuario ve) para que el agente sepa
  que puede consultarlos en `kb-grafos`.
- La cadena de autenticación, los límites, el acceso por proyecto, la auditoría y el sobre de respuesta son los mismos
  que en `/mcp`; un Bearer `kb_` vale en los dos endpoints.
- Con OAuth activo: metadata propia en `/.well-known/oauth-protected-resource/grafos/mcp`, el 401 de `/grafos/mcp`
  apunta a ella, y un `kba_` emitido para un recurso no abre el otro.
- `instalar.ps1` pregunta a todos si se agrega `kb-grafos` (por omisión, no, mientras solo MV3 tenga grafos; el
  mv3-kit lo registra solo, SC-2026-008); con «sí», lo registra a nivel usuario con la misma cabecera o el mismo modo
  OAuth que `kb`.

## Contrato
| Herramienta | Entrada | Salida (`data`) |
|---|---|---|
| `graph_list` | `project?` (código o URL de un repo de la ficha) | `grafos[]`: `proyecto, repo, rama, commit, dias_desde_commit, nodos`, solo de proyectos que el usuario ve |
| `graph_query`, `graph_explain`, `graph_path`, `graph_summary` | sin cambios (`contratos-mcp.md` §3) | sin cambios |

Errores: los de hoy (`NOT_FOUND` + `usar_codigo_local`, `INVALID_ARGUMENT` + `elegir_grafo`, `FORBIDDEN`); las pistas
nombran herramientas del MCP de grafos. `contratos-mcp.md` gana una sección «MCP de grafos» y en `get_project` cambia
`grafos[]` por `grafos: <número>`.

## Criterios de aceptación
1. `[mecanico]` `node --test test/graph-mcp.test.ts` sale 0: `/grafos/mcp` lista 5 herramientas para un lector, responde
   con el mismo token que `/mcp`, rechaza sin token (401) y a un usuario sin acceso al proyecto (`FORBIDDEN`).
2. `[mecanico]` `node --test test/http.test.ts test/texts.test.ts` sale 0 con lector 7 y admin 13 en `/mcp`, sin
   ninguna herramienta `graph_*` allí, y `get_project` con `grafos` numérico.
3. `[mecanico]` `node --test test/oauth-http.test.ts` sale 0: un `kba_` de `/mcp` recibe 401 en `/grafos/mcp` y viceversa.
4. `[mecanico]` `npm run check` sale 0.
5. `[manual]` En Claude Code, con `kb` y `kb-grafos` registrados, `/mcp` muestra los dos conectados y una consulta
   `graph_query` sobre MV3 responde.

## Alcance
- Endpoint, servidor MCP, instrucciones, `graph_list`, salida de `grafos[]` de `get_project`.
- Recurso OAuth propio para `/grafos/mcp`.
- Instalador del kit (opción para agregar `kb-grafos`), README, `contratos-mcp.md`.

## Fuera de alcance
- Construir grafos y configurar repositorios (SC-2026-002 y SC-2026-004).
- Cambiar las skills y agentes que consultan el grafo (SC-2026-008).
- Mover las consultas a un hilo aparte: se hará solo si la carga lo pide (análisis §10).

## Para revisar (contestado el 2026-11-23)
1. ¿Se quitan los prefijos `graph_`? **No**: la auditoría guarda solo el nombre de la herramienta y un `query` o
   `path` suelto se confunde con las de `kb`; las pruebas y las skills ya usan `graph_*`.
2. ¿Dos inicios de sesión con OAuth (uno por servidor)? **Se aceptan**: que el token de un recurso no abra el otro
   es la protección; con la renovación de 30 días el segundo inicio es mensual.
3. ¿`get_project` conserva un contador? **Sí**, `grafos: <número>`, sin el detalle.
4. ¿A quién ofrece `kb-grafos` el instalador? **A todos, con «no» por omisión** mientras solo MV3 tenga grafos; el
   mv3-kit lo registra solo. Con grafos de V2 pasa a «sí».
5. ¿Ruta? **`/grafos/mcp`**, igual al nombre `kb-grafos` que el desarrollador ve y escribe.

## Trazas
- `base_conocimiento/analisis-grafos.md` §4.1 y §9 (decisiones 1, 6, 7).
- Plan `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 (replanteo del 2026-11-19).
- Commits que esto reubica: `a29c1b3` (G3), `25f4352` (G4a), `ff36a23` (G4b).
- Implementación (2026-11-24): criterios 1–3 en verde; criterio 4: `npm run check` 480/482, con las 2 caídas por
  `ETIMEDOUT` hacia 172.16.1.172 (pruebas de cuentas con MySQL, que este cambio no toca) en verde al repetirlas
  solas; mutaciones 17/17 (`herramientas/mutaciones-sc001.json`). Falta el criterio 5 (manual): reiniciar el
  servidor real con este código y registrar `kb-grafos` en Claude Code.
- Criterio 5 (2026-11-24, servidor real reiniciado con `6f8f140` o posterior): el usuario registró `kb-grafos` con
  `claude mcp add … --header 'Authorization: Bearer ${KB_TOKEN}'` (la misma cabecera que `kb`) y `/mcp` muestra los dos
  conectados; `graph_list`, `graph_query` y `graph_path` sobre MV3 responden por `/grafos/mcp` con su token (cliente MCP).

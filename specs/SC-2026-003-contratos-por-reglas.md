---
id: SC-2026-003-contratos-por-reglas
tipo: cambio
clase: funcion
estado: borrador
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-19
programa: Etapa 6 replanteada — grafos de código
paso: R3
horas: 12
depende_de: [SC-2026-002]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/graph/contracts/
  - kb-mcp/test/graph-contracts.test.ts
  - kb-mcp/test/fixtures/contratos-mv3.json
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-003 — Generador de contratos entre repositorios por reglas editables

## Problema
Los grafos de un proyecto multi-repo (MV3) son islas: una llamada HTTP entre servicios va por una URL de variable de
entorno que graphify no resuelve. Hoy las une `generar_contratos.py`, un script Python local con la topología fija o
leída de un archivo que genera otro script, y que solo corre quien tiene el workspace de AmbienteErpIA. El servidor
necesita generar esa capa por su cuenta, con reglas que el administrador edita en el panel.

## Evidencia (verificada contra el código el 2026-11-19)
- `AmbienteErpIA/guarda/generar_contratos.py:56-75`: `PRESENT_REPOS`, `PRESENT_SERVICES`, `ORIGIN_REPOS`,
  `AGGREGATOR_FILE` (`src/modules/routes.ts`; `src/routes/index.ts` en archivo), `GATEWAY_ENTRY_FILE = "server.js"`,
  `FRONT_PROXY_FILE`. `:77-106`: esa topología es el respaldo; la pisa `.claude/tooling/topologia.json`, que escribe
  `cablear-repos.mjs --topologia` (`AmbienteErpIA/.claude/tooling/cablear-repos.mjs:14-17,167`).
- `generar_contratos.py:163-178`: declaraciones `^\s*URL_MS_([A-Z0-9_]+)\s*=` en `environments/ms-<repo>.env`
  (nombre y línea; el valor no se usa). `:180-214`: consumidores en `<repo>/src` (`.ts`/`.js`, sin `*.spec.*` ni
  `*.test.*`, sin el archivo que declara `process.env.URL_MS_`, sin líneas de comentario). `:216-230`: elige el
  consumidor `<servicio>helper.ts` y la primera línea que no es `import`.
- `generar_contratos.py:233-264`: rutas del gateway `/api/([a-z0-9-]+)/\*` en `gateway/config/gateway.config.yml`;
  claves `/api` y `/files` en `front/proxy.conf.js`.
- `generar_contratos.py:340-515`: servicios conocidos = declarados en algún `.env` ∪ ruteados por el gateway;
  `env_gap` = usado en código y no declarado (`confidence_score` 0,5); `repo-fallback` = declarado sin consumidor
  (ancla en el agregador del repo origen); servicio sin repositorio → nodo `absent::<servicio>`; ancla que no está en
  el grafo → se informa y la arista no se emite (`:615`, salida 1); sin duplicados por (source, target, relation).
- `generar_contratos.py:267-322`: `freshness_check` avisa si el `merged-graph.json` o los `.env` son más nuevos que
  la salida. `AmbienteErpIA/guarda/construir-grafo-cross.ps1:91-139`: `graphify global add`, `merge-graphs`, generador.
- `AmbienteErpIA/graphify-cross/contracts-graph.json` (18/11 16:26): 39 aristas (28 `HTTP_CALL`, 9 `GATEWAY_ROUTE`,
  2 `DEV_PROXY`; 37 `service`, 2 `repo-fallback`, 1 `env_gap`) y 4 nodos `absent::`.
- `kb-mcp/src/graph/compact.ts:179-184,215`: la capa `_contratos` ya se acepta; sus extremos `repo::id` se vuelven
  nodos externos y la unión los resuelve (G4a `25f4352`; prueba de carga: 0 sin resolver).

## Comportamiento esperado
- `src/graph/contracts/` tiene dos partes:
  - `buildContracts(reglas, fuentes, indice)`, **pura** (sin E/S): devuelve la capa en node-link de graphify (`_origin:
    contract`, relaciones `HTTP_CALL`/`GATEWAY_ROUTE`/`DEV_PROXY`, `confidence: DECLARED`, `confidence_score` 1 o 0,5,
    `anchor` `service` | `repo-fallback`, `env_gap`, `context` = `URL_MS_<X>`, nodos `absent::<servicio>`) y un
    informe `{ aristas_por_tipo, env_gap, repo_fallback, a_ausentes, anclas_faltantes[] }`. `indice` = por repo, ruta
    de archivo → id del nodo del archivo (`L1`), sacado del `graph.json` de cada repo.
  - `extractSources(espejos, reglas)`: lee los archivos de los espejos (la usa el constructor, SC-2026-004). De los
    `.env` extrae **solo nombres de variables y su línea**; ningún valor sale de la función.
- Las reglas son datos del proyecto (`<configDir>/grafos/config.json` → `contratos`, SC-2026-002) con valores por
  omisión detectados: patrón `URL_MS_(?<servicio>[A-Z0-9_]+)`; servicio → repo por nombre (`_`→`-`, minúsculas) con
  tabla de correcciones; consumidores `process.env.URL_MS_*` en `src/` sin pruebas; ancla por repo (archivo de rutas
  detectado: `src/modules/routes.ts`, `src/routes/index.ts`; editable); gateway (`gateway`,
  `config/gateway.config.yml`, `/api/<servicio>/*`, entrada `server.js`); proxy del front (`front`, `proxy.conf.js`,
  `/api` → entrada del gateway, `/files` → ancla de archivo).
- Los repos presentes son los que tienen grafo en el proyecto: desaparecen las listas fijas.
- Un ancla faltante no tumba la capa: la arista no se emite y queda en `anclas_faltantes` (el panel la muestra).

## Criterios de aceptación
1. `[mecanico]` `node --test test/graph-contracts.test.ts` sale 0: con `test/fixtures/contratos-mv3.json` (fuentes de
   AmbienteErpIA reducidas a nombres de variables, rutas y líneas), las aristas (source, target, relation) son las
   39 del `contracts-graph.json` actual, con los mismos 4 `absent::`, 1 `env_gap` y 2 `repo-fallback`.
2. `[mecanico]` la misma prueba: un `.env` de ejemplo con `URL_MS_X=http://10.0.0.1:9000` → ni la capa ni el informe
   contienen `10.0.0.1` ni nada a la derecha del `=`.
3. `[mecanico]` la misma prueba: quitar el grafo de `nomina` vuelve `nomina` un `absent::`; cambiar el ancla de un repo
   a un archivo inexistente lo lleva a `anclas_faltantes` y el resto de la capa sigue.
4. `[mecanico]` `npm run check` sale 0.
5. `[manual]` subir la capa generada como `_contratos` a un servidor de prueba con los 10 grafos de MV3:
   `graph_path` de un helper de financiero a las rutas de inventario sale por `HTTP_CALL`.

## Alcance
- `src/graph/contracts/` (reglas con zod, `extractSources`, `buildContracts`, detección de valores por omisión).
- Fixture solo de nombres y pruebas; el módulo no sube nada ni se expone por HTTP (eso es SC-2026-004 y SC-2026-006).

## Fuera de alcance
- Correr el generador en el servidor o en un ciclo: lo hace el constructor (SC-2026-004).
- Editar reglas en el panel y la vista previa: SC-2026-006.
- Endpoint exacto de cada llamada (`${URL_MS_X}${endpoint}`): el destino sigue siendo el archivo de rutas, como hoy.
- Contratos de V2 (`murano/` → `murano_ws/`, mapa SOAP): otra regla, otra spec.
- Retirar `generar_contratos.py` y `construir-grafo-cross.ps1` del mv3-kit: SC-2026-008.

## Contrato (reglas en `config.json` → `proyectos.<PRY>.contratos`)
```yaml
servicios: { nomina: nomina }              # correcciones servicio→repo; el resto, por nombre
variables: { repo: environments, archivo: "ms-<repo>.env", patron: "URL_MS_(?<servicio>[A-Z0-9_]+)" }
consumidores: { carpeta: src, extensiones: [.ts, .js], excluir: ["*.spec.*", "*.test.*"] }
anclas: { archivo: src/routes/index.ts }    # por repo; sin entrada, la detectada
gateway: { repo: gateway, archivo: config/gateway.config.yml, ruta: "/api/<servicio>/*", entrada: server.js }
proxy: { repo: front, archivo: proxy.conf.js, claves: { /api: gateway, /files: archivo } }
```

## Para revisar
1. Si faltan anclas, ¿se sube igual la capa con lo que sí se resolvió (propuesta) o se rechaza entera como hoy?
2. ¿El aviso de frescura (`freshness_check`) sigue haciendo falta, si el constructor regenera la capa cada vez que
   cambia un repo o un `.env`?
3. ¿Se conservan los nombres `absent::` y `anchor` de graphify-cross (propuesta, por compatibilidad con los agentes) o se
   pasan a español (`ausente::`)?
4. ¿Alguien más que el administrador puede editar reglas (por ejemplo un revisor de V3)?
5. El `.env` de `environments` lleva secretos en el espejo del constructor: ¿alcanza con leer solo nombres y proteger la
   carpeta, o se pide a V3 un archivo aparte solo con los nombres de los servicios?

## Trazas
- `base_conocimiento/analisis-grafos.md` §3 y §6 (decisión 5, aprobada el 2026-11-19).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 y su replanteo.
- G1 `c439cb1` (capa `_contratos` en el formato compacto), G2 `678aaa5` (subida), G4a `25f4352` (unión que resuelve
  los extremos), G4c (prueba de carga: 0 contratos sin resolver).

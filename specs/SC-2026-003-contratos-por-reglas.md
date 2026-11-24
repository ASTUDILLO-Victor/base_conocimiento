---
id: SC-2026-003-contratos-por-reglas
tipo: cambio
clase: funcion
estado: verificada
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-24
programa: Etapa 6 replanteada — grafos de código
paso: R3
horas: 12
depende_de: [SC-2026-002]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/graph/contracts/
  - kb-mcp/test/graph-contracts.test.ts
  - kb-mcp/test/fixtures/contratos-mv3.json
  - kb-mcp/test/fixtures/contratos-mv3-esperado.json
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

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- `AmbienteErpIA/guarda/generar_contratos.py:56-75`: `PRESENT_REPOS`, `PRESENT_SERVICES`, `ORIGIN_REPOS`,
  `AGGREGATOR_FILE` (`src/modules/routes.ts`; `src/routes/index.ts` en archivo), `GATEWAY_ENTRY_FILE = "server.js"`,
  `FRONT_PROXY_FILE`. `:77-106`: esa topología es el respaldo; la pisa `.claude/tooling/topologia.json`, que escribe
  `cablear-repos.mjs --topologia` (`AmbienteErpIA/.claude/tooling/cablear-repos.mjs:14-17`, `:240-269` `generarTopologia`).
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
- `AmbienteErpIA/graphify-cross/contracts-graph.json` (19/11 12:01, generado con `topologia.json` de las 12:00):
  40 aristas (29 `HTTP_CALL`, 9 `GATEWAY_ROUTE`, 2 `DEV_PROXY`; 38 `service`, 2 `repo-fallback`, 2 `env_gap`) y 4
  nodos `absent::` (`academico`, `autorizacion-docs`, `importacion-bd`, `produccion`). La versión del 18/11 tenía 39.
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
- Un ancla faltante no tumba la capa: la arista no se emite, queda en `anclas_faltantes` (el panel la muestra) y la
  capa se sube con lo que sí se resolvió.
- No hay aviso de frescura propio (`freshness_check`): el constructor regenera la capa cuando cambia cualquier repo del
  proyecto, también `environments` (SC-2026-004), y si deja de enviarla avisa `grafos_desactualizados` (G4b).
- Los nombres de los datos son los de graphify-cross (`absent::`, `anchor`, `env_gap`, `relation`…), sin traducir.
- Los valores de los `.env` nunca salen del espejo: la protección de la carpeta de espejos es de SC-2026-007 y el riesgo
  queda en `seguridad.md` (SC-2026-009).

## Criterios de aceptación
1. `[mecanico]` `node --test test/graph-contracts.test.ts` sale 0: con `test/fixtures/contratos-mv3.json` (fuentes de
   AmbienteErpIA reducidas a nombres de variables, rutas y líneas) y el `contracts-graph.json` generado por
   `generar_contratos.py` sobre esas mismas fuentes (`test/fixtures/contratos-mv3-esperado.json`, tomados juntos el día
   de la implementación), las aristas (source, target, relation), los `absent::`, los `env_gap` y los `repo-fallback`
   son los mismos. Al 2026-11-23 eso son 40 aristas, 4 `absent::`, 2 `env_gap` y 2 `repo-fallback`.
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
- El aviso de frescura de `generar_contratos.py` (`freshness_check`): no se porta.
- Quién edita las reglas: lo fija SC-2026-002 (lee un revisor, escribe solo el administrador).

## Contrato (reglas en `config.json` → `proyectos.<PRY>.contratos`)
```yaml
servicios: { nomina: nomina }              # correcciones servicio→repo; el resto, por nombre
variables: { repo: environments, archivo: "ms-<repo>.env", patron: "URL_MS_(?<servicio>[A-Z0-9_]+)" }
consumidores: { carpeta: src, extensiones: [.ts, .js], excluir: ["*.spec.*", "*.test.*"] }
anclas: { archivo: src/routes/index.ts }    # por repo; sin entrada, la detectada
gateway: { repo: gateway, archivo: config/gateway.config.yml, ruta: "/api/<servicio>/*", entrada: server.js }
proxy: { repo: front, archivo: proxy.conf.js, claves: { /api: gateway, /files: archivo } }
```

## Para revisar (contestado el 2026-11-23)
1. ¿Capa parcial o rechazo entero si faltan anclas? **Parcial, con aviso en el panel**: un archivo de rutas renombrado
   en un repo no puede dejar al proyecto sin ninguna conexión entre servicios.
2. ¿Sigue el aviso de frescura? **No**: lo cubren la regeneración del constructor (también con cambios en
   `environments`) y `grafos_desactualizados`.
3. ¿`absent::`/`anchor` o español? **Se conservan**: son datos del formato de graphify, todo en inglés, y los agentes de
   MV3 ya los conocen.
4. ¿Otro rol edita reglas? **No, solo el administrador**; el revisor las lee (SC-2026-002).
5. ¿Secretos de los `.env` en el espejo? **Se leen solo nombres y se protege la carpeta de espejos** (cuenta del
   constructor y administradores, SC-2026-007); es lo mismo que ya ve quien lee ese repo en GitLab. Riesgo anotado en
   `seguridad.md` (SC-2026-009). No se le pide nada a V3.

## Trazas
- `base_conocimiento/analisis-grafos.md` §3 y §6 (decisión 5, aprobada el 2026-11-19).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 y su replanteo.
- G1 `c439cb1` (capa `_contratos` en el formato compacto), G2 `678aaa5` (subida), G4a `25f4352` (unión que resuelve
  los extremos), G4c (prueba de carga: 0 contratos sin resolver).
- Implementación (2026-11-24): `src/graph/contracts/` (`rules.ts`, `build.ts`, `sources.ts`); las reglas son
  `proyectos.<PRY>.contratos` de SC-2026-002 (`anclas` es `{ <repo>: <archivo> }`; `proxy.claves`, clave → repositorio:
  el del gateway va a su entrada, otro a su ancla). Fixtures tomados juntos el 2026-11-24: las fuentes, leídas con las
  funciones de `generar_contratos.py` importado como módulo, y la capa que ese script hizo con ellas contra los nodos
  `L1` de `merged-graph.json` (idéntica a la del 23/11). Además, `extractSources` sobre los repos reales de
  AmbienteErpIA da lo mismo que esos lectores (comprobación de una vez, no queda en las pruebas). Criterios 1–3 en
  verde (graph-contracts 6/6); criterio 4: batería 497/499, las 2 de MySQL caídas por `ETIMEDOUT` en verde solas (18/18);
  mutaciones 41/41 (`herramientas/mutaciones-sc003.json`). Diferencias deliberadas con el
  script: `context` y `note` de DEV_PROXY y los textos de `note` (en español, sin la referencia fija a hipocampo); con
  dos helpers del mismo nombre gana el primero por ruta, no el que lista el disco. Falta el criterio 5 (manual).
- Criterio 5 (2026-11-24, servidor real): subidos los 10 grafos de MV3 de AmbienteErpIA (gateway en `master`, el resto en
  `vastudillo`, de prueba hasta que los haga el constructor) y la capa armada con `src/graph/contracts` desde los mismos
  repositorios (las 40 aristas, resueltas contra el grafo de cada repositorio); por `kb-grafos`, `graph_path` de
  `financiero::src_helpers_inventariohelper` a `inventario::src_modules_routes` sale en 1 salto por `HTTP_CALL [DECLARED]`.

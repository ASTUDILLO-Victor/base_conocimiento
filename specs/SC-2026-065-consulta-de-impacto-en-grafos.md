---
id: SC-2026-065-consulta-de-impacto-en-grafos
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 10
depende_de: [SC-2026-014]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/graph/query.ts                  # el recorrido de impacto: solo vecinos entrantes, por saltos
  - kb-mcp/src/service/graph-queries.ts        # graphExplain ya existe; se agrega graphImpact
  - kb-mcp/src/http/admin/ (router, schemas)   # /graphs/explain y /graphs/impact en la API del panel
  - kb-mcp/src/mcp/graph-tools.ts              # graph_impact para Claude Code
  - kb-mcp/web/pages/ (Grafos → «Impacto»)
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-065 — «¿Qué se afecta si cambio esto?» en Grafos

## Problema
El grafo de código solo se consulta en el último paso del asistente, para probar que se construyó. Quien va a cambiar
una función o un archivo no tiene en el panel una forma directa de ver quién depende de él. La auditoría del 23/12 pide
esa consulta (página 2, «Grafos»).

## Evidencia
- `web/pages/GraphWizard.js:234,241` y `web/core/wizard.js:36`: el panel llama a `/graphs/query` y `/graphs/path` solo
  en el paso 6, «Probar», del asistente.
- `src/http/admin/router.ts:549,556`: la API del panel expone `query` y `path`, no `explain`.
- `src/mcp/graph-tools.ts:66-78`: `graph_explain` ya existe para Claude Code: un nodo con cada vecino, saliente
  (`-->`) y entrante (`<--`); `src/graph/query.ts:439-463` (`explainNode`) arma los entrantes;
  `src/service/graph-queries.ts:214-220` (`graphExplain`) lo sirve con su control de acceso.
- `src/mcp/graph-tools.ts:49-57`: `graph_query` recorre hasta 6 saltos, pero en las dos direcciones y a partir de una
  búsqueda: no responde «quién depende de esto».
- `src/mcp/tools.ts:112-115`: del lado del conocimiento, `get_related` sigue `afecta` y los backlinks.

## Comportamiento esperado
- **Grafos → «Impacto»** (revisores y administradores): se elige el proyecto, se escribe un símbolo, un archivo o un
  id, y el panel muestra:
  1. el nodo encontrado (archivo, tipo, comunidad), y si hay varios parecidos, la lista para elegir;
  2. **quién depende de él**: los vecinos entrantes (`calls`, `imports`, …) agrupados por relación, con archivo y línea;
  3. con «Más lejos», el mismo recorrido entrante hasta 3 saltos, por nivel, con un tope de nodos que se dice;
  4. las entradas de la base que afectan al módulo de esos archivos (fixes, decisiones), con su confianza.
- El mismo recorrido llega a Claude Code como `graph_impact`, para que el desarrollador lo use antes de cambiar.
- La ficha de un módulo enlaza a «Impacto» con sus archivos ya cargados.

## Contrato
```yaml
- POST /api/admin/graphs/explain   # { project, node, relation? } → el texto de graphExplain (lo que ya da el MCP)
- POST /api/admin/graphs/impact    # { project, node, depth: 1..3 (1), budget? } → { nodo, niveles: [[{ label, file,
                                   #   line, relation }]], recortado: boolean, entradas: [{ id, titulo, confianza }] }
- MCP graph_impact                 # los mismos parámetros y la misma respuesta, en texto
```

## Criterios de aceptación
1. `[mecanico]` sobre un grafo de prueba, el impacto de una función devuelve exactamente los que la llaman (nivel 1) y
   los que llaman a esos (nivel 2), sin los vecinos salientes.
2. `[mecanico]` el tope de nodos corta el recorrido y lo dice (`recortado: true`).
3. `[mecanico]` las entradas que afectan al módulo de los archivos encontrados aparecen con su confianza.
4. `[mecanico]` un lector o contribuidor no llega a `/graphs/impact` (las mismas reglas que `/graphs/query`).
5. `[mecanico]` `graph_impact` por MCP devuelve lo mismo que la API del panel.
6. `[manual]` en el servidor real: buscar el impacto de un símbolo de un proyecto graficado (ASM o MV3) y comprobarlo
   contra el código.

## Alcance
- El recorrido entrante en `src/graph/query.ts`, las dos rutas de la API, la herramienta MCP y la página.

## Fuera de alcance
- Avisar cuando cambia el código que nombra una entrada: SC-2026-035 lo dejó para otra spec.
- Dibujar el grafo: la respuesta es una lista por niveles, legible y accesible.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Profundidad**: ¿hasta cuántos saltos? **Recomendación**: 3 como máximo; más allá, el resultado es casi todo el
   proyecto y no ayuda a decidir.
2. **Quién lo usa**: ¿también lectores y contribuidores? **Recomendación**: los mismos que hoy ven Grafos; si
   SC-2026-053 abre la consulta a otros roles, se decide ahí.
3. **El MCP**: ¿agregar `graph_impact` o que Claude Code use `graph_explain`? **Recomendación**: agregarlo; es el
   mismo recorrido y evita que el modelo recorra salto por salto.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (base_conocimiento\Auditoria del panel Base de conocimiento.pdf), pantalla «Grafos», página 2. Relacionadas:
  SC-2026-014 (asistente de grafos), SC-2026-035 (código cambiado, pendiente).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: implementada en `etapa-7` (sesión autónoma, con las 3 recomendaciones firmadas: hasta 3 saltos, los mismos
  roles que hoy ven Grafos, y una herramienta MCP propia).
  - `src/graph/query.ts`: `impactOf` recorre las aristas al revés desde el nodo pedido (los que lo llaman, lo importan…),
    por nivel hasta `depth`, cada nodo una vez y en el primer nivel en que aparece, nunca los salientes; corta en
    `budget` nodos y lo dice (`recortado`). La línea de cada uno es la de la arista (donde está la llamada) o la del
    nodo. `impactText` lo escribe para el agente.
  - `src/service/graph-queries.ts`: `graphImpact` (con el mismo control de acceso que `graph_query`) suma las entradas
    del proyecto que afectan a los módulos cuyas `rutas_codigo` contienen algún archivo del recorrido (por `afecta` o por
    ser del módulo), con su confianza, hasta 30. Un nombre que no coincide o es ambiguo vuelve con `mensaje`.
  - Rutas `POST /graphs/explain` y `POST /graphs/impact` (revisor o más en el panel, como `/graphs/query`); MCP
    `graph_impact` en kb-grafos (6 herramientas), con la misma respuesta.
  - Panel: pestaña «Impacto» de Grafos (también para el revisor) con proyecto, nodo y saltos, niveles agrupados por
    relación, el aviso de recortado y las entradas; la ficha de un módulo con `rutas_codigo` tiene «Impacto».
  - Pruebas: `test/graph-impact.test.ts` (criterios 1–4 sobre el grafo de prueba: `consultar()` ← `Conexión` ← `Server`
    y `rutas`; `Caché`, saliente, no aparece), `test/graph-mcp.test.ts` (criterio 5) y `test/web.test.ts`
    (SC-2026-065).
  - **Mutaciones**: 7/7 detectadas (`herramientas/mutaciones-sc065.json`). Dos se sacaron por equivalentes: el chequeo
    de que la arista entra al nodo (`edgesOf` solo da aristas que lo tocan, y las salientes ya se saltan) y el acceso al
    proyecto en las entradas (la carga del grafo ya lo exige). Dos sobrevivieron la primera vez y se agregaron los casos
    de los dos saltos pedidos y de un fix de otro módulo que no debe aparecer.

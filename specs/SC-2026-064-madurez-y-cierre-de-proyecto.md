---
id: SC-2026-064-madurez-y-cierre-de-proyecto
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 16
depende_de: [SC-2026-049, SC-2026-027]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/projects.ts (madurez, cierre)   # la madurez se calcula; el cierre cambia la etapa a «retirado»
  - kb-mcp/src/service/entries.ts                      # un proyecto retirado no recibe entradas nuevas
  - kb-mcp/src/http/admin/ (router, schemas)           # la madurez y los pasos del cierre
  - kb-mcp/web/pages/ (ProjectDetailPage y su pestaña nueva)
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-064 — Madurez y cierre guiado de un proyecto

## Problema
«Retirado» es solo una etiqueta: el servidor nunca lee la etapa del proyecto, así que retirarlo no cambia nada, y nada
dice qué tan documentado está un proyecto. La auditoría del 23/12 pide un nivel de madurez por proyecto y un cierre
guiado (página 2, «Proyectos»).

## Evidencia
- `policy/frontmatter.schema.json:71`: `estado_proyecto` es una lista de valores (activo, mantenimiento, retirado).
- `src/service/projects.ts:80`: el proyecto nace `activo`; en `src/` ningún código vuelve a leer la etapa (no aparece
  «retirado» fuera del esquema).
- `web/core/status.js:31`: en el panel, «Retirado» es una etiqueta. `web/components/organisms/ProjectForm.js:145-146`:
  el selector «Etapa» del alta está deshabilitado (SC-2026-049 guarda la etapa, sin efecto). `web/core/entries.js:56`:
  solo se cambia como un campo más de la ficha `PRY-`.
- El único efecto real es archivar (`policy/frontmatter.schema.json:23`): SC-2026-027
  (`specs/SC-2026-027-gestion-completa-de-proyectos-y-entradas.md:76-77`) archiva en vez de eliminar lo que tiene
  contenido, y volver de archivado es un cambio sensible (`src/service/entries.ts:1045-1057`).
- No hay ninguna noción de madurez en el servidor ni en el panel.

## Comportamiento esperado
- **Madurez**: la ficha del proyecto muestra una lista de comprobación calculada, sin datos nuevos: módulos con al
  menos una entrada verificada, decisiones vigentes, documentos, grafo de código construido, mapa de la base importado
  y entradas pendientes de verificar. Cada punto dice si se cumple y lleva a la lista que lo resuelve. El nivel es la
  cantidad de puntos cumplidos (de 0 a 6), sin nombres que haya que aprender.
- **Cierre guiado** (Proyecto → «Cerrar el proyecto», solo un administrador), en pasos que se ven antes de confirmar:
  1. lo que impide cerrarlo: propuestas abiertas y entradas en verificación del proyecto, con su enlace;
  2. el grafo deja de reconstruirse (sus repositorios salen del constructor);
  3. una nota de cierre obligatoria (motivo y quién lo reemplaza, si algo lo reemplaza), que queda en la ficha y en
     su historial.
  Al confirmar, la etapa pasa a `retirado` en un solo commit.
- **Efecto de «retirado»**: sus entradas se siguen leyendo y buscando, marcadas «de un proyecto retirado»; crear una
  entrada nueva en él se rechaza con la sugerencia de reabrirlo; Salud deja de contar sus pendientes como estancados.
- **Reabrir**: vuelve a `activo` con una propuesta aprobada, como sacar una entrada de archivado.

## Contrato
```yaml
- GET  /api/admin/projects/:codigo/madurez     # { puntos: [{ clave, cumple, total?, enlace }], nivel: 0..6 }
- GET  /api/admin/projects/:codigo/cierre      # { bloqueos: [...], pasos: [...] }: lo que impide cerrar y lo que hará
- POST /api/admin/projects/:codigo/cierre      # { nota } (20 caracteres o más); 409 PROJECT_HAS_PENDING si hay bloqueos
- MCP create_entry en un proyecto retirado: PROJECT_RETIRED con la sugerencia «pida reabrirlo»
- La ficha del proyecto: cierre { fecha, por, nota } cuando la etapa es retirado
```

## Criterios de aceptación
1. `[mecanico]` la madurez de un proyecto de prueba cuenta cada punto y su nivel cambia al verificar una entrada.
2. `[mecanico]` cerrar con propuestas abiertas o entradas en verificación responde 409 con la lista; sin ellas, la
   etapa pasa a `retirado` en un commit con la nota.
3. `[mecanico]` en un proyecto retirado, crear una entrada (panel y MCP) se rechaza con su sugerencia; leerlas y
   buscarlas sigue funcionando, con la marca.
4. `[mecanico]` el constructor deja de reconstruir los repositorios de un proyecto retirado.
5. `[mecanico]` reabrir pide una propuesta aprobada.
6. `[manual]` en el servidor real: ver la madurez de un proyecto y recorrer el cierre de uno de prueba.

## Alcance
- El cálculo de la madurez, el cierre con sus pasos, el efecto de «retirado» y la reapertura.

## Fuera de alcance
- Borrar un proyecto o sus entradas: sigue archivándose (SC-2026-027).
- Metas de madurez por proyecto o comparaciones entre proyectos: van con los indicadores (SC-2026-059).

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 4 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Qué mide la madurez**: ¿los seis puntos de arriba o una lista configurable? **Recomendación**: los seis fijos
   para empezar; se calculan con datos que ya existen y no piden mantener nada.
2. **«Mantenimiento»**: ¿tiene algún efecto? **Recomendación**: ninguno por ahora; solo se muestra. Si se quisiera
   limitar algo (por ejemplo, solo fixes), se agrega cuando haya un caso.
3. **Cerrar con pendientes**: ¿se permite forzarlo? **Recomendación**: no; lo pendiente se resuelve o se archiva
   antes, para que nada quede esperando en un proyecto que nadie mira.
4. **Reabrir**: ¿propuesta aprobada o lo hace un administrador directo? **Recomendación**: propuesta aprobada, como
   sacar una entrada de archivado (SC-2026-027): un proyecto retirado no vuelve sin que otra persona lo vea.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (base_conocimiento\Auditoria del panel Base de conocimiento.pdf), pantalla «Proyectos», página 2. Relacionadas:
  SC-2026-049 (guarda la etapa), SC-2026-027 (archivar).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: implementada en `etapa-7` (sesión autónoma, con las 4 recomendaciones firmadas: los seis puntos fijos,
  «mantenimiento» sin efecto, no se cierra con pendientes, y se reabre con una propuesta aprobada).
  - `src/service/project-lifecycle.ts`: `maturity` (revisor; módulos con una entrada verificada, por `modulo` o por
    `afecta`; decisiones aceptadas; documentos; grafos; tablas del mapa; nada pendiente de verificar), `closingPlan` y
    `closeProject` (administrador; bloquean las propuestas pendientes y las entradas del proyecto en verificación, sin la
    ficha misma; nota de 20 a 1000; la etapa y `cierre: { fecha, por, nota }` en un commit), `isRetired`,
    `retiredProjects` y `retiredMark`.
  - Efecto de «retirado»: `composeEntry` rechaza con `PROJECT_RETIRED` (409, sugerencia `proponer_reactivar`), lo que
    cubre el panel, el MCP y la propuesta de crear; la entrada y la búsqueda llevan `proyecto_retirado: true`; Salud no
    cuenta sus cambios estancados; `graphPlan` lo deja fuera del constructor.
  - Reabrir: la propuesta `reactivar` acepta la ficha de un proyecto retirado y, aprobada, vuelve la etapa a `activo` y
    quita `cierre` (queda en el historial). Cambiar `estado_proyecto` a mano hacia o desde `retirado` es
    `SENSITIVE_CHANGE`: retirar es el cierre guiado, volver es la propuesta.
  - Errores nuevos `PROJECT_RETIRED` y `PROJECT_HAS_PENDING` (409). El esquema de la ficha suma `cierre`.
  - Panel: «Madurez: N de 6» en la ficha del proyecto, con cada punto y su enlace; «Cerrar el proyecto» (administrador)
    con lo que lo impide, los pasos y la nota antes de confirmar; Consulta marca «De un proyecto retirado».
  - Pruebas: `test/project-lifecycle.test.ts` (criterios 1–5) y `test/web.test.ts` (SC-2026-064).
  - No probado mecánicamente: que Salud deje de contar como estancados los cambios de un proyecto retirado (pide un
    cambio abierto de más de 14 días con el reloj de prueba); el código es un filtro de una línea en `changeQueues`.
  - **Mutaciones**: 14/14 detectadas (`herramientas/mutaciones-sc064.json`).

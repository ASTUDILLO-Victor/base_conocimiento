---
id: SC-2026-018-cola-de-verificacion-por-clase
tipo: cambio
clase: funcion
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-01
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E4
horas: 14
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/knowledge/types.ts          # clases «conocimiento» y «catálogo»
  - kb-mcp/src/service/entries.ts          # cola y aceptación por grupo
  - kb-mcp/src/service/context.ts          # lo que no se verifica nace `no-verificable`
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/web/pages/VerificationPage.js
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-018 — La cola de verificación separa el conocimiento del catálogo, y el catálogo se acepta por grupo

## Problema
La cola muestra 639 pendientes, pero 620 son catálogo (opciones de menú y módulos cargados en tandas) y solo 19 son
conocimiento de tareas. Están mezcladas, ordenadas de la más nueva a la más vieja, y se resuelven de a una con un
botón en la fila: quien revisa no ve lo que importa y termina marcando sin abrir.

## Evidencia (verificada contra el código y el vault el 2026-11-27, vault en `75b34a9`; citas revisadas el 2026-12-01 sobre `c1d32fc`)
- Vault: 1.085 fichas verificables, 639 pendientes: 605 `opcion` (todas de MV3, del mismo autor, creadas el 12/11 en
  una tanda), 15 `modulo`, 13 `fix`, 5 `conocimiento`, 1 `funcionalidad`. El conocimiento de tareas de toda la base
  son 38 fichas (25 fix, 10 conocimiento, 3 funcionalidad).
- Historial del vault: 459 veredictos, todos de una persona; 430 se dieron en 13 ráfagas, con mediana de 3 segundos
  entre uno y otro. El revisor nombrado y el otro administrador: ninguno.
- `web/pages/VerificationPage.js:37-48,52`: una sola lista con los diez tipos; `:99-103,124-127`: un pedido y un
  commit por veredicto, con las demás filas en espera; `:131-132`: los dos botones están en la fila.
- `src/http/admin/router.ts:475-478`: no hay ruta que reciba varios veredictos.
- `src/vault/search-index.ts:238-242`: orden fijo, lo actualizado más reciente primero.
- `src/http/admin/schemas.ts:123-133` y `src/service/summaries.ts:15-27`: la lista no filtra por autor ni por
  antigüedad, y la fila no trae el autor; el servidor acepta `modulo` (`:127`), pero la cola no lo envía
  (`web/pages/VerificationPage.js:52-55`).
- `src/service/context.ts:284`: toda nota nace `pendiente`, también usuarios, índices y propuestas, que nadie
  verifica; `src/knowledge/views.ts:77` cuenta 659 pendientes y el panel 639.

## Comportamiento esperado
- Dos clases, definidas en un solo lugar: **conocimiento** (`fix`, `funcionalidad`, `decision`, `conocimiento`,
  `opcion-nueva`, `arquitectura`) y **catálogo** (`proyecto`, `modulo`, `opcion`, `documento`). Los demás tipos
  (`usuario`, `indice`, `propuesta`, `tabla`) nacen `no-verificable`; los que hoy están `pendiente` se corrigen en un
  solo commit al desplegar.
- «Verificación» abre en **Conocimiento**: las más antiguas primero; cada fila muestra título, tipo, proyecto, módulo,
  autor, estado y días en espera; filtros por proyecto, módulo, autor, tipo, estado y espera (más de 7, 14 o 30
  días). La fila no tiene botones de veredicto: se abre la entrada (SC-2026-019).
- La pestaña **Catálogo** agrupa por proyecto, módulo, autor y día de creación. Cada grupo muestra cuántas fichas
  tiene y una **muestra** al azar que elige el servidor (5 fichas, o el 5 % si el grupo pasa de 100, con tope de 20).
  «Aceptar el grupo» se habilita cuando quien revisa abrió todas las de la muestra; las que devolvió (SC-2026-019)
  quedan fuera. La aceptación escribe todas en **un commit**, con `verificado_por`, `fecha_verificacion` y
  `verificacion_grupo: true`.
- Las entradas `obsoleto` o `archivado` salen de la cola.
- Inicio y el menú muestran dos números: conocimiento por verificar y catálogo por aceptar.

## Contrato
```yaml
- GET /api/admin/verification/queue        # revisor
  consulta: clase=conocimiento|catalogo, project?, modulo?, autor?, tipo?, estado?, espera_min?, cursor?, limit?
  respuesta: { total, results: [{ id, titulo, tipo, proyecto, modulo?, autor, estado, creado, dias_en_espera, version }] }
- GET /api/admin/verification/groups?project=     # revisor; solo catálogo
  respuesta: { grupos: [{ grupo, proyecto, modulo?, autor, dia, total, muestra: [{ id, titulo }] }] }
- POST /api/admin/verification/groups/accept      # revisor
  cuerpo: { grupo, vistas: string[] }             # los ID de la muestra que se abrieron
  respuesta: { verificadas, omitidas: [{ id, motivo }], commit }
  errores: [400 INCOMPLETE_SAMPLE, 409 el grupo cambió desde que se leyó, 403]
- auditoría: `aceptar_grupo` con el grupo, el total y la muestra
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/verification-queue.test.ts` sale 0: la cola de conocimiento no trae catálogo y va
   de la más antigua a la más nueva; los filtros por autor, módulo y espera reducen el total; una entrada archivada
   no aparece.
2. `[mecanico]` la misma prueba: aceptar un grupo de 120 fichas hace **un** commit y deja las 120 con
   `verificacion_grupo: true`; sin toda la muestra en `vistas` responde 400 `INCOMPLETE_SAMPLE`; una ficha del grupo
   editada después de leerlo responde 409.
3. `[mecanico]` `node --test test/entries.test.ts` sale 0: un usuario, un índice y una propuesta nuevos nacen
   `no-verificable`.
4. `[mecanico]` `node --test test/web.test.ts` sale 0: la fila de conocimiento no ofrece veredicto; «Aceptar el
   grupo» está deshabilitado hasta abrir la muestra.
5. `[manual]` en el servidor real: el contador de conocimiento muestra 19 (±las del día) y el de catálogo el resto;
   aceptar el grupo de opciones de un módulo de MV3 deja un solo commit en el vault.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Clases, cola, grupos, aceptación, migración de los tipos que no se verifican, contadores, docs/04,
  `ciclo-del-conocimiento.md` y la vista de Obsidian.

## Fuera de alcance
- Qué se escribe al verificar una entrada de conocimiento y cómo se devuelve al autor: SC-2026-019.
- Que la búsqueda trate distinto lo verificado: SC-2026-021.
- Asignar revisores por proyecto: con tres personas que revisan, el filtro por proyecto alcanza.

## Para revisar
Firmada el 2026-12-01 («si»; las tres de curación juntas, 018, 019 y 021): se implementa con las recomendaciones de abajo, en
orden 018 → 019 → 021. La 018 pasa a `main` apenas esté verificada; la 019 y la 021 quedan en `etapa-7` hasta que el
panel esté en la red (SC-2026-017): desde la 019 nadie verifica lo propio, y hoy revisa una sola persona.

1. El pedido del 19/11 fue «verificar en masa». Aquí se cumple para el **catálogo** (97 % de la cola) y no para el
   conocimiento. **Recomendación**: mantenerlo así; un fix marcado sin abrir es peor que uno pendiente, porque la
   marca deja de decir algo.
2. ¿Tamaño de la muestra? **Recomendación**: 5 fichas, 5 % sobre 100, tope 20.
3. ¿Las opciones cargadas en masa deberían verificarse? **Alternativa**: que nazcan `no-verificable` como las tablas.
   **Recomendación**: aceptarlas por grupo; una opción mal atada a su módulo desorienta al agente.

## Trazas
- Revisión crítica del 2026-11-27 (frente de curación: números del vault e historial de veredictos).
- Pedido del usuario del 19/11 (`mejoras-pendientes.md` §7); ADR-018, ADR-020.
- Implementación (2026-12-01, en `kb-mcp-e7`, rama `etapa-7`, sobre `b51a223`):
  - `src/knowledge/types.ts`: `KNOWLEDGE_TYPES`, `CATALOG_TYPES`, `verificationClassOf` y `typesOfClass`, en un solo lugar;
    `baseFrontmatter` hace nacer `no-verificable` lo que no es de ninguna de las dos clases.
  - `src/service/verification-queue.ts` (nuevo): la cola por clase, los grupos con su muestra y `acceptGroup`
    (un commit con `verificacion_grupo: true` y el trailer `KB-Grupo`); `INCOMPLETE_SAMPLE` (400).
  - `src/service/sync.ts`: `settleUnverifiable` al arrancar el servidor.
  - `/status` con `conocimiento_por_verificar` y `catalogo_por_aceptar`; las vistas de Obsidian, en dos.
  - Panel: `VerificationPage` con las pestañas Conocimiento y Catálogo, los organismos
    `VerificationQueueTable`, `CatalogGroups` y `VerdictBox`, `web/core/verification.js`, Inicio y el menú con los
    dos números.
  - Documentación: docs/04 (la página y la API) y `ciclo-del-conocimiento.md`.
- Precisiones:
  1. **El veredicto de hoy pasa a la página de la entrada**: «Verificada» y «No verificable», para un revisor, en una
     entrada de la cola que espera uno. Sin eso, con 018 en `main` y 019 esperando a SC-2026-017, el conocimiento no
     se podría verificar desde el panel. SC-2026-019 lo reemplaza por sus tres veredictos con nota.
  2. Los días en espera se cuentan desde `creado`, que es también el orden de la cola (de la más antigua a la más
     nueva).
  3. La muestra se elige con un hash de las entradas del grupo y sus versiones: es la misma mientras el grupo no
     cambia (pedirla de nuevo no da una más fácil) y otra cuando cambia. Esa huella va en `grupo`, después de `#`,
     y por eso un grupo que cambió desde que se leyó responde 409.
  4. Una entrada del grupo con contenido sensible (restringida o con bandera de cumplimiento) queda afuera de la
     aceptación con su motivo, como hoy el veredicto individual; SC-2026-019 deja de tratar el veredicto como cambio
     sensible.
  5. La línea de auditoría de `aceptar_grupo` lleva la muestra en `ids` y el total, las verificadas y las omitidas en
     `counts`; la clave del grupo va en el trailer del commit.
  6. Lo que nadie verifica y estaba `pendiente` pasa a `no-verificable` una sola vez, al arrancar el servidor, en un
     commit del autor de las ediciones manuales (`KB-Operation: migracion`). Si falla, la consola lo dice y el
     servidor sirve igual; la CLI no lo hace.
  7. `/status` conserva `pendientes_de_verificacion` (ahora solo lo vigente: conocimiento más catálogo) y suma los dos
     números; los contadores por proyecto también cuentan solo lo vigente. La cola y los grupos traen `por_clase`
     para las pestañas, porque un revisor no lee `/status`.
  8. Las vistas de Obsidian se generan al crear el vault o un proyecto (`INDEX.md`, la nota IDX): las que ya existen
     conservan su vista única. Usan solo `and`: pendiente, vigente y ningún tipo de la otra clase.
  9. `verificacion_grupo` no se edita con `set_field`, y lo borran un veredicto individual o una reverificación.
- Verificación (2026-12-01, en un worktree aparte): mutaciones **23/23** (`herramientas/mutaciones-sc018.json`); batería
  completa (typecheck, lint y todas las pruebas con concurrencia 2) sobre 018 y `fix(auditoria)`: 612 de 614, y las
  dos que faltaban (OAuth y subidas, que leían la auditoría del mes real con un reloj fijo) pasan en sus archivos,
  14 de 14, sin cambios de código: **614 de 614**. Al correrla aparecieron, y se corrigieron, una prueba de salud que
  esperaba un índice `pendiente`, la prueba del kit que buscaba los botones de veredicto en la cola (la skill
  `/kb:qa` dice ahora dónde están: kit 0.9.1) y dos pruebas de SC-2026-016 que fallaban desde el 1 de diciembre
  porque la auditoría usaba dos relojes. Criterios 1 a 4 y 6 cumplidos; el 5 es manual, en el servidor real.
- Criterio 5 (manual), 2026-12-01, en el servidor real con `fbf47fd`: al arrancar, 21 notas que nadie verifica pasaron
  a `no-verificable` en un commit (`0b10fe8`, `KB-Operation: migracion`; las tres plantillas de Obsidian quedan
  como estaban). Inicio y el menú mostraron **22** de conocimiento por verificar (las 19 de la revisión más las 3
  del día) y **620** de catálogo por aceptar; la cola de conocimiento, de la más antigua a la más nueva, con autor
  y días en espera. El usuario aceptó seis grupos, cada uno en **un commit** con `KB-Grupo`: entre ellos, las 42
  opciones de `MOD-MV3-NOM` (`f06aa74`), las 35 de `MOD-MV3-INV` y las 5 de `MOD-MV3-NOTIF`, todas con
  `verificacion_grupo: true`. Dos detalles que vio se corrigieron después: la línea de la muestra sin espacio y las
  plantillas de un vault nuevo, que ponían `pendiente` a todo.
  - Para SC-2026-019: uno de los grupos aceptados (los 11 módulos de MV3) lo había cargado el mismo revisor. La
    regla de no verificar lo propio de la 019 habla del veredicto de una entrada; hay que decidir si también deja
    afuera lo propio al aceptar un grupo.

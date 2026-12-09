---
id: SC-2026-027-gestion-completa-de-proyectos-y-entradas
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-09
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E13
horas: 16
depende_de: [SC-2026-018, SC-2026-022]
repos: [kb-mcp]
modulos:
  - kb-mcp/web/pages/EntriesPage.js        # filtros que el servidor ya acepta, en la dirección
  - kb-mcp/web/pages/EntryDetailPage.js    # historial paginado, conflicto sin perder lo escrito, opciones del módulo
  - kb-mcp/web/pages/ProjectDetailPage.js  # historial paginado
  - kb-mcp/web/core/entries.js             # campos que hoy no se pueden agregar
  - kb-mcp/web/components/molecules/EntryPicker.js   # nuevo: elegir una entrada sin escribir su ID (de ReplacementPicker)
  - kb-mcp/src/service/entries.ts          # papelera, historial con desplazamiento, filtros
  - kb-mcp/src/service/proposals.ts        # no eliminar un proyecto o módulo con contenido
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-027 — Proyectos, módulos y entradas se gestionan completos desde el panel

## Problema
El panel crea cosas que después no deja completar ni deshacer: campos que solo se pueden poner al crear, entradas
eliminadas que el servidor sabe restaurar pero ninguna pantalla muestra, una ficha de proyecto que se puede eliminar
dejando huérfano todo lo suyo, y una lista de entradas que no usa los filtros que el servidor ya tiene.

## Evidencia (verificada contra el código el 2026-11-27 y de nuevo contra `etapa-7` = `643d621` el 2026-12-09)
- `web/core/entries.js:171-180` (`OPTIONAL`): «Editar campos» ofrece lo que la nota ya tiene y una lista corta; quedan
  fuera `rama_principal` (proyecto y módulo), `repositorio` del módulo, `responsables` (proyecto, módulo y opción),
  `decisores` (decisión) y `responsable` (fix, funcionalidad y opción nueva), todos en
  `policy/frontmatter.schema.json`. `web/components/organisms/FieldsForm.js:28,119`: los enlaces solo se desmarcan;
  «Agregar una relación» sirve solo para `afecta`, `relacionados`, `reemplaza` y `tablas`, y pide el ID escrito.
- `src/service/entries.ts:1043` (`restoreDeletedEntry`) y `src/vault/git.ts:240` (`deletedPaths`): el servidor
  restaura una entrada eliminada; ninguna pantalla ni ruta lista lo eliminado.
- `src/service/proposals.ts:499-509`: aprobar «Eliminar» sobre la ficha de un proyecto o de un módulo borra solo esa
  nota. Desde SC-2026-022 la propuesta avisa cuántas entradas enlazan a ella (`:403`), pero no lo impide.
- `src/http/admin/schemas.ts:139-150`: la lista acepta `modulo`, `estado` y `actualizado_desde`, y la búsqueda además
  `tags` (`:182`); `web/pages/EntriesPage.js:43-56` no envía ninguno, y los filtros viven en memoria, no en la
  dirección.
- `src/service/entries.ts:301` y `src/vault/search-index.ts:273`: el filtro «Pendientes» de Entradas compara
  `verificacion` en cualquier tipo y también en lo archivado; la cola (`src/service/verification-queue.ts:85-106`)
  cuenta solo tipos verificables, activos, más lo reportado.
- `src/knowledge/views.ts:34-49` y `web/components/organisms/EntryBody.js:9-10`: las opciones de un módulo son una
  vista de Obsidian que el panel muestra como texto; no se listan en ninguna pantalla.
- `web/pages/EntryDetailPage.js:71,151` y `web/pages/ProjectDetailPage.js:37,59`: el historial trae 30 commits, sin
  paginar; `src/http/admin/schemas.ts:192-198` y `src/vault/git.ts:204` no tienen desplazamiento.
- `web/components/organisms/EntryForm.js:158-173,249-262`: los ID de `afecta`, `relacionados` y `opcion` se escriben
  a mano.
- `web/pages/EntryDetailPage.js:84-88` y `web/hooks/useDraft.js:5`: ante un conflicto de versión el panel pide
  cancelar y rehacer; el borrador vive en memoria y se pierde al recargar.
- Ya resuelto en otras specs, fuera de esta: «Mover» a otro módulo se propone desde la página de la entrada
  (`web/core/proposals.js:227-261`); los repositorios del proyecto se editan en «Editar campos» con la validación de
  SC-2026-015 (`src/service/entries.ts:860-866`) y el asistente de grafos los agrega (SC-2026-014).

## Comportamiento esperado
- **Editar campos** ofrece todos los campos que el esquema permite para ese tipo, estén o no en la nota: además de los
  de hoy, `rama_principal`, `repositorio` del módulo (se elige entre los repositorios del proyecto), `responsables`,
  `decisores` y `responsable`. Los campos que enlazan entradas o personas se completan con un buscador
  (`EntryPicker`, generalizado del `ReplacementPicker` de SC-2026-022), no escribiendo el ID; lo mismo `afecta`,
  `relacionados` y `opcion` al crear una entrada.
- **Opciones del módulo**: la página de un módulo tiene la pestaña «Opciones», con cada opción, su estado, su
  verificación y cuántas entradas la nombran.
- **Papelera**: Entradas → «Eliminadas» lista lo eliminado (ID, título, tipo, quién, cuándo y el motivo de la
  propuesta que lo eliminó), en páginas. La ven los revisores; «Restaurar» lo usa el administrador, como hoy.
- Eliminar un proyecto o un módulo que todavía tiene módulos, entradas o documentos se rechaza al proponerlo y al
  aprobarlo (409 `NOT_EMPTY`), y el panel no lo ofrece: se archiva.
- **Entradas** filtra además por módulo, estado, etiqueta y fecha de actualización, permite excluir un tipo y elegir
  el orden (actualizadas, creadas o por título); los filtros van en la dirección de la página, que se puede copiar.
  «Pendientes» cuenta lo mismo que la cola de verificación (SC-2026-018): tipos verificables, activos, más lo
  reportado.
- **Historial** paginado, con «Ver más», hasta el primer commit de la entrada o del proyecto.
- **Conflicto de versión**: el panel conserva lo escrito, muestra qué cambió el otro y ofrece «Aplicar lo mío sobre la
  versión nueva» cuando lo de cada uno toca campos o secciones distintos; si chocan, muestra las dos versiones lado a
  lado de lo que choca y la persona decide.
- **El borrador sobrevive a una recarga**: se guarda en el navegador solo mientras la pestaña está abierta
  (`sessionStorage`), aparte para cada usuario, con la versión sobre la que se escribió; se borra al guardar, al
  cancelar y al salir. Si al volver la entrada cambió, se trata como un conflicto.

## Contrato
```yaml
- GET /api/admin/entries                                   # + tags, orden (actualizado | creado | titulo)
    # verificacion=pendiente: la misma selección que la cola (tipos verificables, activas, más lo reportado)
- GET /api/admin/entries/search                            # ya acepta modulo, estado y tags
- GET /api/admin/entries/deleted?project=&limit=&cursor=   # revisor
  respuesta: { total?, results: [{ id, titulo, tipo, proyecto, eliminada_por, eliminada_en, commit, propuesta?, motivo? }], next_cursor? }
- POST /api/admin/entries/:id/restore                      # administrador (ya existe)
- GET /api/admin/entries/:id/history?limit=&cursor=        # + next_cursor
- GET /api/admin/projects/:code/history?limit=&cursor=     # + next_cursor
- GET /api/admin/projects/:code/modules/:id/options        # revisor
  respuesta: { results: [{ id, titulo, estado, verificacion, nombrada_por }] }
- errores: [409 NOT_EMPTY al proponer o aprobar la eliminación de un proyecto o módulo con contenido]
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/entries.test.ts` sale 0: una entrada eliminada aparece en la lista con quién, cuándo
   y el motivo, y se restaura con su adjunto; el historial entrega el commit 31 en la segunda página; «Pendientes»
   cuenta lo mismo que la cola.
2. `[mecanico]` `node --test test/proposals.test.ts` sale 0: eliminar un proyecto con un módulo responde 409
   `NOT_EMPTY`, al proponerlo y al aprobarlo.
3. `[mecanico]` `node --test test/web.test.ts` sale 0: «Editar campos» de un módulo ofrece `repositorio` (entre los
   del proyecto) y `rama_principal`; Entradas envía `modulo`, `estado`, `tags`, `actualizado_desde` y `orden` y los
   deja en la dirección; ante `VERSION_CONFLICT` el texto escrito sigue en el formulario y se ofrece «Aplicar lo mío»
   cuando no choca.
4. `[manual]` en el servidor real: agregar `rama_principal: development` a un proyecto de V2 desde el panel
   (hoy se hace en el archivo).
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- Campos, buscador de entradas, opciones del módulo, papelera, guardia de eliminación, filtros, historial,
  conflicto y borrador, docs/04, guía 2.

## Fuera de alcance
- Cambiar el código de un proyecto o de un módulo: es parte de todos los ID; no se cambia.
- Mover una entrada a **otro proyecto**: cambia su ID; se crea de nuevo y se retira la anterior (SC-2026-022).
- Dejar una entrada **sin módulo**: «Mover» la lleva a otro módulo; sin módulo no se ofrece.
- Una pestaña «Repositorios» del proyecto: ya se editan en «Editar campos» y en el asistente de grafos.
- Edición en masa de entradas.
- Mostrar con formato el cuerpo de las notas (las vistas de Obsidian incluidas): SC-2026-028.

## Para revisar
Firmada el 2026-12-09 («si»): se implementa con las recomendaciones de abajo, ya volcadas en «Comportamiento
esperado», y sin lo que ya hicieron SC-2026-014, 015 y 022. Queda en la rama `etapa-7`.

1. ¿La papelera para revisores o solo administradores? **Recomendación**: la ven los revisores; restaura el
   administrador, como hoy.
2. ¿«Aplicar lo mío sobre la versión nueva» o siempre rehacer? **Recomendación**: aplicarlo cuando lo de cada uno toca
   campos o secciones distintos; en otro caso, mostrar las dos versiones lado a lado.
3. ¿Dónde vive el borrador? **Recomendación**: en `sessionStorage`, por usuario y con su versión: sobrevive a una
   recarga y no queda en una máquina compartida al cerrar la pestaña.

## Trazas
- Revisión crítica del 2026-11-27 (frente del panel de Gestión, hallazgos 3, 6, 7, 9, 11, 12, 13 y 17).
- ADR-008 (concurrencia optimista), ADR-016, ADR-022; SC-2026-012 (las fichas de V2 sin `rama_principal`).
- Implementada el 2026-12-09 en `etapa-7` (`da7b3f5` servidor, `4285925` panel, `e422f34` docs/04 y guía 2).
  Precisiones respecto del texto firmado:
  1. **El criterio 1 del historial se prueba con páginas de 2 sobre 5 commits**, no de 30 sobre 32: el camino es el
     mismo (`git log --skip`, un commit de más para saber si hay otra página), y 31 commits tardaban 90 s por el
     servicio y 68 s directo en git en esta máquina. El panel pide 30 por página.
  2. **La papelera se pagina por commits que eliminaron entradas, no por entradas**: `limit` cuenta commits (20 por
     omisión, hasta 50), una página puede traer menos filas (o ninguna) si lo que eliminaron sus commits ya volvió, y
     no hay `total`. Lo eliminado dos veces aparece una, en la página de su última baja. El motivo sale de la sección
     «Motivo» de la propuesta aprobada que lo eliminó; lo borrado fuera de una propuesta (en Obsidian) sale sin motivo.
     No se listan usuarios, propuestas ni índices.
  3. **«Pendientes» es la selección de la cola también por MCP**: la fachada le pasa a `list_entries` la de
     `verification-queue.ts` (`pendingEntries`), así que `verificacion: pendiente` trae los tipos verificables,
     activos, más el conocimiento reportado (SC-2026-034), en `list_entries` y en el panel.
  4. `orden: creado` ordena por día (el campo `creado` es una fecha): lo creado el mismo día va por ID.
  5. **`get_entry` de un proyecto o un módulo trae `contiene`** (también por MCP): con eso el panel no ofrece
     «Eliminar». `NOT_EMPTY` (409, sugerencia `archivar_en_vez_de_eliminar`) se aplica al proponer y otra vez al
     aprobar. Cuenta todo lo que tiene, en cualquier estado, documentos incluidos; el índice generado del proyecto no.
  6. **Personas**: `responsables` y `decisores` son listas de enlaces; `responsable`, un enlace solo (tipo `link`,
     nuevo), y `desconocido` se lee como nadie. El buscador de personas busca entre los usuarios (`tipo=usuario`):
     un revisor que no ve todos los proyectos no los encuentra, porque las fichas de usuario no son de ningún
     proyecto (anotado en «Limitaciones» de docs/04). En el alta no se ofrecen: se eligen después, en «Editar campos».
  7. **«Agregar un enlace» reemplaza a «Agregar una relación»**: ya no se escribe un ID. Las relaciones siguen
     yendo como `add_relation`; las personas, como `set_field`. `ReplacementPicker` (SC-2026-022) usa ahora
     `EntryPicker`.
  8. **Filtros**: «Todos menos este tipo» manda la lista de los demás tipos; con texto, la búsqueda aplica módulo,
     estado y etiqueta, pero no fecha, orden ni verificación (como antes). La dirección se escribe con
     `history.replaceState` (sin un paso más en el historial del navegador) y, al abrir, los filtros de la dirección
     mandan sobre los recordados.
  9. Las opciones van en una pestaña «Opciones» de la página del módulo; la cuenta de «la nombran» no incluye índices
     ni propuestas.
  10. **Conflicto**: ante `VERSION_CONFLICT` la página lee la versión actual y compara campo por campo (sin
      `actualizado` ni `actualizado_por`) y sección por sección (por su nombre sin tildes ni mayúsculas). «Aplicar lo
      mío» manda las mismas operaciones con la versión nueva; si otro guardó de nuevo, se recalcula. Vale para
      «Editar campos» y «Editar secciones», no para las propuestas. Que el texto siga en el formulario es por
      construcción (la página ya no recarga la entrada ante el conflicto); las pruebas cubren la comparación, el
      aviso y el borrador.
  11. **Borrador**: todos los formularios con borrador lo guardan en `sessionStorage` (también el alta de una
      entrada), por usuario y solo si difiere del comienzo del formulario. Lo escrito sobre otra versión no se fusiona:
      la página lo avisa, deja verlo como texto y descartarlo («se trata como un conflicto» queda así porque no se
      guarda la versión de partida para comparar).
  12. Servidor: `deletedPaths` devuelve además autor, fecha y asunto de cada commit, y `log` acepta `skip`.
  13. **Hallazgo al verificar**: con `--diff-filter=D`, git cuenta `--skip` sobre otros commits que `-n`, y la misma
      baja volvía en varias páginas (la prueba lo vio corriendo el archivo entero, no sola). La papelera lee las
      páginas anteriores y las deja fuera en el servicio (`011e1b5`); el historial sí usa `--skip`, porque allí git
      limita por ruta y las dos opciones cuentan lo mismo. La prueba recorre las páginas con un tope y corta en la
      primera fila repetida (`f50190a`).
- Verificación (criterios 1, 2, 3 y 5): mutaciones 43/43 (`herramientas/mutaciones-sc027.json`, sobre `f50190a`; las
  dos primeras pasadas encontraron dos pruebas flojas y el `--skip` de la precisión 13). La primera batería, del
  2026-12-09, se cortó por falta de memoria en la máquina, con 434 pruebas pasadas antes del corte. En ella fallaron
  la prueba HTTP de esta spec (un título de módulo repetido con otra prueba del archivo; se arregló en `e30d676`) y
  las de MySQL. Esa vez se atribuyó la falla a MySQL apagado porque se miró el 3306 local, pero `KB_TEST_MYSQL` apunta
  a otro equipo de la red, que en la repetición respondió. **Batería repetida** el mismo día sobre `e60cb38`, con
  MySQL: 700/700 y tipos en 0. El lint marcó un único error, el formato de la prueba HTTP de esta spec, corregido en
  `f39d977` (lint en 0). Falta el criterio 4 (manual, en el servidor real, con esta spec en `main`) y el paso a
  `main`, que espera a SC-2026-017 en la red.

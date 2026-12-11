---
id: SC-2026-030-mapa-de-la-base-de-datos-en-el-panel
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-11
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E16
horas: 12
depende_de: [SC-2026-016]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/schema-map.ts       # resumen, lista de tablas y simulación con lo que se conserva
  - kb-mcp/src/service/indicators.ts       # tablas_con_descripcion, reservado para esta spec
  - kb-mcp/src/http/admin/router.ts        # ver, simular e importar
  - kb-mcp/web/pages/ProjectDatabaseTab.js # nuevo: Proyecto → Base de datos
  - kb-mcp/web/pages/ProjectDetailPage.js
  - kb-mcp/web/core/entry-filters.js       # Entradas, por omisión, sin las tablas
cumplimiento:
  datos_personales: false       # el mapa lleva estructura (tablas y columnas), no datos
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-030 — El mapa de la base de datos se ve, se completa y se importa desde el panel

## Problema
El mapa de la base de datos (933 tablas en BVG) es casi la mitad de la base de conocimiento y el panel no lo muestra:
no hay pestaña en el proyecto, las tablas aparecen mezcladas en Entradas y se importa solo con un comando. Las 933
fichas nacieron con «Descripción _Pendiente._» y no hay una pantalla para saber cuántas faltan ni cuáles importan.

## Evidencia (verificada contra el código y el vault el 2026-11-27 y de nuevo contra `etapa-7` = `664b3fa` el 2026-12-11)
- `src/service/entries.ts:432,476-481`: `get_project` ya trae `mapa_bd` (`esquema`, `tablas`, `generado_en`);
  `web/pages/ProjectDetailPage.js:30-38`: las pestañas son Ficha, Módulos, Documentos, Historial, Grafos y Contratos.
- `src/cli/kb.ts:500-514`: `importSchema` solo se llama desde `kb bd importar`; `src/service/schema-map.ts:34-91`: el
  servicio ya simula (`dryRun`), reemplaza el esquema de referencia, deja obsoletas las tablas que la base ya no tiene
  y queda en la auditoría como `importar_bd` con sus cuentas.
- `src/knowledge/tables.ts:9-24`: la importación reescribe los campos generados y las secciones Columnas, Índices y
  Relaciones (los comentarios de las columnas salen de la base y viven ahí); «Descripción» y «Notas» son de las
  personas y se conservan. `src/service/entries.ts:896-904`: editar una parte generada se rechaza.
- `src/vault/search-index.ts:20-29`: la búsqueda ya baja las tablas sin descripción (SC-2026-021); Entradas con
  «Todos» las lista igual.
- `src/service/indicators.ts:231`: el indicador `tablas_con_descripcion` está reservado para esta spec, sin datos.
- `src/cli/kb.ts:77-85,413`: `kb bd extraer` se conecta a la base de desarrollo con la contraseña en
  `KB_BD_PASSWORD`.
- Vault, el 2026-12-11: 933 fichas `tabla`, todas de BVG; prácticamente todas con «Descripción _Pendiente._»; 4
  entradas nombran tablas, con 12 enlaces.
- `mejoras-pendientes.md` §3: el mapa de MV3 espera un usuario de solo lectura del DBA.

## Comportamiento esperado
- **Proyecto → Base de datos** (revisor): esquema de referencia, fecha de la extracción, cuántas tablas hay y cuántas
  tienen descripción («12 de 933»), y una lista con filtro por nombre, por prefijo (`vts_`, `ptv_`…) y por «sin
  descripción». La lista pone primero las tablas que alguna entrada nombra, con cuántas la nombran, y después el
  resto por nombre. Cada fila abre la tabla.
- La página de una tabla muestra sus columnas, claves, índices y relaciones como las trae la base (solo lectura: un
  comentario de columna se cambia en la base y llega con la próxima importación), y su «Descripción» y sus «Notas» se
  editan con el `PATCH /entries/:id` de siempre: bloqueo optimista, autor en el commit y auditoría.
- **Importar** (administrador): se sube el archivo de modelo que produce `kb bd extraer`. El servidor muestra la
  **simulación** (tablas nuevas, cambiadas y que quedan obsoletas, y cuántas descripciones escritas a mano se
  conservan) y, al confirmar, importa en un commit. Importar pide la sesión confirmada con el segundo factor, como las
  otras operaciones de alto riesgo (SC-2026-016): reescribe cientos de notas de una vez. «Reemplazar el esquema de
  referencia» es una opción del mismo formulario.
- Una importación nunca pisa una descripción escrita por una persona.
- Entradas, por omisión, lista todo menos las tablas; el tipo `tabla` se sigue pidiendo a mano. Las herramientas por
  MCP no cambian.
- El indicador `tablas_con_descripcion` cuenta, por proyecto, las tablas con descripción sobre el total.
- Un proyecto sin mapa muestra cómo obtener el archivo de modelo y a quién pedir el acceso.

## Contrato
```yaml
- GET  /api/admin/projects/:code/database                 # revisor
  respuesta: { esquema, extraido_en, tablas, con_descripcion, nombradas }   # sin mapa: tablas 0
- GET  /api/admin/projects/:code/database/tables?q=&prefijo=&sin_descripcion=&limit=&cursor=   # revisor
  respuesta: { total, prefijos: [{ prefijo, tablas }], tablas: [{ id, nombre, clase, prefijo, columnas, descripcion, nombrada_por }], next_cursor? }
- PATCH /api/admin/entries/:id                            # ya existe: «Descripción» y «Notas» de una tabla
- POST /api/admin/projects/:code/database/import?simular=1&reemplazar_esquema=   # administrador; cuerpo: el archivo de modelo
  respuesta: el resumen de la importación, con descripciones_conservadas
- POST /api/admin/projects/:code/database/import?reemplazar_esquema=             # administrador, sesión confirmada
  respuesta: el mismo resumen y { commit }
- auditoría: `importar_bd` (canal `panel`, también la simulación)
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/schema-map.test.ts` sale 0: la simulación no escribe nada y coincide con lo que
   después hace la importación; una descripción escrita a mano sobrevive a una importación que cambia las columnas de
   esa tabla y se cuenta entre las conservadas.
2. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: un revisor ve el resumen y la lista, filtra por prefijo y
   por «sin descripción», edita una descripción y recibe 403 al importar; el administrador simula y después importa
   el archivo subido.
3. `[mecanico]` `node --test test/web.test.ts` sale 0: el proyecto tiene la pestaña «Base de datos» y Entradas no pide
   el tipo `tabla` por omisión.
4. `[mecanico]` la prueba de los indicadores sale 0: `tablas_con_descripcion` cuenta las tablas descritas.
5. `[manual]` en el servidor real: BVG muestra sus 933 tablas y se completa la descripción de una desde el panel.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Pestaña, lista con filtros, simulación e importación por archivo, Entradas sin tablas por omisión, el indicador,
  ADR-024 anotado, docs/04 y la guía 2.

## Fuera de alcance
- **Extraer el esquema desde el panel**: el servidor tendría que recibir una credencial de una base de desarrollo y
  alcanzarla por red. Se sigue extrayendo con `kb bd extraer` en la máquina de quien tiene el acceso; el archivo que
  produce es lo que se sube.
- Editar los comentarios de las columnas en el panel: son de la base, y la importación los reescribe.
- Datos de las tablas: el mapa lleva solo estructura.
- Generar descripciones con un modelo.

## Para revisar
Firmada el 2026-12-11 («si»): se implementa con las recomendaciones de abajo, ya volcadas en «Comportamiento
esperado» y en el contrato. Queda en la rama `etapa-7`.

1. **Quinta excepción a «todo desde la web»**: la extracción. **Recomendación**: subir el archivo que produce
   `kb bd extraer`; el servidor no recibe credenciales de otra base. Evaluar extraer desde el panel cuando el DBA
   entregue usuarios de solo lectura.
2. ¿Se editan los comentarios de las columnas? **Recomendación**: no; son de la base y la importación los reescribe.
   Se editan «Descripción» y «Notas», con el `PATCH /entries/:id` que ya existe.
3. ¿Quién completa 933 descripciones? **Recomendación**: nadie, de una vez; la lista pone primero las tablas que una
   entrada nombra, y el indicador `tablas_con_descripcion` sigue el avance.
4. ¿Entradas sin tablas? **Recomendación**: por omisión, todo menos las tablas; el tipo `tabla`, a mano. MCP no
   cambia.
5. ¿Importar es de alto riesgo? **Recomendación**: sí, con la sesión confirmada; la simulación dice además cuántas
   descripciones escritas a mano se conservan.
6. Horas: de 14 a 12; la simulación, la importación y la edición ya existen.

## Trazas
- Revisión crítica del 2026-11-27 (frente del panel de Gestión, hallazgo 4; inventario consola ↔ panel, filas 14 y
  15; frente de planes, pedido P5).
- ADR-024 (mapa de la base de datos), `mejoras-pendientes.md` §3.
- Implementada el 2026-12-11 en `etapa-7` (`9bc09dc` servidor, `a51e961` panel, `ef1328b` docs/04, guía 2 y ADR-024,
  `0cf76f9` pruebas). Precisiones respecto del texto firmado:
  1. **La pestaña es del revisor, y por eso también la página del proyecto**: `#/proyectos/:codigo` pasa a `revisor`
     (la lista de Proyectos sigue siendo del administrador). El revisor llega desde la entrada del proyecto («Abrir el
     proyecto») y no ve Grafos, Contratos, «Editar la ficha», «Nuevo módulo» ni «Registrar documento». La API ya le
     daba todo lo que la página muestra.
  2. **El criterio 1 quedó en `schema-import.test.ts`**: `schema-map.test.ts` prueba la extracción, y la importación
     se probaba ya en el otro archivo.
  3. **«Descripción» y «Notas» se escriben en la página de la tabla**, con el editor de secciones de Entradas y su
     vista previa (SC-2026-028): la pestaña lista, y cada fila abre la tabla.
  4. **El resumen dice `generado_en`, no `extraido_en`**: cada ficha de tabla guarda el día de la extracción que la
     cambió con ese nombre, como `mapa_bd`.
  5. **Una tabla «nombrada»** cuenta las entradas que la enlazan y no son otras tablas: las claves foráneas enlazan
     tablas entre sí. Una tabla obsoleta o archivada no cuenta en el resumen, la lista ni el indicador. Una tabla
     «descrita» sigue una sola regla (`isDescribed`) en la búsqueda, la pestaña, la importación y el indicador.
  6. **Importar desde el panel** lee el archivo después de comprobar el rol (un revisor recibe 403, no un error del
     archivo), y un archivo que no es un modelo responde 400 con lo que falla. `descripciones_conservadas` cuenta, de
     las notas que la importación reescribe, las que tienen una descripción escrita a mano.
  7. **La sesión confirmada** se pide solo para importar desde el panel con cambios: ni la simulación, ni una
     importación sin cambios, ni la consola la piden. El envío de archivos del panel (`upload`) ganó el reintento con
     el código del segundo factor que ya tenían las demás solicitudes.
  8. **Entradas**: el servidor acepta `excluir_tipo` en la lista y en la búsqueda, y el panel manda `tabla` cuando no
     se elige un tipo; «Todos, también las tablas» es una opción más del filtro.
  9. **El indicador** pasa de «sin dato» a `{ descritas, tablas }`.
  10. **Lo que prueban las pruebas y lo que no**: el servicio, la API, las direcciones y los componentes del panel
      tienen prueba propia; el formulario de importar (sus botones, la simulación antes de importar y el reintento con
      el código del segundo factor en `upload`) queda para el criterio 5, manual.
- Verificación (criterios 1, 2, 3, 4 y 6): mutaciones **35/35** (`herramientas/mutaciones-sc030.json`, sobre
  `0cf76f9`, en primer plano por tramos: `mutar.mjs` ganó `KB_MUTAR_DESDE`, `KB_MUTAR_FILAS` y `KB_MUTAR_SEGUNDOS`,
  que se detiene entre filas y nunca con una mutación aplicada). La fila de la sesión confirmada no contó la primera
  vez: su prueba, sola, no tenía el proyecto que crea la anterior; con las dos, murió. Antes de correrlas, `0cf76f9`
  reforzó tres pruebas para que el orden de la lista, las tablas obsoletas y el esquema que se reemplaza por HTTP
  tuvieran quién las detectara. Tipos y lint en 0. **Batería 720/720** sobre `0cf76f9`, archivo por archivo, sin
  ninguna falla. Falta el criterio 5 (manual, en el servidor real, con esta spec en `main`) y el paso a `main`, que
  espera a SC-2026-017 en la red.

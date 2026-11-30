---
id: SC-2026-038-defectos-encontrados-en-la-revision
tipo: cambio
clase: bug
estado: verificada
nivel: bajo
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-11-30
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E24
horas: 6
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/graph/json-file.ts          # el renombrado reintenta en Windows
  - kb-mcp/web/pages/ProjectContractsTab.js
  - kb-mcp/web/pages/DashboardPage.js
  - kb-mcp/web/pages/EntriesPage.js
  - kb-mcp/docs/04-panel-administracion.md
  - kb-mcp/web/core/graphs.js              # (agregado al implementar) `createPreviewer`: quien pide la vista previa
  - kb-mcp/web/components/organisms/DashboardGraphs.js, EntryResults.js   # (agregados al implementar) lo que se prueba sin navegador
  - kb-mcp/web/styles/components.css       # (agregado al implementar) las filas atenuadas mientras carga
  - kb-mcp/test/json-file.test.ts          # nuevo
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-038 — Defectos encontrados en la revisión: una escritura que falla en Windows y cuatro detalles del panel

## Problema
Al correr la batería completa durante la revisión falló una prueba, dos veces y también sola: guardar la
configuración de los grafos puede terminar en `EPERM` en Windows. El mismo código escribe el estado del constructor
y las credenciales de GitLab. La revisión del panel encontró además cuatro defectos chicos que no entran en ninguna
otra spec.

## Evidencia (verificada el 2026-11-27, código en `8fb971f`)
- Batería del 2026-11-27 (`node --test --test-concurrency=4 "test/*.test.ts"`, 49 minutos): 549 de 550; falla «el constructor cambia solo los
  valores dados; sin ninguno se rechaza; dos cambios a la vez no se pisan» (`test/graph-config.test.ts:247`) con
  `EPERM: operation not permitted, rename '…\grafos\config.json.<id>.tmp' -> '…\grafos\config.json'`. Repetida sola,
  falla igual. `npm run typecheck` y `npm run lint` salen 0.
- `src/graph/json-file.ts:52-62`: `#write` escribe un temporal y lo renombra sobre el archivo, sin reintento. En
  Windows el renombrado falla si otro proceso tiene abierto el destino (un lector, el antivirus, el respaldo).
- `src/graph/config.ts:162`, `src/graph/builder-state.ts:198`, `src/graph/credentials.ts:62`,
  `src/builder/state.ts:75` y `src/service/graph-wizard.ts:47` (citas revisadas el 2026-11-30 sobre `97fa200`, la
  rama de SC-2026-014): los cinco archivos usan esa clase; el estado del constructor se escribe cada minuto.
- Sondeo del 2026-11-30 en esta máquina (Windows 11, Node 24.18): con el destino abierto para lectura por otro
  descriptor, `rename` falla con `EPERM`; una apertura exclusiva hace fallar además la lectura con `EBUSY`. La prueba
  de la línea 247 lanza tres cambios a la vez: cada uno lee el archivo mientras otro lo renombra.
- `web/pages/ProjectContractsTab.js:75,85`: «Reintentar» de la vista previa llama a `config.reload`, pero el efecto
  que pide la vista previa no depende de la configuración: no la vuelve a pedir.
- `web/pages/DashboardPage.js:48,108`: si `/graphs` falla, Inicio no muestra el error; las fichas de grafos
  desaparecen sin aviso.
- `web/pages/EntriesPage.js:184-201`: al cambiar un filtro, la tabla sigue mostrando las filas del filtro anterior
  sin indicar que está cargando.
- `docs/04-panel-administracion.md:191-192` dice que el estado viene preseleccionado al crear una entrada;
  `web/core/new-entry.js:39,103` no preselecciona.

## Comportamiento esperado
- `JsonFile` reintenta el renombrado ante `EPERM`, `EBUSY` y `EACCES`: hasta 10 intentos con espera creciente (de 10
  a 500 ms, unos 2 segundos en total). Si aun así falla, el error dice qué archivo y que otro proceso lo tiene
  abierto, y el temporal se borra. La lectura reintenta igual ante los mismos errores.
- En Contratos, «Reintentar» vuelve a pedir la vista previa.
- Inicio muestra el error de `/graphs` y de `/graphs/builder` con su «Reintentar», como ya hace con el estado.
- En Entradas, al cambiar un filtro la tabla se atenúa y anuncia «Cargando» hasta que llega la respuesta.
- `docs/04-panel-administracion.md` dice lo que hace el formulario: el estado se elige, no viene puesto.

## Criterios de aceptación
1. `[mecanico]` `node --test test/json-file.test.ts` sale 0: con el destino abierto por otro descriptor durante 300
   ms, la escritura termina bien; con el destino bloqueado todo el tiempo, falla con el mensaje nuevo y no deja
   ningún `.tmp`.
2. `[mecanico]` `node --test test/graph-config.test.ts` sale 0 **veinte veces seguidas** con
   `--test-concurrency=4` y la batería completa corriendo al lado.
3. `[mecanico]` `node --test test/web.test.ts` sale 0: «Reintentar» en Contratos vuelve a llamar a
   `/graphs/contracts/preview`; Inicio muestra el error de `/graphs`; Entradas marca la tabla como ocupada mientras
   carga.
4. `[mecanico]` `node --test test/texts.test.ts` sale 0.
5. `[mecanico]` `npm run check` sale 0 en la primera corrida, sin repetir pruebas sueltas.

## Alcance
- Reintento en `JsonFile` (lectura y escritura), los tres arreglos del panel y la línea de docs/04.

## Fuera de alcance
- Las pruebas que caen por tiempo cuando la máquina está cargada (`open-users`, «Detener»): son de la batería, no del
  producto; conviene una spec propia que les quite las esperas fijas.
- Los demás defectos del panel: cada uno está en su spec (restaurar un documento, SC-2026-029; «Quitar segundo
  factor» sobre uno mismo, SC-2026-026; campos que no se pueden agregar, SC-2026-027).

## Para revisar
1. La batería dio 550/550 esta mañana y hoy a la tarde falló esta prueba: es un defecto que depende del momento, y
   en el servidor real se vería como un «Guardar» que a veces responde con error. **Recomendación**: arreglarlo junto
   con SC-2026-037, antes que las specs grandes.
2. El criterio 5 pide que `npm run check` pase a la primera. Hoy «sale 0» se consigue repitiendo sueltas las que
   caen. **Recomendación**: mantener el criterio; una batería que hay que interpretar deja de avisar.

## Trazas
- Revisión crítica del 2026-11-27: batería completa corrida en `kb-mcp` (`8fb971f`) mientras el servidor real y el
  constructor seguían en marcha; la prueba se repitió sola para descartar la carga.
- Frente del panel de Gestión, hallazgos menores 15, 16 y 18.
- **Verificada el 2026-11-30** sobre `c9d80ec` (rama `etapa-7`), con el servidor real y su constructor en marcha:
  criterio 1, `test/json-file.test.ts` 6 de 6 (con el código anterior fallan 3: `EPERM` al renombrar y `EBUSY` al
  leer); criterio 2, `test/graph-config.test.ts` 20 de 20 seguidas con `--test-concurrency=4` mientras corría la
  batería completa; criterios 3 y 4, dentro de la batería; criterio 5, tipos y lint en 0 y 580 de 580 pruebas en la
  primera corrida de ese commit, sin repetir ninguna suelta (38 minutos). La batería se corrió con
  `node --test --test-concurrency=2 "test/*.test.ts"` en lugar del `npm test` sin límite, porque la máquina tenía
  4 GB libres.

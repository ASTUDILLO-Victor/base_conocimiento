---
id: SC-2026-013-constructor-por-repositorio
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-11-30
programa: Etapa 6 replanteada — grafos de código (ampliación del 2026-11-27, uso real con V2)
paso: R13
horas: 14
depende_de: [SC-2026-010, SC-2026-011]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/builder/builder.ts           # cola continua por repositorio en lugar de ciclos
  - kb-mcp/src/builder/graphify.ts          # duración de cada etapa
  - kb-mcp/src/builder/ipc.ts               # estado parcial: trabajos en curso
  - kb-mcp/src/graph/builder-state.ts       # en_curso, etapas, duración estimada
  - kb-mcp/src/graph/config.ts              # constructor.pesados, constructor.ventana, proyectos.<PRY>.revision
  - kb-mcp/src/service/graph-builder.ts     # pedido de un proyecto entero
  - kb-mcp/src/service/graph-panel.ts       # «sin latido» con latido vivo
  - kb-mcp/src/http/admin/router.ts         # POST /api/admin/graphs/builder/requests (proyecto)
  - kb-mcp/web/components/organisms/BuilderStatus.js   # en curso, cola, carriles
  - kb-mcp/web/pages/ProjectGraphsTab.js    # «Actualizar el proyecto», revisión del proyecto
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-013 — El constructor trabaja por repositorio: cola continua, latido vivo y balance de carga

## Problema
Con los grafos de Murano V2 en el servidor real (2026-11-27) aparecieron cuatro problemas del constructor:

1. **Un trabajo largo frena a todos.** El constructor trabaja por ciclos y cada ciclo espera a que terminen todos sus
   trabajos. Mientras ASM se construía de cero (45 min), ningún repositorio de MV3 se revisó. Cada cambio de `front`
   (10 a 13 min) frena igual la revisión de los demás, y un «Reconstruir ahora» del panel espera a que termine el ciclo
   en curso.
2. **El latido llega tarde.** El constructor informa su estado recién al terminar el ciclo: al encenderlo, el primer
   latido tardó 11 min. Si un trabajo dura más de una hora, el panel marca «sin latido» aunque el constructor esté
   trabajando.
3. **No se puede pedir «este proyecto».** El panel reconstruye un repositorio por vez. No hay forma de actualizar un
   proyecto entero ni de dejar un proyecto «solo a pedido». El webhook (SC-2026-005), que pediría solo el repositorio
   que recibió un push, espera a TI.
4. **No hay balance de carga.** Un único `paralelo` (4) para todo: no distingue un repositorio pesado (ASM, 45 min) de
   uno liviano (gateway, 31 s). Las construcciones de cero de V2 compiten con las actualizaciones de MV3 en horario de
   trabajo. Además, `front` se actualiza casi tan lento como se construye de cero (649 s contra 687 s), y no está medido
   en qué etapa se va el tiempo.

## Evidencia (verificada contra el código y el servidor real el 2026-11-27)
- `src/builder/builder.ts:121-129`: `tick` corre un ciclo cuando toca revisar (`intervaloMinutos`) o el panel pidió
  algo; `loop` (`:132-147`) espera ese ciclo entero antes del próximo minuto.
- `src/builder/builder.ts:150-197`: el ciclo reparte los repositorios en `pool` (`:65-76`, límite `paralelo`), espera
  a todos, rearma los contratos de los proyectos tocados y recién ahí llama a `report` (latido, trabajos, credenciales).
- `src/service/graph-panel.ts:26-28`: «sin latido» se marca pasados `max(60, 3 × intervaloMinutos)` minutos.
- `kb-servidor/grafos/config.json`: `constructor = { intervaloMinutos: 5, paralelo: 4, reconstruirCadaDias: 7,
  horaReconstruccion: 2 }`. La máquina tiene 14 núcleos.
- `constructor.log` del 2026-11-27 (horas UTC): encendido a las 14:26:27 y primer latido a las 14:37:40, después de
  reconstruir `front` en 649,4 s. ASM de cero de 14:38 a 15:23 (2704,6 s), sin ninguna línea de MV3 en el medio.
  `front` de nuevo en 762,9 s y en 564,5 s. Cada revisión sin cambios tarda de 3 a 7 s por repositorio.
- `src/builder/graphify.ts:12`: tope de 2 h por construcción. `:36-38`: `extract --code-only --force` de cero y
  `update --force` en las demás.
- graphify 0.9.57 (`graphify/watch.py:1314-1334`): `update <ruta>` sin lista de archivos vuelve a extraer todo el
  repositorio. `--force` solo deja escribir un grafo con menos nodos (`watch.py:1151`); el comentario de `cache.py:198`
  dice que además saltea la caché, pero `watch.py` no lo pasa. Hay que medirlo.
- El panel pide la reconstrucción de un repositorio (`web/pages/ProjectGraphsTab.js:53`, `onRebuild`). No hay pedido
  por proyecto.

## Comportamiento esperado
- **Cola continua por repositorio, sin ciclos.** Cada minuto, el constructor encola los repositorios que toca revisar
  (cada uno con su propio reloj: `intervaloMinutos` desde su última revisión) y los que pidió el panel. Los
  trabajadores toman de la cola apenas se liberan. Un trabajo largo ocupa un trabajador, no el constructor entero. Un
  repositorio nunca está dos veces en la cola ni en dos trabajadores a la vez.
- **Contratos por proyecto.** Los contratos de un proyecto se rearman cuando termina su último trabajo pendiente, no al
  final de un ciclo global.
- **Latido vivo.** El constructor informa su estado al arrancar, al terminar cada trabajo y, mientras haya trabajos
  corriendo, al menos una vez por minuto, con qué construye y desde cuándo. El panel muestra, por ejemplo,
  «construyendo ASM desde hace 23 min (la última vez tardó 45)». «Sin latido» se marca solo si pasan 3 min sin ningún
  aviso.
- **Actualizar lo que uno pide.**
  - «Actualizar ahora» por repositorio, como hoy.
  - Nuevo: «Actualizar el proyecto», que pide todos sus repositorios activos.
  - Los pedidos van al frente de la cola.
  - Cada proyecto elige su revisión: «cada N min» (por omisión, la del constructor) o «solo a pedido».
  - Cuando TI habilite el webhook (SC-2026-005), un push pide solo ese repositorio.
- **Balance de carga.**
  - **Dos carriles.** Un trabajo es *pesado* si su última construcción tardó más de `umbralPesadoMinutos` (por
    omisión 10) o si no tiene historial. A lo sumo `pesados` trabajadores (por omisión 1) corren trabajos pesados a la
    vez. Los demás quedan para los livianos, así que una construcción de V2 nunca ocupa todos los trabajadores y MV3
    sigue al día.
  - **Orden de la cola.** Primero los pedidos del panel; después lo que cambió en GitLab, por orden de llegada; al
    final las reconstrucciones de cero programadas.
  - **Ventana para lo pesado de cero.** Las reconstrucciones de cero programadas que sean pesadas (la semanal y la que
    dispara una versión nueva de graphify) esperan la ventana nocturna (`ventana`, por omisión de 20:00 a 06:00 hora
    local). Un pedido del panel no espera.
  - **Duración estimada.** Cada repositorio muestra en el panel cuánto tardó su última construcción; con eso se decide
    el carril.
- **Medir antes de optimizar graphify.** Cada trabajo registra cuánto tardó cada etapa: git, extracción de graphify
  (incluye la agrupación) y lectura, compactación y guardado del lado del servidor. Si la actualización de `front` se
  va en la extracción, se prueba `update` sin `--force` (el servidor ya frena con su propia guarda `GRAPH_SHRUNK`) y se
  anota el resultado aquí. Si no mejora, se anota y queda así: no se toca graphify.

## Criterios de aceptación
1. `[mecanico]` `node --test test/builder.test.ts` sale 0. Con un graphify falso que tarda 2 min en el repositorio A,
   un pedido del repositorio B hecho después termina antes que A, y el estado que llega al servidor mientras A corre
   lo lista en `en_curso` con su hora de inicio.
2. `[mecanico]` Mismo archivo: con `pesados: 1`, dos trabajos pesados en la cola y uno liviano, nunca corren los dos
   pesados a la vez y el liviano no espera a ninguno. Un repositorio no entra dos veces a la cola.
3. `[mecanico]` Mismo archivo: los contratos de un proyecto se rearman una sola vez, al terminar su último trabajo
   pendiente. Los de otro proyecto no se tocan.
4. `[mecanico]` `node --test test/admin-api.test.ts test/graph-panel.test.ts` sale 0. `POST
   /api/admin/graphs/builder/requests` con `{ proyecto }` encola todos sus repositorios activos y queda auditado
   (`pedir_reconstruccion`). «Solo a pedido» saca al proyecto de la revisión periódica. «Sin latido» se marca a los
   3 min sin aviso con un trabajo en curso, y no antes.
5. `[mecanico]` `npm run check` sale 0.
6. `[manual]` En el servidor real, con ERP construyéndose de cero, un commit nuevo en un repositorio de MV3 aparece en
   su grafo en 10 min o menos. El panel muestra «construyendo ERP desde hace … min» y nunca «sin latido». Se anotan
   aquí las duraciones por etapa de `front` y de ASM.

## Alcance
- Cola por repositorio, carriles, ventana nocturna, latido vivo, pedido por proyecto, revisión por proyecto,
  duración por etapa, el panel (Sistema → Grafos y Proyecto → Grafos), README y docs/04.

## Contrato
```yaml
- grafos/config.json → constructor:
    paralelo: 4                      # sin cambios: trabajadores en total
    pesados: 1                       # nuevo: cuántos pueden correr trabajos pesados a la vez
    umbralPesadoMinutos: 10          # nuevo
    ventana: { desde: "20:00", hasta: "06:00" }   # nuevo: solo para reconstrucciones de cero programadas
- grafos/config.json → proyectos.<PRY>.revision: { modo: periodica | a_pedido, minutos?: n }   # nuevo; por omisión periodica
- estado del constructor (IPC y estado.json):
    en_curso: [{ proyecto, repo, desde, carril, estimado_ms? }]     # nuevo
    trabajos[].etapas: { git_ms, graphify_ms, servidor_ms }         # nuevo
    cola: [{ proyecto, repo, motivo: pedido | cambio | programada, desde }]   # nuevo
- POST /api/admin/graphs/builder/requests { proyecto, repo? }   # repo ausente → todo el proyecto
# Una configuración guardada antes sigue valiendo igual: las claves nuevas tienen valor por omisión.
```

## Fuera de alcance
- El webhook (SC-2026-005), que sigue esperando a TI.
- Cambiar graphify o su agrupación; solo se mide y, si conviene, se quita `--force` de `update`.
- Más de un constructor o constructores en otras máquinas.

## Para revisar (contestado el 2026-11-27)
El usuario firmó las cuatro recomendaciones tal como están («si las firmo»).

1. ¿Revisión periódica o solo a pedido? **Recomendación: periódica por omisión.** Revisar cuesta 3 a 7 s por
   repositorio y no construye si nada cambió. Cada proyecto puede pasar a «solo a pedido».
2. ¿Cuántos trabajadores para lo pesado? **Recomendación: 1 de 4.** Con 14 núcleos se puede subir `paralelo` a 6 y
   `pesados` a 2 de noche, pero primero conviene medir con 1.
3. ¿Ventana nocturna para lo pesado de cero? **Recomendación: sí, de 20:00 a 06:00.** Un pedido del panel la saltea.
4. ¿Cuándo es pesado un trabajo? **Recomendación: si su última construcción pasó de 10 min, o si no tiene historial**
   (prudente: la primera de un repositorio grande no tapa a MV3).

## Trazas
- SC-2026-010, criterio 5 (2026-11-27): el latido espera al fin del ciclo. Esta spec lo resuelve.
- SC-2026-012, criterio 4 (2026-11-27): ASM de cero en 45 min sin revisar MV3.
- Pedido del usuario (2026-11-27): «la actualización de grafos primero debe ser solo por el repo que estoy mandando o
  el proyecto, no por todo» y «debemos ver el balance de las cargas».
- Implementación (2026-11-27, en el worktree `kb-mcp-sc013`):
  - `src/builder/builder.ts`, reescrito como cola continua. `tick`, `cycle`, `loop`, `pollSoon` y `mirrorOf` conservan
    su firma, así que la CLI (`--una-vez`), el modo gestionado y las pruebas de antes no cambian. `#schedule` encola lo
    que toca por el reloj de cada repositorio (los minutos de `revision`, o `intervaloMinutos`) y lo que pidió el panel.
    `#dispatch` reparte en orden (pedido, cambio, revisión, programada) respetando `paralelo`, el carril pesado y los
    proyectos con los contratos en curso. Cada trabajo mira GitLab (`#look`) y, si hay que construir, sigue en su lugar
    o, con el carril pesado lleno, vuelve a la cola (`#build` después). Un pedido se atiende una vez: el constructor
    recuerda cuándo empezó el trabajo que lo atendió y lo compara con `pedido_en`. Los contratos de un proyecto se
    rearman cuando no le queda nada en la cola ni corriendo, y mientras se rearman sus repositorios esperan. El informe
    sale cada minuto, también sin trabajos, y 2 s después de que termina uno (los que terminan juntos van en el
    mismo), con `en_curso`, `cola` y las `etapas` de cada trabajo; si falla, sus trabajos van en el siguiente.
  - `src/builder/state.ts`: por repositorio, `graphify` (con cuál se construyó de cero), `ultimo_ms` (cuánto tardó su
    última construcción) y `reintentar_en` en lugar de `esperar_hasta`. `ciclos` y `esperar_hasta` se leen y se
    descartan, y a un repositorio construido de cero antes se le anota el graphify que tenía entonces el constructor.
  - Servidor: `pesados`, `umbralPesadoMinutos` y `ventana` en `constructor`; `revision` por proyecto, que se conserva
    si el cuerpo no la trae (así Contratos y el formulario de repositorios no la pierden); el plan con `pedido`,
    `pedido_en` y `revision`; `requestRebuild` con `modo` (gana el más fuerte); `reportBuilderStatus` guarda `en_curso`
    y `cola`; `SILENCE_MINUTES = 3`. El estado de cada grafo sale de lo que informa el constructor: `construyendo` si lo
    construye, `en_cola` con un pedido o con su construcción esperando el carril, con `en_curso` y
    `ultima_construccion_ms`.
  - Panel: «Actualizar» y «Reconstruir de cero» en cada grafo, «Actualizar el proyecto», «Cuándo se revisa» en el
    formulario de repositorios, el informe del constructor con lo que construye y lo que espera y por qué, y «Cómo
    trabaja» (`BuilderSettingsForm`) en Sistema → Grafos.
  - Documentación: README, docs/04 y contratos-mcp.
- Precisiones:
  1. No hay ruta nueva. `POST /api/admin/graphs/rebuild` ya aceptaba un proyecto entero y ahora suma `modo`; la
     auditoría sigue siendo `reconstruir_grafos` (la spec decía `pedir_reconstruccion`).
  2. Las pruebas de los criterios 1–3 están en `test/builder-queue.test.ts`, nueva, con un servidor falso.
     `test/builder.test.ts` pasa sin cambios. En lugar de una espera de 2 min, el graphify falso espera una «puerta» que
     la prueba abre cuando termina de comprobar (`GRAPHIFY_FALSO_PUERTAS`): con una espera fija, la batería entera la
     hacía fallar por tiempo.
  3. Un repositorio construido antes de esta spec, sin `ultimo_ms`, cuenta como liviano hasta su próxima construcción,
     que lo mide. Si contara como «sin historial», todo MV3 quedaría en el carril pesado al desplegar.
  4. Por la regla firmada, las primeras construcciones de un proyecto nuevo cuentan como pesadas y van de a
     `pesados`. `test/builder-supervisor.test.ts` («Encender») pone `pesados: 4` para seguir construyendo sus dos
     repositorios a la vez: esa prueba es del proceso, no de los carriles. «Encender» y «Detener» limpian lo que dejan
     aunque fallen, para no arrastrar a la prueba siguiente.
  5. En graphify 0.9.57, `update --force` solo deja escribir un grafo con menos nodos (`watch.py:1151`). No se cambió
     hasta tener las etapas medidas en el servidor real (criterio 6).
  6. El formulario del panel no acepta `pesados` mayor que `paralelo`. El servidor sí lo acepta, y el constructor usa
     el menor de los dos.
  7. `front` tardó de 9 a 13 min el 2026-11-27. Con `umbralPesadoMinutos` en 10, a veces contaría como pesado y
     esperaría detrás de un V2. Se recomendó al usuario subirlo a 20 desde el panel; lo decide él.
- Criterios 1–5 (2026-11-27): builder-queue 5/5, builder 8/8 sin cambios, builder-plan, graph-panel y builder-gitlab
  15/15, web 58/58 (una prueba nueva), admin-api, graph-config y builder-supervisor en verde; tipos y lint limpios.
  Mutaciones 29/29 (`herramientas/mutaciones-sc013.json`), y 11/11 al repetir las de las dos pruebas de la cola que se
  cambiaron. El primer `npm run check` (concurrencia 4) dio 546/550: «un trabajo largo», por la espera fija, y tres
  del modo gestionado, por el punto 4. Con esos arreglos, **550/550**. Falta el **criterio 6** (manual, en el servidor
  real: con ERP construyéndose de cero, un commit de MV3 llega a su grafo en 10 min o menos, sin «sin latido», y las
  etapas de `front` y ASM).
- Criterio 6, primera parte (2026-11-27, servidor real con `6eb3451`, reiniciado por el usuario a las 21:02 UTC): el
  constructor arrancó solo y su primer latido llegó a los 23 s, con `en_curso`. Mientras **CASAV se construía de cero**
  (21:07–21:32 UTC, 1545 s, carril pesado; ERP quedó «solo a pedido» por decisión del usuario, así que el caso se probó
  con CASAV), los 11 repositorios de MV3 y ASM se revisaron **cada 5 min sin faltar uno** (55 revisiones de MV3, cinco por
  repositorio), el **mayor intervalo del latido fue de 75 s** y nunca pasó de 3 min, y el estado mostró CASAV como
  `{ fase: construir, carril: pesado, de_cero: true }`. Etapas de CASAV: git 76,5 s, graphify 1465,2 s, servidor 3,3 s.
  Falta ver un commit de MV3 llegar a su grafo durante una construcción de V2 (en esa media hora no hubo commits) y
  las etapas de `front` y ASM, que se anotan con su próxima construcción.
- Criterio 6, segunda parte (2026-11-30, servidor real todavía con `6eb3451`): mientras **CASAV se actualizaba** con su
  commit `2eff719` (de 17:15:48 a 18:01:35 UTC, 2747,3 s: git 40,0 s, graphify 2703,5 s, servidor 3,9 s; carril
  pesado), **llegó un commit a MV3/archivo**: la revisión de las 17:26:44 todavía veía `97a2f50` y la siguiente
  construyó `9e5f389`, que quedó en su grafo a las 17:32:22 (72,8 s: git 4,4 s, graphify 68,4 s). Del commit visible en
  GitLab a su grafo pasaron **menos de 6 min**, dentro de los 10, sin esperar a CASAV. Precisiones: (1) fue durante una
  actualización de CASAV y no con ERP de cero, que seguía «solo a pedido»; el carril y el reparto son los mismos. (2) La
  actualización se fue casi entera en graphify (98 %), porque `update` vuelve a extraer todo (ver Evidencia), y tardó
  más que la construcción de cero del 27/11 (graphify 2703,5 s contra 1465,2 s); en parte de ese lapso el mismo equipo
  corría la batería completa de pruebas (580, sobre `c9d80ec`, después de las 17:44 UTC). Falta anotar las etapas de
  `front` y ASM, que no se reconstruyeron desde el 27/11.
- Criterio 6, tercera parte (2026-11-30, servidor real con `06326cf`): **con ERP construyéndose de cero** (19:41 a
  20:39 UTC, 3511 s, carril pesado), MV3 se revisó 11 veces (los 11 repositorios, cada 5 a 6 min, sin commits nuevos) y
  **el mayor intervalo del latido fue de 116 s**: nunca llegó a 3 min. Durante BVG de cero (18:46 a 19:41 UTC), 94 s.
  Con la segunda parte, del criterio 6 solo faltan las etapas de `front` y ASM.

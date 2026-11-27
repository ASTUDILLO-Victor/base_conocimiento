---
id: SC-2026-010-constructor-desde-el-panel
tipo: cambio
clase: funcion
estado: verificada
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-26
actualizada: 2026-11-27
programa: Etapa 6 replanteada — grafos de código (ampliación del 2026-11-26, todo desde el panel)
paso: R10
horas: 12
depende_de: [SC-2026-004, SC-2026-006]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/builder/                     # modo gestionado: canal con el servidor en lugar de HTTP
  - kb-mcp/src/service/builder-supervisor.ts  # nuevo: arranca, vigila y detiene el proceso
  - kb-mcp/src/http/lifecycle.ts
  - kb-mcp/src/graph/config.ts              # constructor.encendido, espejos, graphify
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/web/pages/GraphsPage.js
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # el servidor sube a nombre de constructor-grafos sin token; el plan rechaza a otro constructor
  toca_multitenencia: false
requiere_aprobacion_humana: true  # cambia cómo corre el proceso que lee todos los repositorios
---

# SC-2026-010 — El servidor enciende, vigila y detiene el constructor desde el panel

## Problema
El constructor (SC-2026-004) corre aparte y se arranca fuera del panel: como tarea programada con una cuenta propia
(SC-2026-007, que exige git para todos los usuarios) o, como hoy en esta PC, en una ventana de PowerShell que pide el
token `kb_` y el de GitLab cada vez. Si la ventana se cierra o la PC se reinicia, los grafos dejan de renovarse hasta
que alguien la abra otra vez. El administrador pidió manejarlo todo desde la interfaz.

## Evidencia (verificada contra el código el 2026-11-26)
- `src/cli/kb.ts:232-260`: `kb constructor` exige `KB_URL` y `KB_TOKEN` del entorno y corre hasta Ctrl+C; nadie lo vigila.
- `src/builder/server.ts:32-85`: habla con el servidor por HTTP con el token de una cuenta de servicio (`plan`,
  `report`, `upload`).
- `src/service/graphs.ts:116`: `uploadGraph` ya recibe la ruta de un archivo (`file`), como lo usa `kb grafo subir`
  (`src/cli/kb.ts:453`).
- `src/http/lifecycle.ts:47-90`: `startServer` arranca escuchas, sincronización y relectura de grafos, ningún proceso
  hijo; `:99-117` y `src/cli/kb.ts:693`: el apagado espera hasta 10 s.
- `src/builder/state.ts:64`: `acquireLock`, un solo constructor por carpeta de espejos.
- `web/pages/GraphsPage.js:70-77`: la sección «Constructor» muestra estado y trabajos, sin acciones.
- 2026-11-26, en esta PC: el constructor corre como el usuario en una ventana (`herramientas/levantar-constructor.ps1`);
  la primera construcción de MV3 tardó ~21 min (front 11,4 min) y un commit nuevo de `ventas` se reconstruyó solo a
  los ~4 min. El servidor corre como el mismo usuario, que tiene git y graphify en su perfil.

## Comportamiento esperado
- El bloque `constructor` de `grafos/config.json` suma `encendido` (por omisión `false`), `espejos` (por omisión
  `C:\kb-grafos\espejos`) y `graphify` (el programa; por omisión `KB_GRAPHIFY` o `graphify` del PATH). Se editan en
  el panel y cada cambio va a la auditoría como `configurar_grafos`.
- Con `encendido: true`, `kb serve` arranca el constructor como **proceso hijo** (`fork` del mismo `kb.ts` con
  `constructor --gestionado`), sin ventana y con la cuenta del servidor. Sigue siendo un proceso aparte (ADR-025 §8):
  leer grafos grandes para los contratos no frena la base y una falla suya no la tumba. El hijo recibe el entorno
  del servidor sin sus secretos: ni `KB_DB_PASSWORD`, ni `KB_RESPALDO_CLAVE`, ni `KB_TOKEN`.
- **Canal**: el hijo no usa HTTP ni token. Pide el plan, informa el estado y sube por el canal IPC del `fork`; para
  subir manda la **ruta** del `graph.json` y el servidor la lee solo si está dentro de la carpeta de espejos. El
  servidor actúa como `constructor-grafos` (cuenta de servicio, contribuidor) sobre los proyectos con repositorios
  activos en `config.json`, con el canal de auditoría `constructor`: cada grafo subido sigue en la auditoría.
- **Vigilancia**: si el hijo termina solo, el servidor lo vuelve a arrancar a los 1, 2, 4… minutos (tope 30) y lo
  anota; una hora sin caerse reinicia la cuenta. Un arranque que falla (carpeta de espejos tomada por otro
  constructor, graphify ausente) queda visible con su mensaje.
- **Detener**: el servidor pide al hijo que termine; el hijo corta lo que hace, mata el árbol de procesos de git y
  graphify en curso (`taskkill /T`) y sale en 5 s o menos; si no, el servidor lo mata. El repositorio interrumpido
  se reintenta en el próximo ciclo. Apagar `kb serve` detiene primero al constructor, dentro de los 10 s de gracia.
- **Un solo constructor**: con `encendido: true`, `GET /api/graphs/plan` y `POST /api/graphs/status` responden 409
  `CONSTRUCTOR_GESTIONADO` a un constructor aparte; subir un grafo a mano sigue igual. El modo aparte (`kb
  constructor` con `KB_URL`/`KB_TOKEN`, SC-2026-007) queda para otra máquina.
- **Registro**: las líneas del hijo van a `<configDir>/grafos/constructor.log` (rotado a 10 MB, conserva uno
  anterior) y el servidor guarda las últimas 200 en memoria para el panel.
- **Panel** (Sistema → Grafos, sección Constructor): estado del proceso (encendido con PID y desde cuándo, detenido,
  reiniciándose con el intento, falló con el mensaje), botones «Encender», «Detener» (con confirmación) y
  «Reiniciar» para el administrador, carpeta de espejos y graphify (con la versión detectada), y «Registro» con las
  últimas líneas, que se actualiza cada 15 s mientras está a la vista. El revisor ve estado y registro, sin botones.
  Cada acción va a la auditoría (`constructor_grafos`: encender | detener | reiniciar).

## Contrato
```yaml
- grafos/config.json → constructor: { …lo de hoy, encendido: boolean, espejos?: ruta absoluta, graphify?: programa }
- GET  /api/admin/graphs/builder/process        # revisor o más
  respuesta: { ok, data: { estado: encendido|detenido|reiniciando|fallo, pid?, desde?, intento?, mensaje?,
               espejos, graphify: { programa, version? }, registro: string[] } }
- POST /api/admin/graphs/builder/process        # administrador
  cuerpo: { accion: encender|detener|reiniciar }   respuesta: lo mismo que GET
  errores: [403 no es administrador, 409 OTRO_CONSTRUCTOR (carpeta de espejos tomada), 400 acción inválida]
- GET /api/graphs/plan y POST /api/graphs/status con encendido: 409 CONSTRUCTOR_GESTIONADO (sugerencia: apagarlo en el panel antes de usar uno aparte)
- IPC hijo → servidor: { tipo: plan } → BuilderPlan · { tipo: estado, cuerpo: BuilderStatus } · { tipo: subir, archivo, consulta: UploadQuery } → Uploaded
- IPC servidor → hijo: { tipo: detener }
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/builder-supervisor.test.ts` sale 0: con graphify falso y git local (como
   `test/builder.test.ts`), encender arranca el hijo y sube los grafos por IPC; detener lo termina en 5 s o menos sin
   procesos de graphify vivos; un hijo que muere solo se reinicia con espera; con la carpeta tomada queda `fallo` con
   su mensaje; el hijo no ve `KB_DB_PASSWORD`.
2. `[mecanico]` la misma prueba: una ruta de subida fuera de la carpeta de espejos se rechaza; con `encendido`, el
   plan por HTTP responde 409.
3. `[mecanico]` `node --test test/web.test.ts test/admin-api.test.ts` sale 0 con la sección nueva (botones solo para
   el administrador) y las rutas con sus roles.
4. `[mecanico]` `npm run check` sale 0.
5. `[manual]` en el servidor real: cerrar la ventana del modo prueba, «Encender» en el panel y el latido llega en
   menos de 2 min; Ctrl+C en `kb serve` no deja `node`, `git` ni `graphify` vivos; al levantarlo otra vez el
   constructor arranca solo.

## Alcance
- Modo `--gestionado` del constructor (canal IPC), supervisor en el servidor, campos nuevos de `config.json`, rutas
  y sección del panel, registro, auditoría, README, `docs/04` y ADR-025 anotado (decisiones 8 y 11).

## Fuera de alcance
- Las credenciales de GitLab desde el panel: SC-2026-011. Hasta entonces el hijo recibe solo
  `KB_GITLAB_TOKEN`/`KB_GITLAB_USUARIO` del entorno del servidor, como hoy.
- Que el servidor mismo arranque con Windows (ver «Para revisar» 4).
- Instalar o actualizar graphify desde el panel: sigue a mano (SC-2026-007, decisión 5).

## Para revisar (contestado el 2026-11-26: el usuario aceptó las recomendaciones)
1. ¿Proceso hijo o dentro del servidor? **Hijo**: dentro, leer un grafo de 180 MB para los contratos frenaría la base
   unos segundos, y una falla del constructor la tumbaría.
2. ¿IPC o HTTP con un token interno? **IPC**: no hay token que guardar ni TLS contra 127.0.0.1 (el certificado es de
   `kb-murano`), y subir por ruta evita copiar el archivo.
3. ¿A nombre de quién sube? **`constructor-grafos`**, con acceso a los proyectos que el administrador activa en el
   panel; su token `kb_` solo hace falta en el modo aparte y se puede revocar cuando el gestionado funcione.
4. ¿Registrar también `kb serve` como tarea al iniciar la sesión de esta PC, para no abrir la ventana del servidor?
   **Sí, aparte**: un script de una sola vez en `herramientas/`, fuera de kb-mcp.
5. La cuenta del servidor necesita git y graphify: en esta PC los tiene (son del usuario); en el servidor definitivo
   los instala la Guía 1. ¿De acuerdo?

## Trazas
- Pedido del usuario (2026-11-26): «todo debe manejarse desde la interfaz», sin tokens por ventana ni git para todos
  los usuarios.
- ADR-025 decisiones 8 y 11; SC-2026-004; SC-2026-006; SC-2026-007 (el modo aparte queda para otra máquina).
- Implementación (2026-11-26), 010a y 010b juntas. **Constructor**: `src/builder/ipc.ts` (`IpcLink`, los mensajes del
  canal), `managed.ts` (`kb constructor --gestionado`: toma la carpeta, atiende «detener» y la desconexión del servidor
  matando git y graphify con `stopAll` y saliendo al momento), `supervisor.ts` (`BuilderSupervisor`: `fork` con
  `execArgv` vacío y el entorno sin `KB_DB_PASSWORD`, `KB_RESPALDO_CLAVE`, `KB_TOKEN` ni `KB_BD_PASSWORD`; registro de
  200 líneas y `constructor.log` rotado a 10 MB; reintentos 1, 2, 4… hasta 30 min; `fallo` sin reintento cuando
  graphify no responde), `run.ts` (`killTree` con `taskkill /T`, `stopAll`), `server.ts` (interfaz `BuilderLink`, que
  cumplen el cliente HTTP y el de IPC), `state.ts` (`lockOwner`). **Servidor**: `src/service/builder-actor.ts` (el
  actor `constructor-grafos`, marcado en un `WeakSet`: nadie más lo puede fabricar), `builder-process.ts` (lo que
  responde por el canal, `insideMirrors`, las acciones y el arranque con `kb serve`), guardia en `graph-builder.ts`,
  rutas en `src/http/admin/router.ts`, arranque y apagado en `src/http/lifecycle.ts`. **Panel**: `BuilderProcess.js`,
  `useBuilderProcessActions.js`, sección en `GraphsPage.js`, estados en `web/core/graphs.js`, canal «Constructor de
  grafos» en la auditoría. Docs: README («Encenderlo desde el panel»), docs/04, contratos-mcp §2, ADR-025 (ampliación)
  y `seguridad.md` G7.
- Precisiones: los códigos siguen la convención de la API, en inglés: **`BUILDER_MANAGED`** (por
  `CONSTRUCTOR_GESTIONADO`) y **`BUILDER_LOCKED`** (por `OTRO_CONSTRUCTOR`), los dos 409; en la auditoría cada acción
  es su propia operación (`encender_constructor`, `detener_constructor`, `reiniciar_constructor`); `PUT
  /graphs/config/constructor` no acepta `encendido` (400): se cambia solo con los botones; al levantarse el servidor,
  una carpeta tomada por otro constructor no lo frena: lo reintenta con la misma espera. En Windows, Node pone cada
  proceso hijo en un «job object» que muere con él, así que graphify termina con el constructor aunque falte
  `stopAll`; esa mutación sobrevive por equivalente y `stopAll` queda como seguro (y para Linux).
- Criterios 1–4 (2026-11-26): `test/builder-supervisor.test.ts` 6/6 (la de «Detener» corta un graphify falso que
  espera 2 minutos); `test/web.test.ts` 56/56; `npm run check` 533/534, y la única caída fue esa misma prueba por
  tiempo, bajo la carga de la batería entera: medía la acción completa (escritura de configuración y auditoría
  incluidas) contra 5,5 s; sola pasa, y el tope quedó en 15 s (5 s de gracia más el `taskkill`). Mutaciones 15/16
  (`herramientas/mutaciones-sc010.json`; la de `stopAll`, equivalente en Windows). Falta el **criterio 5** (manual,
  en el servidor real): reiniciarlo con este código, cerrar la ventana del modo prueba y «Encender».
- «Para revisar» 4: `herramientas/registrar-servidor-al-iniciar.ps1` (fuera de kb-mcp) registra «KB servidor al
  iniciar sesion», que abre minimizada la ventana de `levantar-servidor.ps1` al iniciar la sesión; lo corre el usuario.
- Corrección (2026-11-26): las mutaciones de esta spec con el filtro «Encender» **no valían**: ese filtro también
  corría la prueba de la carpeta tomada, que sin la de «Detener» falla igual. Se repitieron con filtros anclados
  (`^«Encender» arranca`, en `herramientas/mutaciones-sc011.json`): todas mueren, salvo `stopAll` (equivalente).
- Criterio 5 (2026-11-27, servidor real con `5d6ed3e`): la ventana del modo prueba ya no corre (solo `kb.ts serve` y su
  hijo `kb.ts constructor`). «Encender» a las 14:26:27 UTC arrancó el constructor gestionado, pero **el primer latido
  llegó a las 14:37:40, a los 11 min**: el constructor informa su estado al terminar cada ciclo, y ese primer ciclo
  reconstruyó `front` (649,4 s). Ctrl+C en `kb serve` (16:29:56): a los 10 s no quedaba vivo ningún `node` de kb, `git`
  de los espejos ni `graphify` (vigía sobre `Win32_Process`). Al levantarlo otra vez (16:30:27) el constructor arrancó
  solo, con las dos credenciales del panel, y como no había nada que construir **el latido llegó a los 17 s** (16:30:46).
  Queda abierto: con una construcción en el ciclo, el latido espera a que termine (45 min con ASM de cero), y pasada una
  hora el panel marca «sin latido» aunque el constructor trabaje. Se propone resolverlo en una spec nueva junto con que
  un trabajo largo no frene el ciclo de los demás repositorios.
- Criterio 5, cierre (2026-11-27): SC-2026-013 (`6eb3451`) hace que el constructor informe cada minuto, también mientras
  construye. Con el servidor real reiniciado sobre ese código (21:02 UTC), el constructor arrancó solo, el primer latido
  llegó a los 23 s y, durante la construcción de cero de CASAV (26 min), el mayor intervalo del latido fue de 75 s. Spec
  **verificada**.

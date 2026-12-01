---
id: SC-2026-014-asistente-de-grafos
tipo: cambio
clase: funcion
estado: verificada
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-01
programa: Etapa 6 replanteada — grafos de código (ampliación del 2026-11-27, uso real con V2)
paso: R14
horas: 20
depende_de: [SC-2026-013]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/builder/ipc.ts               # pedidos nuevos: ramas, vista_previa
  - kb-mcp/src/builder/preview.ts           # nuevo: ramas de GitLab, archivos que entran y salen, perfil detectado
  - kb-mcp/src/builder/builder.ts           # (agregado al implementar) la capa de contratos se rehace cuando cambian las reglas
  - kb-mcp/src/service/graph-wizard.ts      # nuevo: lo que el asistente pregunta al constructor y guarda
  - kb-mcp/src/graph/config.ts              # contratos.manuales; borrador del asistente
  - kb-mcp/src/graph/contracts/build.ts     # aristas a mano en la capa _contratos
  - kb-mcp/src/http/admin/router.ts         # rutas /api/admin/graphs/wizard/*
  - kb-mcp/web/pages/GraphWizard.js         # nuevo: el asistente
  - kb-mcp/web/components/organisms/WizardSteps.js, RepoPicker.js, BranchPicker.js, IgnorePreview.js, ManualContracts.js   # nuevos
  - kb-mcp/web/pages/ProjectGraphsTab.js    # botón «Configurar paso a paso»
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-014 — Asistente paso a paso para configurar los grafos de un proyecto

## Problema
Configurar los grafos de un proyecto de varios repositorios (microservicios, como MV3) obliga a saber de antemano qué
hacer y dónde:

- **Los repositorios** se agregan en la ficha del proyecto, en otra pantalla. Si la ficha no los lista, la pestaña
  Grafos solo dice «Agréguelos en la ficha».
- **La rama** se escribe a mano, sin la lista de GitLab. En V2, la rama por omisión es `testing` y hubo que escribir
  `development` en cada repositorio.
- **El perfil y las exclusiones** (el `.graphifyignore`) se eligen sin ver qué archivos dejan afuera. Si el repositorio
  trae su propio `.graphifyignore`, el constructor lo pisa sin avisar.
- **Los contratos** viven en otra pestaña, que aparece recién cuando hay dos grafos construidos. Además, solo existen
  las reglas automáticas: no hay forma de declarar a mano una relación que las reglas no ven, como una cola, un evento
  o una base compartida.
- **Los errores aparecen tarde.** Una credencial faltante, una rama mal escrita o un perfil que deja entrar `vendor/`
  se descubren recién cuando el constructor falla o el grafo sale enorme. Con V2, eso son 45 min después.

El usuario pidió que todo se configure desde el panel y que el propio panel guíe paso a paso.

## Evidencia (verificada contra el código el 2026-11-27)
- `web/pages/ProjectGraphsTab.js:74`: sin repositorios en la ficha, la pestaña muestra «Agréguelos en la ficha para
  graficarlos».
- `web/components/organisms/GraphRepoForm.js:70-84`: la rama es un campo de texto libre. `:85-97`: el perfil muestra
  sus líneas, pero no qué archivos del repositorio quedan afuera. `:98-108`: las exclusiones extra son texto libre.
- `src/builder/builder.ts:262` y `src/builder/graphify.ts:27-29`: el constructor escribe `.graphifyignore` con las
  líneas del perfil y las exclusiones, y pisa el que trae el repositorio (las copias de V2 tenían el suyo; ver
  SC-2026-012).
- `web/core/graphs.js:122-124` y `web/pages/ProjectDetailPage.js:63`: la pestaña Contratos aparece solo con dos o más
  repositorios con grafo construido.
- `web/components/organisms/ContractRulesForm.js`: hay reglas automáticas con lo detectado (servicios y anclas,
  variables, gateway, proxy) y vista previa (`ContractPreview.js`), pero no aristas a mano.
- `src/graph/config.ts`: `suggestProfile` sugiere un perfil por las tecnologías de la **ficha del proyecto**, no por lo
  que hay en cada repositorio.
- Desde SC-2026-010, solo el constructor habla con GitLab y toca los espejos. El servidor web no clona ni corre git
  para los grafos, y le pide al constructor lo que necesita por el canal IPC.

## Comportamiento esperado
En Proyecto → Grafos aparece el botón **«Configurar paso a paso»**, destacado si el proyecto todavía no tiene grafos.
Abre un asistente de seis pasos. Cada paso se valida antes de pasar al siguiente, y se puede volver atrás. Lo que el
asistente deja configurado sigue editable en las pantallas de hoy, que no se reemplazan.

1. **Repositorios.**
   - Lista los repositorios de la ficha y permite agregar uno pegando su URL. Se suma a la ficha con la misma regla y
     la misma auditoría que el editor de la ficha.
   - Se marcan los repositorios a graficar.
   - Para cada uno, el constructor prueba GitLab en vivo (`ls-remote`) con la credencial que le corresponde
     (SC-2026-011). Muestra «GitLab responde» o el problema concreto, como «sin credencial para este grupo», con un
     atajo a Credenciales.
2. **Rama.**
   - Un desplegable con las ramas reales del repositorio (`ls-remote --heads`), con la por omisión de GitLab marcada.
   - Viene preseleccionada `development` si existe; si no, la por omisión.
   - Un botón aplica la misma rama a todos los repositorios.
3. **Qué entra en el grafo** (el perfil y el `.graphifyignore`).
   - El constructor trae el repositorio a su espejo (`fetch --depth 1`, lo mismo que hará al construir) y sugiere el
     perfil por lo que encuentra: `angular.json` → `angular`; `package.json` con TypeScript → `node-ts`; Zend en
     `library/` → `php`.
   - Si el repositorio trae su propio `.graphifyignore`, lo muestra y ofrece sumar sus líneas como exclusiones extra.
   - **Vista previa**: cuántos archivos de código entran y cuántos quedan afuera, por carpeta (las 15 más grandes), con
     ejemplos. Sale del mismo `git check-ignore` que usa el constructor. Se recalcula al cambiar el perfil o las
     exclusiones.
   - Avisa si quedan carpetas de terceros conocidas (`vendor/`, `node_modules/`, `Zend/`, `jquery*`, `*.min.js`) o si
     el tamaño estimado se acerca a los 200 MB.
4. **Revisar y construir.**
   - Muestra todo lo que se va a guardar, comparado con la configuración actual, y lo guarda de una sola vez (una
     escritura auditada).
   - Muestra la duración estimada, con la última construcción o el tamaño del espejo, y permite elegir entre
     «construir ahora» y «esta noche» (la ventana de SC-2026-013).
   - Sigue el avance en vivo, con el latido de SC-2026-013.
5. **Contratos** (solo con dos o más repositorios).
   - Se habilita cuando los grafos están construidos. El asistente recuerda en qué paso quedó y lo muestra en la
     pestaña al volver.
   - **Reglas automáticas**: muestra lo detectado y la vista previa de hoy (aristas por tipo, anclas faltantes,
     variables sin declarar), con una explicación corta de cada regla y un ejemplo tomado del propio proyecto.
   - **Contratos a mano**: una lista de relaciones que las reglas no ven, cada una con repositorio y símbolo o archivo
     de origen, repositorio y símbolo o archivo de destino, y relación (`HTTP_CALL`, `EVENT`, `QUEUE`, `SHARED_DB`).
     Los nombres se eligen buscando en los grafos, así que solo se aceptan nodos que existen. Entran en la capa
     `_contratos` marcados como `manual`.
6. **Probar.**
   - Corre desde el panel una consulta de ejemplo sobre el grafo del proyecto (`graph_query` con un símbolo del propio
     proyecto) y, si hay contratos, un `graph_path` que cruce dos repositorios.
   - Muestra el comando para usarlo desde Claude Code (`/kb:contexto`).

## Criterios de aceptación
1. `[mecanico]` `node --test test/builder-preview.test.ts` sale 0 (nuevo). Sobre un repositorio git de prueba, el
   pedido `ramas` devuelve sus ramas y la por omisión. `vista_previa` con el perfil `node-ts` cuenta afuera
   `node_modules/` y `dist/`, y adentro `src/`, igual que `git check-ignore`. El perfil detectado es `node-ts`, y con
   `angular.json` es `angular`. El `.graphifyignore` propio del repositorio llega en la respuesta.
2. `[mecanico]` `node --test test/graph-wizard.test.ts` sale 0 (nuevo). Guardar el asistente escribe la configuración
   del proyecto en una sola operación auditada. Una URL nueva queda en la ficha con la misma validación del editor de
   la ficha. Un contrato a mano con un nodo que no existe se rechaza con `INVALID_ARGUMENT` y la lista de los parecidos.
3. `[mecanico]` `node --test test/graph-contracts.test.ts` sale 0. Los contratos a mano aparecen en `_contratos` con
   `confidence: manual` y sobreviven a que el constructor rearme las reglas automáticas.
4. `[mecanico]` `node --test test/web.test.ts` sale 0. El asistente no deja pasar del paso 1 sin un repositorio
   marcado y con GitLab respondiendo, ni del paso 3 con una exclusión inválida. El paso 5 aparece solo con dos o más
   repositorios.
5. `[mecanico]` `npm run check` sale 0. Humo con Playwright: el asistente completo sobre un proyecto de prueba de dos
   repositorios.
6. `[manual]` En el servidor real, el usuario configura con el asistente un proyecto de microservicios que todavía no
   tenga grafos (o MV3 desde una copia de prueba) sin salir del asistente ni escribir ramas o rutas a mano, y con
   `graph_path` cruza dos repositorios. (Ampliado el 2026-12-01 a pedido del usuario a los tres tipos de proyecto: ver Trazas.)

## Alcance
- El asistente (seis pasos), los pedidos `ramas` y `vista_previa` al constructor, el perfil detectado por repositorio,
  la importación del `.graphifyignore` propio, los contratos a mano, la prueba desde el panel, README y docs/04.

## Contrato
```yaml
- IPC servidor → constructor (pedidos nuevos):
    ramas: { url } → { ramas: string[], por_omision: string }
    vista_previa: { url, rama, perfil, excluir[] } →
      { perfil_detectado, ignore_propio?: string[], entran: n, salen: n,
        carpetas: [{ ruta, entran, salen, ejemplos[] }], terceros: string[], bytes_estimados }
- GET  /api/admin/graphs/wizard/:proyecto                 # borrador y paso en que quedó
- POST /api/admin/graphs/wizard/:proyecto/repos/test      # GitLab responde, por repositorio
- GET  /api/admin/graphs/wizard/:proyecto/branches?url=   # ramas
- POST /api/admin/graphs/wizard/:proyecto/preview         # vista previa
- PUT  /api/admin/graphs/wizard/:proyecto                 # guarda todo de una vez (auditado: configurar_grafos)
- grafos/config.json → proyectos.<PRY>.contratos.manuales: [{ desde: {repo, nodo}, hacia: {repo, nodo}, relacion }]
# Rol: admin (como la configuración de grafos). Una configuración guardada antes sigue valiendo igual.
```

## Fuera de alcance
- Crear repositorios en GitLab o cambiar sus ramas: el asistente solo lee GitLab.
- Reglas de contratos nuevas para otros estilos (SOAP de V2, colas de mensajes detectadas solas). Esos casos se cubren
  con los contratos a mano.
- Reemplazar las pantallas actuales de Grafos y Contratos.

## Para revisar (contestado el 2026-11-27)
El usuario firmó las cinco recomendaciones tal como están («si las firmo»).

1. ¿Dónde vive el asistente? **Recomendación: en Proyecto → Grafos, con el botón «Configurar paso a paso»**, no como
   página suelta, para que siempre arranque desde un proyecto.
2. ¿Puede agregar repositorios a la ficha? **Recomendación: sí**, con la misma validación y auditoría del editor de la
   ficha. Si no, el usuario tiene que salir del asistente en el primer paso.
3. ¿Contratos a mano? **Recomendación: sí, simples** (origen, destino y relación, con nodos que existan). Cubren lo
   que las reglas no ven: colas, eventos y bases compartidas.
4. ¿El `.graphifyignore` propio del repositorio manda o se suma? **Recomendación: se ofrece sumarlo** a las
   exclusiones extra, y se ve en la vista previa. Nunca se usa en silencio.
5. ¿Orden de las specs? **Recomendación: primero la 013** (cola y latido), porque el asistente muestra el avance con
   el latido vivo y ofrece «esta noche» con la ventana.

## Trazas
- Pedido del usuario (2026-11-27): «existen proyectos que son microservicios y desde la UI debo poder crear los
  contratos, los graphifyignore, todo para poder configurar los cross-repo desde la UI; que la misma UI me guíe paso a
  paso».
- SC-2026-006 (pantallas de hoy), SC-2026-011 (credenciales), SC-2026-012 (`.graphifyignore` de las copias de V2),
  SC-2026-013 (cola, latido y ventana).
- Implementación (2026-11-27, en el worktree `kb-mcp-sc014`):
  - Constructor:
    - `src/builder/preview.ts`, nuevo, responde las tres preguntas del asistente:
      - `probar` hace `ls-remote` con la credencial de su alcance. Responde «responde», «sin rama», «sin
        credencial», «rechazada» o «sin respuesta».
      - `ramas` usa `ls-remote --symref`. Devuelve las ramas ordenadas, con la por omisión.
      - `vista_previa` trae la rama a una copia aparte: `<espejos>/_asistente`, un clon parcial sin historia ni
        contenido de archivos. Cuenta los archivos de código con la lista de extensiones de graphify y `git
        check-ignore --no-index`, sin el `core.excludesFile` de la cuenta. Los agrupa por carpeta (las 15 más
        grandes, con ejemplos), detecta el perfil por los archivos, lee el `.graphifyignore` propio y avisa del
        código de terceros. El tamaño se estima en 15 KB por archivo que entra. Las vistas previas de una misma
        copia se turnan.
    - `ipc.ts`, `managed.ts` y `supervisor.ts` llevan las preguntas por el canal, con número y tiempo límite:
      - si el hijo termina, las pendientes se rechazan;
      - el servidor responde `BUILDER_OFF` (503) o `BUILDER_ERROR` (502).
  - Contratos a mano:
    - Van en `contratos.manuales`, dentro de las reglas: hasta 200, con `HTTP_CALL`, `EVENT`, `QUEUE` o `SHARED_DB`.
    - Entran como aristas `MANUAL` con ancla `manual` en `_contratos`. Si un nodo ya no está, el contrato queda en
      `manuales_sin_nodo`.
    - El constructor guarda la firma de las reglas en su estado y rehace la capa cuando cambian.
  - Servidor: `src/service/graph-wizard.ts`, nuevo, tiene cuatro partes:
    - la vista del asistente: los repositorios de la ficha con su perfil sugerido, su credencial y su grafo, y el
      paso guardado en `grafos/asistente.json`;
    - las tres preguntas al constructor;
    - guardar un paso: los repositorios nuevos entran a la ficha como en su editor, la configuración se escribe en
      una sola operación auditada y se construye ahora o esta noche;
    - la búsqueda de nodos.

    Aparte de ese archivo, el servidor suma `POST /graphs/query` y `/graphs/path` para probar desde el panel,
    `requestRebuild` con `ventana` y el plan con `pedido_en_ventana`.
  - Panel:
    - `GraphWizard`, con `WizardSteps`, `RepoPicker`, `BranchPicker`, `IgnorePreview` y `ManualContracts`;
    - `web/core/wizard.js`, con lo que decide cada paso;
    - el botón «Configurar paso a paso» en la pestaña Grafos, que dice en qué paso quedó el asistente.
  - Documentación: README, docs/04 y contratos-mcp.
- Precisiones:
  1. **La capa de contratos se rehace cuando cambian sus reglas, sin esperar un trabajo.** Es `#newRules`, en
     `src/builder/builder.ts`, un archivo que no estaba en `modulos`.
     - Qué pasaba: un contrato a mano llegaba al grafo recién cuando terminaba otro trabajo del proyecto. En un
       proyecto «solo a pedido», nunca. Lo encontró el humo.
     - Qué hace ahora: cada minuto el constructor compara la firma de las reglas y, si cambió, rearma la capa apenas
       el proyecto no tiene nada en cola. En el humo, la capa llegó de 23 a 24 s después de guardar.
     - Prueba nueva en `test/builder.test.ts`.
  2. «Construir esta noche» es un pedido con `ventana: true` (`POST /graphs/rebuild`; en el plan,
     `pedido_en_ventana`). Antes de la ventana, el repositorio no se mira, ni por su reloj. Un pedido para ahora
     reemplaza al de esta noche, nunca al revés.
  3. La spec decía traer el repositorio a su espejo con `fetch --depth 1`. La vista previa usa en cambio una copia
     aparte, con un clon parcial (`--filter=blob:none`), por tres razones:
     - no toca el espejo que el constructor construye;
     - no choca con un trabajo en curso;
     - no baja el contenido de los archivos (solo el del `.graphifyignore`).
  4. Contrato, tal como quedó:
     - `branches` lleva `?repositorio=` (la spec decía `?url=`), como el resto de las rutas de grafos.
     - La pregunta `vista_previa` lleva `{ proyecto, repo, url, rama, lineas[] }`: el servidor resuelve las líneas
       del perfil y el constructor no necesita los perfiles.
     - La respuesta suma `rama`, `commit`, `archivos` y `codigo`, y los ejemplos van separados en `{ entran, salen }`.
     - La API suma `lineas_perfil` y `tope_bytes`.
     - `probar` también responde `rechazada` (credencial que GitLab no acepta) y `sin_respuesta`.
  5. La duración estimada del paso 4 es la última construcción del repositorio (`ultima_construccion_ms`). Para una
     primera construcción, es un rango con sus archivos de código: el panel no conoce el tamaño del espejo de cada
     repositorio.
  6. Paso 5: el asistente muestra la misma vista previa de la pestaña Contratos (aristas por tipo, con lo detectado
     en el propio proyecto, anclas faltantes y variables sin declarar) y una explicación corta de las reglas. No suma
     otro ejemplo por regla.
  7. Paso 3: la primera vista previa la pide el botón. Después se recalcula sola 1,2 s después del último cambio del
     perfil o de las exclusiones, y mientras tanto dice que es de antes del cambio. Una que falló no se repite hasta
     el próximo cambio.
  8. Accesibilidad: los campos del buscador de nodos y el destino del camino tienen nombre (etiquetas ocultas).
- Criterios 1–5 (2026-11-27):
  - **Check completo (2026-11-30): verde.** Tipos y lint, limpios. Las corridas enteras (568 pruebas) se cortaron
    por el equipo, con la memoria virtual al 96 %:
    - con concurrencia 4, la primera la detuve por no ver su avance y la segunda la paró Claude Code por falta de
      memoria;
    - con concurrencia 2 dio 556 en verde y 1 falla, y Claude Code la paró con 11 pruebas de `web.test.ts` sin
      correr. La falla fue `open-users.test.ts`, «la CLI migra…»: `kb usuarios crear` pasó los 60 s de su límite.

    Con memoria liberada, `web.test.ts` dio 59/59 y `open-users.test.ts`, corrido solo, 6/6. La CLI de la rama y la de
    `main` tardaban lo mismo (12–17 s por comando en ese momento), así que la falla era del equipo y no de la rama.
  - Pruebas por archivo, todas en verde después del último cambio (`builder.test.ts` suma una prueba, 9 en total; la
    cola tiene 6):

    | Archivo | Resultado |
    |---|---|
    | `builder-preview` | 7/7 |
    | `graph-wizard` | 5/5 |
    | `graph-contracts` | en verde |
    | `builder.test` y la cola | 15/15 |
    | `web.test` | 59/59 |
    | `texts` | 5/5 |
  - Mutaciones: 30/30 (`herramientas/mutaciones-sc014.json`, `mutaciones-sc014-dos.json` y
    `mutaciones-sc014-tres.json`). Las dos de `graph-wizard` se corren con la prueba anterior, que suma `pagos` a la
    ficha. La del turno de las vistas previas también muere: sin el turno, dos `fetch` a la misma copia chocan.
  - Humo con Playwright en Edge (`herramientas/humo-asistente.mjs`), **11/11 pasos**, sin errores en la consola: el
    asistente completo, de un proyecto con un repositorio en la ficha a dos graficados y unidos por un contrato a
    mano. Lo que recorre:
    - un repositorio nuevo que entra a la ficha y uno de otro grupo, que se rechaza por falta de credencial;
    - las ramas de GitLab, con `development` elegida;
    - la vista previa con el `.graphifyignore` propio, recalculada sola, y el aviso de un jQuery minificado;
    - «Guardar y construir» hasta los dos grafos al día;
    - cerrar a mitad de camino y volver al paso 4;
    - el contrato a mano y el camino que cruza los dos repositorios por él;
    - «Terminar».
- Criterio 6 (manual), 2026-12-01, en el servidor real con `8fd60ab`. A pedido del usuario («esto debería servir
  para todo tipo de proyecto») se probó con los tres tipos; la «copia de prueba de MV3» ya no es posible desde
  SC-2026-015, porque un repositorio pertenece a un solo proyecto (409).
  - **Varios repositorios (MV3)**: el asistente se recorrió sin escribir ramas ni rutas a mano; «Guardar y construir»
    pidió una actualización y los diez repositorios quedaron «sin cambios» en segundos. `graph_path` cruza
    repositorios en un salto: `gateway::server` → `seguridad::src_modules_routes` (`GATEWAY_ROUTE`, ruta
    `/api/seguridad/*`) y `financiero::src_helpers_seguridadhelper` → seguridad (`HTTP_CALL`, `URL_MS_SEGURIDAD`).
  - **Un repositorio con grafo (CASAV)**: sin el paso de contratos; la actualización, «sin cambios» en 2,9 s;
    `graph_query` responde (188 nodos para «factura cliente»).
  - **Proyecto nuevo, sin grafo (FIDU, PHP con Zend 1)**: con la credencial de `murano1/murano-v1/` cargada desde el
    panel (pidió el código, SC-2026-016), el asistente tomó el repositorio de la ficha, la rama `development` de la
    lista y el perfil `php`; se construyó de cero en 32 minutos (git 54,5 s, graphify 31,5 min) con 73 302 nodos, y
    `graph_query` responde.
  - Dos hallazgos de la prueba, arreglados en `fc8eedd`: el paso 1 no nombraba el botón «Probar GitLab», y «Cuándo
    construir» venía en «ahora», así que la primera construcción de FIDU arrancó en horario de trabajo; ahora es «esta
    noche» por omisión cuando un repositorio marcado no tiene grafo (prueba del asistente y 3 mutaciones).

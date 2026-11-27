---
id: SC-2026-014-asistente-de-grafos
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-11-27
programa: Etapa 6 replanteada — grafos de código (ampliación del 2026-11-27, uso real con V2)
paso: R14
horas: 20
depende_de: [SC-2026-013]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/builder/ipc.ts               # pedidos nuevos: ramas, vista_previa
  - kb-mcp/src/builder/preview.ts           # nuevo: ramas de GitLab, archivos que entran y salen, perfil detectado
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
   `graph_path` cruza dos repositorios.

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

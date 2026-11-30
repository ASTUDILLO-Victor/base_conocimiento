---
id: SC-2026-015-lo-que-el-panel-puede-ejecutar
tipo: cambio
clase: bug
estado: verificada
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-11-30
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E1
horas: 8
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/graph/config.ts            # `espejos` y `graphify` dejan de aceptarse por API
  - kb-mcp/src/service/graph-config.ts
  - kb-mcp/src/builder/git.ts             # URL validada, `--`, protocolo, credencial obligatoria
  - kb-mcp/src/builder/supervisor.ts      # entorno del hijo sin `KB_GITLAB_TOKEN`
  - kb-mcp/src/service/entries.ts         # editar la ficha del proyecto valida los repositorios
  - kb-mcp/src/http/admin/schemas.ts
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # cierra caminos de ejecución de código y de fuga de credenciales
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-015 — Lo que el panel puede ejecutar: programa del constructor, espejos y URL de repositorio

## Problema
Con una sesión de administrador hoy se puede hacer que el servidor ejecute un archivo cualquiera: el programa del
constructor es un texto libre que se guarda por API y se ejecuta al «Encender». Lo único que lo frena es que el panel
no sale de `127.0.0.1`. Antes de abrir el panel a la red (SC-2026-017) hay que cerrar ese camino y los de git.

## Evidencia (verificada contra el código el 2026-11-27; citas revisadas el 2026-11-30 sobre `2dd4c9c`)
- `src/graph/config.ts:98-111`: `espejos` es cualquier ruta absoluta y `graphify` cualquier texto de hasta 300
  caracteres sin caracteres de control.
- `src/builder/run.ts:63-66`: una ruta terminada en `.mjs`, `.js` o `.ts` se ejecuta con el Node del servidor.
- `src/builder/graphify.ts:19-21` y `src/builder/supervisor.ts:155`: «Encender» corre `<programa> --version` en el
  proceso del servidor, que lee `clave.key`, el vault y `KB_DB_PASSWORD`.
- `src/service/graph-config.ts:151-164` y `src/http/admin/schemas.ts:195`: `PUT /api/admin/graphs/config/constructor`
  acepta los dos campos con solo el rol de administrador; el formulario no los envía (`web/core/graphs.js:504-515`).
- `src/builder/git.ts:92,116,157,163,184`: la URL del repositorio va a `git ls-remote` y a `git config` sin `--` ni
  lista de protocolos (92 y 116 son del asistente de SC-2026-014); `:174-190` hace `checkout --force` y `git clean -fd`
  dentro de `espejos`.
- `src/builder/git.ts:35-37,60`: sin credenciales del panel no se filtra nada («modo cuenta») y el ayudante entrega
  `KB_GITLAB_TOKEN` a cualquier servidor que responda 401; `src/builder/supervisor.ts:88,281-282` no quita esa
  variable del entorno del hijo.
- `src/service/entries.ts:735-736,772`: un revisor edita `repositorios` de la ficha del proyecto, sin la comprobación
  que sí hace el alta (`src/service/projects.ts:68-81`).

## Comportamiento esperado
- `PUT …/config/constructor` rechaza `espejos` y `graphify` con 400 `INVALID_ARGUMENT`: los fija la instalación
  (SC-2026-023) en `grafos/config.json` y el panel solo los muestra.
- Al arrancar, el supervisor comprueba los dos valores: `graphify` es `graphify` (del PATH) o una ruta absoluta local
  a un `.exe` que existe; `espejos` es una ruta local que no está dentro ni contiene a `vaultDir` ni a `configDir`.
  Ninguno admite rutas UNC (`\\servidor\…`). Si no cumplen, el constructor queda en `fallo` con el motivo y no ejecuta
  nada.
- Una URL de repositorio se acepta solo si es `https://<host>/<ruta>`, sin usuario, consulta ni fragmento, y no
  empieza con `-`. La regla es una sola función que usan el alta del proyecto, la edición de la ficha (también por
  MCP) y la configuración de grafos.
- Editar `repositorios` de una ficha de proyecto aplica la misma comprobación que el alta: una URL que ya es de otro
  proyecto se rechaza con 409.
- Toda llamada a git del constructor pasa la URL después de `--` y corre con `GIT_ALLOW_PROTOCOL=https`.
- El constructor gestionado exige credencial cargada en el panel para cada repositorio: sin ella falla con
  `MissingCredentialError`, haya o no variables de entorno. El hijo arranca sin `KB_GITLAB_TOKEN` ni
  `KB_GITLAB_USUARIO`.

## Contrato
```yaml
- PUT /api/admin/graphs/config/constructor
  cuerpo: ya no admite `espejos` ni `graphify`
  errores: [400 INVALID_ARGUMENT si llegan, con la pista «los fija la instalación del servidor»]
- repositorio (ficha de proyecto, `PUT …/config/proyectos/:code`, `update_entry` sobre PRY-…)
  forma: https://<host>/<ruta>   errores: [400 INVALID_ARGUMENT, 409 POSSIBLE_DUPLICATE si es de otro proyecto]
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/graph-config.test.ts` sale 0: el `PUT` con `graphify` o `espejos` responde 400 y no
   cambia el archivo.
2. `[mecanico]` `node --test test/builder-supervisor.test.ts` sale 0: con `graphify` apuntando a un `.js`, a una ruta
   UNC o a un archivo que no existe, «Encender» deja el estado `fallo` y el programa no se ejecuta (un archivo testigo
   no aparece); el hijo no recibe `KB_GITLAB_TOKEN`.
3. `[mecanico]` `node --test test/builder.test.ts` sale 0: una URL `--upload-pack=x`, `file:///c:/x`, `ext::sh` o
   `http://127.0.0.1/x` se rechaza antes de llamar a git (el git espía no registra la llamada); sin credencial del
   panel el repositorio falla aunque exista `KB_GITLAB_TOKEN`.
4. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: un revisor que pone en una ficha de proyecto un
   repositorio de otro proyecto recibe 409.
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- Validaciones, rechazo por API, entorno del hijo, pruebas, `seguridad.md` (amenaza nueva y G4), README y docs/04.

## Fuera de alcance
- Correr el constructor con una cuenta de Windows distinta de la del servidor: va con la instalación (SC-2026-023).
- Reautenticación para estas operaciones: SC-2026-016.
- El modo aparte del constructor (SC-2026-007) sigue leyendo sus variables de entorno.

## Para revisar
Firmada el 2026-11-30 («firmo 015, 016 y 017»); se implementa con las recomendaciones de abajo.

1. Quitar `graphify` y `espejos` del panel contradice «todo desde la web». **Recomendación**: aceptarlo. Son dos
   valores que se fijan una vez al instalar y cada uno es una vía de ejecución de código; el panel los muestra.
2. ¿Lista de servidores permitidos para las URL (solo `gitlab.viamatica.com`)? **Recomendación**: sí, deducida de los
   alcances de las credenciales cargadas; una URL de otro servidor se guarda pero el constructor no la toca.

## Trazas
- Revisión crítica del 2026-11-27 (frente de seguridad, hallazgos A1 y A3); cadena `config.ts` → `run.ts` leída a mano.
- SC-2026-010 (constructor gestionado), SC-2026-011 (credenciales del panel), ADR-025 G4.
- Implementación (2026-11-30, en `kb-mcp-e7`, rama `etapa-7`):
  - `src/knowledge/repo-url.ts` (nuevo): `repoUrlProblem`, la regla única, sin dependencias, para que la usen el
    servicio y el constructor (que corre en otro proceso).
  - `src/service/repositories.ts`: `checkRepoUrl` (400 con `details.problemas`, sin mostrar una contraseña) y
    `assertRepositoriesFree` (409 `POSSIBLE_DUPLICATE`, sin nombrar un proyecto que el actor no ve). Las usan el alta
    (`projects.ts`), la edición de la ficha (`entries.ts`, `set_field` de `repositorios`, también por MCP), la
    configuración de grafos (`graph-config.ts`) y el asistente (`graph-wizard.ts`, que tenía su propia expresión).
  - `src/service/graph-config.ts`: `configureGraphBuilder` rechaza `espejos` y `graphify` antes de tocar el archivo
    (`INSTALLATION_VALUES`). Se quitó `applyBuilderSettings`, que reiniciaba el constructor cuando esos dos cambiaban
    por pedido.
  - `src/builder/supervisor.ts`: `settingsProblem` al arrancar, antes de `--version`; `builderEnv` sin
    `KB_GITLAB_TOKEN` ni `KB_GITLAB_USUARIO`; `guarded` = `vaultDir` y `configDir` (`builder-process.ts`).
  - `src/builder/git.ts`: `InvalidRepoUrlError` antes de cualquier git en las cinco funciones que reciben una dirección,
    `--` antes de la dirección en `ls-remote` y en `config`, `GIT_ALLOW_PROTOCOL` y `requirePanelCredentials`, que
    llama `managed.ts` al arrancar. `builder.ts` no cuenta una dirección rechazada como GitLab que falla.
  - Documentación: `seguridad.md` (G4, G7 y la amenaza nueva G9), README, docs/04 y contratos-mcp.
- Precisiones:
  1. graphify también puede ser el que nombra `KB_GRAPHIFY` en el entorno del servidor: lo eligió quien arranca el
     servidor, como el PATH, y ningún pedido lo cambia. Es la costura de las pruebas, que corren un graphify falso
     (`.mjs`) con el modo gestionado.
  2. `GIT_ALLOW_PROTOCOL` es `https` salvo que el entorno heredado ya lo defina: las pruebas habilitan `https:file` para
     sus repositorios locales (`url.insteadOf`). Un administrador no toca el entorno del servidor.
  3. En la configuración de grafos y en el asistente, un repositorio de la ficha se sigue pudiendo nombrar en cualquier
     forma que git lo escriba (ssh, sin `.git`), como antes: lo que se guarda y llega a git es la dirección de la ficha,
     comprobada. Una dirección que no es de la ficha se comprueba primero: con otra forma, 400; con la forma
     `https://<servidor>/<ruta>`, 404, porque la ficha no la tiene.
  4. El duplicado responde 409 `POSSIBLE_DUPLICATE` también en el alta y en el asistente (antes, `INVALID_ARGUMENT`),
     porque es la misma función: cambian `test/entries.test.ts` y `test/graph-wizard.test.ts`.
  5. La «lista de servidores permitidos» («Para revisar» 2) sale sola de la credencial obligatoria: una dirección de
     otro servidor se guarda, pero ninguna credencial del panel la cubre y el constructor la rechaza antes de git.
  6. `restore_version` de la ficha no vuelve a comprobar sus repositorios; el constructor los comprueba igual.
  7. Las pruebas que fijaban `espejos` o `graphify` por el servicio los escriben ahora en `grafos/config.json`, como la
     instalación (`installBuilder` en `test/helpers.ts`), y las que usan repositorios locales habilitan `file`;
     `builder-gitlab.test.ts` pasó de `file:///` a `https://gitlab.test/` con `url.insteadOf`.
- Verificación (2026-11-30, sobre `66f7e55`, en un worktree aparte): mutaciones **35/35**
  (`herramientas/mutaciones-sc015.json`: cada una hace fallar la prueba de su criterio); batería completa (typecheck,
  lint y `node --test` de todas las pruebas con concurrencia 2, lo mismo que `npm run check`) **588 de 588** en 52
  minutos. Criterios 1 a 5 cumplidos.

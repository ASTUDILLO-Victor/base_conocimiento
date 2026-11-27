---
id: SC-2026-011-credenciales-gitlab-desde-el-panel
tipo: cambio
clase: funcion
estado: verificada
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-26
actualizada: 2026-11-27
programa: Etapa 6 replanteada — grafos de código (ampliación del 2026-11-26, todo desde el panel)
paso: R11
horas: 8
depende_de: [SC-2026-010]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/graph/credentials.ts         # nuevo: archivo sellado y elección por URL
  - kb-mcp/src/service/graph-credentials.ts # nuevo
  - kb-mcp/src/access/crypto-box.ts         # mensaje de error que no nombre solo el segundo factor
  - kb-mcp/src/builder/git.ts               # una credencial por repositorio
  - kb-mcp/src/builder/run.ts               # limpiar los tokens conocidos
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/web/pages/GraphsPage.js          # sección «Credenciales de GitLab»
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # el servidor guarda credenciales de GitLab
  toca_multitenencia: false
requiere_aprobacion_humana: true  # cambia la decisión de que la credencial nunca llega al servidor (G4)
---

# SC-2026-011 — Credenciales de GitLab cargadas desde el panel, una por grupo

## Problema
El constructor acepta una sola credencial de GitLab y la toma de variables de entorno (`KB_GITLAB_TOKEN`,
`KB_GITLAB_USUARIO`) que alguien escribe fuera del panel. MV3 y V2 tienen tokens distintos, uno por grupo de GitLab,
y el administrador quiere cargarlos, cambiarlos y quitarlos desde la interfaz.

## Evidencia (verificada contra el código el 2026-11-26)
- `src/builder/git.ts:18-28`: `credentialArgs` usa una sola credencial, la del entorno.
- `src/builder/run.ts:8-20`: `redact` limpia solo los valores de `KB_GITLAB_TOKEN` y `KB_TOKEN` del entorno.
- `src/access/crypto-box.ts:5-74`: `SecretBox` (AES-256-GCM con `clave.key` de la carpeta de configuración y un
  contexto autenticado) ya cifra los secretos del segundo factor; `:66` su error nombra solo el segundo factor.
- `src/backup/respaldo.ts:24`: el respaldo lleva `kb.config.json`, `usuarios.json`, `clave.key` y `grafos/config.json`.
- `src/config.ts:92` y `kb-servidor/kb.config.json`: el panel escucha en `127.0.0.1:8788`, solo desde esta máquina.
- `docs/02-diseno/seguridad.md:83` (G4) y `:107-111`: hoy la credencial «nunca llega al panel» y vive como variable de
  la cuenta `kb-constructor`.
- 2026-11-26: TI entregó dos tokens de prueba `glpat-` (access tokens, no deploy tokens), «Murano-IA» para
  `murano1/muranov3-ia` y «Muranov2»; las fichas ponen ERP, ASM, BVG y CASAV en `murano1/murano-v2/erp/` y FIDU en
  `murano1/murano-v1/erp/`. Con un `glpat-`, GitLab acepta cualquier usuario no vacío (`oauth2`): el constructor
  entró así a los 10 repositorios de MV3.

## Comportamiento esperado
- Una credencial tiene `alcance` (prefijo de URL, como `https://gitlab.viamatica.com/murano1/muranov3-ia/`),
  `usuario` (por omisión `oauth2`), `token`, y `nota` y `vence_en` opcionales. A cada repositorio le toca la del
  **prefijo más largo** que lo contiene; uno sin ninguna falla con «sin credencial de GitLab para <url>».
- Se guardan en `<configDir>/grafos/credenciales.json`, cada token sellado con `SecretBox` (contexto = el alcance: un
  token copiado a otro alcance no abre). El archivo **no entra en el respaldo**: tras restaurar, el panel pide
  cargarlas otra vez.
- **Solo escritura**: el panel y la API muestran alcance, usuario, nota, vencimiento, quién y cuándo la cargó, qué
  repositorios cubre y si GitLab la aceptó la última vez; **nunca el token**, ni siquiera una parte.
- Cargar, reemplazar o quitar es del administrador, desde el panel; cada acción va a la auditoría
  (`credencial_gitlab`: alcance, acción, usuario de GitLab), nunca el token. Al guardar, el servidor manda la lista
  al constructor gestionado por el canal IPC (SC-2026-010), que la usa desde su próxima llamada a git y la prueba
  con un `ls-remote` en menos de un minuto.
- El constructor recibe los tokens **solo por IPC** y los guarda en memoria; cada llamada a git recibe en su propio
  entorno solo la credencial de su repositorio; `redact` limpia cualquier token conocido de mensajes, registro y
  estado. Ninguna ruta HTTP devuelve un token.
- El estado informa GitLab **por credencial** (aceptada | rechazada, con la hora); el panel avisa una credencial
  rechazada, una que vence en 14 días o menos (también en «Trabajo pendiente» de Inicio) y los repositorios activos
  sin credencial.
- Sin credenciales cargadas, el constructor gestionado usa las variables de entorno, como hoy. El modo aparte
  (SC-2026-007) sigue igual.

## Contrato
```yaml
- GET    /api/admin/graphs/credentials        # administrador
  respuesta: { ok, data: { credenciales: [{ id, alcance, usuario, nota?, vence_en?, cargada_por, cargada_en,
               repos: string[], gitlab?: { estado: aceptada|rechazada, en } }], sin_credencial: string[] } }
- POST   /api/admin/graphs/credentials        # administrador: alta; el servidor da el id
  cuerpo: { alcance, usuario?, token, nota?, vence_en?: AAAA-MM-DD }   respuesta: la credencial, sin el token
  errores: [400 alcance que no es https://<host>/<ruta>/ o que trae usuario o consulta, 400 token vacío o de más
            de 500 caracteres, 409 alcance repetido, 403 no es administrador]
- PUT    /api/admin/graphs/credentials/:id    # administrador: reemplaza usuario, token, nota o vencimiento
- DELETE /api/admin/graphs/credentials/:id    # administrador
- IPC servidor → hijo: { tipo: credenciales, lista: [{ alcance, usuario, token }] }
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/graph-credentials.test.ts` sale 0: alta, reemplazo y baja con su auditoría sin el
   token; el archivo no tiene el token en claro; un token sellado bajo otro alcance no abre; ninguna respuesta HTTP lo
   contiene; el prefijo más largo gana; un revisor recibe 403.
2. `[mecanico]` `node --test test/builder.test.ts` sale 0 con dos «GitLab» locales y dos credenciales: cada
   repositorio entra con la suya, uno sin credencial falla con su mensaje y los demás suben; ni el registro ni el
   estado contienen un token.
3. `[mecanico]` `node --test test/backup.test.ts` sale 0: el respaldo no lleva `credenciales.json`.
4. `[mecanico]` `npm run check` sale 0.
5. `[manual]` en el servidor real: cargar «Murano-IA» para `murano1/muranov3-ia/` desde el panel, quitar las
   variables de GitLab del entorno y encender el constructor gestionado: GitLab aparece «aceptada» y los grafos de MV3
   se renuevan.

## Alcance
- Archivo sellado, servicio, rutas, sección «Credenciales de GitLab» en Sistema → Grafos, elección por prefijo en el
  constructor, limpieza de mensajes, aviso de vencimiento, `seguridad.md` (G4 y §4), ADR-025 anotado, README y docs/04.

## Fuera de alcance
- Crear o rotar los tokens en GitLab: lo hace TI o un Owner del grupo.
- Entregar credenciales por HTTP a un constructor aparte: el modo aparte sigue con variables de entorno.
- Credenciales de otros servicios (SonarQube, bases de datos).

## Para revisar (contestado el 2026-11-26: el usuario aceptó las recomendaciones)
1. **Cambia una decisión de seguridad** (ADR-025, G4): el servidor guarda la credencial, sellada con `clave.key`. Eso
   protege de una copia suelta del archivo, no de quien lee toda la carpeta de configuración, donde ya están
   `clave.key`, el certificado y los usuarios. **Aceptado** (el usuario: «lo que tú sugieres está bien»): son tokens
   de solo lectura, el panel solo escucha en esta máquina y nunca los vuelve a mostrar.
2. ¿Van en el respaldo? **No**: el respaldo va a OneDrive con 30 copias; tras restaurar se cargan otra vez, en minutos.
3. ¿Alcance por prefijo de URL o una credencial por proyecto de la kb? **Por prefijo**: GitLab da los tokens por grupo
   y uno solo sirve a ERP, ASM, BVG y CASAV.
4. ¿Pedir la contraseña otra vez al cargar un token? **No**: el administrador ya entró con segundo factor y el panel
   solo escucha en esta máquina.
5. Los dos tokens de prueba de TI se pegaron en el chat: rotarlos antes de producción y cargar los nuevos solo en el
   panel.

## Trazas
- Pedido del usuario (2026-11-26): «todo debe manejarse desde la interfaz», y el token de V2.
- SC-2026-004 (credencial por variables), SC-2026-010 (canal IPC), ADR-023 (`clave.key`), `seguridad.md` G4 y §4.
- Implementación (2026-11-26, en el worktree `kb-mcp-sc011`, para que el servidor real no cargue código a medio hacer).
  **Archivo y servicio**: `src/graph/credentials.ts` (`normalizeScope`, `scopeFor` con el prefijo más largo,
  `suggestedScope`, `CredentialsFile`), `src/service/graph-credentials.ts` (listar, cargar, reemplazar, quitar,
  `unsealedCredentials` sin actor ni ruta, `credentialsSummary`), `src/service/secret-box.ts` (la caja de `clave.key`,
  ahora compartida con las cuentas; su error ya no nombra solo el segundo factor). **Constructor**: `git.ts`
  (`setCredentials`, la credencial solo en `ls-remote` y `fetch`, `MissingCredentialError`, `KB_GIT`), `run.ts`
  (`rememberSecrets`: `redact` tapa todo token conocido), `builder.ts` (lo que GitLab hizo con cada credencial y
  `pollSoon`), `ipc.ts` (`CredentialsMessage`), `managed.ts` (espera las credenciales hasta 10 s antes de su primer
  ciclo), `supervisor.ts` (las manda al arrancar y con `refreshCredentials`). **Estado**: `credenciales` por alcance en
  `estado.json`, y `GET /graphs/builder` suma solo las cuentas (`cargadas`, `rechazadas`, `por_vencer`). **Panel**:
  `GitlabCredentials.js`, `useCredentialActions.js`, sección en `GraphsPage.js`, avisos de Inicio en `graphTiles`.
  Docs: README, docs/04, contratos-mcp §2, `seguridad.md` G4 y §4, ADR-025.
- Precisiones: el estado de una credencial es `aceptada`, `rechazada` (GitLab dijo que no: autenticación, 401, 403) o
  `sin_respuesta` (red o servidor); un alcance repetido es 409 `POSSIBLE_DUPLICATE`; en la auditoría, cada acción es su
  operación (`cargar_credencial_gitlab`, `reemplazar_credencial_gitlab`, `quitar_credencial_gitlab`) con el alcance en
  `ids`; el aviso de vencimiento va en las fichas de Inicio (no en «Trabajo pendiente», que es de los tokens de la
  base); el repositorio de las variables (`environments`), que el constructor espeja, también necesita credencial y la
  lista lo cuenta; la lectura de la 010 se llama ahora `ver_proceso_constructor` (antes repetía `ver_constructor`, la de
  `GET /graphs/builder`).
- Criterios 1–3 (2026-11-26): `test/graph-credentials.test.ts` 5/5; `test/builder.test.ts` 8/8 (un git espía,
  `test/fixtures/git-espia.mjs`, anota el token que recibe cada llamada); `test/backup.test.ts` con la prueba nueva;
  además `test/builder-supervisor.test.ts` 6/6 (la credencial llega por el canal y otra vez al reemplazarla, nunca al
  registro) y `test/web.test.ts` (el formulario rechaza lo mismo que el servidor). Mutaciones 21/22
  (`herramientas/mutaciones-sc011.json`, con la repetición de las de la 010; sobrevive `stopAll`, equivalente en
  Windows). `mutar.mjs` ahora corre primero cada filtro sin mutar y descarta los que ya fallan.
- Criterio 4 (2026-11-26): `npm run check` en `kb-mcp-sc011` dio 540/542. Las dos que cayeron fallan solo con la
  batería entera y solas pasan: la CLI de open-users a los 300 s (la de siempre) y «Detener» de
  `test/builder-supervisor.test.ts`. En la segunda, el hijo pasaba sus 5 s de gracia, el supervisor lo cortaba con
  `killTree` y el lock quedaba con un proceso que ya no vive. Eso es correcto (`lockOwner` y `acquireLock` toman un
  lock muerto), así que la prueba ahora pregunta lo mismo que el próximo constructor: `lockOwner` no da dueño. Con ese
  arreglo y la 012, la batería entera dio 543/543 en `kb-mcp-sc012`. Falta el **criterio 5** (manual, en el servidor
  real: cargar «Murano-IA» en el panel).
- Criterio 5 (2026-11-27, servidor real con `5d6ed3e`): el usuario cargó en el panel «Murano-IA» (alcance
  `…/murano1/muranov3-ia/`) y «Muranov2» (`…/murano1/murano-v2/erp/`), usuario `oauth2`. El entorno de usuario no tiene
  variables de GitLab (`KB_GITLAB_*`), y con credenciales del panel git corre con `credential.helper=` vacío antes del
  ayudante propio, así que el administrador de credenciales de Windows no entra. El primer ciclo había arrancado antes
  de la carga («credenciales de GitLab del panel: ninguna»); el siguiente las usó y al terminar (15:23 UTC) las dos
  quedaron **aceptadas**. Con ellas el constructor **renovó MV3**: `ventas` (`bf29039`, 237,6 s) y `front` dos veces
  (`bc79ff9`, 762,9 s; `72a87c0`, 564,5 s), cada vez con los contratos rearmados (40 aristas). Spec **verificada**.

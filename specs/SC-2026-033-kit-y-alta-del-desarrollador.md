---
id: SC-2026-033-kit-y-alta-del-desarrollador
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-03
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E19
horas: 12
depende_de: [SC-2026-017]    # solo los criterios 4 y 5 (el panel en la red y `publicUrl`); de SC-2026-026 toma solo «Mi cuenta» para los cuatro roles (precisión A)
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/kit.ts              # nuevo: arma el zip del kit con la dirección del servidor
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/src/http/middleware.ts          # anota la versión del kit de cada pedido MCP
  - kb-mcp/src/http/auth.ts                # contribuidor y lector entran solo a su cuenta (precisión A)
  - kb-mcp/kit/instalar.ps1                # registra el MCP con la cabecera de versión
  - kb-mcp/web/routes.js                   # «Mi cuenta» para los cuatro roles (precisión A)
  - kb-mcp/web/pages/AccountPage.js        # «Instalar en mi PC»
  - kb-mcp/web/pages/UsersPage.js          # columnas kit y última actividad
cumplimiento:
  datos_personales: true        # última actividad por persona
  datos_pago: false
  toca_auth: true               # desde la decisión del 2026-12-03: contribuidor y lector entran al panel, solo a su cuenta
  toca_multitenencia: false
requiere_aprobacion_humana: true  # revisión de seguridad antes de cerrar (checklist del INDICE, punto 4)
---

# SC-2026-033 — El kit se descarga desde el panel y se ve quién lo tiene instalado y lo usa

## Problema
La base solo crece si cada desarrollador tiene el kit instalado, y hoy eso no se puede saber ni facilitar: el zip se
arma a mano, el último armado es el 0.8.0 y no se repartió, el 0.9.0 no tiene zip, y la única instalación
comprobada es la del administrador. En la última semana escribió en la base un solo compañero.

## Evidencia (verificada el 2026-11-27; citas revisadas el 2026-12-03 sobre `f178d06`)
- `kit/plugins/kb/.claude-plugin/plugin.json`: el kit del repositorio era el 0.9.0; el 2026-12-03 es el 0.9.1 en
  `main` y el 0.10.0 en `etapa-7` (SC-2026-019 y SC-2026-021). No existe ruta ni pantalla que lo entregue.
- `kit/instalar.ps1:55,77,86-92,121-125,164-168`: el instalador fija `KB_URL`, el modo de autenticación y el token,
  registra el MCP con `claude mcp add` e instala el plugin.
- `docs/05-guias/02-configuracion-y-uso.md:186-273`: armar `kb-kit.zip`, entregarlo, `hosts`, `settings.json` y el
  bloque de `CLAUDE.md`, todo a mano por cada alta.
- `mejoras-pendientes.md` §4: «Repartir `kb-kit-0.8.0.zip`», «Probar `/kb:cerrar` en una tarea real», «Instalar el
  kit en una segunda PC», pendientes desde el 11/11.
- Historial del vault: commits por semana 1.535 → 47 → 16; conocimiento de tareas: 24 fichas de una persona, 11 de
  otra, 2 y 1 de las demás; en la última semana, un solo compañero.
- El servidor no guarda qué versión del kit usa cada persona ni cuándo fue su última actividad por MCP.
- (2026-12-03) `web/routes.js:64`: «Mi cuenta» (`/cuenta`) pide el rol revisor, y `web/app.js:164` muestra el botón
  solo a quien entró con contraseña: un contribuidor o un lector no tiene dónde descargar el kit.
- (2026-12-03) el `kb.config.json` del servidor real no tiene `publicUrl`: hasta que se fije con SC-2026-017, la
  descarga responde 409.

## Comportamiento esperado
- **Mi cuenta → «Instalar en mi PC»** (los cuatro roles): descarga `kb-kit-<versión>.zip`, que el servidor arma en
  el momento con la carpeta `kit/` de su propio código y con la dirección del servidor (`publicUrl`) y el modo de
  autenticación ya puestos. La página muestra los tres pasos (extraer, ejecutar `instalar.cmd`, reiniciar Claude
  Code) y, si no hay DNS, la línea de `hosts` que hace falta.
- El zip no lleva ningún secreto: el token o el ingreso por navegador los pone cada persona al instalar.
- El instalador registra el MCP con la cabecera `X-KB-Kit: <versión>`. El servidor guarda, por usuario, la versión
  del kit y la fecha del último pedido por MCP (lectura o escritura).
- **Usuarios** muestra por persona: versión del kit (o «sin kit»), última actividad por MCP, entradas creadas en los
  últimos 30 días. Un filtro «sin actividad en 14 días» y otro «kit desactualizado».
- Cuando la versión del kit de una persona es anterior a la del servidor, la primera respuesta MCP de cada día
  lleva `aviso_kit`: «Hay una versión nueva del kit (0.10.0): descárguela en Mi cuenta».
- Inicio muestra cuántas personas con cuenta activa no tienen kit o no lo usan hace 14 días.

## Contrato
```yaml
- GET /api/admin/me/kit                    # los cuatro roles; devuelve el zip
  cabeceras: Content-Disposition: attachment; filename="kb-kit-<versión>.zip"
  errores: [409 NO_PUBLIC_URL]
- GET /api/admin/kit                       # administrador
  respuesta: { version, usuarios: [{ usuario, kit?, ultima_actividad?, entradas_30d }] }
- pedidos MCP: cabecera opcional `X-KB-Kit: <semver>` (se ignora si no es una versión)
- respuestas MCP: + aviso_kit?: string     # como mucho una vez por día y usuario
- auditoría: `descargar_kit`
- panel, contribuidor y lector (precisión A): entran con la misma sesión que los demás y alcanzan solo
  GET /me, PUT /me/contrasena, GET /me/kit y DELETE /session; cualquier otra ruta, 403 FORBIDDEN
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/kit.test.ts` sale 0: el zip contiene `instalar.cmd`, el plugin y la dirección del
   servidor, y ningún texto con forma de token (`kb_`, `kbp_`, `kba_`, `glpat-`); sin `publicUrl` responde 409.
2. `[mecanico]` `node --test test/http.test.ts` sale 0: un pedido con `X-KB-Kit: 0.9.0` deja esa versión y la
   fecha en el usuario; con una versión anterior a la del servidor la respuesta trae `aviso_kit` una sola vez en el
   día.
3. `[mecanico]` `node --test test/web.test.ts` sale 0: Usuarios muestra kit y última actividad y filtra «sin
   actividad en 14 días».
4. `[manual]` un compañero descarga el kit desde su cuenta, lo instala en su PC y cierra una tarea real con
   `/kb:cerrar`; la entrada aparece en la base con su usuario.
5. `[manual]` el kit queda instalado y con actividad en al menos tres PC que no sean la del administrador.
6. `[mecanico]` `npm run check` sale 0.
7. `[mecanico]` (precisión A) `node --test test/session.test.ts test/panel.test.ts` sale 0: un lector y un
   contribuidor entran al panel, ven su cuenta, cambian su contraseña y descargan el kit; cualquier otra ruta del
   panel les responde 403.
8. `[manual]` (precisión A) revisión de seguridad de la puerta nueva antes de dar la spec por verificada.

## Alcance
- Armado y descarga del kit, cabecera de versión, datos por usuario, aviso de versión, columnas y filtros en
  Usuarios, aviso en Inicio, guía 2, README del kit.
- «Mi cuenta» abierta a los cuatro roles (precisión A).

## Fuera de alcance
- Instalar el kit a distancia: Claude Code se configura en la PC de cada persona.
- El mv3-kit del programa hipocampo (SC-2026-008b).
- Obligar a usar el kit.
- El resto de SC-2026-026 (cuentas de servicio, clientes OAuth, quitar el propio segundo factor): sigue en borrador.

## Para revisar
Firmada el 2026-12-03 («si, firmo 033 y 034 con esas precisiones»): se implementa con las recomendaciones de abajo y
con dos precisiones de la firma, en orden 033 → 034:

- **A.** De SC-2026-026, esta spec toma solo lo que necesita: «Mi cuenta» se abre para los cuatro roles y el botón
  aparece en toda sesión, no solo en la que entró con contraseña. Quien entró sin contraseña ve en su cuenta solo
  «Instalar en mi PC». El resto de 026 queda para cuando se firme.
  - Decisión del 2026-12-03 («Puerta solo a su cuenta»): hoy el servidor deja entrar al panel solo a revisores y
    administradores (`src/http/auth.ts:189-194`, ADR-018); un contribuidor o un lector inicia sesión, pero cada
    pedido le responde 403. Se les abre una puerta limitada, con el mismo mecanismo que la contraseña temporal
    (`src/http/auth.ts:208-219`): solo las rutas de su cuenta, y cualquier otra, 403 desde el servidor. Por eso la
    spec pasa a `toca_auth: true`, pide aprobación humana y suma los criterios 7 y 8.
- **B.** El código y los criterios mecánicos se hacen ya. Los criterios 4 y 5 esperan a SC-2026-017 en la red y a
  `publicUrl` en el servidor real: sin eso, ningún compañero llega a su cuenta ni a la descarga.

1. **El uso diario del desarrollador es una terminal** (`/kb:contexto`, `/kb:cerrar`, `/kb:doc` en Claude Code).
   «Nada por línea de comandos» solo puede valer para quien administra y revisa. **Recomendación**: decirlo así.
2. Mostrar la última actividad por persona es un dato de seguimiento. **Recomendación**: visible solo para
   administradores, y avisar al equipo que se registra.
3. Los criterios 4 y 5 no son de código: son los que dicen si la base se usa. **Recomendación**: no dar la spec por
   verificada sin ellos.

## Trazas
- Revisión crítica del 2026-11-27 (frente de planes, pedido P7 y hallazgo 3; inventario consola ↔ panel, filas 42 y
  58; frente de curación, «adopción de dos personas»).
- ADR-021 (kit de Claude Code), SC-2026-008 (kit 0.9.0), `mejoras-pendientes.md` §4.
- Implementación (2026-12-03, en `kb-mcp-e7`, rama `etapa-7`):
  - `src/kit/zip.ts`: el ZIP (deflate, nombres UTF-8) sin dependencias. `src/kit/kit.ts`: la carpeta `kit/`
    del código del servidor, su versión (la del plugin), `kitFiles`, `compareVersions` y `kitVersionOf`.
    `src/kit/activity.ts`: `actividad-kit.json` en la carpeta de configuración.
  - `src/service/kit.ts`: `kitInfo`, `downloadKit` (409 `NO_PUBLIC_URL`, auditoría `descargar_kit`),
    `noteKitVersion`, `kitUse` (`aviso_kit`), `kitUsage` (administrador) y `peopleWithoutKit`
    (`personas_sin_kit` en `/status`).
  - MCP: la versión del kit en `src/mcp/http.ts`; la actividad y `aviso_kit` en `execute`
    (`src/mcp/envelope.ts`), en `kb` y en `kb-grafos`; anotarlas nunca hace fallar una herramienta.
  - Panel: la puerta en `src/http/auth.ts` (`OWN_ACCOUNT_ROUTES`); las rutas en `src/http/admin/router.ts`;
    `web/core/kit.js`, el organismo `KitInstall`, «Mi cuenta» para los cuatro roles (`routes.js`, `homeFor`,
    `app.js`), las columnas y los filtros de Usuarios (`UserTable`, `UsersPage`) y el aviso en Inicio.
  - Instalador: lee `servidor.json` y registra `kb` con `--header $kitHeader`.
  - Documentación: guía 2 con su PDF, `docs/04`, `contratos-mcp.md` y `seguridad.md` (E2).
  - Pruebas: `test/kit.test.ts` (criterio 1, con un lector de ZIP que comprueba cada CRC),
    `test/http.test.ts` (criterio 2), `test/web.test.ts` (criterio 3) y `test/session.test.ts` y
    `test/panel.test.ts` (criterio 7). El zip se comprobó también con «Expand-Archive» de Windows: 15
    archivos, el instalador con su BOM.
- Precisiones:
  1. Se suma `GET /me/kit/info` (versión, archivo, servidor y modo), dentro de la puerta de la cuenta: con
     eso «Mi cuenta» muestra la versión, los pasos según el modo y si falta la dirección, antes de descargar.
  2. `entradas_30d` cuenta el conocimiento (las clases de SC-2026-018), no el catálogo: una carga de
     cientos de opciones no dice que alguien use la base.
  3. La última actividad la mueve usar una herramienta de `kb` o de `kb-grafos`, no que Claude Code se
     conecte al abrirse: «sin actividad» es no usar la base. La versión del kit se anota en cualquier pedido.
  4. El archivo se escribe al cambiar la versión, al dar el aviso y, por el uso, como mucho cada 10 minutos
     por persona; en memoria está siempre al día.
  5. Una cuenta de servicio es un script: no deja actividad, no recibe el aviso y no cuenta en Inicio.
  6. «Sin actividad» (Inicio y el filtro) es sin kit o sin uso en 14 días.
  7. La línea de `hosts` la arma el navegador: si el panel se abrió por una dirección IP y el kit conecta
     por nombre, esa IP es la del servidor.
  8. En el instalador manda `-Url`, después `servidor.json`, después la `KB_URL` guardada. El modo de
     `servidor.json` vale solo en una instalación nueva: una conexión ya hecha conserva su forma. Una
     conexión `kb` sin la cabecera de esta versión del kit se registra otra vez.
  9. En «Mi cuenta», el segundo factor sigue siendo de revisor y administrador; con contraseña temporal no se
     pide el kit (esa sesión no lo alcanza).
- Verificación mecánica (2026-12-03):
  - Mutaciones 31/31 (`herramientas/mutaciones-sc033.json`): la puerta, el zip, el aviso, la actividad, los filtros
    de Usuarios, el instalador y las rutas del panel.
  - Batería sobre `25a8558`: se cortó en el lint, por el formato de tres pruebas (amend `95f5faa`).
  - Batería sobre `95f5faa`: 609/630 en 115 minutos, con la máquina saturada. Las 21 fallas fueron de Windows al
    crear procesos de git: 17 `spawn UNKNOWN`, y git que falló sin mensaje («El vault no admite escrituras: »).
    Ninguna es una aserción. Los cuatro archivos donde cayeron (`projects`, `proposals`, `restaurar` y
    `service`), repetidos solos, dan 41/41.
  - Se cumplen los criterios 1, 2, 3, 6 y 7. Faltan el 4 y el 5 (con SC-2026-017 en la red y `publicUrl`) y el 8
    (revisión de seguridad de la puerta).
  - Hallazgo aparte, de antes: cuando git falla sin escribir en stderr, `check()` de `src/vault/git.ts` deja el
    detalle vacío, porque toma el stderr vacío en lugar del mensaje del error.

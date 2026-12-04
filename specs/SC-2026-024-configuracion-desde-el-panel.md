---
id: SC-2026-024-configuracion-desde-el-panel
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-04
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E10
horas: 16
depende_de: [SC-2026-016, SC-2026-023]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/config.ts                   # qué clave se aplica en caliente, al reiniciar o solo al instalar
  - kb-mcp/src/service/server-config.ts    # nuevo: leer, validar, escribir y aplicar
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/src/http/middleware.ts          # los límites por minuto se leen al usarlos
  - kb-mcp/src/http/account/router.ts      # el largo mínimo de la contraseña se lee al usarlo
  - kb-mcp/src/http/warnings.ts            # certificado: cambio y aviso
  - kb-mcp/web/pages/ServerPage.js         # pestaña «Configuración»
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # nombres aceptados, red del panel, fecha de corte de los tokens, certificado
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-024 — La configuración del servidor se ve y se cambia desde el panel

## Problema
`kb.config.json` tiene 37 claves y el panel no cambia ninguna: cada ajuste es abrir el archivo en la máquina del
servidor, editarlo a mano y reiniciar, y una clave mal escrita deja el servidor sin arrancar. Entre esas claves están
`publicUrl` (sin ella no hay enlace para restablecer la contraseña ni OAuth) y el certificado, que vence el
2027-01-28.

## Evidencia (verificada contra el código el 2026-11-27 y de nuevo el 2026-12-04 sobre `etapa-7` = `68e18e5`)
- `src/config.ts:118-178`: esquema estricto de `kb.config.json` (37 claves: SC-2026-017 sumó
  `admin.allowedNetworks`); el comentario dice «the administrator edits this file by hand».
- `src/http/admin/router.ts:163-177`: `GET /config` devuelve tres límites; no hay ruta que escriba.
- `kb-servidor/kb.config.json`: no tiene `publicUrl`; `src/service/accounts.ts:551-555`: sin ella no se arma el
  enlace de restablecer.
- `src/http/warnings.ts:19-34` y `src/http/app.ts:97-100`: el certificado se lee al arrancar y su vencimiento solo
  sale en `/healthz` y en la consola.
- `src/graph/config.ts:72-96` y `web/pages/GraphsPage.js:61`: la configuración de los grafos ya se edita desde el
  panel, con validación y auditoría; sirve de modelo.
- Varias claves se leen una sola vez, al arrancar: los límites por minuto (`src/mcp/http.ts:37-40`,
  `src/http/graphs/router.ts:99-102`, `src/http/documents/router.ts:35-39`, `src/http/admin/router.ts:69`), el
  intervalo de sincronización (`src/http/lifecycle.ts:65-66`), el largo mínimo de la contraseña en la página de
  restablecer (`src/http/account/router.ts:50`), la memoria de los grafos (el almacén la recibe al arrancar,
  `src/service/context.ts:146`), los tamaños de pedido (`src/http/app.ts:89`, `src/mcp/http.ts:33`, `rawFile` en los
  routers) y `publicUrl`, cuyo nombre entra en los nombres aceptados (`src/http/app.ts:81`) y de la que depende montar
  OAuth (`src/http/app.ts:104`).
- SC-2026-023 ya dejó la vuelta atrás: el supervisor arranca a prueba un `kb.config.json` distinto del último que
  arrancó (`kb.config.json.bueno`) y, si no arranca, lo aparta en `kb.config.json.rechazado`
  (`src/supervisor/supervisor.ts:32-39`).

## Comportamiento esperado
- **Sistema → Servidor → Configuración** muestra todas las claves con su valor, si viene del archivo o es el valor
  por omisión, una línea que explica para qué sirve y cuándo se aplica.
- Cada clave pertenece a uno de tres grupos, definidos junto al esquema. **Regla**: una clave es «en caliente» solo si
  todo el código que la usa la lee al usarla, y una prueba lo demuestra; si no, es «al reiniciar».
  - **En caliente**: `limits.requestsPerMinute`, `limits.requestsPerMinutePerIp` (el limitador pasa a leerlos al
    usarlos), `limits.maxBodyBytes`, `limits.maxOperations`, `limits.maxDiffBytes`, `graphs.maxGraphBytes`,
    `graphs.prepareMemoryMb`, `graphs.shrinkTolerance`, `graphs.staleAfterDays`, `manualAuthor.*`,
    `auth.passwordMinLength` (la página de restablecer pasa a leerlo al usarlo), `auth.personalTokensUntil`. Se aplican
    al guardar.
  - **Al reiniciar**: `host`, `port`, `allowedHosts`, `allowedOrigins`, `admin.host`, `admin.port`,
    `admin.allowedNetworks`, `tls.certFile`, `publicUrl`, `limits.maxRequestBytes`, `limits.maxDocumentBytes`,
    `watchIntervalSeconds`, `quietSeconds`, `graphs.maxLoaded`, `graphs.unloadAfterMinutes`. Al guardar quedan
    «pendientes de reinicio», con el botón de SC-2026-023 y su vuelta atrás.
  - **Solo en la instalación** (se muestran, no se editan): `vaultDir`, `auth.database.*`, `trustProxy`,
    `admin.enabled`, `tls.keyFile`.
- Guardar valida **el archivo entero** con el esquema estricto y las reglas entre claves antes de escribir, escribe de
  forma atómica, guarda la versión anterior y anota en la auditoría cada clave con su valor de antes y de después. Pide
  confirmación (SC-2026-016).
- **Certificado**: «Cambiar el certificado» recibe el archivo `.pem` del certificado (nunca la clave privada),
  comprueba que corresponde a la clave privada instalada y que no está vencido, lo guarda **en un archivo nuevo**,
  cambia `tls.certFile` y pide reinicio; nunca escribe sobre el certificado actual, así la vuelta atrás de SC-2026-023
  trae el anterior si el servidor no arranca con el nuevo. Inicio avisa 30 días y 7 días antes del vencimiento, con
  la fecha.
- El panel no deja guardar un `admin.host` o un `admin.allowedNetworks` que dejarían afuera a la sesión que lo está
  cambiando.
- Antes de guardar `auth.personalTokensUntil`, el panel muestra cuántas personas quedan sin acceso por no tener
  contraseña.

## Contrato
```yaml
# Implementado bajo /api/admin/server/config (precisión 1 de «Trazas»): GET /api/admin/config sigue igual.
- GET /api/admin/server/config                    # administrador
  respuesta: { claves: [{ clave, valor, origen: archivo|omision|entorno, aplica: caliente|reinicio|instalacion,
                          tipo, ayuda, en_uso? }],
               pendiente_de_reinicio: string[], certificado?: { vence, sujeto }, certificado_nuevo?: { vence, sujeto },
               sin_contrasena?: number,            # personas que perderían el acceso con auth.personalTokensUntil
               problema?: string }
- PUT /api/admin/server/config                    # administrador de todos los proyectos + confirmación
  cuerpo: { cambios: { <clave>: <valor> | null } }        # null vuelve al valor por omisión
  respuesta: { aplicadas: string[], pendiente_de_reinicio: string[] }
  errores: [400 INVALID_ARGUMENT con la clave y el motivo del esquema, 403 clave de instalación,
            409 LOCKS_OUT_SESSION si deja afuera a quien guarda]
- PUT /api/admin/server/config/certificate        # administrador de todos los proyectos + confirmación
  cuerpo: { certificado: <el texto del .pem> }
  respuesta: { archivo, vence, sujeto, pendiente_de_reinicio }
  errores: [400 no corresponde a la clave instalada, 400 vencido o todavía no vigente, 400 trae la clave privada,
            501 NOT_CONFIGURED sin TLS]
- auditoría: `cambiar_configuracion` { clave, antes, despues }; `cambiar_certificado` { vence }
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/server-config.test.ts` sale 0: una clave en caliente cambia el comportamiento sin
   reiniciar (el límite de pedidos por minuto); una de reinicio queda pendiente y no cambia hasta reiniciar; una de
   instalación responde 403; un valor inválido responde 400 y el archivo queda igual, byte por byte.
2. `[mecanico]` la misma prueba: la auditoría trae antes y después; sin confirmación responde 403
   `CONFIRMATION_REQUIRED`; un cambio que deja afuera a la sesión responde 409.
3. `[mecanico]` `node --test test/http-panel.test.ts` sale 0: un certificado que no corresponde a la clave se
   rechaza; uno válido queda pendiente de reinicio.
4. `[manual]` en el servidor real: fijar `publicUrl` desde el panel, reiniciar desde el panel y generar un enlace de
   restablecer que abre.
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- Clasificación de las claves, lectura y escritura, certificado, aviso de vencimiento en Inicio, docs/04, guías 1 y 2
  (dejan de mandar al Bloc de notas), `seguridad.md`.

## Fuera de alcance
- Cambiar la base de datos de las cuentas, la carpeta del vault o la clave privada del certificado: son de
  instalación. Un `auth.database.host` cambiado por la web decide quién es administrador.
- Renovar el certificado con la autoridad que lo emite: lo hace TI; el panel solo lo recibe.
- La configuración de los grafos: ya está (SC-2026-002).

## Para revisar
Firmada el 2026-12-04 («si»): se implementa con las cinco recomendaciones de abajo, ya volcadas en «Comportamiento
esperado». Toca la autenticación: lleva revisión de seguridad antes de cerrarse. Queda en la rama `etapa-7` y pasa a
`main` con SC-2026-023, cuando SC-2026-017 esté en la red.

1. **No todas las claves «en caliente» lo eran**: varias se leen una sola vez, al arrancar (ver «Evidencia»).
   **Recomendación**: la regla de arriba; los límites por minuto y el largo de la contraseña pasan a leerse al
   usarlos (el criterio 1 usa el límite) y el resto de lo que se fija al arrancar, `publicUrl` incluida, va a «al
   reiniciar», que desde SC-2026-023 es un botón con vuelta atrás.
2. **Certificado**: **Recomendación**: guardarlo en un archivo nuevo y cambiar `tls.certFile`, nunca escribir sobre
   el actual.
3. La lista de claves de instalación es la que el frente de seguridad marcó como «equivale a toma total o a quedar
   afuera». **Recomendación**: no moverla.
4. ¿El aviso del certificado a 30 días? **Recomendación**: 30 y 7; hoy faltan 55.
5. `auth.personalTokensUntil` corta los tokens personales de todos. **Recomendación**: que el panel muestre, antes de
   guardar, cuántas personas quedan sin acceso por no tener contraseña.

## Trazas
- Revisión crítica del 2026-11-27 (inventario consola ↔ panel, filas 24, 52 y 56; tabla de controles de seguridad).
- ADR-023 (`publicUrl`, tokens personales), SC-2026-002 (configuración de grafos editable), SC-2026-023 (supervisor y
  vuelta atrás de la configuración).
- Implementación (2026-12-04, en `kb-mcp-e7`, rama `etapa-7`):
  - `src/config.ts`: `CONFIG_KEYS` (las 37 claves en el orden del esquema, con cuándo se aplican, su tipo y su ayuda),
    `configProblems` (el esquema y las reglas entre claves, clave por clave), `valueAt` y `withValueAt`, y
    `panelExposureIssue`, que se mudó aquí desde `src/http/app.ts` (que la reexporta).
  - `src/service/server-config.ts` (`serverConfig`, `changeServerConfig`, `replaceCertificate`) y
    `src/service/certificate.ts` (lectura, aviso de la consola, aviso de Inicio a 30 y 7 días, revisión de un
    certificado nuevo; `src/http/warnings.ts` lo reexporta).
  - En caliente: `rateLimit` acepta el límite como función y los cinco routers lo leen así; la página de restablecer
    lee el largo mínimo al mostrarse. Lo demás del grupo ya se leía al usarse (`ctx.deps.config`).
  - Rutas `GET`/`PUT /server/config` y `PUT /server/config/certificate`; código `LOCKS_OUT_SESSION` (409); la
    auditoría guarda `cambios[]` `{ clave, antes, despues }`.
  - Panel: Sistema → Servidor con las pestañas «Estado» y «Configuración»; `ConfigKeys`, `CertificateBox` y la lógica
    en `web/core/server.js`.
  - Documentación: `docs/04`, `seguridad.md` y las guías 1 y 2 con sus PDF.
  - Pruebas: `test/server-config.test.ts` (criterios 1 y 2), `test/http-panel.test.ts` (criterio 3),
    `test/warnings.test.ts` (avisos y certificado vencido o todavía no vigente), `test/web.test.ts`.
- Precisiones:
  1. Las rutas quedan bajo `/server/config`, en Sistema → Servidor, y no en `/config`: `GET /config` lo pide el panel
     con cualquier rol al entrar (límites, formatos, roles y tipos), y seguir igual era parte del contrato.
  2. `publicUrl` va a «al reiniciar»: su nombre entra en los nombres aceptados y de ella depende montar OAuth, las dos
     cosas al arrancar. `graphs.maxLoaded` y `graphs.unloadAfterMinutes` quedan «al reiniciar» como se firmó, aunque el
     almacén lee el objeto al usarlo: así no hay que probar qué pasa con los grafos ya cargados al bajar el tope.
  3. Una clave en caliente se aplica cambiando, en su lugar, el objeto de configuración que comparten el servicio, los
     routers y los grafos; «pendiente de reinicio» es toda clave cuyo valor en el archivo no es el que corre (también
     una cambiada a mano en el archivo).
  4. `auth.personalTokensUntil` se aplica en caliente solo si el servidor ya corre con las cuentas en la base y con
     `publicUrl`: si no, OAuth (el camino que reemplaza a los tokens) no está montado y el corte dejaría a todos sin
     entrar; espera al reinicio.
  5. Guardar revisa también `panelExposureIssue` (el panel fuera de loopback sin TLS), la regla entre claves con la que
     `kb serve` no arranca: un archivo con el que el servidor no arrancaría no se guarda.
  6. Cambiar la configuración o el certificado es de un administrador de **todos** los proyectos, y nunca de un agente
     en su nombre: un administrador limitado (SC-2026-016) recibe 403.
  7. Un objeto entero (`{ "auth": { "database": … } }`) no es una clave y responde 400: por ahí se colaría una clave de
     la instalación. Una clave que fija una variable de entorno (`KB_PORT`, `KB_VAULT`) se muestra con origen
     `entorno` y no se cambia (400).
  8. El cierre por la dirección compara `admin.host` con la dirección del servidor por la que entró la sesión: `::1`
     deja afuera a quien entra por 127.0.0.1 aunque los dos sean de esta máquina; `0.0.0.0`, a quien entra por IPv6.
  9. La respuesta trae `tipo` (texto, número, decimal, lista, fecha, sí o no), para que el panel ofrezca el campo justo
     aunque la clave no tenga valor, y `certificado_nuevo` cuando el archivo ya nombra otro certificado.
  10. Inicio muestra el certificado como aviso desde 30 días antes y como problema desde 7 y una vez vencido; la consola
      y `/healthz` siguen como estaban.
- Verificación (2026-12-04): criterios 1, 2, 3 y 5 en verde. Mutaciones 38/38 (`herramientas/mutaciones-sc024.json`;
  al armarlas se agregaron a la prueba el objeto entero y la clave de una variable de entorno, precisión 7, antes del
  commit); batería 674/674 sobre `97f8811` (67 min), con tipos y lint en 0. Queda el criterio 4 (manual, en el
  servidor real, con 023 y 024 en `main`) y la revisión de seguridad (toca la autenticación).

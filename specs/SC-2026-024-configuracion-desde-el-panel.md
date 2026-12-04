---
id: SC-2026-024-configuracion-desde-el-panel
tipo: cambio
clase: funcion
estado: lista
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
  restablecer (`src/http/account/router.ts:50`), la memoria de los grafos (`src/graph/store.ts:243` y `:345`), los
  tamaños de pedido (`src/http/app.ts:89`, `src/mcp/http.ts:33`, `rawFile` en los routers) y `publicUrl`, cuyo nombre
  entra en los nombres aceptados (`src/http/app.ts:81`) y de la que depende montar OAuth (`src/http/app.ts:104`).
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
- GET /api/admin/config                           # administrador
  respuesta: { claves: [{ clave, valor, origen: archivo|omision, aplica: caliente|reinicio|instalacion, ayuda }],
               pendiente_de_reinicio: string[], certificado?: { vence, sujeto },
               sin_contrasena: number }            # personas que perderían el acceso con auth.personalTokensUntil
  # (los límites, formatos, roles, tipos y secciones que hoy devuelve siguen igual)
- PUT /api/admin/config                           # administrador + confirmación
  cuerpo: { cambios: { <clave>: <valor> | null } }        # null vuelve al valor por omisión
  respuesta: { aplicadas: string[], pendiente_de_reinicio: string[] }
  errores: [400 INVALID_ARGUMENT con la clave y el motivo del esquema, 403 clave de instalación,
            409 LOCKS_OUT_SESSION si deja afuera a quien guarda]
- PUT /api/admin/config/certificate               # administrador + confirmación; cuerpo: el .pem del certificado
  errores: [400 no corresponde a la clave instalada, 400 vencido]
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

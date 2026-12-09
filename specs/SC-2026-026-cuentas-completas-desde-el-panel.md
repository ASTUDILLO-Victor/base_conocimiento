---
id: SC-2026-026-cuentas-completas-desde-el-panel
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-08
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E12
horas: 12
depende_de: [SC-2026-016, SC-2026-033]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/http/admin/schemas.ts       # alta con `servicio` y `entrega`
  - kb-mcp/src/http/admin/router.ts        # clientes OAuth, `/me/*`
  - kb-mcp/src/http/auth.ts                # `OWN_ACCOUNT_ROUTES`
  - kb-mcp/src/service/accounts.ts
  - kb-mcp/src/service/users.ts            # alta en un paso, último administrador
  - kb-mcp/web/pages/AccountPage.js
  - kb-mcp/web/pages/UserDetailPage.js     # el botón que siempre falla
  - kb-mcp/web/pages/UserCreatePage.js
cumplimiento:
  datos_personales: true        # nombres y correos de las cuentas
  datos_pago: false
  toca_auth: true
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-026 — Cuentas completas desde el panel: de servicio, clientes OAuth, segundo factor propio y lo de cada persona en «Mi cuenta»

## Problema
Varias operaciones de cuentas existen solo en la consola (cuentas de servicio, clientes OAuth), dos rutas del servidor
no tienen pantalla, un botón del panel falla siempre y suma un intento fallido, un contribuidor o un lector no puede
activar su segundo factor ni ver sus sesiones, y dar de alta a una persona son dos pasos a mano.

## Evidencia (verificada contra `etapa-7` = `ff3982e` el 2026-12-08)
- Ya no es un problema, lo resolvieron otras specs: «Mi cuenta» para los cuatro roles y como inicio de contribuidores
  y lectores (SC-2026-033: `web/routes.js:73,137-139`), «Devueltas» del lado del MCP (SC-2026-019: `returnedTo`),
  `publicUrl` desde el panel (SC-2026-024) y el enlace de un solo uso por 24 horas (SC-2026-016: `issueReset`,
  `src/service/accounts.ts:547-584`, ruta `POST /users/:user/restablecer`, `src/http/admin/router.ts:317`).
- `src/cli/kb.ts:51,616-624`: `kb usuarios crear --servicio`; el servicio ya lo admite (`createUser` y
  `checkServiceRole`, `src/service/users.ts:204-246`), pero el alta del panel no tiene el campo
  (`newUserBody`, `src/http/admin/schemas.ts:40-47`) y `web/components/organisms/UserDetails.js:24` solo lo muestra.
- `src/cli/kb.ts:66-69,686-720`: `kb clientes listar | registrar | quitar`; el servicio ya existe
  (`listClients`, `registerManualClient`, `removeOAuthClient`, `src/service/oauth.ts:520-576`), sin ruta en el panel.
- `src/http/admin/router.ts:124,145`: existen `/me/segundo-factor/codigos` y `/me/segundo-factor/quitar`; nada en
  `web/` las llama.
- `src/http/auth.ts:188`: `OWN_ACCOUNT_ROUTES` abre a contribuidores y lectores solo `GET /me`, `PUT /me/contrasena`,
  `GET /me/kit`, `GET /me/kit/info` y `DELETE /session`: no pueden activar su segundo factor; y `AccountPage.js:44`
  pide el estado de la cuenta por `/users/:yo/cuenta`, que es de revisores.
- `web/components/organisms/AccountCard.js:50` y `web/pages/UserDetailPage.js:100,338-342`: «Quitar segundo factor»
  se ofrece sobre el usuario propio; `removeSecondFactor` (`src/service/accounts.ts:736-760`) lo trata como dueño,
  exige una contraseña que el panel no envía, responde «La contraseña no es correcta» y cuenta un intento fallido.
- `src/service/oauth.ts:380`: con contraseña temporal, OAuth pide «un enlace»; desde SC-2026-033 la persona puede
  entrar al panel y cambiarla en «Mi cuenta».
- `web/pages/UserCreatePage.js:52`: el alta entrega solo un token; la contraseña es un segundo paso a mano.
- `web/app.js:46-56`: «Su token vence» se muestra también a quien entró con contraseña.
- `src/service/users.ts:262-264,363`: un administrador no puede degradarse ni revocarse a sí mismo, y uno limitado
  (SC-2026-016) no alcanza a uno con todos los proyectos, así que hoy el último no se pierde por esas dos vías; pero
  la guarda está repartida en cada operación, no existe un `LAST_ADMIN` que la nombre, y el último sí puede quitarse
  el segundo factor desde el panel.

## Comportamiento esperado
- **Cuenta de servicio**: el alta del panel tiene «Es una cuenta de servicio» (rol máximo contribuidor, proyectos
  explícitos, días de vencimiento elegidos a mano). El token se muestra una sola vez. Solo con las cuentas en la base.
- **Clientes OAuth**: Sistema → Usuarios → «Aplicaciones conectadas» lista los clientes, registra uno a mano (nombre y
  puerto; muestra el comando `claude mcp add` que devuelve el servicio) y lo quita. Registrar y quitar piden la
  sesión confirmada (SC-2026-016).
- **«Mi cuenta»** (ya existe para los cuatro roles) suma, para todos: activar el segundo factor y cambiarlo por otro,
  regenerar los códigos de respaldo (contraseña y código), quitar el segundo factor propio (contraseña y código; a
  quien su rol se lo exige, el próximo ingreso le pide uno nuevo), el vencimiento de su token y las sesiones
  abiertas con «Cerrar las demás».
- Contribuidores y lectores ven además «Mis propuestas» (estado y resolución) y «Devueltas a usted» (lo de SC-2026-019,
  con la nota de quien la devolvió). Del panel no ven nada más.
- En la ficha de un usuario, sobre uno mismo, «Quitar segundo factor» no se ofrece: lleva a «Mi cuenta». El servidor
  responde a `DELETE /users/:yo/segundo-factor` desde el panel con 400 y esa pista, **sin contar un intento fallido**.
- **Alta en un paso**: al crear una persona con las cuentas en la base, el panel entrega por omisión un **enlace de
  primer ingreso** (el mismo mecanismo de SC-2026-016: un solo uso, 24 horas) con el que elige su contraseña; el
  segundo factor lo configura al entrar si su rol lo exige. El token personal se entrega solo si se pide. Sin
  `publicUrl`, el alta se rechaza **antes de crear nada** con `NOT_CONFIGURED` y la pista de fijarla en Sistema →
  Servidor, o se elige entregar solo el token.
- «Dar contraseña temporal» se sigue ofreciendo: la persona la cambia en «Mi cuenta». El rechazo de OAuth con
  contraseña temporal le dice eso, en vez de pedir un enlace.
- «Su token vence» aparece solo en sesiones abiertas con token.
- El **último administrador activo con todos los proyectos** no puede perder el rol, «todos los proyectos» ni ser
  revocado desde el panel (409 `LAST_ADMIN`); la consola sigue siendo la salida de emergencia. Sí puede quitarse el
  segundo factor desde «Mi cuenta», con contraseña y código, para cambiar de teléfono (decisión del 2026-12-09).

## Contrato
```yaml
- POST /api/admin/users
    # + servicio?: boolean (rol ≤ contribuidor; `dias` obligatorio; entrega siempre token)
    # + entrega?: enlace | token | enlace_y_token (personas; por omisión `enlace` con las cuentas en la base, `token` sin ellas)
    # respuesta: { usuario, token?, enlace?, vence? }
- GET  /api/admin/oauth/clients · POST /api/admin/oauth/clients · DELETE /api/admin/oauth/clients/:id   # administrador; POST y DELETE con sesión confirmada
- GET  /api/admin/me/cuenta                      # el estado de la propia cuenta, para los cuatro roles
- GET  /api/admin/me/sessions · POST /api/admin/me/sessions/close-others
- GET  /api/admin/me/propuestas · GET /api/admin/me/devueltas
- OWN_ACCOUNT_ROUTES: + /me/cuenta, /me/segundo-factor, /me/segundo-factor/confirmar, /me/segundo-factor/codigos,
    /me/segundo-factor/quitar, /me/sessions, /me/sessions/close-others, /me/propuestas, /me/devueltas; el resto de
    `/api/admin` sigue como hoy
- errores: [409 LAST_ADMIN, NOT_CONFIGURED sin publicUrl (pista: Sistema → Servidor), 400 al quitarse el segundo factor por la ruta de otro]
- auditoría: `crear_usuario` (con `servicio` y `entrega`), `registrar_cliente`, `quitar_cliente`, `cerrar_sesiones`
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: una cuenta de servicio con rol revisor se rechaza; su
   token aparece una sola vez; registrar y quitar un cliente OAuth deja su registro en la auditoría; el alta con
   enlace sin `publicUrl` no crea el usuario.
2. `[mecanico]` `node --test test/accounts.test.ts` sale 0: un contribuidor cambia su contraseña y activa su segundo
   factor por `/me/*` y recibe 403 en cualquier otra ruta; el último administrador recibe 409 `LAST_ADMIN`; quitarse
   el segundo factor por la ruta de otro no cuenta un intento fallido.
3. `[mecanico]` `node --test test/web.test.ts` sale 0: un lector que entra llega a «Mi cuenta», no a «Página no
   encontrada»; la ficha propia no ofrece «Quitar segundo factor»; el aviso del token no sale en una sesión con
   contraseña.
4. `[manual]` en el servidor real, con `publicUrl` fijada: crear la cuenta de servicio `prueba-humo` desde el panel y
   dar de alta a una persona con el enlace de primer ingreso.
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- Alta de servicio, clientes OAuth, segundo factor y sesiones en «Mi cuenta» para todos, «Mis propuestas» y
  «Devueltas a usted», enlace de primer ingreso, arreglo del botón, guardia del último administrador, docs/04,
  guía 2, ADR-023 anotado.

## Fuera de alcance
- La página «Mi cuenta» en sí, el kit y la puerta de contribuidores y lectores: los hizo SC-2026-033.
- `kb usuarios migrar` y `kb reparar identidad`: se usaron una vez; quedan en la consola como herramientas de
  migración.
- Recuperar al único administrador que perdió contraseña y teléfono: sigue siendo de consola, a propósito. Si se
  pudiera por la web, el segundo factor no protegería nada.
- Ingreso con el directorio de la empresa (LDAP o similar).

## Para revisar
Firmada el 2026-12-08 («si»): se implementa con las tres recomendaciones de abajo, ya volcadas en «Comportamiento
esperado», y sin lo que ya hicieron SC-2026-019, 024 y 033. Toca la autenticación y datos personales: lleva revisión
de seguridad antes de cerrarse. Queda en la rama `etapa-7`.

1. **La salida de emergencia del administrador sigue en la consola.** Es la cuarta excepción a «todo desde la web»
   (las otras tres están en SC-2026-023). **Recomendación**: aceptarla y tener siempre dos administradores que
   hayan entrado al menos una vez; hoy el segundo nunca inició sesión.
2. El enlace de primer ingreso necesita `publicUrl`. Se fija desde el panel con SC-2026-024, que todavía no está en
   `main`, y hoy el servidor real no la tiene: el criterio 4 espera a eso.
3. ¿Contribuidores y lectores en el panel? **Recomendación**: solo a «Mi cuenta» y a lo suyo (sus propuestas y lo que
   les devolvieron).

## Trazas
- Revisión crítica del 2026-11-27 (frente del panel, hallazgos 6, 8 y 10; inventario consola ↔ panel, filas 6, 9 y
  11).
- ADR-023 (cuentas y OAuth), `mejoras-pendientes.md` §2 (`--servicio` para `prueba-humo`).
- Implementada el 2026-12-08 en `etapa-7`. Precisiones respecto del texto firmado:
  1. **Sin `publicUrl` el error es `NO_PUBLIC_URL` (409)**, el código que SC-2026-033 creó para el kit, no
     `NOT_CONFIGURED` (501): vale para el alta con enlace y también para `restablecer`, que el panel mostraba con el
     título «Este servidor no usa contraseñas». El título de `NOT_CONFIGURED` en el panel pasa a «Falta configurarlo en
     el servidor». `NOT_CONFIGURED` queda para «sin las cuentas en la base».
  2. **`entrega` por omisión es `token` en la API y en la consola**, lo que daban siempre (no se rompe `kb usuarios
     crear` ni un script); el **panel** elige `enlace` por omisión cuando las cuentas están en la base.
  3. La cuenta **siempre tiene su token**: en la base, el token personal lleva el vencimiento de la cuenta. Con
     `entrega: enlace` no se muestra y nadie lo conoce; «Renovar el token» da uno si después hace falta.
  4. **`LAST_ADMIN` cubre el rol, «todos los proyectos» y la revocación, no quitarse el segundo factor.** Quitarlo con
     contraseña y código no deja a nadie afuera (el próximo ingreso pide uno nuevo) y es la única forma de cambiar de
     teléfono: el almacén guarda un solo factor por persona. La consola queda exenta (es la salida de emergencia).
     Como un administrador ya no podía degradarse ni revocarse a sí mismo, la guarda actúa sobre todo cuando el último
     se quita «todos los proyectos» o cuando actúa quien no es un usuario activo. **Confirmado por el usuario el
     2026-12-09**; lo fija la prueba «quitarse el propio segundo factor por la ruta de otro…» de `accounts.test.ts`,
     donde la única administradora se lo quita desde «Mi cuenta».
  5. **Hallazgo y arreglo**: `revokeUser` no miraba el alcance del administrador limitado (SC-2026-016); uno limitado
     a ERP podía revocar a uno de todos los proyectos. Ahora pasa por `requireWithinScope`, como editar.
  6. «Cambiar el segundo factor» es quitarlo y configurar otro en la misma página de «Mi cuenta».
  7. «Cerrar las demás» cierra solo las sesiones del panel; Claude Code (OAuth) sigue, y un cambio de contraseña
     cierra todo, como antes.
  8. Rutas nuevas: `GET /me/cuenta` (el estado de la propia cuenta para los cuatro roles; `AccountPage` lo pedía por
     `/users/:yo/cuenta`, que es de revisores), `GET /me/sessions`, `POST /me/sessions/close-others`,
     `GET /me/propuestas` y `GET /me/devueltas`; todas en `OWN_ACCOUNT_ROUTES` junto con las cuatro de
     `/me/segundo-factor*`.
  9. Auditoría: `crear_usuario` (como siempre) con `counts: { servicio, enlace, token }`, nunca el token ni el enlace;
     `registrar_cliente` y `quitar_cliente` con `confirmada: true`; `cerrar_sesiones` con `counts: { cerradas }`; las
     lecturas nuevas (`ver_sesiones`, `ver_mis_propuestas`, `ver_mis_devueltas`) solo si fallan.
  10. Dónde se prueba cada criterio: las rutas `/me/*` de contribuidores y lectores, en `test/session.test.ts` (la
      prueba de la puerta de SC-2026-033, ampliada); quitarse el segundo factor por la ruta de otro, en
      `accounts.test.ts` y `session.test.ts`; el alta con enlace sin `publicUrl`, en `accounts.test.ts` (necesita la
      base), y sin la base, en `admin-api.test.ts`; «Mis propuestas» y «Devueltas a usted», en `proposals.test.ts`.
  11. Con contraseña temporal, OAuth responde que entre al panel y la cambie en «Mi cuenta» (desde SC-2026-033 puede),
      en vez de pedir un enlace.
- Verificación (criterios 1, 2, 3 y 5): mutaciones 38/38 (`herramientas/mutaciones-sc026.json`, sobre `1af3649`);
  batería 690/690 sobre `482cc7f` (39 min; tipos y lint en 0). Falta el criterio 4 (manual, en el servidor real, con `publicUrl` fijada y
  esta spec en `main`) y la revisión de seguridad (toca la autenticación y datos personales).

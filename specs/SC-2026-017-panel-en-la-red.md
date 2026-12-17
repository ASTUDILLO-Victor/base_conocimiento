---
id: SC-2026-017-panel-en-la-red
tipo: cambio
clase: funcion
estado: verificada
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-11-30
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E3
horas: 8
depende_de: [SC-2026-015, SC-2026-016]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/config.ts                  # `admin.allowedNetworks`
  - kb-mcp/src/http/app.ts                # nombres del panel, HSTS
  - kb-mcp/src/http/middleware.ts         # `panelGate` por red de origen
  - kb-mcp/docs/04-panel-administracion.md
  - kb-mcp/docs/05-guias/01-instalacion-servidor.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # el panel deja de estar solo en la máquina del servidor
  toca_multitenencia: false
requiere_aprobacion_humana: true  # cambia ADR-015: el panel sale de loopback
---

# SC-2026-017 — El panel se abre desde la red interna, por HTTPS

## Problema
El panel responde solo en `127.0.0.1:8788`, por HTTP, en la máquina del servidor. El diseño dice que QA o el líder
verifican «en el panel, en persona», pero ninguno puede abrirlo desde su PC: por eso la cola de verificación la
atiende una sola persona y «todo desde la web» significa hoy «todo desde el escritorio del servidor».

## Evidencia (verificada el 2026-11-27; citas revisadas el 2026-11-30 sobre `2dd4c9c`, sin cambios)
- `src/config.ts:92`: `admin: { enabled: false, host: '127.0.0.1', port: 8788 }`; `kb-servidor/kb.config.json:10` solo
  dice `"admin": { "enabled": true }`.
- En el servidor real: `netstat` muestra `127.0.0.1:8788` (panel) y `0.0.0.0:8787` (MCP); el panel responde por
  `http://127.0.0.1:8788` y no por HTTPS.
- `src/http/app.ts:37-40,47-50`: fuera de loopback el panel exige `tls` y usa TLS en su propio puerto.
- `src/http/app.ts:80-86`: los nombres con que se acepta el panel son `localhost`, `127.0.0.1` y `admin.host`.
- `src/http/middleware.ts:97-105`: `panelGate` solo distingue el puerto propio del panel.
- `docs/02-diseno/ciclo-del-conocimiento.md:25-27,76`: la verificación y las propuestas son del revisor, en el panel.
- `docs/04-panel-administracion.md:38`: sacar el panel de loopback pide «una aprobación aparte» (ADR-015).
- Usuarios reales: 2 administradores, 1 revisor, 3 contribuidores, 1 lector y la cuenta de servicio.

## Comportamiento esperado
- Con `admin.host` en la dirección de la red interna (o `0.0.0.0`) y `tls` configurado, el panel responde en
  `https://<nombre público>:8788/admin/`. Sin `tls`, el servidor no arranca (como hoy).
- `admin.allowedNetworks` es la lista de redes desde las que se acepta el panel, en notación CIDR; por omisión
  `["127.0.0.0/8", "::1/128"]`. Un pedido al panel o a `/api/admin` desde otra dirección recibe 403
  `FORBIDDEN_NETWORK` antes de mirar el token. Con `trustProxy` sin definir se usa la dirección de la conexión.
- El panel acepta en `Host` y `Origin` también el nombre de `publicUrl` y los de `allowedHosts`.
- La sesión es la de SC-2026-016 (30 minutos sin uso, confirmación para lo de alto riesgo, HSTS).
- El servidor avisa al arrancar, y el panel en Inicio, si el panel está fuera de loopback y algún administrador o
  revisor no tiene segundo factor activo; esas cuentas no pueden entrar al panel hasta activarlo.
- Inicio muestra desde dónde se abrió cada sesión de panel en las últimas 24 horas (usuario, dirección, hora).

## Contrato
```yaml
- kb.config.json
  admin: { enabled, host, port, allowedNetworks?: string[] }   # CIDR; por omisión, solo loopback
- cualquier ruta bajo /admin o /api/admin desde una red no permitida:
  403 { ok: false, error: { code: FORBIDDEN_NETWORK, message } }
- GET /api/admin/sessions/recent          # administrador
  respuesta: { ok, data: { sesiones: [{ usuario, rol, direccion, desde }] } }
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/http-panel.test.ts` sale 0: con `admin.host: 0.0.0.0`, `tls` y
   `allowedNetworks: ["10.0.0.0/8"]`, un pedido desde `10.1.2.3` entra y uno desde `192.168.1.5` recibe 403
   `FORBIDDEN_NETWORK`; sin `tls` el arranque falla con el mensaje de `panelExposureIssue`; un `Host` que no está en
   la lista recibe 403.
2. `[mecanico]` `node --test test/accounts.test.ts` sale 0: con el panel fuera de loopback, un revisor sin segundo
   factor no obtiene sesión de panel y recibe la indicación de activarlo.
3. `[manual]` en el servidor real: el revisor abre `https://kb-murano.viamatica.com:8788/admin/` desde su PC, entra
   con contraseña y código, y verifica una entrada.
4. `[manual]` desde una PC fuera de la red permitida el panel responde 403.
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- `allowedNetworks`, nombres aceptados, avisos, sesiones recientes, ADR-015 anotado (el panel sale de loopback con
  TLS, red permitida y SC-2026-015/016 hechas), `seguridad.md`, docs/04, guías 1 y 2.

## Fuera de alcance
- Abrir el puerto 8788 en el firewall y el DNS de `kb-murano.viamatica.com`: lo hace TI. Mientras no haya DNS, cada
  revisor agrega la línea en su `hosts`, como ya hace para el MCP.
- Publicar el panel a Internet o por VPN.
- Que contribuidores y lectores usen el panel: SC-2026-026.

## Para revisar
Firmada el 2026-11-30 («firmo 015, 016 y 017»); se implementa con las recomendaciones de abajo. Por la primera, el
código puede entrar antes, pero el panel del servidor real sale de loopback recién con 015 y 016 verificadas.

1. **Cambia una decisión de seguridad** (ADR-015). Con el panel en la red, una sesión de administrador robada llega
   a todo lo que el panel ofrece. **Recomendación**: aceptarlo solo con SC-2026-015 y SC-2026-016 terminadas y
   verificadas, y con `allowedNetworks` limitado a la red de desarrollo.
2. ¿Puerto propio (8788) o el mismo del MCP (8787)? **Recomendación**: el propio; el firewall puede abrirlo solo a
   quienes revisan.
3. El certificado vence el 2027-01-28 y hoy solo lo avisa `/healthz`: SC-2026-031 lo lleva a Inicio. Sin renovar, el
   panel en red deja de abrir.

## Trazas
- Revisión crítica del 2026-11-27: `netstat` y `curl` contra el servidor real; inventario consola ↔ panel (fila 0).
- ADR-015 (panel de administración), ADR-018 (revisión de personas), SC-2026-011 «Para revisar» 1 y 4.
- Implementación (2026-11-30, en `kb-mcp-e7`, rama `etapa-7`, sobre SC-2026-016 `821bbde`):
  - `src/access/networks.ts` (nuevo): `cidrParts`, `networkCheck` (con `net.BlockList`; una IPv4 escrita como IPv6,
    `::ffff:10.1.2.3`, cuenta como IPv4), `isLoopback`, `panelOnNetwork` y `LOOPBACK_NETWORKS`.
  - `src/config.ts`: `admin.allowedNetworks` (de 1 a 50 redes, cada una en notación CIDR, o el arranque falla).
  - `src/http/middleware.ts` y `app.ts`: `panelGate` responde 403 `FORBIDDEN_NETWORK` a `/admin` y a `/api/admin`
    desde una dirección fuera de la lista, antes del token y del límite por dirección; el nombre de `publicUrl` se
    suma a los nombres del panel.
  - `src/service/accounts.ts`: `enrollmentProblem` en el ingreso (403 `SECOND_FACTOR_ON_SERVER`, auditado).
  - `src/service/security-notices.ts`: `secondFactorGaps` (en `GET /avisos-seguridad`, `sin_segundo_factor`) y
    `recentSessions` (`GET /sessions/recent`); `src/http/warnings.ts`: `secondFactorWarning` para `kb serve`, que
    además dice a qué redes responde el panel.
  - Panel: `SecurityNotices` muestra quién no tiene el segundo factor y `RecentSessions` (nuevo), en Inicio.
  - Documentación: `seguridad.md` E2, ADR-015 anotado, docs/04 y las guías 1 y 2.
- Precisiones:
  1. La regla del ingreso vale para cualquier sesión del panel, no solo la de configurar el segundo factor: con la
     contraseña temporal, quien la interceptara la cambiaría desde su PC. El enlace para elegir la contraseña no
     abre sesión, así que no necesita la regla.
  2. Código propio, `SECOND_FACTOR_ON_SERVER`, y no `SECOND_FACTOR_REQUIRED`: el panel ya usa ese para llevar a
     configurar el factor, que desde otra máquina no se puede. La contraseña se revisa antes: equivocada, responde
     lo de siempre, y el rechazo no cuenta como intento fallido.
  3. «En la red» es `admin.host` fuera de loopback (`127.0.0.1`, `localhost`, `::1`); «otra máquina» es una dirección
     fuera de `127.0.0.0/8` y `::1`. Con el panel solo en esta máquina, nada cambia.
  4. Las sesiones recientes incluyen las ya cerradas: lo que importa es desde dónde se abrieron. Sin la base de
     cuentas no hay sesiones del panel, y la lista sale vacía.
  5. `secondFactorRequired` pasó a `src/access/roles.ts` y las redes a `src/access/`: así el servicio no importa
     de `http/` y no queda un ciclo entre `accounts.ts` y `security-notices.ts`.
  6. La comparación de una IPv4 escrita como IPv6 (`::ffff:10.1.2.3`) la hace `net.BlockList`: la conversión propia
     sobraba (su mutación sobrevivía) y salió en `3c99606`. La guarda `version !== 0` queda por claridad, aunque
     `check` ya responde `false` a lo que no es una dirección (mutante equivalente, fuera de la cuenta).
- Verificación (2026-11-30, sobre `2756cb2` y `3c99606`, en un worktree aparte): pruebas propias 6 de 6 y `config` y
  `warnings` 14 de 14; mutaciones **28/28** (`herramientas/mutaciones-sc017.json`); batería completa con
  SC-2026-016, sobre `2756cb2` (typecheck, lint y todas las pruebas, lo mismo que `npm run check`): **608 de 608** en
  58 minutos; `3c99606`, que solo quita código equivalente, pasó después typecheck, lint, `http-panel` y sus mutaciones. Criterios 1, 2 y 5 cumplidos; el 3 y el 4 son manuales, con el puerto y el DNS de TI.
- **Los criterios 3 y 4 no aplican** (decisión del usuario del 2026-12-15): la base vive solo en esta máquina y no
  se pide nada a TI, así que el panel sigue en loopback (`admin` sin `host`: `127.0.0.1:8788`) y no se abre a la
  red. Lo que hace esta spec queda probado por los criterios mecánicos para el día en que se abra. Llegó a `main` el
  2026-12-15 (`7d98737`).

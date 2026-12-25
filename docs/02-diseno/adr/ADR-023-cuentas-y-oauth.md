---
id: ADR-023
tipo: decision
titulo: Cuentas con contraseña y segundo factor en MySQL, y OAuth para los agentes
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-12
fecha_decision: 2026-11-12
---

# ADR-023 — Cuentas con contraseña y segundo factor en MySQL, y OAuth para los agentes

> Aprobada por el usuario el 2026-11-12 con el plan detallado de la etapa 4 (pasos U0 a U6) del plan
> de los pedidos de los jefes. La base `kb_usuarios` la creó el usuario ese mismo día en el servidor
> de bases de Viamatica con [`docs/sql/kb_usuarios-v2.sql`](../../sql/kb_usuarios-v2.sql).
>
> Anotada el 2026-11-17, al escribir OAuth (paso U5, con sus decisiones aprobadas ese día): el token
> de acceso vale 12 horas y no 8 (una jornada: si Claude Code no lo renueva, la persona entra una vez
> por día); el registro de clientes es solo dinámico (RFC 7591), sin documentos de metadatos por URL
> (CIMD), que obligarían al servidor a salir a internet; no hay scopes OAuth, porque lo que cada uno
> puede hacer sale de su rol; el administrador registra a mano un cliente para un Claude Code que no se
> registre solo (`kb clientes registrar`), y quitar un cliente corta sus tokens al instante.
>
> Anotada el 2026-11-30 (SC-2026-016, antes de abrir el panel a la red con SC-2026-017): la sesión del
> panel vence a los 30 minutos sin uso y a las 8 horas en total, deslizando `expira_en` sin cambiar el
> esquema; las operaciones de alto riesgo piden una sesión confirmada con el segundo factor en los
> últimos 5 minutos (la confirmación vive en memoria, por sesión) y dejan `confirmada: true` en la
> auditoría; el bloqueo cuenta por usuario y dirección (1, 5 y 15 minutos; a los 50 fallos desde una
> dirección, solo allí y hasta que un administrador lo abra); renovar los códigos de respaldo pide
> contraseña y código; un administrador limitado gestiona solo usuarios de sus proyectos. Cae así la
> razón de SC-2026-011 «Para revisar» 4 para no pedir la contraseña al cargar una credencial: el panel
> solo escuchaba en esta máquina.
>
> Anotada el 2026-12-08 (SC-2026-026, cuentas completas desde el panel): las cuentas de servicio y los
> clientes OAuth se dan de alta y se quitan también desde el panel (registrar y quitar un cliente piden
> la sesión confirmada); el alta de una persona entrega por omisión en el panel un enlace de primer
> ingreso, el mismo mecanismo que el de restablecer, y el token solo si se pide (la cuenta lo tiene
> igual: lleva su vencimiento); los cuatro roles activan, renuevan y quitan su segundo factor, ven sus
> sesiones y cierran las demás desde «Mi cuenta»; el último administrador activo de todos los
> proyectos no pierde el rol, todos los proyectos ni el acceso por el panel o la API (409 `LAST_ADMIN`);
> recuperar al único administrador que perdió contraseña y teléfono sigue siendo de consola, a
> propósito.

## Contexto
Hoy cada persona entra con un token `kb_` de 256 bits que emite el administrador, que se guarda como
SHA-256 en `usuarios.json` y vale hasta 365 días (ADR-013). Los jefes pidieron cuentas con usuario y
contraseña, segundo factor, recuperación y una base de usuarios normalizada.

Claude Code, frente a un servidor MCP remoto, admite solo dos formas de autenticarse: una cabecera
fija (el token de hoy) u OAuth 2.1 con el navegador (PKCE S256, metadata RFC 9728, registro dinámico
de clientes). No existe usuario y contraseña por terminal. El SDK instalado
(`@modelcontextprotocol/express` 2.0.2, `server` 2.4.0) trae el lado del servidor de recursos
(`requireBearerAuth`, `mcpAuthMetadataRouter`), pero no un servidor de autorización.

Además, el mismo token abre hoy `/mcp`, `/api/documents` y `/api/admin`: ADR-018 separa persona y
agente por canal, no por token, así que un script con el token de un revisor puede usar el panel.

## Decisión
1. **Las cuentas viven en MySQL**, en la base `kb_usuarios` del servidor de bases de Viamatica
   (MySQL 5.7.27), con el esquema normalizado de `docs/sql/kb_usuarios-v1.sql`: 15 tablas, la versión
   del esquema en `esquema.version`, y un script que se puede volver a correr sin borrar nada. El
   servidor de la kb se conecta con un usuario propio, `kb_app`, que solo lee y escribe esas tablas;
   su contraseña está solo en la variable `KB_DB_PASSWORD`, nunca en `kb.config.json`. El driver es
   `mysql2` (JavaScript puro, licencia MIT, el mismo que usan los microservicios de Murano V3),
   aislado en un solo adaptador.
2. **Sin `auth.database` en la configuración, todo sigue como hoy** con `usuarios.json`: contraseña,
   segundo factor y OAuth quedan apagados. La migración (`kb usuarios migrar`) pasa los usuarios y
   sus tokens vigentes a la base sin cortar a nadie.
3. **Contraseña** de 12 a 128 caracteres, sin reglas de composición (NIST SP 800-63B), guardada con
   scrypt de `node:crypto`; bloqueo progresivo por usuario y por dirección, guardado en la base.
4. **Segundo factor TOTP** (RFC 6238), obligatorio para revisor y admin, opcional para lector y
   contribuidor. El secreto se guarda cifrado con una clave que vive en el servidor de la kb y no en
   la base: un volcado de la base no sirve para generar códigos. Diez códigos de respaldo de un solo
   uso.
5. **Recuperación sin correo**: el administrador emite un enlace de un solo uso que vale 24 horas y
   lo entrega por un canal privado. No hay una opción pública para recuperar la contraseña.
6. **La kb es su propio servidor de autorización OAuth 2.1** para `/mcp`: metadata, registro dinámico
   limitado a direcciones de loopback, página de login en el navegador, PKCE S256, token de acceso de
   12 horas y de refresco de 30 días que rota (el reuso de uno ya usado revoca toda la familia). Lo
   escribe la kb con express, zod y `node:crypto`: el SDK no lo trae, y sumar el SDK v1 solo para eso
   duplicaría el SDK.
7. **Cada token sirve en un solo canal**: el de acceso OAuth en `/mcp`, el de sesión del panel en
   `/api/admin`, y el `kb_` queda para cuentas de servicio (pruebas de humo, CI) cuando termina la
   transición. Así un agente ya no puede usar el panel con el token de una persona.
8. **`/kb:doc` con OAuth**: el agente pide por MCP un ticket de subida de un solo uso (10 minutos,
   solo para `POST /api/documents` de ese usuario) y el script lo usa; en la PC no queda guardado
   ningún secreto.

## Consecuencias
- (+) Cumple el pedido: usuario, contraseña, segundo factor, recuperación y una base normalizada que
  respalda el DBA.
- (+) Los desarrolladores entran desde Claude Code por el navegador, con su contraseña y su código,
  sin copiar tokens a variables de entorno.
- (+) La transición es gradual: los `kb_` vigentes siguen valiendo hasta que se anuncia el corte, con
  dos semanas de aviso.
- (−) Una dependencia nueva (`mysql2`) y la primera conexión saliente del servidor, solo al servidor
  de bases (I3 en `seguridad.md`). Ese servidor no ofrece TLS: entre la kb y la base viajan hashes y
  secretos cifrados, sin contraseñas ni tokens en claro.
- (−) Si la base no responde, nadie nuevo entra: `/healthz` lo informa y los tokens ya verificados
  siguen valiendo 5 minutos.
- (−) MySQL 5.7 no recibe parches de seguridad desde octubre de 2023.
- (−) OAuth exige que todos entren por el nombre `kb-murano.viamatica.com`: con la IP, el recurso no
  coincide y el token se rechaza.
- Reemplaza la alternativa de ADR-013 que dejaba OAuth para una versión 2, que lo anota.

## Alternativas
- **SQLite en el servidor de la kb** (`node:sqlite`): sin dependencias, pero el usuario pidió MySQL,
  en el servidor de bases de la empresa. Descartada.
- **Usuario y contraseña por terminal**: Claude Code no lo admite. Descartada.
- **Active Directory u OAuth corporativo**: hoy la empresa no ofrece un proveedor; queda abierto si TI
  lo propone.
- **Conservar un `kb_` personal solo para subir documentos**: otro secreto de larga vida en cada PC.
  Descartada.

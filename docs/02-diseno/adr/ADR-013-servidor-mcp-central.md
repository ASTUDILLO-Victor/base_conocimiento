---
id: ADR-013
tipo: decision
titulo: Servidor MCP central con tokens emitidos por el propio servidor
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
fecha_decision: 2026-10-28
---

# ADR-013 — Servidor MCP central con tokens emitidos por el propio servidor

> Decidido en sesión con el usuario el 2026-10-28: MCP en un servidor, sin GitLab.

## Contexto
Los desarrolladores deben conectarse a un único servidor para leer y alimentar la KB. Sin GitLab,
la identidad no puede delegarse en tokens de GitLab. El requerimiento pide identificar a cada usuario,
aplicar mínimo privilegio y no abrir puertos sin autorización.

## Decisión
1. `kb-mcp` corre centralizado con el transporte **Streamable HTTP** del SDK v2 (modo sin estado:
   servidor por solicitud, con las herramientas según el rol), detrás de **HTTPS** y accesible solo
   desde la red interna o VPN. El modo stdio queda para desarrollo y pruebas.
2. **Tokens emitidos por `kb-mcp`**: el administrador crea cada usuario (`kb usuarios crear`).
   - El token es aleatorio (256 bits) y se muestra una sola vez.
   - Se guarda **solo su SHA-256** en la configuración del servidor, fuera del vault, junto con
     nombre, email, rol, proyectos permitidos, expiración y estado.
   - Se puede revocar en el momento.
3. Verificación con `requireBearerAuth` + verificador propio: un token desconocido, revocado o
   vencido devuelve 401. `AuthInfo` lleva el usuario, el rol y la expiración.
4. **Roles**: lector, contribuidor, revisor y admin (ADR-007). Los proyectos permitidos van por usuario (`*` = todos).
5. **Auditoría**: JSONL encadenado por hash en el servidor (escrituras, rechazos y lecturas de
   contenido no `interna`), cuya cabeza se copia cada noche con el respaldo.
6. Límite de solicitudes por token.

## Consecuencias
- (+) Identidad por usuario, revocable, sin depender de servicios externos.
- (+) Clientes sin instalación local: solo la URL y el token en Claude Code.
- (−) La gestión de usuarios recae en el administrador (CLI).
- (−) Host, certificado, puerto, servicio y respaldo a cargo de la organización.

## Evidencia
Decisiones del usuario; documentación del SDK v2 (`createMcpHandler`, `requireBearerAuth`, `OAuthTokenVerifier`).

## Alternativas
- **Tokens de GitLab**: descartado junto con GitLab.
- **Active Directory u OAuth corporativo**: más integrado, más complejo; candidato para una v2 si se pide SSO.
  _Desde ADR-023 (2026-11-12), las cuentas tienen contraseña y segundo factor en MySQL, y la kb es su
  propio servidor de autorización OAuth 2.1 para Claude Code; el `kb_` queda para cuentas de servicio._
  _Desde el 2026-11-17 (paso U6), el corte es una fecha: con `auth.personalTokensUntil`, el `kb_` de una
  persona avisa en cada respuesta las dos semanas previas y deja de servir ese día; el de una cuenta de
  servicio (`kb usuarios crear --servicio`: un script o la integración continua, hasta contribuidor, sin
  contraseña) sigue._
- **Sin autenticación en red interna**: viola §7.1. Descartada.

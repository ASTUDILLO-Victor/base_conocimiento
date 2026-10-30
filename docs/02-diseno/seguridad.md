---
id: KB-DIS-004
tipo: documento
titulo: Política de seguridad, permisos y amenazas (v2, sin GitLab)
estado: propuesta
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# Política de seguridad, permisos y amenazas (v2, sin GitLab)

## 1. Modelo de confianza (ADR-012)

| Actor | Acceso | Control duro | Defensa en profundidad |
|---|---|---|---|
| Desarrollador y su agente (Claude Code) | **solo MCP** con token personal | servidor `kb-mcp`: token, rol, proyectos, política de sensibilidad, guarda de rutas, escáner de secretos, auditoría | "ask" para escribir, contenido como datos, contexto inicial solo con IDs y títulos |
| Administrador | escritorio remoto al servidor + CLI `kb` (como un administrador activo registrado, ADR-005) | cuenta del sistema operativo del servidor | historial git y auditoría de todo cambio, respaldo externo |
| Cualquier otro | ninguno | red interna o VPN + HTTPS + token | límite de solicitudes |

Los desarrolladores **no tienen acceso al sistema de archivos del servidor**: su agente no tiene otro camino al vault que el MCP.

## 2. Roles y matriz de permisos

Los roles se definen por usuario en la configuración de `kb-mcp` (fuera del vault), junto con los
proyectos permitidos (`*` = todos).

| Operación | Lector | Contribuidor | Revisor | Admin |
|---|---|---|---|---|
| Buscar, leer, ver relaciones e historial | ✔ | ✔ | ✔ | ✔ |
| Crear entrada / completar secciones o campos / relacionar | — | ✔ publicación inmediata | ✔ | ✔ |
| Proponer un cambio sensible | — | ✔ | ✔ | ✔ |
| Aprobar o rechazar propuestas (no las propias) | — | — | ✔ | ✔ |
| Marcar `verificado` | — | — | ✔ | ✔ |
| Auditar el vault, restaurar versiones | — | — | — | ✔ |
| Reasignar lo firmado con un nombre que nunca fue usuario (`kb reparar identidad`) | — | — | — | ✔ (CLI) |
| Cargar documentos en `doc/`, editar en Obsidian | — | — | — | ✔ (en el servidor) |
| Gestionar usuarios y tokens, cambiar `_Sistema/` | — | — | — | ✔ (CLI o panel, nunca vía MCP) |

## 3. Amenazas (STRIDE + específicas de agentes)

| # | Amenaza | Mitigación | Riesgo residual |
|---|---|---|---|
| S1 | Uso de un token robado | token de 256 bits, guardado con hash en el servidor, expiración, revocación inmediata, solo red interna/VPN, HTTPS, auditoría por usuario | medio (depende de cómo se guarde el token en el equipo) |
| S2 | Atribución a una identidad no autenticada | autoría = usuario verificado: el del token por MCP, un administrador activo registrado en la CLI (ADR-005); las ediciones manuales quedan a nombre del servidor; los datos migrados quedan como `desconocido` | bajo (en la CLI, quien accede al servidor puede usar el nombre de otro administrador: una cuenta del sistema operativo por administrador) |
| S3 | Solicitud desde un navegador (DNS rebinding, CSRF) | `Host` dentro de `allowedHosts` y, si la solicitud trae `Origin` (un navegador), que esté permitido: si no, 403 | bajo |
| T1 | Alterar o borrar contenido | sin borrado directo (propuesta + revisor); todo cambio commiteado; restauración por commit nuevo; respaldo externo nocturno | bajo |
| T2 | Manipular el historial o la auditoría | solo el administrador accede al servidor; cadena de hash en la auditoría; bundle y cabeza de la cadena copiados fuera cada noche | bajo |
| T3 | Sobrescritura silenciosa | `expected_version` + mutex (ADR-008) | bajo |
| R1 | Repudio | commit con autor y trailers `KB-Actor`, `KB-Client` y `KB-Request-Id`; la línea de auditoría encadenada lleva el mismo `request_id` | bajo |
| I1 | Secretos en el vault | escáner antes de escribir (`SECRET_DETECTED`), `audit_vault` periódico y runbook §4 | medio (patrones desconocidos) |
| I2 | Lectura de información restringida | ACL de proyectos por usuario; vault aparte si hace falta; lecturas no `interna` auditadas | bajo |
| I3 | Exfiltración vía agente | contenido como datos; el servidor no hace llamadas salientes | medio |
| D1 | Agotamiento | solicitudes por minuto por dirección IP antes de autenticar (`requestsPerMinutePerIp`) y por usuario después (`requestsPerMinute`), con 429 y `Retry-After`; cuerpo máximo (`maxRequestBytes`, 413); límites de tamaño de notas y documentos; paginación | bajo |
| E1 | Escalada de privilegios vía MCP | herramientas registradas por rol; usuarios, `_Sistema/` y la configuración fuera del MCP | bajo |
| A1 | Prompt injection indirecta | descripciones de las herramientas, "ask" para escribir, lo sensible solo por propuesta; nada se ejecuta desde notas | medio |
| A2 | Alucinación guardada como hecho | el servidor fija `origen: ia` en todo lo que crea un agente (las herramientas no aceptan `origen` y nadie lo cambia después); `verificacion: pendiente`; solo un revisor marca `verificado`; cola de revisión | medio |
| A3 | Duplicación masiva | `POSSIBLE_DUPLICATE`, `audit_vault` de duplicados | bajo |

## 4. Política de secretos

- **Prohibido** guardar contraseñas, tokens, claves, cadenas de conexión con credenciales o `.env`
  en el vault. Se documenta solo el **nombre** de la variable, su propósito y dónde se configura.
- **Detección**: el MCP antes de escribir (`SECRET_DETECTED`, sin mostrar el valor), `kb validar`
  y `audit_vault`. Patrones: claves privadas, AWS, GitLab (`glpat-`), GitHub, npm, JWT, URL con
  credenciales, asignaciones de password/key/token.
- **Runbook de fuga**:
  1. **Rotar la credencial de inmediato.**
  2. Quitarla del contenido vigente.
  3. Evaluar con el administrador si se reescribe el historial local.
  4. Registrar el incidente.
- **Tokens de la KB**: solo su hash en el servidor; en el cliente, variable de entorno de usuario
  o Administrador de credenciales, **nunca** en un `.mcp.json` de un repo.
- **Hallazgo previo, fuera de alcance**: hay secretos en texto plano en `.mcp.json` de varios repos,
  `~/.claude.json` y `npm_token.txt`. Recomendación: moverlos y rotarlos.

## 5. Auditoría y trazabilidad

| Evento | Registro |
|---|---|
| Todo cambio en el vault | commit en el git local (autor, fecha, operación, diff) con los trailers `KB-Actor`, `KB-Operation`, `KB-Request-Id` y `KB-Client` |
| Operaciones por MCP, la CLI o el panel (escrituras, rechazos, descargas de documentos, recargas del índice, lecturas de contenido no `interna`) y ediciones manuales | JSONL del servidor encadenado por hash: fecha, usuario, rol, si se autenticó, canal (`client`), `request_id`, herramienta, IDs, resultado, código de error, commit hecho y commit servido |
| Lo que nunca se registra | contenido de notas, tokens, secretos, prompts |
| Protección | solo el administrador accede; copia nocturna fuera del servidor, con la cabeza de la cadena |

## 6. Confidencialidad y adjuntos

- `interna`: visible para todo usuario con el proyecto permitido. `restringida`: solo para los
  usuarios que la ACL indique (o un vault aparte), con lecturas auditadas.
- **Adjuntos** (`doc/`, solo los carga el administrador): original sin convertir, sha256, límite de
  tamaño. **Nunca se ejecutan**: `.exe`, `.bat`, `.ps1`, `.js`, `.vbs`, `.msi` y documentos con
  macros (`.docm`, `.xlsm`) se rechazan.

## 7. Endurecimiento

- **Servidor**: acceso solo para administradores; `kb-mcp` como servicio con una cuenta sin
  privilegios, acotada a la carpeta del vault y su configuración; HTTPS; puerto abierto solo a la red interna/VPN.
- **Obsidian en el servidor**: sin plugins de la comunidad.
- **Clientes**: token en una variable de entorno de usuario; permisos `ask` para las herramientas de escritura.
- **`kb-mcp`**: versión fijada, `npm ci` con lockfile.

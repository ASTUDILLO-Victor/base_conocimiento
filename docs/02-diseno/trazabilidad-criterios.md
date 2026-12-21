---
id: KB-DIS-006
tipo: documento
titulo: Trazabilidad requerimiento → diseño → verificación (v2)
estado: propuesta
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# Trazabilidad requerimiento → diseño → verificación (v2, sin GitLab)

## 1. Criterios de aceptación (§10 del requerimiento)

| # | Criterio | Diseño | Fase | Evidencia |
|---|---|---|---|---|
| 1 | Vault principal organizado por proyectos | `estructura-vault.md` §2, ADR-001 | 3 | vault creado en el servidor; `kb validar` limpio |
| 2 | Proyectos con módulos y opciones documentados | fichas PRY/MOD/OPC; módulos del código (`murano/application/modules/*`) con `origen: codigo` | 3 | piloto `muranov2-erp` con módulos y opciones |
| 3 | Fixes, funcionalidades y opciones nuevas diferenciados | tipos `fix`, `funcionalidad`, `opcion-nueva` con esquema y carpeta propios | 3 | esquema + validador; vistas Bases por tipo |
| 4 | Contribuciones por usuario autenticado | autoría = usuario verificado en cada commit: el del token por MCP, un administrador registrado en la CLI (ADR-005); vista `Contribuciones.md` | 4 | `get_change_history` filtrado por autor |
| 5 | Carpeta `doc/` por proyecto | `estructura-vault.md` §2; tipo `documento` con sha256; `kb doc registrar` | 3 | plantilla + validador (hash y ruta) |
| 6 | Enlaces y metadatos coherentes | frontmatter + JSON Schema, wikilinks, validación de enlaces | 3 | `kb validar` / Salud sin enlaces rotos |
| 7 | Migración de Engram validada antes de retirarlo | `mapeo-engram.md`, ADR-009, ADR-011 | 3 (prueba) / 5 | conciliación al 100 %, revisión, simulacro de restauración |
| 8 | Claude Code consulta vía MCP | las herramientas de lectura del MCP `kb` (`contratos-mcp.md` §3) y, para el código, las del MCP `kb-grafos` (§3.1, ADR-025) | 4 | prueba de punta a punta desde Claude Code; `kb` y `kb-grafos` conectados en el Claude Code del administrador (SC-2026-001) |
| 9 | Escritura solo dentro de los permisos | token + rol + proyectos en el servidor; herramientas por rol; sensibles por propuesta (ADR-007, ADR-012, ADR-013) | 4 | pruebas: lector sin herramientas de escritura; proyecto no permitido → `FORBIDDEN`; sensible → `SENSITIVE_CHANGE`; token revocado → 401 |
| 10 | Cambios registrados y auditables | commit por cambio + auditoría encadenada (ADR-013) | 4 | `get_change_history`; verificación de la cadena |
| 11 | Conflictos detectados sin sobrescritura | `expected_version` + mutex (ADR-008) | 4 | dos actualizaciones con la misma versión base → la segunda recibe `VERSION_CONFLICT` |
| 12 | Operaciones peligrosas restringidas + recuperación | sin borrado directo; propuesta + revisor; restauración por commit nuevo (desde el panel) | 4 | pruebas de rechazo; restauración verificada |
| 13 | Instalación reproducible | runbooks de servidor, administrador y desarrollador | 3–5 | instalación desde cero siguiendo el runbook |
| 14 | Respaldo, restauración y control de acceso probados | `kb respaldo` diario y cifrado + `kb restaurar` con comparación contra el manifiesto (guía, Parte 8); tokens y roles | 1 (Engram) / 5 | simulacro de Engram **hecho** (F1); simulacro del vault **hecho** el 2026-11-05: respaldo cifrado del servidor encendido, restaurado en carpeta aparte con las 13 comparaciones iguales, `kb validar` sin problemas, servidor levantado sobre la copia en el puerto 18787 y prueba de humo por MCP |

## 2. Requisitos de seguridad (§7)

| Req. | Cobertura |
|---|---|
| 7.1 Autenticación y autorización | token por usuario emitido por el servidor, rol y proyectos, herramientas por rol, permisos aplicados en el servidor (no en el prompt) |
| 7.2 Modificaciones peligrosas | guarda de rutas, direccionamiento por ID, validación de nombres y tamaños, sin sobrescritura silenciosa, sensibles por propuesta, restauración, operaciones en allowlist |
| 7.3 Protección de información | política de secretos, ACL de proyectos, contenido como datos, nada se ejecuta, política de adjuntos |
| 7.4 Auditoría | commit por cambio + JSONL encadenado (escrituras, rechazos, lecturas no `interna`), sin contenido ni secretos, copiado fuera cada noche |
| 7.5 Integridad y concurrencia | versión verificada, git local como control de versiones, verificación de enlaces e IDs |

## 3. Otros requisitos

| Req. | Cobertura |
|---|---|
| 2 / 3.1–3.5 | `estructura-vault.md` |
| 4 (Engram, pasos 1–8) | 1–4 hechos en la F1 (inventario, respaldo, recuperación); 5–8 en `mapeo-engram.md` |
| 5 (servidor) | `arquitectura-despliegue.md` (servidor del vault y servidor MCP en el mismo host, con responsabilidades separadas) |
| 6 (MCP) | `contratos-mcp.md` |
| 8 (tecnologías justificadas) | ADRs: sin bases de datos ni contenedores; dependencias: SDK MCP (+ adaptador Express), zod, YAML, MiniSearch, Ajv; en el navegador, Preact y htm para el panel, sin build (ADR-015); en desarrollo, TypeScript y Biome |
| 11 (instrucciones finales) | hechos separados de inferencias (`01-auditoria.md`), nada destructivo, decisiones registradas |

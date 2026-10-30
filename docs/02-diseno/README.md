---
id: KB-DIS-000
tipo: documento
titulo: Diseño (Fase 2) — v2 sin GitLab
estado: propuesta
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# Diseño (Fase 2) — v2, sin GitLab

> **Cambio de dirección (2026-10-28)**: vault Obsidian **en un servidor interno**; los desarrolladores
> se conectan **solo por MCP**; el administrador carga los documentos y cura el vault. **No se usa GitLab.**

## 1. Documentos

| Documento | Contenido |
|---|---|
| [`arquitectura-despliegue.md`](arquitectura-despliegue.md) | escenario, componentes, servidor, concurrencia, clientes, respaldo |
| [`estructura-vault.md`](estructura-vault.md) | árbol, IDs, nombres de archivo, frontmatter, plantillas, Bases, reglas del validador |
| [`policy/frontmatter.schema.json`](../../policy/frontmatter.schema.json) | JSON Schema 2020-12 (lo usa el código de `kb-mcp`) |
| [`contratos-mcp.md`](contratos-mcp.md) | 13 herramientas por rol, errores, límites, algoritmo de escritura |
| [`seguridad.md`](seguridad.md) | modelo de confianza, roles, amenazas, secretos, auditoría |
| [`mapeo-engram.md`](mapeo-engram.md) | mapeo, normalización de proyectos, procedimiento y retiro |
| [`trazabilidad-criterios.md`](trazabilidad-criterios.md) | 14 criterios y §7 → diseño → evidencia |
| [`adr/`](adr/) | ADR-001 … ADR-014 |

## 2. Resumen

- **Servidor interno** con: el vault `BaseConocimiento/` (Markdown, formato Obsidian) + **git local**
  para el historial (sin remoto, invisible para los usuarios) + el servicio **`kb-mcp`** (Node 24,
  HTTPS, solo red interna/VPN) + Obsidian para el administrador.
- **Desarrolladores**: Claude Code → `kb-mcp` con un **token personal** que emite el administrador.
  Consultan lo que dejaron otros; sus aportes de bajo riesgo se publican al instante
  (`verificacion: pendiente`); lo sensible queda como **propuesta** hasta que un revisor la apruebe.
- **Roles**: lector, contribuidor, revisor y admin, por usuario y proyecto, en la configuración del servidor.
- **Engram** se retira: conocimiento → vault vía MCP; memoria personal → memoria nativa de Claude Code.
- **Respaldo** nocturno fuera del servidor (`git bundle` + configuración + auditoría).

## 3. Decisiones

| # | Decisión | Estado |
|---|---|---|
| 1 | Vault en un servidor con Obsidian, sin GitLab | **resuelta** (ADR-001) |
| 2 | MCP central; devs solo vía MCP; documentos y curaduría solo del administrador | **resuelta** (ADR-002, ADR-013) |
| 3 | Servidor real (SO, host, DNS, certificado, puerto, ubicación de respaldo) | pendiente — no bloquea: se desarrolla en esta máquina |
| 4 | Tabla de normalización de proyectos de Engram (`mapeo-engram.md` §3) | pendiente — necesaria para la migración |
| 5 | Proyecto piloto | propuesto: `muranov2-erp` |
| 6 | Confirmar que este requerimiento reemplaza al spec previo ("no reemplazar Engram") | propuesto: sí (ADR-011) |
| 7 | Revisores (personas reales) | pendiente |

## 4. Avance (2026-10-28)

**Hecho en esta máquina, que hace de servidor**:
- `kb-mcp` v0.1.0 con las 13 herramientas por rol, HTTP con token, stdio de desarrollo, auditoría
  encadenada, observador de ediciones manuales y CLI (`init`, `proyecto crear`, `usuarios`,
  `validar`, `serve`, `stdio`, `auditoria verificar`).
- 23 pruebas automáticas en verde (dominio, rutas, servicio con git real, HTTP de punta a punta).
- Vault `BaseConocimiento/` inicializado con plantillas, políticas y la ficha piloto `PRY-ERP`;
  configuración del servidor en `kb-servidor/`.
- Prueba de humo del servidor real: `/healthz` OK, sin token → 401, un lector ve solo las herramientas de lectura.

- Documentos: `kb doc registrar` / `kb doc actualizar`, por proyecto o por módulo (ADR-010).

**Decisión del usuario (2026-10-28)**: las fichas de módulos y opciones **no se generan desde el
código**; las crean los desarrolladores por MCP a medida que trabajan (base orgánica).

**Identidad del administrador (2026-10-30)**: hasta el commit `a238ac9`, la CLI firmaba todo como
`administrador`, un nombre que nunca fue un usuario registrado. Con la confirmación del usuario,
`kb reparar identidad --de administrador --a vastudillo` pasó esa autoría a `USR-vastudillo` en un
solo commit `kb(reparar)` y borró `_Usuarios/administrador/`. Las líneas de auditoría anteriores
conservan `user: administrador` y los commits viejos conservan el autor «Administrador KB»: la
cadena de auditoría y el historial no se reescriben.

**Pendiente**:
- Prueba real del flujo orgánico: Claude Code de desarrolladores conectado al servidor.
- `kb migrate engram`: migración de prueba con conciliación (Engram y `docs-knowledge` locales).
- Despliegue en el servidor real (Fase 5).

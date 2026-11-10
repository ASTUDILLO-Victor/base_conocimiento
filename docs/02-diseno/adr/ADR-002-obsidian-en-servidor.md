---
id: ADR-002
tipo: decision
titulo: Obsidian en el servidor solo para el administrador, devs vía MCP
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
fecha_decision: 2026-10-28
---

# ADR-002 — Obsidian en el servidor solo para el administrador; desarrolladores vía MCP

## Contexto
El usuario aclaró (2026-10-28) cómo se usa: los desarrolladores alimentan la base desde Claude Code
vía MCP; el administrador es el único que carga documentos y trabaja directamente en el vault
(la carga de documentos pasó a los contribuidores el 2026-11-10, ADR-019; Obsidian sigue siendo
solo del administrador).
Los plugins de la comunidad de Obsidian corren con acceso completo al equipo.

## Decisión
- **Obsidian se usa solo en el servidor**, por el administrador (escritorio remoto): navegar,
  curar, cargar documentos en `doc/`, revisar propuestas y la cola de verificación (vistas Bases).
- Los desarrolladores **no usan Obsidian** para la KB: acceden solo por MCP.
- Plugins core: Propiedades, Plantillas y Bases. **Ningún plugin de la comunidad** (no hace falta
  Obsidian Git; Templater y Dataview quedan descartados porque ejecutan JS).
- En el git local del vault, de `.obsidian/` se versionan solo `app.json`, `core-plugins.json`,
  `templates.json` y `types.json`.

## Consecuencias
- (+) Superficie mínima: un solo Obsidian, sin plugins de la comunidad, sin sincronización entre clientes.
- (−) Navegar el grafo requiere acceso al servidor. Si más adelante se pide, se puede publicar una
  copia de **solo lectura** (carpeta compartida o web interna) sin cambiar la arquitectura.

## Evidencia
Aclaración del usuario; `01-auditoria.md` §2.1 (Obsidian 1.13.7, sin plugins de la comunidad).

## Alternativas
- **Cada dev con su Obsidian sobre una carpeta compartida editable**: sin control de concurrencia. Descartada.
- **Obsidian Git en cada cliente**: dependía de GitLab. Descartada por la decisión ADR-001.

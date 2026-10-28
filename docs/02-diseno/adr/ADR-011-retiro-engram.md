---
id: ADR-011
tipo: decision
titulo: Retiro de Engram repartiendo sus funciones
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
reemplaza_a: "spec.md — Knowledge Base Obsidian para Murano ERP v3, §35 (requiere confirmación)"
---

# ADR-011 — Retiro de Engram repartiendo sus funciones

## Contexto
El requerimiento busca prescindir de Engram si el análisis lo justifica. Un spec anterior (§35)
decía "No reemplazar Engram con Obsidian", con el argumento Engram = memoria operativa. La auditoría
muestra qué se usa realmente: guardar y buscar, inyectar contexto, resúmenes de sesión, `topic_key` y
juicio de conflictos. La captura pasiva y la de prompts no funcionan en Claude Code. La memoria es
local por máquina, sin compartir, sin identidad ni permisos.

## Decisión
| Función de Engram | Reemplazo |
|---|---|
| Conocimiento durable (decision, architecture, bugfix, pattern, discovery) | vault vía MCP `kb` (`create_entry`, `update_entry`) |
| `mem_search`, `mem_get_observation` | `search_knowledge`, `get_entry` |
| `topic_key` / actualización por tema | `update_entry` sobre el ID; `engram_clave_tema` preservada |
| `mem_judge` (conflictos) | `POSSIBLE_DUPLICATE` en `create_entry` + `reemplaza` / `relacionados` |
| Contexto al iniciar | memoria nativa de Claude Code + regla en `CLAUDE.md`: `list_entries` del proyecto (solo IDs, títulos y fechas) al empezar una tarea |
| `mem_session_summary` / continuidad personal | **memoria nativa de Claude Code** (`~/.claude/projects/<p>/memory/`) |
| Captura de prompts | se discontinúa (privacidad, sin valor de conocimiento) |
| OpenCode | misma entrada MCP `kb`, si sigue en uso |

El retiro sigue `mapeo-engram.md` §6: convivencia, deshabilitar sin desinstalar y retención de respaldos.

## Consecuencias
- (+) Una sola fuente de conocimiento compartida, con autoría, permisos e historial.
- (+) Ningún componente nuevo para la memoria personal (es nativa de Claude Code).
- (−) La memoria personal deja de ser compartible (hoy tampoco se comparte en la práctica).
- (−) Hay que reescribir las reglas de Engram en los `CLAUDE.md` de 6+ repos y en el tooling de V3.

## Evidencia
`01-auditoria.md` §2.3 (uso real en 175 transcripts, matriz de capacidades).

## Alternativas
- **Mantener Engram para la memoria operativa** (postura del spec §35): conserva dos fuentes de
  verdad y la memoria local no compartida. Es la alternativa a confirmar o descartar en la compuerta.
- **Actualizar a Engram 3.6 y usar su sync**: no resuelve autoría, permisos ni estructura por proyecto.

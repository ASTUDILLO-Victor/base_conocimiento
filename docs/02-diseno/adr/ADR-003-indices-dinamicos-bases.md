---
id: ADR-003
tipo: decision
titulo: Índices dinámicos con Bases en lugar de índices generados
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-003 — Índices dinámicos con Bases

## Contexto
El requerimiento pide índices (`INDEX.md`, `Indice.md`) y contribuciones por usuario. Un índice
generado como archivo se reescribe en cada alta: es un punto caliente de conflictos entre
escritores concurrentes y duplica información que ya está en el frontmatter.

## Decisión
Los índices son **vistas Bases** (plugin core de Obsidian ≥ 1.9; instalado 1.13.7) embebidas en
`INDEX.md`, `IDX-<COD>.md`, `MOD-…` y `Contribuciones.md`, y filtran por carpeta y propiedades.
El MCP calcula los mismos índices en memoria. **No se versionan índices generados.**

## Consecuencias
- (+) Sin conflictos por índices; siempre al día; una sola fuente (el frontmatter).
- (+) Cola de revisión visible (`origen: ia` + `verificacion: pendiente`).
- (−) Fuera de Obsidian las vistas no se renderizan; para los agentes, el MCP calcula lo mismo (`list_entries`, `get_project`).

## Evidencia
Documentación oficial de Bases (filtros `file.inFolder`, vistas tabla, bloques ```` ```base ````).

## Alternativas
- **Índices generados por script/CI**: conflictos y duplicación. Descartada.
- **Dataview**: plugin de la comunidad con consultas JS (ADR-002). Descartada.

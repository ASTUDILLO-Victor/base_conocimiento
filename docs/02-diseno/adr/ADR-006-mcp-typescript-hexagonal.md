---
id: ADR-006
tipo: decision
titulo: Servidor MCP en TypeScript con núcleo hexagonal
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-006 — Servidor MCP en TypeScript con núcleo hexagonal

## Contexto
Hace falta un servidor MCP para que Claude Code (y OpenCode) lean y escriban en la KB, desplegado de
forma central (ADR-013). El equipo trabaja en PHP 5.5 (V2) y Node/TypeScript (V3); hay Node 24
disponible. El requerimiento pide no agregar bases de datos ni dependencias sin justificar, y prioriza la simplicidad operativa.

## Decisión
- **TypeScript + SDK oficial MCP v2** (`@modelcontextprotocol/server`, `@modelcontextprotocol/node`,
  zod v4), sobre Node 24.
- **Núcleo hexagonal**: dominio (entradas, reglas, validación) y puertos para transporte, identidad,
  repositorio Git, índice y auditoría. Adaptadores: **Streamable HTTP** (producción, central) y
  **stdio** (desarrollo y pruebas), identidad por token del servidor (ADR-013) o identidad de
  desarrollo, y git local vía `execFile`.
- Dependencias de ejecución: SDK MCP, zod, parser YAML y **MiniSearch** (índice en memoria). Git con
  `execFile` y argumentos en array (sin shell). Pruebas con `node:test`. **Sin base de datos**: el
  índice se reconstruye desde los archivos en segundos.

## Consecuencias
- (+) Alineado con el stack V3; el mismo núcleo se prueba localmente por stdio y se despliega por HTTP.
- (+) Cambiar transporte o proveedor de identidad (p. ej. OAuth en una v2) no toca el dominio.
- (−) Los dos adaptadores de transporte se prueban por separado.

## Evidencia
`01-auditoria.md` §2.1 (toolchain); documentación del SDK v2 (`McpServer`, `serveStdio`, `requireBearerAuth`).

## Alternativas
- **Python (FastMCP)**: viable, pero ajeno al stack del equipo.
- **Go**: el lenguaje de Engram, pero sin experiencia en el equipo.
- **PHP**: el SDK requiere PHP 8.x y el entorno V2 usa PHP 5.5.
- **Reutilizar Engram 3.x**: sigue siendo memoria en SQLite, sin el modelo de vault ni la autoría requeridos.

---
id: ADR-004
tipo: decision
titulo: Frontmatter con JSON Schema y política fuera del vault
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-004 — Frontmatter con JSON Schema y política fuera del vault

## Contexto
Las notas actuales no tienen metadatos (`muranov2_erp`) o tienen un frontmatter sin validar
(`ambiente_v3/knowledge-base`). Las búsquedas, los filtros, el MCP y la validación necesitan un contrato.

## Decisión
- Frontmatter YAML con campos comunes y campos por tipo, definido en
  `esquemas/frontmatter.schema.json` (JSON Schema 2020-12, probado con casos válidos e inválidos).
- La **política** (esquemas, reglas del validador, patrones de secretos, umbrales de sensibilidad)
  vive con el código de `kb-mcp` y se despliega con él. El vault contiene solo plantillas y
  documentación de políticas para el administrador.
- YAML con el esquema core 1.2 (las fechas quedan como string).

## Consecuencias
- (+) Un solo contrato para el MCP, el validador (`kb validate`) y las plantillas.
- (+) Editar notas no cambia las reglas que las validan.
- (−) Cambiar el esquema requiere una versión nueva de `kb-mcp` + `kb migrate schema` (`version_esquema`).

## Evidencia
`estructura-vault.md` §5; prueba del esquema (casos válidos e inválidos).

## Alternativas
- **Esquema dentro del vault (`_Sistema/Esquemas/`)**: cualquier edición del vault podría relajarlo. Descartada.
- **Sin esquema formal (convención)**: es lo que hay hoy en `ambiente_v3/knowledge-base`, sin garantías. Descartada.

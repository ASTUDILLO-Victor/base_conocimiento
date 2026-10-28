---
id: ADR-012
tipo: decision
titulo: Modelo de confianza con el MCP como único canal de los desarrolladores
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-012 — Modelo de confianza: el MCP es el único canal de los desarrolladores

## Contexto
El requerimiento prohíbe asumir que Claude Code tiene autorización ilimitada y exige no confiar en
el prompt para controlar permisos. En Windows nativo no hay sandbox de Claude Code: un agente puede
hacer lo mismo que su persona en su equipo. Con la arquitectura v2, los desarrolladores no tienen
credenciales ni acceso al servidor del vault.

## Decisión
- **Control duro = servidor `kb-mcp`**: el token identifica al usuario; el rol y los proyectos
  permitidos se aplican en el servidor; la política de sensibilidad, la guarda de rutas, el escáner
  de secretos y la auditoría no dependen del prompt.
- **Los desarrolladores no tienen acceso al sistema de archivos del servidor**: el agente no puede
  esquivar el MCP, porque no tiene otro camino al vault.
- El **administrador** (acceso al servidor) es de confianza; sus cambios manuales quedan en el historial.
- **Defensa en profundidad** en los clientes: "ask" para las herramientas de escritura, contenido
  devuelto como datos y contexto inicial solo con IDs y títulos.
- El contenido restringido usa la ACL de proyectos del servidor y, si hace falta, un vault aparte.

## Consecuencias
- (+) Límite duro para todos los agentes de los desarrolladores, con auditoría completa (lecturas y escrituras pasan por el servidor).
- (−) La seguridad del servidor (acceso, parches, respaldo) pasa a ser crítica.

## Evidencia
Aclaración del usuario (solo el administrador trabaja en el vault); arquitectura v2.

## Alternativas
- **Compartir el vault con los desarrolladores**: el agente podría escribir sin pasar por el MCP. Descartada.

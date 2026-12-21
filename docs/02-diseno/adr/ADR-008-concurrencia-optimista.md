---
id: ADR-008
tipo: decision
titulo: Concurrencia optimista con un único escritor
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-008 — Concurrencia optimista con un único escritor

## Contexto
Varios agentes escriben a la vez a través de `kb-mcp`, y el administrador puede editar en Obsidian
en el servidor. El criterio 11 exige detectar conflictos sin sobrescribir en silencio.

## Decisión
1. `get_entry` devuelve `version` = SHA-256 del contenido del archivo. `update_entry` exige `expected_version`.
2. `kb-mcp` serializa las escrituras con un **mutex**. Dentro del mutex lee el archivo actual del
   disco; si su hash ≠ `expected_version` → `VERSION_CONFLICT` con la versión actual (el agente relee
   y reintenta). Para crear, el ID no debe existir.
3. Escritura **atómica** (archivo temporal + renombrado) y luego **commit** en el git local. La
   auditoría registra el éxito **solo después** del commit; si el commit falla, se restaura el
   archivo anterior y se devuelve `WRITE_FAILED`.
4. Actualizaciones **por campo o sección**, nunca reescritura completa; quitar más del 20 % pasa por propuesta.
5. **Ediciones manuales**: el sondeo hace commit tras un tiempo sin cambios (`quietSeconds`, 20 s por
   defecto, sondeando cada `watchIntervalSeconds`, 10 s), para no confirmar una nota a medio escribir. Si
   coinciden con un agente, gana el último en escribir y ambas versiones quedan en el historial (riesgo
   aceptado y restaurable). Una nota que la edición deja rota sale del índice hasta que se corrige, igual
   que al reiniciar el servidor.
6. Validación de unicidad de ID al crear y en `kb validar` y Salud (`AMBIGUOUS_ID`).

## Consecuencias
- (+) Ningún agente pisa una versión que no vio; todo cambio queda en el historial.
- (−) Ante un conflicto, el agente debe releer y reintentar (es el comportamiento deseado).
- (−) El único escritor es `kb-mcp` para los agentes. La CLI del administrador escribe desde otro
  proceso, con los mismos casos de uso pero con su propio mutex: si coincide con una escritura del
  servidor, git puede rechazar una de las dos, que se reintenta. El servidor sirve los commits de la
  CLI en la vuelta siguiente del sondeo (ADR-014).

## Evidencia
Arquitectura v2 (`arquitectura-despliegue.md` §4).

## Alternativas
- **Bloqueo pesimista por nota**: requiere liberar bloqueos huérfanos; innecesario con un único escritor. Descartado.
- **Última escritura gana sin versión**: viola el criterio 11. Descartada.

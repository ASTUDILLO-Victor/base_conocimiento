---
id: ADR-005
tipo: decision
titulo: Autoría desde la identidad autenticada del MCP y procedencia en cada nota
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-005 — Autoría desde la identidad autenticada y procedencia en cada nota

## Contexto
El requerimiento (§3.4) pide distinguir contribuyente, aprobador, fecha, operación y versión
anterior, y prohíbe atribuir cambios por el nombre de un equipo, una sesión o un identificador no
autenticado. Engram no registra identidad, y las notas actuales declaran su procedencia solo en la prosa.

## Decisión
- **Escrituras vía MCP**: la identidad sale del **token verificado** por `kb-mcp`. Queda como autor
  del commit en el git local (`Nombre <email>` del usuario registrado), en el trailer `KB-Actor`,
  en `actualizado_por` y en la auditoría. Es confiable porque **solo `kb-mcp` escribe** en el vault
  (los desarrolladores no tienen acceso al servidor).
- **Ediciones manuales en el servidor**: las registra el observador de archivos con autor =
  administrador configurado y operación `manual`.
- **Aprobaciones**: `review_proposal` registra al revisor (trailer `KB-Aprobado-por` y campo en la propuesta).
- Toda nota declara `origen` (humano, ia, codigo, migracion-engram, migracion-docs) y
  `verificacion` (pendiente, verificado, no-verificable). Solo una persona con rol revisor marca `verificado`.
- Lo migrado lleva `creado_por: desconocido`.

## Consecuencias
- (+) Contribuciones por usuario consultables (`get_change_history`, vista `Contribuciones.md`).
- (+) Lo generado por IA se distingue de lo verificado (§11 del requerimiento).
- (−) Las ediciones manuales se atribuyen al rol administrador, no a una persona distinta, si
  varias personas comparten la cuenta del servidor. Por eso cada administrador necesita su cuenta.

## Evidencia
`01-auditoria.md` §2.3 (Engram sin identidad) y §2.5 (documentación que contradice el código).

## Alternativas
- **Confiar en `git config user.name`**: falsificable. Descartada.
- **Autoría solo en el frontmatter**: editable a mano. Se mantiene solo como dato informativo.

---
id: ADR-009
tipo: decision
titulo: Migración de Engram desde el snapshot con staging local
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-009 — Migración de Engram desde el snapshot, con staging local

## Contexto
Engram tiene 368 observaciones activas y 123 relaciones en 24 proyectos, con WAL activo. `engram
export` no incluye las relaciones. Todo lo que se sube a un repo queda en su historial aunque
después se borre (secretos, borradores).

## Decisión
- Fuente: **el snapshot SQLite del respaldo** (solo lectura), nunca la base viva.
- IDs **deterministas** (hash de máquina + id de Engram): la migración es repetible y no colisiona entre equipos.
- **Staging** fuera del vault → escaneo estricto de secretos → `kb validate` → revisión humana →
  importación en el vault del servidor (`kb migrate engram --aplicar`) con **un commit por proyecto**,
  reversible con `git revert`.
- Conciliación obligatoria: migradas + excluidas = total, por proyecto y tipo.
- Mapeo y exclusiones según `mapeo-engram.md` (los resúmenes de sesión y los prompts no se migran por defecto).

## Consecuencias
- (+) Sin secretos ni borradores en el historial; repetible; auditable.
- (−) Requiere la tabla de normalización de proyectos confirmada por una persona.

## Evidencia
`01-auditoria.md` §2.3 y §5 (snapshot íntegro, restauración verificada).

## Alternativas
- **`engram obsidian-export`**: ya se usó una vez (`muranov2_erp_asm`, 44 archivos), pero no aplica
  el esquema, los IDs ni la normalización, y pierde control sobre las relaciones. Descartada como vía principal.
- **Migrar desde `engram export` JSON**: pierde las relaciones. Descartada.
- **Staging en `_Migracion/` dentro del vault**: deja rastros (y posibles secretos) en el historial. Descartada.

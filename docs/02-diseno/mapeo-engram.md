---
id: KB-DIS-002
tipo: documento
titulo: Mapeo y procedimiento de migración de Engram
estado: propuesta
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# Mapeo y procedimiento de migración de Engram

## 1. Fuente

- **Fuente única**: el snapshot SQLite del respaldo (`engram-snapshot.db`), abierto en solo lectura.
  Nunca se lee la base viva.
- Se usa el snapshot y no `engram export` porque el export **no incluye `memory_relations`**.
- Volumen (snapshot del 2026-10-28): 368 observaciones activas, 123 relaciones y 24 proyectos.

## 2. Qué se migra y adónde

| Tipo Engram | Cant. | Destino | `tipo` / `subtipo` |
|---|---|---|---|
| decision | 98 | `Arquitectura/Decisiones/` | `decision` (`estado_decision: aceptada`, revisable) |
| architecture | 22 | `Arquitectura/Decisiones/` o `Arquitectura/` | `decision` si registra una elección; si no, `arquitectura` |
| bugfix | 40 | `Cambios/Fixes/` | `fix` (`estado_cambio: resuelto`; campos faltantes = `pendiente`) |
| discovery | 43 | `Conocimiento/` | `conocimiento` / `hallazgo` |
| pattern | 10 | `Conocimiento/` | `conocimiento` / `patron` |
| config | 9 | `Conocimiento/` | `conocimiento` / `configuracion` |
| project | 17 | `Conocimiento/` | `conocimiento` / `referencia` (después se curan hacia la ficha) |
| manual | 37 | `Conocimiento/` | `conocimiento` / `hallazgo` (tipo por defecto en Engram: hay que revisarlas) |
| otros (6 tipos) | 11 | `Conocimiento/` | según el contenido |
| session_summary | 82 | **no se migra por defecto** | queda en el respaldo; se curan excepciones |

**Mapeo de campos**

| Engram | Vault |
|---|---|
| `title` | `titulo` + `aliases`. Si está vacío (65 casos), se deriva de la primera línea con contenido y se marca `titulo_generado: true` |
| `content` | cuerpo, tal cual, precedido por un callout `[!info] Migrado desde Engram` con fecha y máquina |
| `type` | `tipo` / `subtipo` (tabla de arriba) y `engram_tipo` |
| `project` | `proyecto` según la tabla de normalización (§3) |
| `topic_key` | `engram_clave_tema` (permite detectar evolución del mismo tema) |
| `id`, `sync_id` | `engram_id`, `engram_sync_id` |
| `created_at`, `updated_at` | `creado`, `actualizado` (fecha) y `engram_creado` (timestamp completo) |
| `revision_count` | `engram_revisiones` |
| (máquina de origen) | `engram_maquina` (hostname) |
| autoría | `creado_por: desconocido`, `origen: migracion-engram`, `verificacion: pendiente`. **Nunca se atribuye a una persona** |

**Relaciones** (`memory_relations`)

| Relación | Cant. | Tratamiento |
|---|---|---|
| related, compatible | 38 | `relacionados` en ambas notas |
| supersedes | — | `reemplaza` en la nueva y `estado: obsoleto` en la vieja |
| conflicts_with | 1 | `relacionados` + entrada en la cola de revisión |
| not_conflict | 64 | no se migran: son "no-relaciones" verificadas |
| pendientes | 20 | cola de revisión (no se migran automáticamente) |

**No se migra** (queda en el respaldo cifrado): 29 prompts (privacidad, sin valor de conocimiento),
134 sesiones como entidades, la cola de sync cloud, 2 observaciones eliminadas lógicamente, 1
observación con scope `personal` y los proyectos marcados como "excluir" en §3.

## 3. Tabla de normalización de proyectos — **requiere la confirmación del usuario**

| Proyecto Engram | Obs. | Propuesta | Proyecto del vault (`COD`) | Comentario |
|---|---|---|---|---|
| muranov2_erp | 42 | migrar (piloto) | muranov2-erp (`ERP`) | |
| muranov2_erp_asm | 45 | migrar | muranov2-erp-asm (`ASM`) | |
| muranov2_erp_bvg | 20 | migrar | muranov2-erp-bvg (`BVG`) | |
| muranov2_erp_casav | 6 | migrar | muranov2-erp-casav (`CASAV`) | |
| muranov1_erp_fidu | 3 | migrar | muranov1-erp-fidu (`FIDU`) | |
| pica | 81 | migrar | murano-pv-pica (`PICA`) | ¿Confirma que es el punto de venta Murano V2? |
| murano-v3 | 36 | migrar | murano-v3 (`V3`) | transversal V3 |
| ambiente_v3 | 17 | migrar | murano-v3 (`V3`) | se fusiona con murano-v3 |
| ambienteerpia | 9 | migrar | murano-v3 (`V3`) | quedó partido por la detección de Engram |
| demo-ambiente-mv3 | 12 | revisar | murano-v3 (`V3`) o excluir | ¿demo o conocimiento real? |
| gobierno-ia | 4 | migrar | murano-v3 (`V3`) | gobierno de IA de V3 |
| front | 11 | migrar | murano-v3-front (`FRONT`) | |
| seguridad, financiero, gateway, inventario | 1 c/u | migrar | murano-v3-<servicio> | un proyecto por microservicio |
| contenedor | 68 | **revisar** | ? | `Desktop\Contenedor` es un repo local: ¿qué proyecto es? |
| facturacionelectronica(1) | 1 | revisar | ? | ¿proyecto real o prueba? |
| sandbox-gentle | 7 | excluir | — | sandbox |
| codigorecuperado | 1 | revisar | ? | |
| facturacionelectronicapruebas, vastudillo, newambiente, base_conocimiento | 0 | — | — | sin observaciones |

## 4. Procedimiento

1. **Snapshot**: para el piloto se usa el del 2026-10-28. Para la migración definitiva se congela
   Engram (fin de sesiones, plugin deshabilitado temporalmente) y se toma un snapshot nuevo con la API
   de backup de SQLite.
2. **Transformación**: `kb migrate engram --snapshot <db> --map normalizacion.yaml --out <staging>`.
   El staging es **local, fuera del repo** compartido. La herramienta genera las notas, `informe-conciliacion.md`,
   `exclusiones.csv` y `cola-revision.md`.
3. **Escaneo de secretos estricto** sobre el staging. Lo que da positivo va a cuarentena y no se migra hasta revisarlo.
4. **Validación**: `kb validate` sobre el staging (esquema, IDs únicos, enlaces).
5. **Revisión humana**: el 100 % de la cola de revisión (conflictos, relaciones pendientes, `manual`
   sin título) + un muestreo del 10 % por tipo.
6. **Importación**: `kb migrate engram --aplicar` copia las notas aprobadas al vault del servidor
   con **un commit por proyecto** (`kb(migracion): engram <COD>`).
7. **Conciliación**: por proyecto y tipo, migradas + excluidas (con motivo) = total de origen. Cada
   `engram_id` aparece exactamente una vez.
8. **Reversión**: `git revert` del commit de importación. Engram sigue intacto hasta su retiro formal.

## 5. Otros equipos

Cada integrante que use Engram ejecuta `kb migrate engram` sobre **su propio snapshot**. Los IDs
incluyen la máquina, así que no colisionan, y el contenido repetido entre personas se detecta por hash
normalizado y se marca para revisión. El administrador importa el staging de cada persona con un commit por persona y proyecto.

## 6. Retiro de Engram (Fase 5, con aprobación)

1. Conciliación aprobada en todos los proyectos en alcance.
2. Período de convivencia: el MCP `kb` es el canal de escritura y Engram queda solo para lectura.
3. Reescribir las reglas de Engram en los `CLAUDE.md`, adaptar `cablear-repos.mjs` y retirar
   `Install-EngramObsidianGraphify.ps1`.
4. Deshabilitar el plugin (`enabledPlugins`), detener `engram serve`, quitar `.engram/` de los repos
   (con el flujo habitual de cada repo de código) y resolver OpenCode.
5. Conservar binarios y respaldos cifrados durante el período de retención acordado. La desinstalación es una decisión aparte.

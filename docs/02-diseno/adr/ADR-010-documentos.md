---
id: ADR-010
tipo: decision
titulo: Carpeta doc con originales, metadatos y límites de tamaño
estado_decision: propuesta
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# ADR-010 — `doc/` con originales, metadatos y límites de tamaño

## Contexto
Cada proyecto necesita `doc/` para manuales, diagramas, especificaciones y PDFs (§3.5), sin
convertirlos a Markdown si se pierde formato, con versiones y sin duplicados. **Solo el
administrador** carga documentos (aclaración del usuario).

## Decisión
- El original se guarda intacto en `Proyectos/<p>/doc/`, junto con una nota `DOC-…` con `archivo`,
  `formato`, `version`, `sha256`, `tamano_bytes`, `confidencialidad` y `afecta`.
- La CLI `kb doc registrar <archivo> --proyecto <COD>` calcula el sha256, detecta duplicados y crea
  la nota de metadatos, y hace un solo commit con el archivo y su nota. El servidor lo sirve en la
  vuelta siguiente del sondeo.
- **Límite por archivo**: 50 MB (configurable). El git local no tiene remoto, así que no hace falta
  LFS; el crecimiento lo absorbe el respaldo.
- Los artefactos que **consumen otras herramientas** (catálogos text-to-sql, `golden-queries.json`,
  skills) se quedan en su repo de código; la KB los referencia con `fuentes: repo:…`.
- Ejecutables y documentos con macros se rechazan en `doc/`.
- Los agentes **leen** los metadatos de los documentos vía MCP (`get_entry` / `list_entries` del
  tipo `documento`); no reciben binarios.

### Ajuste del 2026-10-28 (implementado)
- Los documentos **también se dividen por módulo** (pedido del usuario): con `--modulo` el original y
  su `DOC-…` van a `Proyectos/<p>/Modulos/<m>/doc/`, la ficha lleva `modulo: [[MOD-…]]` y la ficha del
  módulo los lista con una vista Bases. `archivo` es relativo a la carpeta dueña de `doc/`.
- Se valida con una **lista de formatos permitidos**, firma del contenido (un `.exe` renombrado a
  `.pdf` se rechaza), detección de macros (proyecto VBA o Basic) y secretos en archivos de texto.
- Versiones: `kb doc actualizar` reemplaza el archivo y agrega la versión a «Notas de versión».
- `**/doc/** -text` en `.gitattributes`: los adjuntos se guardan byte a byte, así el sha256 se mantiene.
- `kb validar` reporta adjuntos sin ficha, fichas sin archivo y archivos alterados (sha256 distinto).

### Ajuste del 2026-11-10 (ADR-019)
- La carga y las versiones nuevas ya no son solo del administrador: cualquier **contribuidor** las
  hace en sus proyectos, con `repositorio` opcional comprobado como en `create_entry` (ADR-016). La
  descarga del original sigue siendo del administrador y auditada.

### Ajuste del 2026-12-10 (SC-2026-029, implementado)
- La descarga del original también es del **revisor** de su proyecto, que verifica los documentos de la
  cola: el vigente y los de versiones anteriores (`GET /api/admin/documents/:id/archivo?commit=`). Sigue
  auditada, y la línea guarda el commit de la versión. El contribuidor y los agentes siguen sin binario.
- Volver a una versión trae la ficha **y el archivo** de ese commit, en un solo commit; si el archivo de
  esa versión no está en el historial o su sha256 no es el de esa ficha, `ATTACHMENT_NOT_IN_HISTORY` y
  nada cambia. Lo mismo al restaurar un documento eliminado.
- El control de secretos alcanza a los documentos que no son texto, sin bibliotecas nuevas: entero en
  RTF y en los formatos de oficina que son un ZIP con XML (leídos con `node:zlib`, con un tope de 100 MB
  descomprimidos), en parte en PDF y en `doc`, `xls` y `ppt`; las imágenes no se revisan.

## Consecuencias
- (+) Sin pérdida de formato ni duplicados; versiones trazables.
- (−) El historial local crece con cada versión de un binario: se controla con el límite de tamaño y los respaldos.

## Evidencia
`01-auditoria.md` §2.2 (catálogo de 3 MB consumido por text-to-sql).

## Alternativas
- **Convertir todo a Markdown**: pierde formato (el requerimiento lo prohíbe). Descartada.
- **Almacenamiento externo con solo metadatos en la KB**: separa el documento de su historial. Pospuesta.

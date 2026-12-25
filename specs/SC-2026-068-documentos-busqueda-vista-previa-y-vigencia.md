---
id: SC-2026-068-documentos-busqueda-vista-previa-y-vigencia
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-24
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 22
depende_de: [SC-2026-029, SC-2026-049]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/knowledge/office-text.ts   # el texto de los PDF con las tablas de sus fuentes (ToUnicode), sin dependencias
  - kb-mcp/src/service/documents.ts       # la búsqueda también en el texto del archivo; la vigencia
  - kb-mcp/src/http/admin/router.ts       # la vista previa de un PDF, en línea y aislada
  - kb-mcp/web/pages/DocumentsPage.js, DocumentDetailPage.js
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false               # la vista previa sirve archivos subidos por personas: lleva revisión de seguridad
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-068 — Documentos: buscar dentro del archivo, vista previa y vigencia

## Problema
La búsqueda de Documentos solo mira el título, el nombre del archivo y el resumen; el archivo solo se descarga, y un
documento no tiene fecha de vigencia. La auditoría del 23/12 pide buscar dentro del archivo, una vista previa y la
fecha de vigencia (página 2, «Documentos»). Las dos primeras quedaron fuera de alcance en SC-2026-029, firmada.

## Evidencia
- `src/service/documents.ts:214-218` y `src/http/admin/schemas.ts:138-139`: la búsqueda pide cada palabra en el título,
  el nombre del archivo o la sección «Resumen».
- `src/knowledge/office-text.ts:27-28,39-46`: el servidor ya extrae el texto de Word, Excel, PowerPoint, OpenDocument
  y RTF completo, y de PDF y los formatos viejos en parte; `src/knowledge/documents.ts:108-115` lo usa solo para
  buscar secretos al subir.
- `src/knowledge/office-text.ts:348-355`: del PDF se leen las cadenas tal cual; un texto cuya fuente traduce sus
  propios códigos no sale como letras. Es el caso de los PDF impresos desde Chrome, como la propia auditoría, cuyo
  texto se sacó el 2026-12-24 con las tablas ToUnicode de sus fuentes, sin bibliotecas.
- `src/http/admin/router.ts:590-597`: el archivo sale siempre como adjunto (`application/octet-stream`).
  `web/pages/DocumentDetailPage.js:79-82`: el panel solo lo descarga. `src/http/middleware.ts:155`: `nosniff`.
- `policy/frontmatter.schema.json:191`: el documento tiene `fecha_documento`, no vigencia.
  `src/knowledge/freshness.ts:11-12`: los documentos no entran en la revisión a 180 días. SC-2026-049 (borrador) agrega
  `revisar_el`.
- `specs/SC-2026-029-documentos-versiones-y-restauracion.md:124,126`: el visor y leer el contenido en la búsqueda
  quedaron fuera de alcance.

## Comportamiento esperado
- **Buscar dentro del archivo**: al subir o restaurar una versión, el servidor guarda el texto extraído en un índice
  propio, fuera del vault y de git, que se rehace solo si falta. La búsqueda de Documentos mira también ese texto; cada
  resultado dice dónde coincidió (ficha o archivo) con un fragmento. Lo restringido sigue las reglas de siempre.
- **El texto de los PDF**: la extracción aprende a leer las tablas ToUnicode de las fuentes, así un PDF impreso desde
  un navegador o un procesador de texto se lee entero, también para la búsqueda de secretos.
- **Vista previa**: solo para PDF. «Ver» lo abre en una pestaña nueva, servido en línea con `Content-Type:
  application/pdf`, `Content-Security-Policy: sandbox`, `nosniff` y sin caché; cada vista queda en la auditoría como una
  descarga. Los demás formatos se siguen descargando.
- **Vigencia**: es la fecha de SC-2026-049 (`revisar_el`). La lista de Documentos la muestra y filtra «vencidos»; Inicio
  y Salud ya los traen por la 049.

## Contrato
```yaml
- GET /api/admin/documents?q=…           # coincidencias en la ficha o en el archivo: { …, coincide_en, fragmento }
- GET /api/admin/documents/:id/vista      # solo PDF; en línea, sandbox, nosniff, no-store; auditada como descarga
- El índice de texto: <datos del servidor>/documentos-texto/, derivado; nunca en el vault ni en un respaldo
- Documentos acepta vencidos=1 (revisar_el anterior a hoy)
```

## Criterios de aceptación
1. `[mecanico]` un documento Word con una palabra solo en su cuerpo aparece al buscarla, con su fragmento.
2. `[mecanico]` un PDF con fuentes Identity-H (un fixture impreso desde Chrome) se lee como texto y se encuentra.
3. `[mecanico]` la vista previa de un PDF llega con `sandbox`, `nosniff`, `no-store` y queda auditada; pedirla para
   un archivo que no es PDF responde 415.
4. `[mecanico]` un documento restringido no aparece por su texto a quien no puede verlo.
5. `[mecanico]` borrar el índice de texto y reiniciar lo rehace, y la búsqueda vuelve a encontrar lo mismo.
6. `[manual]` revisión de seguridad corta de la vista previa en línea; en el servidor real, buscar una palabra que
   solo está dentro de un documento y abrir su vista previa.

## Alcance
- El índice de texto de los documentos, la lectura de PDF con ToUnicode, la vista previa de PDF y el filtro de vencidos.

## Fuera de alcance
- Vista previa de Word, Excel o PowerPoint (habría que convertirlos), y leer texto dentro de imágenes.
- Buscar el texto de los documentos desde `search_knowledge` por MCP: se decide aparte.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 4 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Revertir lo de SC-2026-029** (visor y contenido en la búsqueda, fuera de alcance y firmada). **Recomendación**:
   revertirlo en esta forma acotada: el texto ya se extrae al subir, y la vista previa es solo de PDF y aislada.
2. **El texto de los PDF**: ¿una dependencia (pdf.js u otra, con su revisión SUP-003) o leer las tablas ToUnicode a
   mano? **Recomendación**: a mano, en `office-text.ts`; son unas decenas de líneas, cubren los PDF que se imprimen
   desde navegadores y procesadores de texto, y no suman una dependencia.
3. **Vigencia**: ¿la `revisar_el` de la 049 o una fecha nueva de caducidad? **Recomendación**: la de la 049; un
   contrato que vence se revisa en esa fecha, y dos fechas para lo mismo se contradirían.
4. **Orden**: **Recomendación**: primero la vigencia y la búsqueda en Office, que usan lo que ya existe; después PDF y
   la vista previa.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (base_conocimiento\Auditoria del panel Base de conocimiento.pdf), pantalla «Documentos», página 2. Relacionadas:
  SC-2026-029 (documentos), SC-2026-049 (`revisar_el`).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.

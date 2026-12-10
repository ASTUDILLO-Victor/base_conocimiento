---
id: SC-2026-029-documentos-versiones-y-restauracion
tipo: cambio
clase: bug
estado: lista
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-10
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E15
horas: 12
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/entries.ts          # restaurar un documento trae también su archivo
  - kb-mcp/src/service/documents.ts        # versiones, descarga por versión, quién descarga, orden y búsqueda
  - kb-mcp/src/knowledge/documents.ts      # el control de secretos alcanza a los documentos de oficina
  - kb-mcp/src/knowledge/office-text.ts    # nuevo: el texto de un ZIP de oficina, de RTF, de PDF y de los formatos viejos
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/src/http/admin/schemas.ts
  - kb-mcp/web/pages/DocumentDetailPage.js # versiones con «Descargar» y «Volver a esta versión»
  - kb-mcp/web/pages/DocumentsPage.js      # orden, búsqueda y filtros en la dirección
  - kb-mcp/web/components/organisms/DocumentForm.js  # borrador de lo escrito (useDraft, SC-2026-027)
  - kb-mcp/web/pages/ProjectDetailPage.js  # la pestaña Documentos enlaza a la lista filtrada
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # el revisor pasa a poder descargar los documentos de sus proyectos
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-029 — Documentos: restaurar una versión deja la ficha y el archivo de acuerdo, y las versiones anteriores se descargan

## Problema
«Volver a esta versión» sobre un documento restaura solo la ficha. Si la versión nueva cambió el nombre del archivo,
la versión nueva **borró** el anterior, y la ficha restaurada nombra un archivo que ya no está: la descarga falla. Si
el nombre es el mismo, se descarga el archivo nuevo marcado como alterado. Las versiones anteriores no se pueden
descargar, así que una «Nueva versión» equivocada no se recupera sin ir a git. Además, el revisor tiene documentos en
su cola que no puede abrir, y el control de secretos no lee ningún documento de oficina.

## Evidencia (verificada contra el código el 2026-11-27 y de nuevo contra `etapa-7` = `75e519e` el 2026-12-10)
- `src/service/entries.ts:1138-1167`: `restoreLiveEntry` escribe un solo archivo, la nota (`:1162`);
  `:1202-1215`: restaurar una entrada **eliminada** sí trae su adjunto, del mismo commit.
- `src/service/documents.ts:174-179`: una versión con otro nombre de archivo escribe el nuevo y **borra** el
  anterior; `:209-219`: la descarga lee el archivo que nombra la ficha y marca `integro` si su suma no coincide.
- `web/pages/EntryDetailPage.js:525`: «Volver a esta versión» se ofrece al administrador en el historial de
  cualquier entrada, también de un documento.
- `src/http/admin/router.ts:560-568`: `GET /documents/:id/archivo` entrega solo el archivo vigente;
  `:551-555`: `POST /documents/:id/versions` sube una versión nueva.
- `src/service/documents.ts:210-211`: descargar es solo del administrador, y ya queda en la auditoría
  (`descargar_documento`, sin la versión); `src/knowledge/types.ts:71-74`: los documentos son catálogo y entran en
  la cola del revisor (SC-2026-018).
- `src/service/documents.ts:199`: la lista se ordena por ID, lo más viejo primero; `web/pages/DocumentsPage.js:42`:
  los filtros viven en la pestaña, no en la dirección, y no hay búsqueda.
- `src/knowledge/documents.ts:105-110`: el control de secretos lee solo `txt`, `csv` y `drawio`; Word, Excel,
  PowerPoint, los de OpenDocument, PDF, los formatos viejos de Office y RTF (que es texto) no se revisan.
- `web/pages/DocumentRegisterPage.js:72-83`: si la subida falla, el formulario sigue montado y conserva lo escrito;
  se pierde al recargar la página o al vencer la sesión. `web/hooks/useDraft.js` (SC-2026-027) guarda los
  formularios de las entradas en la pestaña; `DocumentForm` no lo usa.
- `web/pages/ProjectDetailPage.js:98`: la pestaña Documentos dice «vea todos en Documentos» sin enlace.

## Comportamiento esperado
- Restaurar una versión de un documento restaura **la ficha y el archivo del mismo commit**, en un solo commit: si
  el archivo de esa versión tenía otro nombre, se escribe con su nombre y se quita el vigente. Si el archivo de esa
  versión no está en el historial, o su suma no coincide con la de la ficha de esa versión, se rechaza con 409 y no
  se cambia nada.
- La página del documento lista sus versiones (fecha, quién, versión, archivo, tamaño y nota de la versión) con
  «Descargar» en cada una y «Volver a esta versión» para el administrador.
- Un revisor descarga los documentos de los proyectos que ve, también sus versiones anteriores; la descarga queda en
  la auditoría con quién, qué documento y qué versión. El contribuidor sigue sin descargar. Subir, cambiar la ficha
  y restaurar no cambian de dueño.
- Documentos se ordena por fecha, lo más reciente primero, y busca por título, nombre de archivo y resumen; el
  proyecto, el módulo, la búsqueda y el orden van en la dirección de la página.
- El formulario «Registrar documento» guarda lo escrito con `useDraft`: sobrevive a una recarga y a una sesión
  vencida. El archivo se vuelve a elegir, porque el navegador no deja guardarlo.
- La pestaña Documentos del proyecto enlaza a la lista filtrada cuando hay más de los que muestra.
- Al subir un documento, el servidor saca el texto que pueda y le pasa el mismo control de secretos que a las notas,
  sin bibliotecas nuevas:
  - **completo** en los formatos de oficina que son un ZIP con XML (`docx`, `xlsx`, `pptx`, `vsdx`, `odt`, `ods`,
    `odp`), descomprimidos con `node:zlib`, y en RTF, que es texto;
  - **en parte** en PDF (sus flujos comprimidos) y en los formatos viejos (`doc`, `xls`, `ppt`): un secreto escrito
    con una fuente incrustada o un texto fragmentado puede no verse, y docs/04 lo dice;
  - las imágenes no se revisan.
  Si encuentra un secreto, rechaza la subida y dice en qué parte: la hoja, la diapositiva o la parte del documento
  (cuerpo, encabezado, comentarios), no la página, que Word no guarda en el archivo. Un archivo que al
  descomprimirse supera un tope fijo se rechaza (una bomba ZIP).

## Contrato
```yaml
- GET /api/admin/documents/:id/versions            # revisor del proyecto
  respuesta: { versiones: [{ commit, fecha, por, version, archivo, tamano_bytes, sha256, nota? }] }
- GET /api/admin/documents/:id/archivo?commit=     # revisor del proyecto; sin `commit`, la vigente
  errores: [404 NOT_FOUND si en ese commit el documento o su archivo no estaban]
- POST /api/admin/entries/:id/restore              # para un documento: nota y archivo del mismo commit
  errores: [409 ATTACHMENT_NOT_IN_HISTORY]
- GET /api/admin/documents?q=&orden=reciente|antiguo
- auditoría: `descargar_documento` { id, commit? }
- subir o versionar un documento: 400 INVALID_ARGUMENT con `problemas`, como hoy con un `txt`; cada problema dice
  la parte donde está el secreto
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/documents.test.ts` sale 0: tras subir la versión 2 con otro nombre y restaurar la
   1, la descarga entrega el archivo de la versión 1 y su suma coincide con la ficha; todo en un commit. Sin el
   archivo en el historial, 409 y nada cambia.
2. `[mecanico]` `node --test test/documents-api.test.ts` sale 0: se descarga la versión 1 estando vigente la 2; un
   revisor del proyecto descarga y uno de otro proyecto recibe 403; un contribuidor no descarga.
3. `[mecanico]` `node --test test/documents.test.ts` sale 0: un `.docx`, un `.xlsx`, un `.pptx` y un `.rtf` con un
   token adentro se rechazan al subir, diciendo dónde; un ZIP que se infla por encima del tope se rechaza.
4. `[mecanico]` `node --test test/web.test.ts` sale 0: la lista pide `orden=reciente` y envía `q`; la página del
   documento muestra sus versiones con «Descargar».
5. `[manual]` en el servidor real: subir una versión nueva de un documento de prueba con otro nombre, descargar la
   anterior desde la página del documento y volver a ella.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Restauración coherente, versiones, descarga del revisor y por versión, lista con orden y búsqueda, borrador del
  formulario, enlace de la pestaña del proyecto, control de secretos en documentos de oficina, ADR-010 y ADR-019
  anotados, docs/04 y la guía 2.

## Fuera de alcance
- Ver el documento dentro del panel (visor de PDF o de Word): se descarga.
- Mover un documento a otro proyecto.
- Leer el contenido de los documentos en la búsqueda de la base: se sigue buscando por la ficha y su resumen.
- Revisar de nuevo los documentos que ya están en el vault: el control corre al subir.
- Leer texto dentro de imágenes.

## Para revisar
Firmada el 2026-12-10 («si»): se implementa con las recomendaciones de abajo, ya volcadas en «Comportamiento
esperado» y en el contrato. Queda en la rama `etapa-7`.

1. ¿El revisor descarga originales? Hoy es solo del administrador (ADR-010). **Recomendación**: sí, dentro de sus
   proyectos, también las versiones anteriores, y con la versión en la auditoría; sin eso no puede verificar un
   documento. El contribuidor no: sube desde su máquina y consulta por MCP.
2. La extracción de texto pedía una biblioteca nueva. **Recomendación**: ninguna; los formatos de oficina son ZIP con
   XML y Node trae `zlib`. Completo en esos y en RTF; en parte en PDF y en los formatos viejos, dicho en docs/04;
   imágenes sin revisar; tope de descompresión; el aviso nombra la hoja, la diapositiva o la parte, no la página.
3. ¿Qué pasa si la versión pedida no se puede restaurar entera? **Recomendación**: 409 sin cambios cuando su archivo
   no está en el historial **o** su suma no coincide con la de su ficha.
4. ¿Cómo conserva el formulario lo escrito? **Recomendación**: con `useDraft` (SC-2026-027) para los campos de
   texto; el archivo se vuelve a elegir.
5. Horas: de 10 a 12, por el lector de ZIP y la tabla de versiones.

## Trazas
- Revisión crítica del 2026-11-27 (frente del panel de Gestión, hallazgo 2; frente de Revisión, hallazgo 2; frente
  de seguridad, M8).
- ADR-010 (documentos), ADR-019 (documentos por contribuidores).

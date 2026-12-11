---
id: SC-2026-029-documentos-versiones-y-restauracion
tipo: cambio
clase: bug
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-11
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
- Implementada el 2026-12-10 en `etapa-7` (`0cd259d` lector de documentos, `ba994df` servidor, `614b34a` panel,
  `7c27c9e` docs/04, guía 2 y ADR-010 y 019, `5a2eb93` y `1f0869e` pruebas, `8f40b80` resguardo de la ruta del
  archivo, `98800e2` y `a7baad5` dos pruebas viejas que daban por prohibido lo que esta spec abre al revisor).
  Precisiones respecto del texto firmado:
  1. **El criterio 2 quedó en `admin-api.test.ts`**: `documents-api.test.ts` es la API del puerto del MCP para los
     contribuidores; la descarga del panel, con revisores de dos proyectos y un contribuidor, se prueba donde está el
     panel. También se prueba en el servicio (`documents.test.ts`).
  2. **El revisor entra a la página del documento, no a la lista**: `#/documentos/:id` pasa a `revisor`, y «Abrir el
     documento» aparece en la entrada de un documento también para él. La lista y «Registrar documento» siguen siendo
     del administrador, y en la página el revisor solo descarga: no ve «Nueva versión», «Editar la ficha» ni «Volver a
     esta versión».
  3. **Una versión es cada commit de la ficha en que cambió su sha256**, leído de los últimos 100 commits de la ficha
     (en el vault real, cada documento tiene 2 o 3). Un cambio de la ficha sola no es una versión, y una vuelta atrás
     aparece como una versión más. `por` es el autor del commit, y la nota sale de «Notas de versión». La lista también
     es del revisor (`GET /documents/:id/versions`, lectura sin auditoría).
  4. **Restaurar**: un documento **eliminado** sigue la misma regla del 409 (antes volvía sin archivo si no lo
     encontraba). Si la versión tenía otro nombre, el archivo vigente se quita en el mismo commit, como hace una versión
     nueva; si la ruta del archivo de esa versión está ocupada por otro archivo, `WRITE_FAILED`, como al restaurar una
     eliminada. El número de versión y las «Notas de versión» vuelven a los de esa versión (se restaura la nota
     entera): la próxima «Nueva versión» suma desde ahí.
  5. **Los formatos de oficina se leen por el directorio del ZIP** (`src/knowledge/office-text.ts`, sin bibliotecas).
     Un ZIP sin directorio, con partes cifradas o con otra compresión ya no se acepta: antes bastaba la firma `PK`, y
     las pruebas viejas usaban documentos falsos así, que ahora son ZIP de verdad armados con el `zip()` del kit. Se
     leen el cuerpo de Word (con el párrafo), sus encabezados, pies, notas y comentarios; cada celda de Excel con texto
     (cadenas compartidas, en línea y fórmulas) con su hoja y su celda, y las cadenas que ninguna hoja usa, como «las
     celdas de texto»; las diapositivas de PowerPoint en el orden de la presentación, sus notas y comentarios; las
     páginas de Visio; y las hojas, las diapositivas, el cuerpo y los estilos de OpenDocument. También el texto borrado
     con control de cambios. No se leen los documentos incrustados en otro, las propiedades del archivo ni las
     imágenes. Una celda o un párrafo es una línea: «Contraseña» en una celda y la clave en la de al lado no se leen
     juntas (menos falsos positivos; un secreto partido en dos celdas no se ve). Se listan hasta 20 avisos, sin repetir.
  6. **PDF y los formatos viejos, en parte**: se leen los textos visibles del archivo (tiradas de 4 a 4.096
     caracteres imprimibles; en `doc`, `xls` y `ppt`, también como UTF-16) y, de cada flujo comprimido que no es
     imagen, fuente, perfil de color ni tabla de referencias, los textos que muestra, unidos dentro de cada bloque. Con
     el tope agotado, un PDF se lee hasta ahí y se acepta: su revisión ya es parcial, y el tope sigue acotando la
     memoria. Sobre los 26 PDF del vault real, ninguno queda marcado y el más lento tarda 0,5 s. La primera versión
     rechazaba dos de ellos por descomprimir sus imágenes, y tardaba hasta 2,9 s probando los diez patrones en cada
     una de sus millones de líneas; ahora una pasada sobre el texto entero (`mayHaveSecrets`) decide si hace falta.
  7. **La lista** busca todas las palabras, sin mirar mayúsculas ni tildes, en el título, el nombre del archivo y la
     sección «Resumen». Ordena por día de actualización y, dentro de un día, por ID, como Entradas: el ID no lleva la
     hora. Los filtros de la dirección son `proyecto`, `modulo`, `q` y `orden`, y lo que la API rechazaría no entra
     desde ella. La pestaña Documentos del proyecto enlaza a `#/documentos?proyecto=…`.
  8. **El borrador** guarda los campos de texto y el proyecto (`useDraft`, clave `documento-nuevo`); al volver, un
     aviso pide elegir de nuevo el archivo.
  9. **Un secreto se rechaza con 400 `INVALID_ARGUMENT` y `problemas`**, como ya pasaba con un `txt` (así lo dice el
     contrato firmado).
  10. **Lo que prueban las pruebas y lo que no**: el lector, la inspección, la restauración, las versiones, la
      descarga y la lista tienen prueba propia en el servicio y por HTTP; en el panel, las direcciones de la lista y de
      la descarga, la tabla de versiones, la ruta del revisor y el enlace desde la entrada. El borrador y el enlace de
      la pestaña del proyecto se comprueban en el texto de su archivo, y lo que conecta la página del documento (los
      botones según el rol, el diálogo para volver atrás) queda para el criterio 5, manual.
  11. **Una ficha que nombra su archivo fuera de su carpeta `doc/` no se descarga ni se restaura**: con la descarga
      abierta al revisor, una ficha editada a mano (`archivo: doc/../../otro-proyecto/doc/x.pdf`) podría apuntar al
      archivo de otro proyecto, y volver a esa versión podría escribirlo o quitarlo allí. La ficha tiene que nombrar
      un archivo simple de su carpeta, como siempre la escribe el servidor (`namesOwnAttachment`): si no, la descarga
      responde 400, la versión no se restaura (409) y, si es la ficha vigente la que apunta afuera, volver a una
      versión responde `WRITE_FAILED` sin tocar nada. Solo quien escribe el vault a mano puede armar una ficha así.
- Verificación (criterios 1, 2, 3, 4 y 6): mutaciones **66/66**. La lista principal
  (`herramientas/mutaciones-sc029.json`, 62 filas sobre `5a2eb93`) dio 54/55 con 7 sin contar: sobrevivía quitar `q`
  del esquema HTTP (la prueba del panel, sola, tenía un único documento) y la base de la búsqueda fallaba sola (pedía
  más de 3 documentos); `1f0869e` corrigió las dos pruebas. La segunda lista (`mutaciones-sc029-dos.json`: esas 8 y
  las 4 del resguardo de `8f40b80`) dio 11/11 antes de que la máquina, sin memoria, cortara la última, que dio 1/1 en
  primer plano (`mutaciones-sc029-tres.json`). Tipos y lint en 0. **Batería 716/716** sobre `a7baad5`, corrida
  archivo por archivo (`herramientas/bateria-por-archivo.cjs`, en llamadas de menos de 10 minutos, con la máquina
  lenta: pruebas de milisegundos tardaban decenas de segundos). En ella fallaron dos pruebas viejas que esperaban
  que el revisor no descargara documentos ni abriera su página (`admin-api.test.ts` y `web.test.ts`), corregidas en
  `98800e2` y `a7baad5`, y dos de `builder-supervisor.test.ts` por tiempo de espera, que pasaron enteras al repetir
  el archivo. Falta el criterio 5 (manual, en el servidor real, con esta spec en `main`) y el paso a `main`, que
  espera a SC-2026-017 en la red.

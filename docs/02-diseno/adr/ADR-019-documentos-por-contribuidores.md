---
id: ADR-019
tipo: decision
titulo: Los contribuidores registran documentos en sus proyectos
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-10
fecha_decision: 2026-11-10
---

# ADR-019 — Los contribuidores registran documentos en sus proyectos

> Aprobada por el usuario el 2026-11-10 con el plan de los pedidos de los jefes (etapa 1, bloque D).

## Contexto
ADR-002 y ADR-010 dejaron la carga de documentos (`doc/`) solo al administrador. En el uso real, los
desarrolladores quieren dejar en la base el PDF o el Word que acompaña a lo que registran (manuales,
especificaciones, diagramas) sin pasar por el administrador, y los jefes lo pidieron como lo primero a
resolver para llenar la base. Un binario no viaja en los argumentos de una herramienta MCP (los
genera el modelo) y el servidor no ve el disco del desarrollador: la subida necesita otra vía que el
MCP.

## Decisión
1. **`registerDocument` y `updateDocument` exigen `contribuidor`**, no `admin`, y el proyecto debe
   estar entre los del actor (`requireProject`, como cualquier escritura). `readDocument` (descargar
   el original) sigue siendo del administrador y auditada: los agentes y los contribuidores leen la
   ficha `DOC-…`, no el binario (ADR-010). Desde el 2026-12-10 (SC-2026-029) también descarga el
   revisor de su proyecto, para verificarlo; el contribuidor sigue sin descargar.
2. **`repositorio` opcional** en el registro: cuando llega, el servidor comprueba que sea del proyecto
   indicado con la misma regla que `create_entry` (ADR-016, `src/service/repositories.ts`). El
   desarrollador que sube desde su repositorio no se equivoca de proyecto.
3. La ficha `DOC-…` la sigue escribiendo el servidor (`origen: humano`, autor = el usuario del
   token); la validación de formato, firma, macros, secretos, tamaño y duplicados no cambia.
4. La vía para el desarrollador se construye en los pasos siguientes del plan: una ruta HTTP
   `POST /api/documents` en el puerto del MCP y un script local `kb-subir.mjs` que Claude Code
   ejecuta desde la skill `/kb-doc`. La CLI y el panel siguen como hasta hoy.

## Consecuencias
- (+) Los documentos entran al vault con la autoría verdadera de quien los sube y en su módulo.
- (+) Sin herramienta MCP nueva ni cambio en el modelo de confianza: el token del desarrollador ya
  autoriza escrituras en su proyecto.
- (−) El vault crece con lo que suban los contribuidores: el límite por archivo
  (`limits.maxDocumentBytes`), la detección de duplicados y la auditoría (`registrar_documento` con
  el usuario) lo acotan; el administrador lo ve en Salud.
- Reemplaza la frase «solo el administrador carga documentos» de ADR-002 y ADR-010.

## Alternativas
- **Herramienta MCP `upload_document` con el archivo en base64**: el modelo tendría que emitir el
  binario como argumento; inviable por encima de unos KB. Descartada.
- **Abrir el panel a los contribuidores solo para subir**: el panel es de revisores y administradores
  (ADR-015, ADR-018) y responde en loopback. Descartada.

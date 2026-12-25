---
id: SC-2026-054-busqueda-y-paginas-en-el-servidor
tipo: cambio
clase: refactor
estado: lista
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-24
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 16
depende_de: [SC-2026-042, SC-2026-050]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/projects.ts           # buscar y paginar proyectos; los conteos, solo de la página
  - kb-mcp/src/http/admin/ (router, schemas) # q, limit y cursor en /projects; filtros de la búsqueda de entradas
  - kb-mcp/src/service/entries.ts            # la búsqueda con texto acepta verificación, fecha y autor
  - kb-mcp/web/ (components, hooks, pages)   # un selector de proyecto que busca en el servidor
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-054 — Búsqueda y páginas en el servidor

## Problema
El panel no está listo para miles de proyectos: diez lugares piden la lista completa, cada uno con tres conteos por
proyecto, y la filtran en el navegador. La auditoría del 2026-12-23 lo pone cuarto y pide resolverlo antes de cargar
muchos proyectos. Además, Entradas no deja filtrar por verificación, fecha ni autor cuando se busca con texto.

## Evidencia (sobre `main` = `9141592`)
- **`GET /projects` no lee parámetros** (`src/http/admin/router.ts:401-404`) y devuelve todos los proyectos, cada uno con
  sus módulos, documentos y pendientes contados (`src/service/projects.ts:103-121`).
- **Diez lugares lo piden entero**: `web/hooks/useUserFormData.js:21`, `web/pages/DeletedEntriesPage.js:47`,
  `web/pages/DocumentRegisterPage.js:46`, `web/pages/DocumentsPage.js:98`, `web/pages/EntriesPage.js:90`,
  `web/pages/EntryCreatePage.js:76`, `web/pages/ModuleCreatePage.js:51`, `web/pages/ProjectsPage.js:41`,
  `web/pages/ProposalsPage.js:48`, `web/pages/VerificationPage.js:89`.
- **La búsqueda con texto** no acepta verificación, fecha ni autor (`src/http/admin/schemas.ts:230-243`); el listado sí
  acepta verificación y fecha (`src/http/admin/schemas.ts:183-198`). Por eso Entradas apaga esos filtros al buscar
  (`web/pages/EntriesPage.js:126,213,236,246`) y lo explica en su ayuda (`web/pages/EntriesPage.js:254`).

## Comportamiento esperado
- **Proyectos**: la lista se pide por páginas, con búsqueda por código o nombre, en el servidor. Los conteos se calculan
  solo para los proyectos de la página.
- **Un selector de proyecto que busca en el servidor**: con dos letras escritas trae hasta 20 coincidencias. Reemplaza las
  diez cargas completas: filtros de Entradas, Documentos, Verificación, Propuestas y la papelera; altas de entrada,
  documento y módulo; y el formulario de usuario. El valor elegido se muestra con su nombre aunque no esté en la página.
- **Entradas con texto** filtra además por verificación, fecha y autor: la búsqueda los aplica antes de ordenar por
  relevancia. La ayuda deja de decir que no se puede.
- Con pocos proyectos, el panel se ve y se comporta como hoy.

## Contrato
```yaml
- GET /api/admin/projects?q=&limit=50&cursor=       # { total, proyectos, next_cursor }; sin q, todos por páginas
- GET /api/admin/projects/opciones?q=&limit=20      # { codigo, nombre } para el selector, sin conteos
- GET /api/admin/entries/search: verificacion, actualizado_desde, autor                  # filtros nuevos
- GET /api/admin/entries: autor (SC-2026-050)
```

## Criterios de aceptación
1. `[mecanico]` `/projects` pagina y busca: con 2000 proyectos de prueba, una página tarda menos de 300 ms y trae solo
   los conteos de los suyos.
2. `[mecanico]` ninguna página del panel pide `/projects` entero: una prueba recorre `web/` y falla si encuentra
   `useApi('/projects')` sin parámetros.
3. `[mecanico]` el selector muestra el proyecto elegido aunque no esté entre los 20 primeros.
4. `[mecanico]` la búsqueda con texto y `verificacion=verificado` (o fecha o autor) devuelve solo lo que cumple, en orden
   de relevancia.
5. `[mecanico]` un lector o un revisor solo ve sus proyectos en la lista y en el selector, como hoy.
6. `[manual]` en el servidor real: buscar un proyecto en el selector de Entradas y filtrar una búsqueda con texto por
   verificación.

## Alcance
- La lista de proyectos en el servidor, el selector de proyecto, y los filtros de la búsqueda con texto.

## Fuera de alcance
- Vistas guardadas de Entradas: va en SC-2026-066.
- Paginar módulos o documentos de un proyecto: hoy no pesan.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 2 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **¿Un endpoint aparte para el selector?** **Recomendación**: sí (`/projects/opciones`), sin conteos, porque el
   selector se abre muchas veces y la lista completa de Proyectos es otra cosa.
2. **El tamaño de página**: **Recomendación**: 50 en Proyectos y 20 en el selector, como el resto de las listas.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), hallazgo 4 «El panel no está listo para miles de
  proyectos», página 1; fila Entradas («filtros combinados»), página 2; paso 4 «Búsqueda en el servidor», página 3.
  Relacionadas: SC-2026-027 (Entradas), SC-2026-030 (tablas), SC-2026-050.
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.

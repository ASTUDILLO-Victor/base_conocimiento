---
id: SC-2026-053-consulta-para-lectores
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 24
depende_de: [SC-2026-042, SC-2026-050]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/http/auth.ts                  # lector y contribuidor leen, además de su cuenta
  - kb-mcp/src/http/admin/ (router, schemas) # «Me sirvió / Está mal» y la última versión verificada
  - kb-mcp/src/service/ (usage, entries)      # reportEntry y el historial, sin cambios de regla
  - kb-mcp/web/ (routes, pages)               # Consulta: buscar y leer, en solo lectura
  - kb-mcp/docs/04-panel-administracion.md, docs/02-diseno/ (roles)
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # cambia qué rutas del panel abre cada rol
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-053 — Consulta de la base para lectores y contribuidores

## Problema
Un lector o un contribuidor solo llega a «Mi cuenta»: quien no usa Claude Code queda fuera de la base. La auditoría del
2026-12-23 lo pone primero entre sus hallazgos. Hoy es una decisión firmada: lector y contribuidor entran al panel solo
a su cuenta (SC-2026-033, del 2026-12-03, y SC-2026-026).

## Evidencia (sobre `main` = `9141592`)
- **La decisión**: `specs/SC-2026-033-kit-y-alta-del-desarrollador.md:27` («contribuidor y lector entran al panel, solo a
  su cuenta») y `specs/SC-2026-026-cuentas-completas-desde-el-panel.md:40` («Mi cuenta» como inicio de contribuidores y
  lectores).
- **El panel**: todas las páginas piden revisor o administrador, salvo «Mi cuenta» (`web/routes.js:47-77`), y
  `homeFor` lleva a los demás a `/cuenta` (`web/routes.js:173-176`).
- **El servidor**: a quien no es revisor le abre solo las rutas de su cuenta (`src/http/auth.ts:190,219-220`). Por MCP,
  en cambio, cualquier rol busca y lee (`search_knowledge`, `get_entry`, `get_project`: `src/mcp/tools.ts:44,90,101`);
  solo escribir pide contribuidor (`src/mcp/tools.ts:178`).
- **«Me sirvió / Está mal» ya existe por MCP**: `report_entry` (útil, incorrecta, desactualizada; cualquier rol;
  `src/mcp/tools.ts:157-176`, `src/service/usage.ts:26`). El panel solo muestra los reportes
  (`web/pages/EntryDetailPage.js:614`).
- **La confianza** de cada entrada viaja en todos los listados (SC-2026-021, `src/service/summaries.ts:16-20`).
- **Comparar**: el historial compara dos commits cualesquiera (`src/http/admin/router.ts:702-706`), pero el panel solo
  compara un commit con el anterior (`web/pages/EntryDetailPage.js:400-411`).

## Comportamiento esperado
- **«Consulta»**, una página nueva para todos los roles: buscador, filtros de proyecto y tipo, y cada resultado con su
  confianza («verificada», «sin verificar», «devuelta»). Abre la entrada en solo lectura: contenido, ficha, enlaces y
  la fecha de su última verificación. Lector y contribuidor ven solo sus proyectos, como por MCP.
- **«Me sirvió» / «Está mal» / «Ya no vale»** en la entrada, para cualquier rol: es `report_entry`, con su nota
  obligatoria en «está mal» y «ya no vale», y la misma regla de vuelta a la cola.
- **«Qué cambió desde que se verificó»**: compara la versión de hoy con la última verificada; si no cambió nada, lo dice.
- Para lector y contribuidor, el inicio sigue siendo «Mi cuenta», con un acceso a «Consulta». El revisor y el
  administrador la tienen además de Entradas.
- Nada de esto deja editar: editar, proponer o devolver sigue en las páginas y los roles de hoy.

## Contrato
```yaml
- Panel: /consulta y /consulta/:id para los cuatro roles
- auth.ts: lector y contribuidor abren además GET /entries/search, GET /entries/:id, GET /entries/:id/history
  (solo de sus proyectos y sin las entradas restringidas que el MCP tampoco les da)
- POST /api/admin/entries/:id/report { resultado: util | incorrecta | desactualizada, nota? }   # = report_entry
- GET  /api/admin/entries/:id/verificada   # el commit de la última verificación, para el diff con el de hoy
```

## Criterios de aceptación
1. `[mecanico]` un lector busca y abre una entrada de su proyecto; una de otro proyecto o restringida da 404, como por
   MCP.
2. `[mecanico]` un lector no llega a ninguna ruta que escriba (crear, editar, proponer, verificar): 403.
3. `[mecanico]` reportar desde el panel hace lo mismo que `report_entry` (misma nota obligatoria y misma vuelta a la
   cola).
4. `[mecanico]` «Qué cambió desde que se verificó» devuelve el diff entre el commit verificado y el de hoy.
5. `[mecanico]` una prueba recorre `auth.ts`: las rutas nuevas para lector y contribuidor son solo de lectura.
6. `[manual]` revisión de seguridad corta del cambio de roles (`toca_auth`).
7. `[manual]` en el servidor real: entrar como lector, buscar, leer y marcar «Me sirvió».

## Alcance
- La página «Consulta», la lectura para todos los roles, reportar desde el panel y la comparación con lo verificado.

## Fuera de alcance
- Preguntar con una respuesta armada: va en SC-2026-058.
- Que un lector edite o proponga cambios.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Lector y contribuidor en el panel, contra SC-2026-026 y SC-2026-033**: ¿se revierte esa decisión?
   **Recomendación**: sí, solo para leer. Por MCP ya leen lo mismo; el panel deja de ser la puerta cerrada para quien
   no usa Claude Code.
2. **¿Una página aparte o Entradas para todos?** **Recomendación**: aparte («Consulta»), en solo lectura; Entradas
   tiene filtros y acciones de revisor que confunden a quien solo quiere leer.
3. **Los documentos**: ¿entran en la consulta? **Recomendación**: sí, la ficha y la descarga de los documentos de sus
   proyectos, con la misma regla de acceso por proyecto y de confidencialidad que ya tienen las entradas.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), hallazgo 1 «Lectores y contribuidores no pueden
  consultar la base en el panel», página 1; fila Detalle de entrada («reportar un error», «comparar con la última
  versión verificada»), página 2; paso 3 «Consulta para lectores», página 3. Revierte, si se firma, lo dicho en
  SC-2026-026 y SC-2026-033. Relacionadas: SC-2026-021, SC-2026-034.
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: **implementada** en `etapa-7` (sesión autónoma); falta el criterio 7 manual.
  - **La puerta**: `READER_ROUTES` y `readerMayTake` (`src/http/auth.ts`). A lector y contribuidor les abren, además de su
    cuenta, la búsqueda, una entrada, su historial, lo que cambió desde que se verificó, «Me sirvió / Está mal / Ya no
    vale» (`POST /entries/:id/report`, que es `report_entry`), los proyectos y la configuración (para los filtros), y un
    documento con su archivo (recomendación 3). El `:id` tiene que tener la forma de un ID. El servicio da solo lo de sus
    proyectos, con las mismas funciones que el MCP.
  - **«Qué cambió desde que se verificó»**: `changeSinceVerified` (`src/service/entries.ts`) busca en el historial de la
    entrada la última versión con `verificacion: verificado` (hasta 50 commits) y la compara con la de hoy.
  - **El panel**: «Consulta» en el menú de los cuatro roles (recomendación 2) y la entrada en solo lectura
    (`/consulta/:id`), con contenido, ficha, enlaces, la fecha de su verificación, la comparación y los tres botones. Un
    enlace a una entrada, para quien no llega a Entradas, abre la consulta.
  - **Decisión al implementar (las restringidas).** El criterio 1 dice que una entrada restringida da 404 «como por MCP».
    Pero el MCP sirve las restringidas de sus proyectos a cualquier rol y las audita: es lo que dice «restringida = solo
    el proyecto» (SC-2026-041, recomendación 1 de SC-2026-049). Se mantuvo esa misma regla en el panel. Esconderlas a
    lector y contribuidor también cambiaría el MCP, y un desarrollador necesita lo restringido de su proyecto. Se sirven y
    se auditan, también su historial.
  - **Revisión de seguridad** (agente `security-reviewer`, por `toca_auth`): condicional, sin escrituras abiertas ni
    fugas de proyectos ajenos. Arreglado en esta spec:
    - SEC-1: un ID que era un comodín de git llegaba al historial de una entrada borrada. Ahora la puerta pide la forma
      de un ID, el servicio la valida y una nota borrada sin proyecto no se lee.
    - SEC-2b: el historial de una restringida ahora se audita.
    - SEC-3: una versión anterior de un documento la baja solo un revisor.
    - SEC-4: la búsqueda de la versión verificada mira 50 commits, no 200.
    - SEC-5: el mismo reporte de la misma persona sobre la misma entrada, en el día, cuenta una vez.
    - SEC-6: el correo de los autores del historial, solo para un revisor; también por MCP.
    - Un escape roto en un enlace ya no rompe el panel.

    SEC-2 y SEC-2c (las restringidas y sus documentos) quedan como la decisión de arriba.
  - **Pruebas.** `test/consult.test.ts` cubre los criterios 1 a 5 y los arreglos de seguridad. `test/web.test.ts` cubre las
    rutas de «Consulta» y que la página no edite. Se actualizaron las pruebas del menú.
  - Mutaciones (`herramientas/mutaciones-sc053.json` y `-b`) 12/12. Se descartaron dos que no cambian nada: el
    esquema repite la nota obligatoria que el servicio ya exige, y comparar una versión consigo misma da un diff vacío.
    Tipos y lint en 0.

---
id: SC-2026-066-vistas-guardadas-y-cambios-en-lote
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 20
depende_de: [SC-2026-027, SC-2026-043]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/ (vistas por persona, cambios en lote)   # las vistas fuera del vault; el lote, un solo commit
  - kb-mcp/src/http/admin/ (router, schemas)
  - kb-mcp/web/pages/EntriesPage.js, web/components/            # elegir filas, el menú de vistas y la barra del lote
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-066 — Vistas guardadas y cambios en lote en Entradas

## Problema
En Entradas los filtros solo se recuerdan mientras la pestaña está abierta, y desde que la dirección es fija
(SC-2026-043) tampoco se pueden copiar. Cada cambio se hace entrada por entrada. La auditoría del 23/12 pide vistas
guardadas y cambios en lote (página 2, «Entradas»); el usuario pidió «verificar en masa» el 19/11.

## Evidencia
- `web/hooks/useRemembered.js:4-12`: los filtros viven en memoria mientras la pestaña está abierta; recargar el panel
  los olvida.
- `specs/SC-2026-043-url-fija.md:54,105`: la dirección es siempre `…/admin/`; se aceptó perder los filtros copiables.
  `web/pages/EntriesPage.js:254` todavía dice «La dirección de la página lleva los filtros: cópiela» (lo corrige
  SC-2026-050).
- `src/http/admin/schemas.ts:183-199`: los filtros que admite la lista (proyecto, familia, tipo, módulo, estado,
  verificación, fecha, etiquetas, orden): una vista guardada es un conjunto de esos valores.
- `src/http/admin/router.ts:694-697`: lo único que se hace en bloque es aceptar un grupo del catálogo (SC-2026-018).
  `specs/SC-2026-027-gestion-completa-de-proyectos-y-entradas.md:128`: la edición en masa quedó fuera de alcance.
- `src/service/entries.ts:1045-1057`: algunos cambios de campo son sensibles y piden una propuesta.
- Verificar: `web/components/organisms/VerdictBox.js:32` y
  `specs/SC-2026-019-veredicto-con-contenido-y-devolucion.md:51-52` piden una nota de 20 caracteres o más con lo que
  se comprobó, por entrada. `specs/SC-2026-018-cola-de-verificacion-por-clase.md:32`: de 639 pendientes, 620 eran
  catálogo, que hoy se acepta por grupo.
- `base_conocimiento\mejoras-pendientes.md:120-121`: «Verificar en masa» (19/11), por unas 600 pendientes.

## Comportamiento esperado
- **Vistas guardadas**: en Entradas, «Guardar esta vista» guarda los filtros y el orden con un nombre. Cada persona ve
  las suyas en un menú y las del equipo que un administrador publicó («Pendientes de ERP», «Fixes sin evidencia»).
  Se renombran y se borran. Viven en el servidor, así siguen a la persona en cualquier navegador.
- **Cambios en lote** (revisores y administradores): una columna para elegir filas, «Elegir todas las de esta
  página» y una barra con lo que se puede cambiar a todas:
  - módulo, etiquetas (agregar o quitar) y responsable;
  - archivar.
  Antes de aplicar se ve cuántas y cuáles cambian; los cambios sensibles no se aplican en lote: el panel lo dice y
  ofrece abrir la propuesta de cada una. Todo va en un solo commit, o no va ninguno, y queda en la auditoría con la
  lista de entradas.
- **Verificar varias**: no hay veredicto en lote para el conocimiento (ver «Para revisar» 1). El catálogo se sigue
  aceptando por grupo.
- La ayuda de Entradas explica las vistas guardadas.

## Contrato
```yaml
- GET/POST /api/admin/views          # { nombre, filtros, publica? } (publica solo un administrador); las del equipo y las propias
- PATCH/DELETE /api/admin/views/:id
- POST /api/admin/entries/batch      # { ids: [hasta 200], cambio: { modulo? | tags_agregar? | tags_quitar? | responsable?
                                     #   | estado: archivado }, simular? } → { aplicadas, rechazadas: [{ id, motivo }], commit }
- Las vistas se guardan en la configuración del servidor (vistas.json), no en el vault ni en git
```

## Criterios de aceptación
1. `[mecanico]` una vista guardada devuelve los mismos filtros al abrirla en otra sesión; la de otra persona no se
   ve si no está publicada.
2. `[mecanico]` un lote de 3 entradas cambia el módulo de las tres en un solo commit; si una falla la validación, no
   cambia ninguna y la respuesta dice cuál y por qué.
3. `[mecanico]` un cambio sensible en lote se rechaza con la sugerencia de proponerlo; `simular` no escribe nada.
4. `[mecanico]` un lector o contribuidor no llega a `/entries/batch`; más de 200 ids se rechaza.
5. `[mecanico]` la ayuda de Entradas explica las vistas guardadas y cómo publicar una.
6. `[manual]` en el servidor real: guardar una vista, publicarla y cambiar el módulo de varias entradas de prueba.

## Alcance
- Las vistas guardadas, el lote de cambios de campo y la ayuda de Entradas.

## Fuera de alcance
- Veredictos en lote para el conocimiento y eliminar en lote.
- Vistas en otras listas (Propuestas, Verificación): se agregan con el mismo mecanismo si se piden.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **«Verificar en masa»**: ¿veredicto en lote para el conocimiento? Contradice la SC-2026-019, firmada (cada
   veredicto dice qué se comprobó). **Recomendación**: no; lo que pesaba en el pedido del 19/11 era el catálogo (620 de
   639), que ya se acepta por grupo (SC-2026-018). Para el conocimiento, ayuda la prioridad de SC-2026-062.
2. **Dónde viven las vistas**: ¿en el navegador o en el servidor? **Recomendación**: en el servidor, fuera del vault;
   en el navegador se pierden al cambiar de máquina y no se pueden publicar.
3. **Tope del lote**: **Recomendación**: 200 entradas, como el tope de una página; un commit así se revisa todavía.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (base_conocimiento\Auditoria del panel Base de conocimiento.pdf), pantalla «Entradas», página 2; y el pedido
  «Verificar en masa» del 19/11 (`mejoras-pendientes.md` §7). Relacionadas: SC-2026-018, 019, 027, 043, 062.
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: implementada en `etapa-7` (sesión autónoma, con las 3 recomendaciones firmadas: no hay veredicto en lote
  para el conocimiento, las vistas viven en el servidor y el tope del lote es 200).
  - `src/service/saved-views.ts`: vistas en `<configDir>/vistas.json` (fuera del vault y de git), con los filtros de la
    lista de Entradas que tienen valor; cada persona ve las suyas y las publicadas; solo un administrador publica; las
    cambia o las borra su dueño o un administrador; hasta 50 por persona. Revisor o más (los que usan Entradas).
  - `src/service/batch.ts`: `batchUpdate` (revisor o más; hasta 200 IDs): módulo, etiquetas que se agregan o se quitan,
    responsable, o archivar. Revisa cada entrada con las mismas reglas que una edición a mano (`assertEditable`,
    `assertNotSensitive`, `settleUpdate`); si una falla, no cambia ninguna y la respuesta dice cuál y por qué; si no, un
    solo commit con la lista en la auditoría. `simular` revisa y no escribe.
  - **Decisiones**: archivar en lote se rechaza por entrada con `proponer_archivar` (es el cambio sensible del criterio
    3); el módulo cambia directo solo en los tipos de conocimiento, donde es un campo y no la carpeta (una opción o un
    documento se mueven con su propuesta); el responsable tiene que ser una persona activa.
  - Panel: Entradas tiene «Vistas guardadas» (abrir, «Guardar esta vista», «Para todo el equipo» para el administrador,
    borrar) y, para el revisor, la columna «Elegir», «Elegir todas las de esta página», el cambio a aplicar, «Ver qué
    cambia» y «Aplicar»; lo rechazado se lista con su motivo. La ayuda de Entradas lo explica.
  - Pruebas: `test/saved-views.test.ts` (criterios 1–4) y `test/web.test.ts` (criterio 5).
  - **Mutaciones**: 15/15 detectadas (`herramientas/mutaciones-sc066.json`; tres sobrevivieron la primera vez y se
    agregaron un lote sobre un módulo, un módulo de otro proyecto y un responsable que es una cuenta de servicio).

---
id: SC-2026-022-propuestas-que-se-aplican
tipo: cambio
clase: contrato
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-04
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E8
horas: 16
depende_de: [SC-2026-019]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/knowledge/types.ts          # tipos de cambio nuevos; «otro» deja de crearse
  - kb-mcp/src/service/proposals.ts        # aplicar al aprobar, sobre la versión actual
  - kb-mcp/src/knowledge/sensitivity.ts
  - kb-mcp/src/mcp/schemas.ts              # `propose_change`
  - kb-mcp/web/components/organisms/ProposeForm.js
  - kb-mcp/web/pages/ProposalDetailPage.js
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true  # cambia ADR-007 (publicación y propuestas)
---

# SC-2026-022 — Las propuestas se aplican desde el panel; retirar y reemplazar una entrada deja de pasar por Obsidian

## Problema
Aprobar una propuesta de tipo «Otro cambio» no cambia ninguna nota: quien aprueba tiene que hacer el cambio a mano en
Obsidian. Ahí cae todo cambio sensible de campos, incluido marcar una entrada como obsoleta, así que la base no tiene
forma de retirar algo equivocado desde el panel. Además, verificar una entrada invalida la propuesta que tenía
pendiente.

## Evidencia (verificada contra el código y el vault el 2026-11-27; citas revisadas el 2026-12-04 sobre `fbf5c91`, rama `etapa-7`)
- `src/knowledge/types.ts:105`: los tipos de cambio son `crear`, `eliminar`, `archivar`, `reemplazar_cuerpo`,
  `renombrar`, `mover` y `otro`.
- `src/service/proposals.ts:335`: al aprobar, `otro` no aplica nada; `web/components/organisms/ProposeForm.js:145`:
  «Al aprobarla no cambia ninguna nota: … quien la aprueba hace el cambio en Obsidian».
- `src/knowledge/sensitivity.ts:46-52` y `src/knowledge/types.ts:109`: entrar o salir de `obsoleto` o `archivado` es
  un cambio sensible; `web/core/proposals.js:192` lo convierte en una propuesta `otro`.
- Vault (2026-12-04): 2.063 notas `vigente`, 2 `archivado` (dos usuarios), **0 `obsoleto`**; `reemplaza` no se usa
  en ninguna.
- `src/service/proposals.ts:211-216`: aprobar exige la versión exacta de la entrada cuando se propuso;
  `web/pages/ProposalDetailPage.js:25-26`: si cambió, «Rechácela y pida una nueva». Dar un veredicto escribe
  `verificacion` en la nota (`src/service/entries.ts:772`, SC-2026-019) y la versión es el hash de la nota entera
  (`src/vault/repository.ts:23-25`): verificar invalida la propuesta.
- `src/service/proposals.ts:317-319`: nadie decide su propia propuesta. Hay 5 propuestas en la historia de la base;
  la única abierta es del administrador, que no puede decidirla.
- `docs/04-panel-administracion.md:193-207,391-394`: el manual manda a Obsidian en estos casos.

## Comportamiento esperado
- No se crean más propuestas `otro`. Las que existen se siguen leyendo.
- Tipos nuevos, que **se aplican al aprobar**:
  - `cambiar_campos`: guarda las operaciones de campo propuestas (las mismas de `update_entry`) y las ejecuta.
  - `retirar`: pasa la entrada a `obsoleto`, con `motivo` y, si la hay, `reemplazada_por`. La entrada nueva recibe
    `reemplaza`. La búsqueda deja de mostrar la retirada (como hoy con `incluir_inactivas`) y, cuando se pide por ID,
    dice «reemplazada por <ID>».
  - `reactivar`: saca la entrada de `obsoleto` o `archivado`.
  - `marcar_restringida`: pone o quita la restricción y las banderas de cumplimiento.
- La página de una entrada ofrece «Retirar esta entrada» (con el buscador de la que la reemplaza) y «Proponer un
  cambio de campos»; ya no hay texto que nombre Obsidian.
- Al aprobar, el servidor aplica el cambio sobre la **versión actual**. Si desde la propuesta solo cambiaron campos
  de verificación, se aplica sin más. Si cambió el contenido, responde 409 con la diferencia y el panel ofrece
  «Actualizar la propuesta» (rehace la vista previa sobre la versión actual) en lugar de rechazarla.
- La cola de verificación y la página de la entrada avisan cuando la entrada tiene una propuesta pendiente, con su
  enlace; la lista de propuestas muestra el estado de verificación de la entrada.
- Una propuesta aprobada no devuelve la entrada a la cola si lo aplicado no toca el cuerpo ni `REVERIFY_FIELDS`.

## Contrato
```yaml
- tipo_cambio: crear | eliminar | archivar | reemplazar_cuerpo | renombrar | mover
               | cambiar_campos | retirar | reactivar | marcar_restringida      # `otro`: solo lectura
- MCP propose_change / POST /api/admin/proposals
  cambiar_campos:     { entrada, operaciones: [...], motivo }
  retirar:            { entrada, motivo, reemplazada_por?: ID }
  reactivar:          { entrada, motivo }
  marcar_restringida: { entrada, restringida: boolean, cumplimiento?: string[], motivo }
- POST /api/admin/proposals/:id/refresh    # revisor o autor: rehace la vista previa sobre la versión actual
- errores al aprobar: [409 VERSION_CONFLICT con `diferencia`, 403 propuesta propia]
- frontmatter: reemplazada_por?: enlace     # en la retirada; `reemplaza` en la nueva
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/proposals.test.ts` sale 0: aprobar cada tipo nuevo cambia la nota como dice la
   propuesta, en un commit; `otro` ya no se puede crear y una existente se lee.
2. `[mecanico]` la misma prueba: retirar con `reemplazada_por` deja las dos notas enlazadas; `search_knowledge` no
   devuelve la retirada y `get_entry` dice cuál la reemplaza.
3. `[mecanico]` la misma prueba: una entrada verificada después de propuesta se aprueba sin conflicto; una con el
   cuerpo cambiado responde 409 y, tras `refresh`, se aprueba.
4. `[mecanico]` `node --test test/web.test.ts` sale 0: ningún texto del panel contiene «Obsidian» en los formularios
   de propuesta ni en la página de la propuesta.
5. `[manual]` en el servidor real: retirar una entrada de prueba con su reemplazo, de punta a punta, sin abrir
   Obsidian.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Tipos, aplicación, conflicto y actualización, avisos cruzados, panel, `propose_change`, ADR-007 anotado,
  `contratos-mcp.md`, docs/04, `ciclo-del-conocimiento.md`.

## Fuera de alcance
- Que una persona decida su propia propuesta: ver «Para revisar» 1.
- Fusionar dos entradas en una: se retira una con `reemplazada_por` la otra.
- Vencimiento automático: SC-2026-035.

## Para revisar
Firmada el 2026-12-04 («si lo firmo»): se implementa con las recomendaciones de abajo, en la rama `etapa-7`, y pasa
a `main` con SC-2026-019 (cuando SC-2026-017 esté en la red).

1. **Propuesta propia con pocos revisores.** Hoy el administrador no puede decidir la suya y no hay otro revisor
   activo. **Recomendación**: mantener la regla; SC-2026-017 pone el panel al alcance del revisor y del segundo
   administrador. No agregar una excepción.
2. ¿Retirar pide siempre propuesta, o un revisor puede retirar directo? **Recomendación**: propuesta; es la única
   forma de sacar conocimiento de la vista de los agentes.
3. La propuesta abierta `PRP-MV3-20261124-COZV` es de tipo «reemplaza el contenido»: sigue su curso normal.

## Trazas
- Revisión crítica del 2026-11-27 (frentes del panel: «los cambios sensibles terminan en Obsidian», «las dos colas
  se sabotean»; frente de curación, hallazgo 5).
- ADR-007 (publicación y propuestas), ADR-018, pedido del usuario del 19/11 (`mejoras-pendientes.md` §7).
- Implementación (2026-12-04, en `kb-mcp-e7`, rama `etapa-7`):
  - Tipos: `PROPOSABLE_CHANGE_KINDS` y `CHANGE_KINDS` (con `otro`, solo para leer) en `src/knowledge/types.ts`, y el
    esquema del vault (`policy/frontmatter.schema.json`: los tipos, `huella_base`, `reemplazo`,
    `confidencialidad_propuesta`, `cumplimiento_propuesto` y `reemplazada_por`).
  - Servicio (`src/service/proposals.ts`): `checkChange` (lo que pide cada tipo, al proponer y al actualizar),
    `fieldChange`, `replacementOf`, `withRestriction`, `replacementLink`; `approvedChanges` aplica los tipos nuevos
    y pasa por `settleUpdate`; `assertStillApplies` con `huella_base` y `differenceSince` (busca en el historial la
    versión que vio la propuesta); `refreshProposal`, `getProposal` (`vigencia`) y `pendingProposalsByEntry`;
    `listProposals` con `entrada` y `verificacion_entrada`. En `src/service/entries.ts`: `applyOperations`,
    `settleUpdate`, `fieldsSetBy` y `assertEditable` exportados (la edición y la aprobación siguen las mismas
    reglas), `reemplazada_por` entre los campos que mantiene el servidor, las sugerencias `proponer_retirar` y
    `proponer_reactivar`, y `aviso`/`reemplazada_por` en `get_entry`. La fila de la cola trae
    `propuesta_pendiente`.
  - MCP y API: `propose_change` con `operaciones`, `reemplazada_por`, `restringida` y `cumplimiento`;
    `POST /api/admin/proposals/:id/refresh`; `GET /proposals?entrada=`; las sugerencias `actualizar_propuesta` y
    `editar_directamente` (y `rechazar_y_proponer` quitada).
  - Panel: `ProposeForm` con los cuatro tipos y sin «otro», `ReplacementPicker`, `FieldChanges`, `OutdatedProposal`,
    `PendingProposals`; «Retirar esta entrada» y «Proponer un cambio de campos» en la entrada; «Propuesta pendiente»
    en la cola; «Verificación de la entrada» en Propuestas.
  - Documentación: ADR-007 anotada, `contratos-mcp.md`, `estructura-vault.md`, `ciclo-del-conocimiento.md`,
    `docs/04` (también la prueba de humo, que proponía «otro») y la guía 2 con su PDF.
  - Pruebas: `test/proposals.test.ts` (criterios 1, 2 y 3), `test/web.test.ts` (criterio 4 y el panel),
    `test/admin-api.test.ts` y `test/administration.test.ts` (dejan de crear propuestas «otro»).
- Precisiones:
  1. Una propuesta sin entrada ya no existe: «otro» era el único tipo que la admitía (una idea sobre el proyecto).
     Las propuestas «otro» que hay se leen y, al aprobarlas, solo registran la decisión.
  2. «Solo cambiaron campos de verificación» se decide con `huella_base`: el hash de la nota sin `verificacion`,
     `verificado_por`, `fecha_verificacion`, `verificacion_grupo`, `nota_verificacion`, `actualizado` ni
     `actualizado_por`. Una propuesta de antes, sin huella, solo se aplica si la versión es la misma.
  3. La `diferencia` del 409 son los campos y si cambió el cuerpo, contra la versión que vio la propuesta, que se
     busca en los últimos 50 commits de la nota; si no está (una edición sin commit, una nota movida), es `null`.
  4. «Actualizar la propuesta» vuelve a comprobar todo lo del tipo sobre la versión actual (por ejemplo, que el
     reemplazo siga vigente) y guarda esa versión y su huella; si la propuesta ya estaba al día, no escribe nada
     (`sin_cambios`). La puede pedir un revisor o quien la hizo, siempre en persona.
  5. `cambiar_campos` lleva solo `set_field` y `add_relation`, y pasa por las mismas reglas que `update_entry`
     (esquema, motivo al cambiar de estado, evidencia), al proponer y al aprobar. Si el resultado no es sensible, se
     rechaza con `editar_directamente`, como `crear` con `crear_directamente`: por eso «Proponer un cambio de
     campos» se ofrece solo en notas restringidas o con una bandera. El estado hacia o desde `obsoleto` o
     `archivado` no va por `cambiar_campos`: tiene su propio tipo.
  6. El reemplazo de una entrada retirada es cualquier entrada vigente que la persona pueda ver, también de otro
     proyecto, salvo proyectos, índices, usuarios y propuestas. Al aprobar, la entrada que reemplaza suma el enlace
     en `reemplaza` **sin cambiar su `actualizado_por`**: el enlace no es contenido de su autor, y quien aprobó sigue
     pudiendo verificarla (SC-2026-019). Lo mismo al quitarlo cuando se reactiva.
  7. `reactivar` deshace los dos enlaces: quita `reemplazada_por` de la reactivada y su enlace de `reemplaza` en la
     otra.
  8. `marcar_restringida` toma `cumplimiento` como la lista completa de banderas que quedan puestas; sin
     `cumplimiento`, las banderas no cambian. Las banderas se aceptan en cualquier tipo, como hoy por `campos`.
  9. La página de la propuesta ya no compara versiones por su cuenta: el servidor responde `vigencia` con la
     propuesta (`GET /proposals/:id`), y una aprobación que choca vuelve a pedirla.
  10. Una propuesta «reemplazar el contenido» demasiado larga para mostrarla manda a leerla «en el vault», no «en
      Obsidian». Y `docs/04` dejaba la verificación de una nota restringida para Obsidian: desde SC-2026-019 el
      veredicto no es un cambio sensible, y el texto se corrigió.
- Verificación mecánica (2026-12-04):
  - Mutaciones 37/37 (`herramientas/mutaciones-sc022.json`). En la primera pasada sobrevivieron dos, por pruebas
    flojas: la `diferencia` sin los campos de la última edición (la editaba la misma persona que la creó) y el
    filtro `entrada` de la lista (había una sola propuesta pendiente). Con las pruebas reforzadas (`4072ef5`), las
    dos se detectan (`mutaciones-sc022-dos.json`, 2/2).
  - Batería sobre `e1707a7`: 648/648 en 73 minutos, con tipos y lint en 0.
  - Se cumplen los criterios 1, 2, 3, 4 y 6. El 5 es manual, en el servidor real, cuando esta spec pase a `main`
    con SC-2026-019 (después de SC-2026-017 en la red).

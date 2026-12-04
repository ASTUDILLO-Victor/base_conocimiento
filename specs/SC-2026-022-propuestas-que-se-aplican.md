---
id: SC-2026-022-propuestas-que-se-aplican
tipo: cambio
clase: contrato
estado: lista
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

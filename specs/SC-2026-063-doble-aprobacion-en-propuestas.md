---
id: SC-2026-063-doble-aprobacion-en-propuestas
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 12
depende_de: [SC-2026-022]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/proposals.ts            # dos aprobaciones de dos personas para lo delicado
  - kb-mcp/src/service/high-risk.ts            # la segunda, confirmada con el segundo factor
  - kb-mcp/policy/frontmatter.schema.json      # aprobaciones en la nota de la propuesta
  - kb-mcp/src/config.ts                       # qué tipos de cambio son delicados (clave caliente)
  - kb-mcp/web/ (Propuestas: tabla y detalle)  # «Aprobada 1 de 2» y quién falta
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # cambia quién puede aplicar un cambio y pide el segundo factor
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-063 — Doble aprobación para los cambios delicados en Propuestas

## Problema
Una propuesta se aplica con la aprobación de un solo revisor, cualquiera sea el cambio: eliminar una entrada pesa lo
mismo que renombrarla. Un revisor equivocado, o una cuenta tomada, borra conocimiento o le quita la restricción a una
nota confidencial con un clic.

## Evidencia
- `src/service/proposals.ts:645-654`: revisar exige rol de revisor, una persona (no un agente) y que no sea quien la
  hizo; con eso, aprobar aplica el cambio en el mismo commit.
- `src/service/proposals.ts:675-677`: la nota guarda un solo `revisado_por`.
- `src/knowledge/types.ts:109-120`: los tipos de cambio son crear, eliminar, archivar, reemplazar_cuerpo, renombrar,
  mover, cambiar_campos, retirar, reactivar y marcar_restringida; todos se aprueban igual.
- `src/service/high-risk.ts:7,13-19`: las operaciones de alto riesgo de las cuentas piden una sesión confirmada con el
  segundo factor en los últimos 5 minutos. `proposals.ts` nunca lo pide.
- Lo que ya protege eliminar no pide a una segunda persona: un proyecto o módulo con entradas no se elimina
  (`src/service/proposals.ts:250-255`), se avisan los enlaces rotos (`proposals.ts:373,410-418`) y lo eliminado se
  restaura desde la papelera (`src/http/admin/router.ts:644-647,710`).
- `specs/SC-2026-022-propuestas-que-se-aplican.md:113-115`: con pocos revisores, la 022 decidió no agregar excepciones a
  la regla «nadie aprueba lo suyo».

## Comportamiento esperado
- **Lo delicado.** Por omisión, `eliminar` y `marcar_restringida` cuando quita la restricción (deja visible lo
  confidencial). La lista sale de la configuración.
- **Dos personas.** En un cambio delicado, la primera aprobación no aplica nada: la propuesta queda «aprobada 1 de 2»,
  con quién aprobó. La segunda la da otra persona, que no es el autor ni el primer aprobador, y entonces se aplica en el
  mismo commit de siempre. Un rechazo de cualquiera de las dos cierra la propuesta.
- **Segundo factor.** La segunda aprobación pide la sesión confirmada con el segundo factor de los últimos 5 minutos,
  como las operaciones de alto riesgo de las cuentas. Con las cuentas en `usuarios.json` (sin segundo factor) se
  aplica la regla de las dos personas sola.
- **Lo demás no cambia.** Renombrar, mover, cambiar campos y el resto siguen con una aprobación.
- **En el panel.** Propuestas muestra «Falta una aprobación» en la tabla y, en el detalle, quién aprobó y quién puede
  dar la segunda. El primer aprobador ve su aprobación, pero no puede dar la segunda.
- **Si cambia el contenido.** Si la entrada cambia entre una aprobación y la otra, la primera aprobación se descarta y la
  propuesta pide actualizarse, como hoy (`assertStillApplies`).

## Contrato
```yaml
- Nota de la propuesta:  aprobaciones: [{ por: "[[USR-x]]", fecha }]   # hasta 2; revisado_por sigue siendo quien cierra
- POST /api/admin/proposals/:id/review  { decision: aprobar }
    → en un cambio delicado: { estado: pendiente, aprobaciones: 1, falta: 1 } la primera vez;
      la segunda: aplica, o FORBIDDEN («la segunda aprobación la da otra persona») / CONFIRMATION_REQUIRED
- GET /api/admin/proposals[/:id]:  + aprobaciones, delicada (boolean)
- Configuración (caliente): propuestas_delicadas: [eliminar, quitar_restriccion]   # los valores posibles, cerrados
- MCP: sin cambios (las propuestas se revisan en el panel)
```

## Criterios de aceptación
1. `[mecanico]` una propuesta de `eliminar` aprobada por un revisor queda pendiente con una aprobación, y la entrada
   sigue intacta. Otra persona la aprueba y se aplica.
2. `[mecanico]` la segunda aprobación del mismo revisor, o del autor, se rechaza con su motivo.
3. `[mecanico]` un rechazo después de la primera aprobación cierra la propuesta sin aplicar nada.
4. `[mecanico]` con las cuentas en la base, la segunda aprobación sin el segundo factor confirmado se rechaza con
   `CONFIRMATION_REQUIRED`; con él, se aplica.
5. `[mecanico]` renombrar, mover y cambiar campos siguen aplicándose con una aprobación.
6. `[mecanico]` quitar la restricción pide dos aprobaciones, y ponerla pide una.
7. `[mecanico]` si la entrada cambia entre las dos aprobaciones, la primera se descarta y la propuesta pide actualizarse.
8. `[manual]` en el servidor real: dos revisores aprueban una eliminación desde el panel, con el segundo factor.

## Alcance
- El servicio de propuestas, la confirmación con el segundo factor, la nota de la propuesta, la configuración,
  Propuestas (tabla y detalle), `docs/04` y la revisión de seguridad que pide `toca_auth`.

## Fuera de alcance
- Los días de espera en Propuestas: SC-2026-050.
- Avisar al segundo aprobador: SC-2026-051.
- Cambios delicados fuera de las propuestas (cuentas, respaldos): ya tienen su confirmación (SC-2026-016).

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Cambia una regla firmada.** La SC-2026-022 aplica toda propuesta con un revisor. Aquí los cambios delicados piden
   dos. **Recomendación**: aceptar. Hoy hay tres personas que pueden revisar, así que siempre quedan dos que no son el
   autor. Si un día queda una sola, la propuesta espera; no se agrega una excepción, como decidió la 022.
2. ¿Qué es delicado? **Recomendación**: eliminar y quitar la restricción. Son los dos que no se arreglan con otra
   propuesta: lo eliminado sale de la vista de todos, y lo confidencial ya se habrá visto. Archivar y retirar se
   deshacen con `reactivar`.
3. ¿El segundo factor en la primera aprobación también? **Recomendación**: solo en la segunda, que es la que aplica.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), pantalla Propuestas, página 2: «eliminar lleva
  una sola aprobación, igual que renombrar» → «doble aprobación para lo delicado». Relacionadas: SC-2026-016
  (operaciones de alto riesgo), SC-2026-022 (propuestas que se aplican), SC-2026-050 (días de espera).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: **implementada** en `etapa-7` (sesión autónoma); falta el criterio 8 manual.
  - **Lo delicado** (recomendación 2): `eliminar`, y `marcar_restringida` cuando deja la entrada interna. La lista sale de
    `propuestas.delicadas` (caliente, de esos dos valores; vacía, todo con una aprobación).
  - **Dos personas** (recomendación 1, cambia lo firmado en SC-2026-022 solo para lo delicado): en `review`
    (`src/service/proposals.ts`), la primera aprobación de un cambio delicado corre las mismas comprobaciones que
    aplicarlo (que la propuesta siga al día, que el contenedor esté vacío…), no aplica nada y escribe en la propuesta
    `aprobaciones: [{ por, fecha, huella }]` y la sección «Aprobaciones», en un commit `aprobar-1-de-2`. La segunda la da
    otra persona, que no hizo la propuesta ni la aprobó, y la aplica en el mismo commit de siempre, con las dos
    aprobaciones guardadas. Un rechazo de cualquiera la cierra. Si no queda otro revisor, la propuesta espera: no hay
    excepción.
  - **Segundo factor** (recomendación 3): solo la segunda, con `requireConfirmation`, como las operaciones de alto riesgo
    de las cuentas; con las cuentas en `usuarios.json` vale la regla de las dos personas sola.
  - **Si cambia el contenido**: cada aprobación guarda la huella de la entrada que aprobó; una de otro contenido no
    cuenta, y actualizar la propuesta (`refreshProposal`) borra las aprobaciones, así lo que se aprueba es siempre lo de
    ahora.
  - **El panel**: Propuestas dice «Necesita dos aprobaciones» o «Falta una aprobación» bajo el estado; el detalle explica
    el cambio delicado, quién aprobó y quién puede dar la segunda; quien ya aprobó ve «Ya la aprobó» (puede rechazarla), y
    la primera aprobación avisa «Aprobada 1 de 2».
  - **Pruebas**: `test/delicate-proposals.test.ts` (los 7 criterios mecánicos y la clave caliente), `web.test.ts` (la
    tabla y el detalle) y el conteo de claves de `server-config.test.ts`.
  - **Revisión de seguridad** (agente `security-reviewer`, por `toca_auth`): aprobada con condiciones, sin forma de que
    una sola persona aplique un cambio delicado. Arreglado en esta spec:
    - SEC-1: quitarle a una entrada una bandera de cumplimiento que tiene (`cumplimiento: []` al restringir) también es
      quitar una protección: cuenta como `quitar_restriccion`.
    - SEC-2: el estado de la propuesta se vuelve a mirar dentro del cerrojo: aprobar y rechazar a la vez la resuelven una
      sola vez.
    - SEC-3: cada aprobación guarda la huella de la entrada y de lo que pedía la propuesta; si la propuesta se edita
      entre las dos, la primera no cuenta.
    - SEC-5: el panel muestra solo las aprobaciones que cuentan.
    - Quedan como están, a sabiendas: un administrador de todo el servidor puede vaciar `propuestas.delicadas` (está
      auditado, con su valor de antes y de después, y pide la sesión confirmada), y la línea de auditoría de la primera
      aprobación sigue siendo `review_proposal`.
  - **Mutaciones**: 13/13 detectadas (`herramientas/mutaciones-sc063.json`). La de borrar las aprobaciones al actualizar
    la propuesta se dejó fuera: con la huella de cada aprobación, una de otro contenido ya no cuenta, así que es una
    defensa doble y su mutación no cambia lo que se ve.
  - Las pruebas de SC-2026-022 (`proposals.test.ts`) se corren con `propuestas.delicadas` vacía: son de una aprobación.

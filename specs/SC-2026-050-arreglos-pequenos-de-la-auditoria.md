---
id: SC-2026-050-arreglos-pequenos-de-la-auditoria
tipo: cambio
clase: funcion
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-24
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 10
depende_de: [SC-2026-042]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/ (verification-queue, proposals)  # filtro por evidencia, espera desde la resolución, días de espera
  - kb-mcp/src/http/admin/schemas.ts                      # autor en Entradas; evidencia y espera en la cola
  - kb-mcp/web/core/dashboard.js                          # cada alerta de Inicio abre su lista exacta
  - kb-mcp/web/pages/ (Verification, Users, Entries, Proposals, Account)
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-050 — Arreglos pequeños de la auditoría del panel

## Problema
La auditoría del panel del 2026-12-23 pide primero cuatro arreglos chicos: tres alertas de Inicio cuentan una cosa y
abren una lista que no es la contada; Entradas no filtra por autor; Propuestas no dice cuántos días espera cada una; y
un revisor que también escribe no ve en «Mi cuenta» lo que le devolvieron. Se suma un quinto, visto al verificarla: la
ayuda de Entradas todavía manda a copiar la dirección.

## Evidencia (sobre `main` = `9141592`)
- **«Commits que no están en su rama»**: el servidor da solo el número (`src/service/health.ts:288`) y la alerta lleva a
  `/verificacion?estado=resuelto` (`web/core/dashboard.js:65-69`), que muestra todo lo resuelto. La cola marca la
  evidencia de cada fila (`web/components/organisms/VerificationQueueTable.js:45`), pero no filtra por ella.
- **«Resueltos sin verificar»**: Inicio y Salud cuentan 14 días desde la resolución (`src/service/health.ts:118-121`);
  la alerta lleva a la misma cola (`web/core/dashboard.js:81-85`), cuyo filtro «En espera» cuenta desde la creación
  (`src/service/verification-queue.ts:64-67`): la lista no coincide con el número.
- **«Sin el kit»**: lleva a `/usuarios` (`web/core/dashboard.js:120-124`); el filtro «Sin actividad en N días» usa el
  mismo criterio, pero arranca apagado (`web/pages/UsersPage.js:54,109`).
- **Autor en Entradas**: el listado no lo acepta (`src/http/admin/schemas.ts:183-198`); la cola de verificación sí
  (`src/http/admin/schemas.ts:210`, `src/service/verification-queue.ts:219`).
- **Días de espera en Propuestas**: el listado no los calcula (`src/service/proposals.ts:831-846`) y la tabla muestra
  «Actualizada» (`web/components/organisms/ProposalTable.js:52`); la cola de verificación ya los da
  (`src/service/verification-queue.ts:204`).
- **«Mi cuenta»**: el panel pide las propuestas propias y lo devuelto solo si el rol no es revisor
  (`web/pages/AccountPage.js:47,53-55`); el servidor los sirve a todos los roles (`src/http/admin/router.ts:177-184`).
- **Ayuda de Entradas**: todavía dice «La dirección de la página lleva los filtros: cópiela»
  (`web/pages/EntriesPage.js:254`), pero desde SC-2026-043 la dirección es siempre `…/admin/`.

## Comportamiento esperado
- Cada alerta de Inicio abre exactamente lo que contó:
  - «no están en su rama»: la cola de verificación filtrada por evidencia `no-encontrada`;
  - «sin verificar hace más de 14 días»: la cola con la espera contada desde la resolución (`fecha_resolucion`, o
    `actualizado` si falta), con la misma regla que Salud;
  - «sin el kit»: Usuarios con «Sin actividad en N días» marcado.
- Entradas filtra por autor, como los demás filtros del listado.
- Propuestas muestra «Espera», en días desde que se creó, mientras está pendiente.
- «Mi cuenta» muestra «Sus propuestas» y «Devueltas a usted» a todos los roles.
- La ayuda de Entradas deja de decir que se copie la dirección: los filtros se recuerdan mientras la pestaña sigue
  abierta.

## Contrato
```yaml
- GET /api/admin/verification/queue: evidencia=no-encontrada; espera_desde=creacion|resolucion (creacion por omisión)
- GET /api/admin/entries: autor=<usuario>
- GET /api/admin/proposals: cada propuesta trae dias_en_espera
- Panel: /verificacion y /usuarios toman el filtro de llegada de la ruta interna, como hoy ?estado=resuelto
```

## Criterios de aceptación
1. `[mecanico]` la cola con `evidencia=no-encontrada` devuelve exactamente los resueltos que Inicio cuenta como fuera de
   su rama, y con `espera_desde=resolucion` los mismos que Salud lista en «resueltos sin verificar».
2. `[mecanico]` cada una de las tres alertas lleva a la ruta con su filtro (prueba sobre `web/core/dashboard.js`).
3. `[mecanico]` `GET /entries?autor=` devuelve solo las entradas de ese autor; un autor inexistente da una lista vacía.
4. `[mecanico]` cada propuesta pendiente trae `dias_en_espera`; una aprobada o rechazada no lo trae.
5. `[mecanico]` «Mi cuenta» pide `/me/propuestas` y `/me/devueltas` también para un revisor.
6. `[mecanico]` la ayuda de Entradas ya no menciona copiar la dirección.
7. `[manual]` en el servidor real: abrir cada alerta de Inicio y contar que la lista tiene el número de la alerta.

## Alcance
- La cola de verificación, el listado de entradas y de propuestas, Inicio, Usuarios y «Mi cuenta».

## Fuera de alcance
- Filtrar la búsqueda con texto por autor, verificación o fecha: va en SC-2026-054.
- Asignar cada elemento a una persona: va en SC-2026-052.

## Para revisar
Firmada el 2026-12-24 («firmo la 050, implementala») con las dos recomendaciones: la espera se elige
(`espera_desde`, la creación por omisión) y los días de espera de una propuesta cuentan desde que se creó.

1. **La espera de la cola**: ¿se cambia para todos o se elige? **Recomendación**: se elige (`espera_desde`), con la
   creación por omisión; la cola de conocimiento no tiene fecha de resolución.
2. **Días de espera de una propuesta**: ¿desde la creación o desde la última actualización? **Recomendación**: desde
   la creación, igual que la cola de verificación; una propuesta que se rehace sigue esperando lo mismo.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), «En qué orden hacerlo», paso 1 «Arreglos
  pequeños», página 3, y las filas Inicio, Entradas, Propuestas y Mi cuenta de «Pantalla por pantalla», página 2.
  Relacionadas: SC-2026-036 (Inicio), SC-2026-045 («mi trabajo»), SC-2026-052, SC-2026-054.
- 2026-12-24: firmada por el administrador con las dos recomendaciones; pasa de `base_conocimiento\specs-etapa-8\` a
  `kb-mcp/specs/`. Se implementa en `etapa-7`.
- 2026-12-24: **implementada**; falta el criterio 7 en el servidor real.
  - **Una sola selección.** Inicio, Salud y la cola cuentan con la misma función, `queueSelection`
    (`src/service/verification-queue.ts`), así que el número de cada alerta es su lista por construcción, no por dos
    cuentas que se parecen.
  - **Decisión al implementar.** El filtro por evidencia y la espera desde la resolución solo miran lo que espera su
    primer veredicto. Lo reportado que ya estaba verificado sigue en la cola, pero no tiene una resolución desde la cual
    esperar. Por eso «commits fuera de su rama» en Inicio ya no cuenta los cambios verificados cuyos commits dejaron la
    rama: no esperan veredicto, y su evidencia se sigue viendo en la entrada.
  - **Movido para evitar un ciclo.** `authorOf` y el día de creación pasan a `src/service/summaries.ts`: las
    propuestas no pueden importar la cola, que ya las importa.
  - **Pruebas.** Cada criterio tiene la suya:
    - 1: `evidence-check`, y `health` con una entrada verificada y después reportada;
    - 2 a 6: `web`, `entries` y `proposals`, más `verification-queue` para la espera desde la resolución.
  - Mutaciones (`herramientas/mutaciones-sc050.json`) 15/15. Tipos y lint en 0. La hoja de estilos no cambió (mismo
    hash).
  - **Batería completa** sobre `e0fe8b7`: 836/837, con las de MySQL contra la base de pruebas del contenedor local. La
    que falla es la del plazo de git de SC-2026-041: con la máquina cargada, un commit tardó más de los 2 s de la
    prueba. Corrida sola pasa 3/3, y esta spec no toca ese código.
- 2026-12-24: **verificada**. Pasó a `main` = `e1a489a` con el OK del administrador y el servidor detenido; reiniciado,
  sirve `app-03b86535d6.js`. Criterio 7 en el servidor real: el administrador abrió las alertas de Inicio y cada lista
  tiene el número de su alerta.

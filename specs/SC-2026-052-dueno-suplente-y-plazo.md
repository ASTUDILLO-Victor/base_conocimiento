---
id: SC-2026-052-dueno-suplente-y-plazo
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
depende_de: [SC-2026-049, SC-2026-051]
repos: [kb-mcp]
modulos:
  - kb-mcp/policy/frontmatter.schema.json     # revisor titular y suplente del proyecto; asignado y plazo
  - kb-mcp/src/service/ (projects, proposals, verification-queue, health)  # repartir, vencer, reasignar
  - kb-mcp/src/http/admin/ (router, schemas)  # asignar desde la cola y desde Salud
  - kb-mcp/web/                               # «Mi día» en Inicio, asignado y plazo en las colas
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-052 — Dueño, suplente y plazo del trabajo pendiente

## Problema
Las colas de propuestas y de verificación son comunes: nadie es responsable de un elemento y nada vence. La auditoría
del 2026-12-23 lo pone tercero. Hoy es una decisión firmada: «Asignar revisores por proyecto: con tres personas que
revisan, el filtro por proyecto alcanza» (SC-2026-018). Con más proyectos y más personas, ya no alcanza.

## Evidencia (sobre `main` = `9141592`)
- **La decisión**: `specs/SC-2026-018-cola-de-verificacion-por-clase.md:104`.
- **Sin dueño en las colas**: una propuesta tiene estado, solicitante y quién la revisó, nada más
  (`policy/frontmatter.schema.json:196-227`); una fila de la cola de verificación tiene autor y días de espera, sin
  asignado (`src/service/verification-queue.ts:193-207`).
- **Un campo que nadie usa**: el proyecto tiene `responsables` en su ficha (`policy/frontmatter.schema.json:72`), que se
  crea vacío (`src/service/projects.ts:81`) y no reparte trabajo. Los fix y las funcionalidades tienen su `responsable`
  (`web/core/entries.js:173-174`).
- **Salud solo lista**: los cambios estancados, los resueltos sin evidencia y los resueltos sin verificar son listas de
  IDs, sin acción ni historia (`web/core/health.js:183-200`).
- **Inicio es del administrador**: «Requiere su atención» se arma por rol, no por persona (SC-2026-036).

## Comportamiento esperado
- **Por proyecto**, un revisor titular y un suplente (de la lista de revisores con acceso al proyecto). El titular
  recibe lo nuevo; si está ausente (lo marca el administrador o él mismo, con fecha de vuelta), lo recibe el suplente.
- **Cada elemento de las colas** (propuesta pendiente, entrada resuelta sin verificar, reportada) tiene `asignado` y
  `vence_el`. El plazo sale de la criticidad del proyecto (SC-2026-049): alta, 2 días hábiles; media, 5; baja, 10.
  Sin criticidad, 5.
- **Reasignar**: un revisor o un administrador cambia el asignado desde la cola o desde Salud, con un motivo; queda en el
  historial. Desde Salud se asignan también los estancados y los resueltos sin evidencia, al autor o a otra persona.
- **«Mi día»**, en Inicio, para cada persona: lo asignado a ella, primero lo vencido; lo que le devolvieron; sus
  propuestas pendientes. El administrador conserva además «Requiere su atención».
- **Lo vencido** se ve en rojo en las colas, cuenta en Indicadores y deja un aviso al asignado y al titular
  (SC-2026-051).
- **Salud muestra la evolución**: cuántos estancados, sin evidencia y vencidos había cada semana, en las últimas 8.

## Contrato
```yaml
- La ficha del proyecto: revisor_titular (usuario), revisor_suplente (usuario)
- Cada elemento de las colas: asignado (usuario), vence_el (fecha), asignado_por, motivo?
- POST /api/admin/queue/assign { ids, a, motivo }        # revisor o administrador
- PUT  /api/admin/users/:usuario/ausencia { hasta? }     # el titular ausente: lo nuevo va al suplente
- GET  /api/admin/me/dia                                # «Mi día», para cualquier rol
- GET  /api/admin/health/evolucion?semanas=8
```

## Criterios de aceptación
1. `[mecanico]` una propuesta nueva o una entrada resuelta queda asignada al titular del proyecto; con el titular
   ausente, al suplente; sin titular, sin asignar (como hoy).
2. `[mecanico]` `vence_el` sale de la criticidad del proyecto y de los días hábiles.
3. `[mecanico]` reasignar cambia el asignado, guarda quién y por qué, y avisa al nuevo asignado.
4. `[mecanico]` «Mi día» de una persona trae solo lo suyo, ordenado con lo vencido primero.
5. `[mecanico]` la evolución semanal de Salud cuenta lo mismo que Salud mostraba al cierre de cada semana.
6. `[manual]` en el servidor real: asignar un proyecto, crear una propuesta y verla en «Mi día» del titular.

## Alcance
- El reparto de las colas de propuestas y de verificación, «Mi día», la reasignación desde la cola y desde Salud, y la
  evolución de Salud.

## Fuera de alcance
- Repartir por módulo: el proyecto alcanza para empezar.
- Reasignar lo de alguien al revocar su acceso: va en SC-2026-055.

## Para revisar
Firmada el 2026-12-24 («ya revise las firmo») con las tres recomendaciones: se revierte lo que SC-2026-018 dejó
fuera, con titular y suplente por proyecto; los plazos van por criticidad (2, 5 y 10 días hábiles), configurables; el
asignado no verifica ni aprueba lo suyo, y sí atiende lo suyo de Salud.

1. **Asignar revisores por proyecto, contra SC-2026-018**: ¿se revierte esa decisión? **Recomendación**: sí. Con
   titular y suplente, cada elemento tiene un dueño, y el filtro por proyecto sigue sirviendo para mirar.
2. **Los plazos**: ¿por criticidad o fijos? **Recomendación**: por criticidad (2, 5 y 10 días hábiles), configurables.
3. **¿El asignado puede ser el autor?** **Recomendación**: no para verificar ni aprobar (nadie aprueba lo suyo, como
   hoy); sí para los estancados y los sin evidencia de Salud, que son trabajo del autor.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), hallazgo 3 «El trabajo pendiente no tiene
  dueño», página 1; filas Inicio («Mi día») y Salud, página 2; paso 2 «Avisos y responsables», página 3.
  Revierte, si se firma, lo dicho en SC-2026-018. Relacionadas: SC-2026-044, 045, 049, 051, 055.
- 2026-12-24: firmada por el administrador con las tres recomendaciones; pasa de `base_conocimiento/specs-etapa-8/` a
  `kb-mcp/specs/`.
- 2026-12-25: **implementada** en `etapa-7` (sesión autónoma); falta el criterio 6 manual.
  - **Titular y suplente** van en la ficha del proyecto (`revisor_titular`, `revisor_suplente`). Se cambian en «Editar
    campos» y el servicio exige un revisor del proyecto (`reviewerLink`, `src/service/card-fields.ts`).
  - **La asignación** vive en `src/service/assignments.ts`, sobre `asignaciones.json` en la carpeta de configuración:
    asignar nunca cambia una entrada ni su versión. Una propuesta nueva, un cambio que queda resuelto y una entrada
    reportada van al titular, o al suplente si el titular está ausente o es quien la escribió o la pidió (recomendación
    3). El plazo son los días hábiles de `colas.plazos` según la criticidad del proyecto (recomendación 2; claves en
    caliente).
  - **Los avisos de SC-2026-051** van al asignado. Sin asignado, como antes, a todos los revisores del proyecto.
  - **Reasignar**: `POST /queue/assign`, para un revisor o un administrador, con un motivo. El plazo no se alarga. La
    auditoría `reasignar` guarda el asignado antes y después, y el nuevo recibe un aviso `asignada`. Desde Salud se
    asignan los estancados y los sin evidencia a su autor o a otra persona del proyecto. `GET /queue/assignees` ofrece
    las personas sin mostrar el correo.
  - **«Mi día»**: `GET /me/dia`, para todos los roles, con la página `/mi-dia` en el menú y el bloque arriba de Inicio
    para el administrador.
  - **Lo vencido** se ve en rojo en las colas, avisa una sola vez al asignado y al titular (cada minuto desde
    `lifecycle.ts`) y cuenta en Indicadores (`curacion.vencidos`) y en Salud («Asignados vencidos»).
  - **La evolución de Salud**: cada informe guarda la foto de su semana ISO en `salud-semanas.json`, y la última de la
    semana es su cierre. `GET /health/evolucion` la devuelve, y Salud muestra «Cómo cerró cada semana».
  - **La ausencia** se marca con `PUT /users/:user/ausencia`, desde Usuarios (el administrador) o desde «Mi cuenta» (el
    revisor).
  - **Decisiones al implementar.**
    - Las asignaciones van fuera del vault: escribirlas en la ficha cambiaría la versión de la entrada y la devolvería a
      la cola.
    - «Mi día» es una página del menú para todos los roles. Inicio sigue siendo del administrador y lo lleva arriba.
    - Ausente «hasta» un día incluye ese día.
  - **Pruebas.** `test/assignments.test.ts` cubre los criterios 1 a 5, la ficha, las rutas y los permisos.
    `test/web-shell.test.ts` cubre la celda del asignado y «Mi día». Se actualizaron las pruebas del menú
    (`test/web.test.ts`) y la cuenta de claves (52).
  - Mutaciones (`herramientas/mutaciones-sc052.json`) 13/13. Se descartaron dos que no cambian nada: el orden de lo
    vencido ya sale del plazo, y una semana se escribe una vez por informe. Tipos y lint en 0. La hoja de estilos no
    cambió.

---
id: SC-2026-044-salud-completa
tipo: cambio
clase: funcion
estado: lista
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-21
actualizada: 2026-12-21
programa: Etapa 8 — pedido del 21/12
paso: —
horas: 16
depende_de: [SC-2026-042, SC-2026-031]
repos: [kb-mcp]
modulos:
  - kb-mcp/web/core/health.js                  # qué se hace con cada hallazgo
  - kb-mcp/web/pages/HealthPage.js, web/components/organisms/HealthReport.js, web/components/molecules/HealthCheckResult.js
  - kb-mcp/src/service/repairs.ts              # las reparaciones nuevas
  - kb-mcp/src/service/health.ts               # cada problema del servidor, con su código
  - kb-mcp/src/http/admin/router.ts, schemas.ts
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-044 — Salud: todo se resuelve desde la misma opción

## Problema
Se pidió que lo que muestra Salud se pueda resolver ahí mismo. SC-2026-031 lo hizo para siete de las dieciocho
comprobaciones. Las otras once muestran el hallazgo y, a lo sumo, un enlace a otra página.

## Evidencia (verificada sobre `main` = `e3398b3`, en `web/core/health.js`)
| Comprobación | Líneas | Qué ofrece hoy |
|---|---|---|
| Enlaces rotos | 66-76 | Solo «Abrir la entrada» |
| Notas que no cumplen las reglas | 77-87 | Solo «Abrir la entrada» |
| Contenido duplicado | 147-153 | Solo la lista de IDs |
| Propuestas pendientes | 174-180 | Solo el ID |
| Resueltos sin evidencia | 181-187 | Solo el ID |
| Resueltos sin verificar hace más de 14 días | 188-194 | Solo el ID |
| Cambios estancados | 195-201 | Solo el ID |
| Grafos de código sin enviar | 202-207 | Solo el texto |
| Pendientes de verificación | 209-216 | Solo el número |
| Problemas del servidor | 285-291 | Solo el texto |
| Avisos del servidor | 292-298 | Solo el texto |

Las siete que ya se resuelven en el lugar: vault bloqueado, notas que no cargan, IDs repetidos, adjuntos sin ficha,
documentos sin archivo, documentos modificados y entradas que se parecen.

Además: con todo en cero la página mide tres pantallas (defecto D5 del análisis) y cada comprobación lista todos sus
hallazgos sin tope (hallazgo H-28; `web/components/molecules/HealthCheckResult.js:64`).

## Comportamiento esperado
Cada hallazgo tiene, en su fila, lo que se hace con él. Lo que cambia algo pide confirmación; lo que escribe en el vault
deja su commit y su línea de auditoría, como las reparaciones de hoy.

| Comprobación | Qué se puede hacer ahí |
|---|---|
| Enlaces rotos | **Elegir el destino** entre las entradas que el servidor sugiere por el texto del enlace, o **quitar el enlace**. La nota se corrige sin abrirla |
| Notas que no cumplen las reglas | Si falla un campo: **corregirlo** en un formulario con ese campo solo. Si falla el texto (posible secreto, marca de conflicto, tamaño): el editor del texto que ya usan las notas que no cargan |
| Contenido duplicado | **Relacionarlas** o **retirar una a favor de la otra**, como en las entradas que se parecen |
| Propuestas pendientes | **Revisar**: abre la propuesta |
| Resueltos sin evidencia | **Completar la evidencia** (repositorio, rama y commits) o **devolver al autor**, con el motivo ya escrito y editable |
| Resueltos sin verificar | **Verificar**: abre la entrada en su veredicto |
| Cambios estancados | **Pedir una actualización** al autor (se le devuelve con el motivo) o **descartar** con motivo |
| Grafos sin enviar | **Reconstruir ahora** el grafo de ese repositorio |
| Pendientes de verificación | **Ir a la cola** |
| Problemas y avisos del servidor | Cada uno con su acción: **sincronizar ahora**, **respaldar ahora**, ir a cambiar el certificado, ir a la clave del respaldo, comprobar la cadena de auditoría, ver el usuario cuyo token vence. Lo que no se arregla desde el panel (la base de cuentas caída, el disco) dice qué hacer y dónde |

- **Página compacta**: las comprobaciones en cero van juntas en una lista de «todo en orden»; solo las que tienen
  hallazgos se muestran enteras.
- **Tope**: cada comprobación muestra hasta 50 hallazgos y «Ver más».
- **Después de resolver**, el hallazgo sale de la lista sin recargar la página y el contador baja.
- **Permisos**: los de cada acción de hoy. Devolver y descartar los hace un revisor; las reparaciones del vault, un
  administrador de todos los proyectos (SC-2026-041).

## Contrato
```yaml
- POST /api/admin/health/repairs                   # tipos nuevos
    { tipo: 'enlace_roto', id, enlace, accion: 'reemplazar', destino } | { …, accion: 'quitar' }
    { tipo: 'campo_invalido', id, campo, valor }
    { tipo: 'contenido_duplicado', a, b, accion: 'relacionar' }
- GET /api/admin/health/links?id=&enlace=           # hasta 5 destinos sugeridos para un enlace roto
- GET /api/admin/health                             # servidor.problemas y servidor.avisos pasan de texto a
    { codigo, texto, accion? }                      #   accion: 'sincronizar' | 'respaldar' | 'certificado' | 'clave_respaldo' | 'auditoria' | 'usuario:<id>'
- Devolver, descartar, verificar y reconstruir usan las rutas que ya existen.
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/repairs.test.ts` sale 0: reemplazar y quitar un enlace roto dejan la nota válida y su
   commit; corregir un campo inválido pasa las reglas de cualquier escritura; relacionar dos duplicadas las nombra en
   las dos.
2. `[mecanico]` `node --test test/health.test.ts` sale 0: cada problema y aviso del servidor llega con su código y, si la
   tiene, su acción.
3. `[mecanico]` `node --test test/web.test.ts` sale 0: una prueba recorre las dieciocho comprobaciones con un hallazgo
   cada una y falla si alguna queda sin acción; con todo en cero la página muestra la lista corta; con 120 hallazgos
   muestra 50 y «Ver más».
4. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: un revisor no repara el vault; un administrador limitado
   tampoco.
5. `[mecanico]` `npm run check` sale 0.
6. `[manual]` en el servidor real: resolver desde Salud un enlace roto, un resuelto sin evidencia y un aviso del servidor,
   sin salir de la página.

## Alcance
- Salud y sus reparaciones; `docs/04-panel-administracion.md`.

## Fuera de alcance
- Aprobar o rechazar una propuesta desde Salud: se abre la propuesta, que tiene su propio formulario.
- Reparaciones en lote (todos los enlaces rotos de una vez).
- La base de cuentas, el disco y el equipo: Salud dice qué hacer; no lo hace.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 2 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Cambios estancados**: «pedir una actualización» usa el veredicto «devuelta», que saca la entrada de la cola hasta
   que su autor la toque. **Recomendación**: sí; es lo que ya significa devolver.
2. **Resueltos sin evidencia**: ¿el administrador puede completar la evidencia de un cambio ajeno? **Recomendación**: sí,
   queda a su nombre en el historial; devolver al autor sigue siendo la opción por omisión.

## Trazas
- 2026-12-21: borrador. Origen: el pedido («que Salud se pueda resolver desde la misma opción»), la sección 6 de
  `analisis-pedido-2026-12-21.md` y el defecto D5. Se hace después de SC-2026-042, sobre los componentes nuevos.
- 2026-12-24: la «Auditoría del panel Base de conocimiento» del 2026-12-23 (fila Salud, página 2) pide además asignar
  lo estancado y ver cómo evoluciona: eso va en SC-2026-052; esta spec conserva su alcance. La 067 le suma la
  comprobación «mapa viejo».
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.

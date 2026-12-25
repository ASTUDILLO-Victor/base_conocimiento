---
id: SC-2026-059-indicadores-lo-que-falta-documentar
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 14
depende_de: [SC-2026-034, SC-2026-051]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/usage/usage.ts                  # el contador de búsquedas sin resultado, por día y proyecto
  - kb-mcp/src/service/tracking.ts, entries.ts # contar cuando la búsqueda vuelve con total 0
  - kb-mcp/src/service/indicators.ts           # metas y los informes guardados
  - kb-mcp/src/http/lifecycle.ts               # el informe del mes, a su hora
  - kb-mcp/src/config.ts                       # metas e informe_mensual (claves calientes)
  - kb-mcp/web/pages/IndicatorsPage.js, MonthReportPage.js
cumplimiento:
  datos_personales: false       # el contador nuevo no lleva persona ni texto buscado
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-059 — Indicadores: lo que falta documentar, metas y el informe del mes programado

## Problema
Indicadores cuenta cuántas veces se busca, pero no cuántas búsquedas no encuentran nada: lo que falta documentar no se
ve. Los números no tienen metas contra las que leerse, y el informe del mes existe solo si el administrador lo abre y lo
imprime.

## Evidencia
- `src/usage/usage.ts:8-10`: el uso se guarda en contadores por día y persona; lo buscado nunca se guarda.
- `src/usage/usage.ts:19`: los usos son `busquedas`, `lecturas` y `consultas_grafos`.
- `src/service/tracking.ts:11-12,24-29`: `search_knowledge` suma una búsqueda sin mirar el resultado.
- `src/service/entries.ts:333-339`: la búsqueda conoce `total` y lo devuelve, pero el contador no lo recibe. El panel
  busca con la misma función (`src/http/admin/router.ts:636-641`, `src/service/knowledge-service.ts:193-194`).
- `src/service/indicators.ts:25`: el único umbral es `RUSHED_SECONDS = 30` (veredictos apurados); no hay metas.
- `src/service/indicators.ts:90-97` y `web/pages/MonthReportPage.js:14,22`: el informe se calcula al pedirlo y se
  imprime desde el navegador. El respaldo diario ya corre a su hora (`src/http/lifecycle.ts:99-104`).
- `specs/SC-2026-034-senal-de-uso-e-indicadores.md:99-101`: fuera de alcance «guardar el texto de las búsquedas» y
  «metas automáticas o alertas por correo».

## Comportamiento esperado
- **Búsquedas sin resultado.** Cuando una búsqueda de conocimiento (MCP o panel) vuelve con `total` 0, se suma 1 a un
  contador por día y proyecto (el del filtro, o «sin proyecto»). Solo cuentan las personas, no las cuentas de servicio
  ni la CLI, como hoy. Nunca se guarda el texto ni quién buscó.
- **Lo que falta documentar.** Indicadores muestra las búsquedas sin resultado por semana y por proyecto y, cuando exista
  la SC-2026-058, las solicitudes abiertas al lado.
- **Metas.** El administrador carga en Sistema → Servidor hasta cinco metas, cada una con su comparación y su valor: «% de
  conocimiento verificado ≥ 80», «días máximos en la cola ≤ 14», «personas que leyeron en la semana ≥ 6» o «búsquedas
  sin resultado por semana ≤ N». Indicadores y el informe muestran cada número con su meta y si se cumple. Sin metas,
  todo queda como hoy.
- **Informe programado.** El día 1 de cada mes, a la hora configurada, el servidor calcula el informe del mes anterior,
  lo guarda y avisa a los administradores con la SC-2026-051. Indicadores lista los informes guardados; abrir uno muestra
  la página de hoy, imprimible. Si el servidor estaba apagado ese día, lo genera al arrancar.

## Contrato
```yaml
- Uso: uso/sin-resultado.json      # { dia, proyecto, cuantas }; sin persona, sin texto
- GET /api/admin/indicators:        + sin_resultado { semanas: [...], por_proyecto: [...] }
                                    + metas: [{ clave, comparacion, valor, actual, cumple }]
- GET /api/admin/indicators/reports          → [{ mes, generado }]
- GET /api/admin/indicators/reports/:mes     → el informe guardado (el mismo cuerpo que /indicators/report)
- Configuración (calientes): metas: [{ clave: verificadas_pct | cola_dias_max | leyeron_semana | sin_resultado_semana,
                             comparacion: '>=' | '<=', valor: número }]   # hasta 5
                             informe_mensual: { activo: boolean, hora: 'HH:MM' }   # activo y '07:00' por omisión
- Disco: <configDir>/informes/AAAA-MM.json
- MCP: sin cambios
```

## Criterios de aceptación
1. `[mecanico]` una búsqueda con `total` 0 suma 1 al contador de su día y proyecto. Una con resultados no suma, ni una de
   cuenta de servicio o de la CLI. El archivo no contiene texto buscado ni usuarios.
2. `[mecanico]` `/indicators` devuelve las búsquedas sin resultado por semana y por proyecto.
3. `[mecanico]` con metas configuradas, cada una vuelve con su valor actual y si se cumple; sin metas, la respuesta es la
   de hoy. Una meta con clave desconocida se rechaza al guardar la configuración.
4. `[mecanico]` con el reloj en el día 1 a la hora configurada, se guarda el informe del mes anterior una sola vez:
   reiniciar no lo repite, y un servidor apagado ese día lo genera al arrancar. El aviso llega a los administradores.
5. `[mecanico]` el informe guardado se abre con el mismo contenido que tenía cuando se generó, aunque la base cambie.
6. `[manual]` en el servidor real: una búsqueda sin resultado por MCP aparece en Indicadores, y el día 1 del mes
   siguiente el informe aparece guardado y avisado.

## Alcance
- El contador, los indicadores, las metas, el informe programado, sus páginas, sus ayudas y `docs/04`.

## Fuera de alcance
- Guardar qué se buscó: la SC-2026-034 lo deja fuera y sigue fuera.
- Enviar el informe por correo: el canal lo decide la SC-2026-051.
- Metas que se calculen o se ajusten solas; comparar a las personas entre sí.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Metas: la SC-2026-034 (firmada) las dejó fuera**: «metas automáticas o alertas por correo», y el criterio de éxito
   quedaba para acordarlo con la dirección. ¿Se agregan? **Recomendación**: sí, manuales. El administrador carga las
   que acuerde con la dirección; nada se calcula ni alerta solo, más allá del aviso del informe.
2. ¿El contador va por persona o por proyecto? **Recomendación**: por día y proyecto, sin persona. Lo que falta
   documentar es del proyecto, y así no se suma un dato más sobre cada persona.
3. ¿Cuentan también las búsquedas del panel? **Recomendación**: sí. Pasan por la misma `searchKnowledge`; contar solo
   las del MCP dejaría afuera a quien busca en el panel (SC-2026-053). Los informes se guardan todos y viajan en el
   respaldo.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), pantalla Indicadores, página 2: «cuenta las
  búsquedas, pero no las que quedan sin respuesta» → «lista de lo que falta documentar, metas e informe mensual
  automático». Relacionadas: SC-2026-034 (contadores e informe), SC-2026-051 (avisos), SC-2026-058 (solicitudes).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: implementada en `etapa-7` (sesión autónoma, con las 3 recomendaciones firmadas: metas manuales que carga
  el administrador; el contador por día y proyecto, sin persona; cuentan también las búsquedas del panel).
  - **Búsquedas sin resultado**: `searchKnowledge` (MCP y panel) llama a `countZeroResult` cuando la primera página no
    trae nada (ni coincidencias completas ni parciales: «no encontró nada»); suma 1 en `uso/sin-resultado.json` al día
    y al proyecto del filtro (`sin-proyecto` sin él), nunca de una cuenta de servicio ni de la CLI, sin texto ni
    persona. Se guardan 12 meses, como el uso.
  - **Indicadores**: `sin_resultado` por semana y por proyecto, con las solicitudes abiertas o tomadas de la SC-2026-058
    al lado; lo `sin-proyecto` solo para quien ve todos los proyectos y sin filtro de proyecto.
  - **Metas**: clave caliente `metas`, una lista de hasta cinco textos `<clave> <>=|<=> <número>` (verificadas_pct,
    cola_dias_max, leyeron_semana, sin_resultado_semana). **Decisión**: se guardan como texto y no como objetos (el
    contrato decía objetos) porque así las edita el panel como cualquier lista; `parseGoals` las vuelve datos. Una clave
    desconocida, otra comparación o más de cinco no pasan las reglas de la configuración. Con metas, `/indicators` y el
    informe traen `metas` con `actual` y `cumple`; sin metas, la respuesta es la de antes.
  - **Informe programado**: `src/service/month-reports.ts` (`tickMonthReport`, cada minuto y al arrancar). Desde la hora
    de `informeMensual.hora` del día 1 (o cualquier día después, si el servidor estuvo apagado) guarda una vez el informe
    del mes anterior en `<configDir>/informes/AAAA-MM.json` (el mismo cuerpo que `/indicators/report`, calculado por el
    servidor como administrador de toda la base) y avisa `informe_mensual`. Que el archivo exista es la marca: reiniciar
    no lo repite. `GET /indicators/reports` y `/indicators/reports/:mes` (administrador).
  - El respaldo lleva `uso/sin-resultado.json` y `informes/*.json`, y la restauración los devuelve.
  - 3 claves calientes nuevas (`metas`, `informeMensual.activo`, `informeMensual.hora`): 80 en total.
  - Panel: Indicadores con «Metas», «Lo que falta documentar» e «Informes guardados»; el informe del mes abre uno
    guardado con `?guardado=1`, tal como se generó.
  - Pruebas: `test/month-reports.test.ts` (criterios 1–5 y el respaldo) y `test/web.test.ts` (SC-2026-059).
  - **Mutaciones**: 16/16 detectadas (`herramientas/mutaciones-sc059.json`).

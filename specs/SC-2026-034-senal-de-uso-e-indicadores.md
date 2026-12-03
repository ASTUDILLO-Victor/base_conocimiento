---
id: SC-2026-034-senal-de-uso-e-indicadores
tipo: cambio
clase: contrato
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-03
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E20
horas: 16
depende_de: [SC-2026-019, SC-2026-033]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/tracking.ts         # contar lecturas, sin detalle por consulta
  - kb-mcp/src/service/usage.ts            # nuevo: contadores por día
  - kb-mcp/src/service/graph-queries.ts    # contar las consultas a los grafos
  - kb-mcp/src/mcp/tools.ts                # herramienta `report_entry`
  - kb-mcp/web/pages/IndicatorsPage.js     # nuevo: Sistema → Indicadores
  - kb-mcp/kit/plugins/kb/skills/cerrar/SKILL.md
cumplimiento:
  datos_personales: true        # actividad por persona y por semana
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true  # agrega una herramienta al MCP `kb` y registra el uso por persona
---

# SC-2026-034 — Se mide si la base se usa y si lo que entrega sirve: señal de uso e indicadores

## Problema
No se sabe si alguien lee lo que la base guarda. El servidor no cuenta lecturas ni consultas a los grafos, el agente
que consume una ficha no tiene cómo decir «esto estaba mal», y no hay ningún número que diga si la curación avanza o
si el equipo dejó de escribir. Sin eso no hay cómo mostrarle a la dirección que el sistema funciona, ni cómo saber
cuándo dejó de hacerlo.

## Evidencia (verificada contra el código y el vault el 2026-11-27; citas revisadas el 2026-12-03 sobre `f178d06`)
- `src/service/tracking.ts:20-24,44`: una lectura (`read`) deja registro solo si falla o sirve contenido restringido;
  las escrituras, siempre.
- `src/service/graph-queries.ts:75,208,217,226,250`: las cinco consultas a los grafos son lecturas, así que no se
  cuentan; en la auditoría no hay ninguna operación de grafos de un compañero.
- `src/service/health.ts:37-50`: los únicos números son contadores de pendientes (siete desde SC-2026-018, que sumó
  los de conocimiento y catálogo).
- Vault e historial: 38 fichas de conocimiento de tareas en un mes; commits por semana 1.535 → 47 → 16; 446
  veredictos de una sola persona, con mediana de 3 segundos entre uno y otro; 218 verificadas por su propio autor;
  16 de 1.015 módulos y opciones tienen alguna ficha asociada.
- Ningún plan ni spec define un criterio de éxito ni una medida de adopción.

## Comportamiento esperado
- **Uso**: el servidor cuenta por día y por usuario cuántas búsquedas, lecturas de entrada y consultas a grafos hizo,
  y por entrada cuántas veces se leyó y cuándo fue la última. Se guardan contadores, no el texto de las consultas.
- **Señal del consumidor**: herramienta nueva `report_entry` en el MCP `kb`. El agente (o la persona) dice de una
  entrada que usó: `util`, `incorrecta` o `desactualizada`, con una nota obligatoria en las dos últimas. Un reporte
  `incorrecta` o `desactualizada` pone la entrada en la cola de conocimiento (SC-2026-018) con la marca «reportada»
  y la nota; no cambia su veredicto. `/kb:cerrar` pregunta, al terminar una tarea, por las entradas que `/kb:contexto`
  trajo.
- **Sistema → Indicadores** (administrador y revisor), por semana y por proyecto:
  - Adopción: personas que escribieron y que leyeron; entradas de conocimiento creadas; personas con kit al día.
  - Curación: cola de conocimiento y de catálogo, antigüedad (mediana y la más vieja), veredictos por revisor,
    devueltas, y **segundos entre veredictos** (mediana): por debajo de 30 se marca en rojo.
  - Confianza: porcentaje de conocimiento verificado; verificadas por su propio autor (herencia, SC-2026-019);
    resueltos con evidencia comprobada (SC-2026-020; «sin dato» hasta que exista, precisión C).
  - Uso: entradas leídas alguna vez y nunca; las 20 más leídas; reportes por tipo; consultas a grafos por persona.
  - Cobertura: módulos con alguna entrada de conocimiento; tablas con descripción (SC-2026-030; «sin dato» hasta que
    exista, precisión C).
- «Informe del mes» arma una página con esos números y la evolución, para imprimir o exportar a PDF.
- `get_entry` devuelve, para revisores, `lecturas` y `ultima_lectura`; la página de una entrada los muestra.

## Contrato
```yaml
- MCP `kb`: report_entry { id, resultado: util|incorrecta|desactualizada, nota?: string(20..1000) }
  errores: [400 falta la nota, 404, 429 más de 30 reportes por hora]
- <configDir>/uso/AAAA-MM.jsonl            # un renglón por día y usuario; entra en el respaldo
- GET /api/admin/indicators?desde=&hasta=&project=      # revisor
  respuesta: { semanas: [{ semana, adopcion: {…}, curacion: {…}, confianza: {…}, uso: {…}, cobertura: {…} }] }
- GET /api/admin/indicators/report?mes=AAAA-MM          # administrador
- GET /api/admin/entries/:id  → + lecturas, ultima_lectura, reportes: [{ resultado, nota, por, en }]
- auditoría: `reportar_entrada`
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/usage.test.ts` sale 0: tres lecturas de una entrada por dos usuarios dejan los
   contadores por usuario y por entrada; el archivo de uso no contiene el texto de ninguna consulta.
2. `[mecanico]` `node --test test/mcp-tools.test.ts` sale 0: `report_entry incorrecta` sin nota responde 400; con
   nota, la entrada aparece en la cola de conocimiento con la marca «reportada» y conserva su veredicto.
3. `[mecanico]` `node --test test/indicators.test.ts` sale 0 con un vault de prueba: los números de adopción,
   curación y confianza coinciden con los calculados a mano; una ráfaga de 20 veredictos en un minuto se marca.
4. `[mecanico]` `node --test test/texts.test.ts` sale 0 con el kit actualizado.
5. `[manual]` en el servidor real, cuatro semanas después del despliegue: el informe del mes existe y se entrega a
   la dirección.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Contadores de uso, `report_entry`, página de indicadores, informe del mes, kit (`/kb:cerrar`), conteos de
  herramientas en la documentación (el MCP `kb` pasa de 13 a 14), `contratos-mcp.md`, `seguridad.md`, docs/04.

## Fuera de alcance
- Guardar el texto de las búsquedas o un registro por consulta.
- Comparar personas entre sí en un tablero público: los números por persona los ve el administrador.
- Metas automáticas o alertas por correo.
- Calcular la evidencia comprobada (SC-2026-020) o completar descripciones de tablas (SC-2026-030).

## Para revisar
Firmada el 2026-12-03 («si, firmo 033 y 034 con esas precisiones»): se implementa después de SC-2026-033, con las
recomendaciones de abajo y una precisión de la firma:

- **C.** Los indicadores que dependen de specs en borrador se muestran como «sin dato», con el nombre de la spec que
  los trae: «resueltos con evidencia comprobada» (SC-2026-020) y «tablas con descripción» (SC-2026-030). Se calculan
  cuando esas specs se implementen.

1. **Criterio de éxito.** Ningún documento dice cuándo este proyecto se considera logrado. **Propuesta para firmar
   con la dirección**: a 8 semanas, (a) al menos 5 personas escriben y 5 leen cada semana; (b) la cola de
   conocimiento tiene menos de 14 días de antigüedad; (c) al menos la mitad de las entradas de conocimiento se leyó
   alguna vez. La firma de esta spec no la acuerda: queda para llevarla a la dirección.
2. Se registra actividad por persona. **Recomendación**: avisar al equipo antes de desplegar, y conservar el detalle
   por persona 12 meses.
3. ¿`report_entry` como herramienta nueva o como campo de otra? **Recomendación**: herramienta nueva; es la única
   forma de que el que consume opine sin poder editar.

## Trazas
- Revisión crítica del 2026-11-27 (frente de curación, apartado e y hallazgo 7; frente de planes, hallazgos 2 y 3 y
  «lo que no aparece en ningún plan»).
- Evidencia externa citada en la revisión: retiro de la wiki interna de Google (≈90 % de los documentos sin visitas
  ni cambios en meses, *Software Engineering at Google*, cap. 10); Xiong et al. 2025 sobre memorias de agentes que
  propagan sus errores si no se validan.
- Implementación (2026-12-03, en `kb-mcp-e7`, rama `etapa-7`, después de SC-2026-033):
  - `src/usage/usage.ts`: `UsageStore`, con los contadores en memoria, escritos cada 5 minutos y al detenerse el
    servidor (`idle`); `uso/AAAA-MM.jsonl`, `uso/lecturas.json` y `uso/reportes.json`.
  - El conteo va en `trackOperation` (`src/service/tracking.ts`), el único paso de toda lectura.
  - `src/service/usage.ts`: `reportEntry`, `entryUsage` y `openReportsByEntry`. `src/service/indicators.ts`:
    `indicators` y `monthReport`.
  - Cola: `pendingOf` y `pendingCounts` (ahora asíncrona) suman lo reportado; el veredicto cierra los reportes
    (`updateEntry`).
  - MCP `report_entry`; rutas `/indicators` y `/indicators/report`; `get_entry` con `lecturas`, `ultima_lectura` y
    `reportes` para un revisor.
  - Panel: Sistema → Indicadores (`IndicatorsPage`, `IndicatorsToday`, `IndicatorsWeeks`, `web/core/indicators.js`),
    «Informe del mes» (`MonthReportPage`), la marca «Reportada» en la cola y «Uso» en la entrada (`EntryUsage`).
  - Kit: `/kb:cerrar`, paso 9. Respaldo y restauración: `uso/` y, de SC-2026-033, `actividad-kit.json`.
  - Documentación: `contratos-mcp.md`, `docs/02-diseno/README.md` (14 herramientas), `docs/04`, `seguridad.md` y la
    guía 2 con su PDF.
  - Pruebas: `test/usage.test.ts` (criterio 1 y la retención), `test/mcp-tools.test.ts` (criterio 2),
    `test/indicators.test.ts` (criterio 3) y `test/web.test.ts`; `test/http.test.ts` cuenta 8 herramientas para un
    lector y 14 para el administrador.
- Precisiones:
  1. Lo que es un estado (las colas y su espera, la confianza, lo leído, la cobertura, quién tiene el kit al día) va
     en `actual`, el día de hoy: una semana pasada no se puede rehacer sin guardar su historia. Por semana va lo
     que tiene fecha: quién escribió y leyó, los veredictos, el uso y los reportes.
  2. «Leyeron» cuenta a quien buscó, leyó o consultó un grafo esa semana. Los contadores son de todos los proyectos:
     el uso no guarda de qué proyecto era lo buscado. El filtro por proyecto vale para lo demás.
  3. Los veredictos salen de la auditoría (`veredicto`, desde SC-2026-019); los de antes no cuentan. «Apurado» se
     marca cuando la mediana de segundos entre veredictos de algún revisor baja de 30.
  4. Un reporte `incorrecta` o `desactualizada` queda abierto hasta el próximo veredicto sobre esa entrada, que lo
     marca `atendido`. Con eso la entrada sale de la cola; su veredicto anterior nunca cambia por el reporte.
  5. No se cuentan las cuentas de servicio ni la CLI: la CLI corre en otro proceso y escribiría los mismos
     archivos que el servidor.
  6. Se conserva el detalle por persona de 12 meses (recomendación 2): al escribir, el archivo de un mes más viejo
     se borra. Las lecturas por entrada y los reportes se conservan.
  7. `report_entry` lo tiene cualquier rol, también el lector: es la opinión de quien consume, sin poder editar.
     Un lector ve 8 herramientas; un contribuidor o un revisor, 12; el administrador, 14.
- Verificación mecánica (2026-12-03):
  - Mutaciones 25/25 (`herramientas/mutaciones-sc034.json`): el conteo, la retención, los reportes, la cola, los
    indicadores y el panel.
  - Batería sobre `9cd0718`: 638/639 en 45 minutos. La que falló es otra prueba del menú, en `test/web.test.ts`,
    que no listaba «Indicadores». Se corrigió en `34972b9` y pasa sola.
  - Se cumplen los criterios 1 a 4 y el 6. El 5 es manual: el informe del mes, cuatro semanas después del
    despliegue.
  - La retención y el respaldo de `uso/`: la retención tiene su prueba en `test/usage.test.ts`; que `uso/` entre en
    el respaldo no tiene prueba propia y queda para el simulacro mensual.

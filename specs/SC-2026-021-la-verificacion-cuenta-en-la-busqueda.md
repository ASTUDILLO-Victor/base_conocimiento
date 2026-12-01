---
id: SC-2026-021-la-verificacion-cuenta-en-la-busqueda
tipo: cambio
clase: contrato
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-01
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E7
horas: 12
depende_de: [SC-2026-018, SC-2026-019]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/vault/search-index.ts       # orden por confianza y clase
  - kb-mcp/src/service/entries.ts          # `confianza` y aviso en la respuesta
  - kb-mcp/src/service/summaries.ts
  - kb-mcp/src/mcp/envelope.ts
  - kb-mcp/kit/plugins/kb/skills/contexto/SKILL.md
  - kb-mcp/kit/plugins/kb/agents/orquestador.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true  # cambia lo que reciben todos los agentes del equipo
---

# SC-2026-021 — La verificación cuenta: la búsqueda ordena y avisa por confianza, y el kit la respeta

## Problema
Verificar una entrada no cambia nada para quien la consume. La búsqueda ordena solo por coincidencia de texto, el 94 %
de la base es catálogo generado en tandas que compite con 38 fichas de conocimiento, y el kit le presenta todo al
agente como «declarado». Un agente no puede distinguir lo comprobado de lo que escribió otro agente sin revisar.

## Evidencia (verificada contra el código y el servidor real el 2026-11-27; citas revisadas el 2026-12-01 sobre `c1d32fc`, sin cambios)
- `src/vault/search-index.ts:78`: el orden sale de MiniSearch con pesos por campo, prefijo, difuso y `combineWith:
  'OR'`; `:229` usa `verificacion` solo como filtro; `:244-250` devuelve el puntaje tal cual.
- `src/service/summaries.ts:23`: `verificacion` es un campo más del resumen, sin aviso.
- `kit/plugins/kb/skills/contexto/SKILL.md:84` y `kit/plugins/kb/agents/orquestador.md:16-17`: el kit marca todo como
  «[Declarado]» y el orquestador lo toma como restricción.
- Servidor real, consulta «factura descuento SRI rechaza»: 1.782 resultados; entre los 5 primeros, 3 son fichas de
  tipo `tabla` cuyo cuerpo dice «Descripción _Pendiente._». Los dos fixes que responden a la pregunta están
  `pendiente`.
- Vault: 2.038 notas; 980 `opcion` y 933 `tabla` (el 94 %) son de cargas en tanda; `tabla` es `no-verificable`.

## Comportamiento esperado
- Cada resultado lleva `confianza`, uno de: `verificada` (veredicto de una persona, SC-2026-019), `sin-verificar`,
  `devuelta`, `catalogo` (aceptado por grupo o sin veredicto, SC-2026-018) o `referencia` (tablas, documentos).
- El puntaje de texto se multiplica por un factor de confianza y clase, definido en un solo lugar: `verificada` 1,3;
  `sin-verificar` 1,0; `devuelta` 0,3; `catalogo` 0,6; `referencia` 0,4; y 0,5 más si la evidencia es «no
  encontrada» (SC-2026-020). Una tabla con «Descripción _Pendiente._» no pasa de 0,2.
- La búsqueda exige primero **todos** los términos; si así hay menos resultados que `limit`, completa con los que
  tienen la mayoría. `total` informa los que cumplen todos.
- La respuesta suma `aviso` cuando algún resultado devuelto no es `verificada`: «3 de 5 resultados no están
  verificados: trátelos como hipótesis y compruébelos en el código». Una entrada `devuelta` lleva su motivo.
- `search_knowledge` y `list_entries` aceptan `confianza` como filtro (`solo_verificadas: true`).
- Kit 0.10.0: `/kb:contexto` separa «Verificado» de «Sin verificar (hipótesis)» y no incluye lo devuelto; el
  orquestador usa lo sin verificar para orientar la búsqueda en el código, nunca como restricción ni como causa
  confirmada.
- El buscador del panel usa el mismo orden y muestra la confianza en cada fila.

## Contrato
```yaml
- MCP search_knowledge / list_entries / get_related
  entrada:  + solo_verificadas?: boolean
  salida:   results[].confianza: verificada|sin-verificar|devuelta|catalogo|referencia
            results[].motivo_devolucion?: string
            data.aviso?: string
- GET /api/admin/entries?…: las mismas dos adiciones
- los factores viven en `src/vault/search-index.ts` como una tabla con nombre; cambiarla no cambia el contrato
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/search-index.test.ts` sale 0 con un vault de prueba (1 fix verificado, 1 fix
   pendiente, 1 fix devuelto, 20 opciones y 20 tablas con «_Pendiente._» que comparten términos): para una consulta
   que coincide con todos, el orden es verificado, pendiente, y ninguna tabla entre los 5 primeros; el devuelto va
   después de los dos fixes.
2. `[mecanico]` la misma prueba: una consulta de cuatro palabras devuelve primero las entradas que tienen las cuatro;
   `total` cuenta solo esas.
3. `[mecanico]` `node --test test/mcp-tools.test.ts` sale 0: la respuesta trae `confianza` en cada resultado y
   `aviso` cuando corresponde; `solo_verificadas` filtra.
4. `[mecanico]` `node --test test/texts.test.ts` sale 0 con el kit 0.10.0.
5. `[manual]` en el servidor real: «factura descuento SRI rechaza» devuelve los dos fixes primero y ninguna tabla
   entre los 5 primeros.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Orden, `confianza`, aviso, filtro, panel, kit 0.10.0, `contratos-mcp.md`, `ciclo-del-conocimiento.md` (línea 8:
  «cada respuesta al agente lo marca como pendiente» pasa a ser cierta).

## Fuera de alcance
- Búsqueda semántica o por vectores.
- Ocultar lo no verificado: sigue visible, con su marca.
- Registrar qué entradas se leen: SC-2026-034.

## Para revisar
Firmada el 2026-12-01 («si»; las tres de curación juntas, 018, 019 y 021): se implementa con las recomendaciones de abajo, en
orden 018 → 019 → 021. La 018 pasa a `main` apenas esté verificada; la 019 y la 021 quedan en `etapa-7` hasta que el
panel esté en la red (SC-2026-017): desde la 019 nadie verifica lo propio, y hoy revisa una sola persona.

1. Los factores son una primera propuesta. **Recomendación**: aceptarlos y ajustarlos con las consultas reales que
   registre SC-2026-034.
2. ¿Las tablas fuera de la búsqueda general, salvo que se pidan con `tipo: tabla`? **Recomendación**: no; se bajan,
   no se quitan, porque el nombre de una tabla es una búsqueda legítima.
3. Con el kit 0.10.0 los agentes van a confiar menos en lo pendiente. Mientras la cola de conocimiento no baje, casi
   todo será «hipótesis». **Recomendación**: desplegar después de SC-2026-018 y SC-2026-019.

## Trazas
- Revisión crítica del 2026-11-27 (frente de curación, hallazgo 3; consulta en vivo por MCP).
- ADR-012 (modelo de confianza), ADR-017, `ciclo-del-conocimiento.md`; SC-2026-008 (kit 0.9.0).

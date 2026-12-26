---
id: SC-2026-067-base-de-datos-entradas-afectadas
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 10
depende_de: [SC-2026-030, SC-2026-044]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/schema-map.ts      # la simulación dice qué entradas nombran lo que cambia; la fecha de la última importación
  - kb-mcp/src/service/health.ts          # la comprobación nueva: el mapa que envejece
  - kb-mcp/web/pages/ProjectDatabaseTab.js
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-067 — Base de datos: las entradas que afecta un cambio del mapa, y el mapa que envejece

## Problema
Al importar el mapa de la base, la simulación dice qué tablas cambian, pero no qué entradas de la base las nombran; y
nadie se entera cuando el mapa lleva meses sin importarse. La auditoría del 23/12 pide la importación programada y las
entradas afectadas por cada cambio (página 2, «Base de datos»).

## Evidencia
- `src/service/schema-map.ts:83-98`: la simulación de una importación devuelve las tablas nuevas, cambiadas, obsoletas
  y sin cambios; no las entradas.
- `policy/frontmatter.schema.json:39`: una entrada nombra tablas en `tablas`: con eso se sabe cuáles afecta un cambio.
- `src/service/schema-map.ts:145-150`: el resumen toma `generado_en` de las tablas, que solo se mueve cuando una
  importación cambia algo; `web/pages/ProjectDatabaseTab.js:133` lo muestra como «Última importación con cambios».
- `src/service/health.ts`: no tiene ninguna comprobación del mapa de la base.
- `src/cli/kb.ts:78,407` y `src/http/admin/router.ts:617-629`: el mapa se extrae con `kb bd extraer` en la máquina de
  quien tiene acceso a la base y se sube a mano. `web/pages/ProjectDatabaseTab.js:122` lo explica.
- `specs/SC-2026-030-mapa-de-la-base-de-datos-en-el-panel.md:106-107,117-118`: extraer desde el servidor quedó como
  excepción firmada: el servidor no recibe credenciales de otra base.

## Comportamiento esperado
- **Entradas afectadas**: la simulación de una importación agrega, por cada tabla cambiada u obsoleta, las entradas
  activas que la nombran en `tablas` (ID, título, tipo, confianza) y qué cambió (columnas que se agregan, cambian o
  desaparecen). Al importar, esas entradas quedan marcadas «su tabla cambió el AAAA-MM-DD» durante 30 días, en su
  página y en la cola de verificación, para que alguien confirme que siguen valiendo.
- **El mapa que envejece**: cada importación guarda su fecha, cambie algo o no. Salud agrega «Mapas de la base sin
  importar hace más de 90 días», por proyecto, con su fecha y el enlace a Proyecto → Base de datos; Inicio la cuenta
  entre lo que requiere atención del administrador.
- La importación sigue siendo a mano, con el archivo de `kb bd extraer` (ver «Para revisar» 1).

## Contrato
```yaml
- POST /api/admin/projects/:codigo/database/import?simular=1   # agrega afectadas: [{ tabla, cambio, entradas: [...] }]
- El resumen de la base: importado_en (la última importación, con cambios o sin ellos) además de generado_en
- Salud: comprobación mapa_viejo { proyecto, importado_en, dias }  # umbral: dbMap.staleDays (90), clave caliente
- La marca de tabla cambiada en la entrada: tabla_cambiada { tabla, fecha } (30 días; no se guarda en la ficha)
```

## Criterios de aceptación
1. `[mecanico]` simular la importación de un mapa con una tabla cambiada lista las entradas que la nombran, y no las
   que nombran otras tablas.
2. `[mecanico]` importar sin cambios actualiza `importado_en` y no `generado_en`.
3. `[mecanico]` un proyecto con el mapa importado hace más de 90 días aparece en Salud; al importarlo, sale.
4. `[mecanico]` una entrada que nombra una tabla cambiada muestra la marca durante 30 días y aparece en la cola.
5. `[manual]` en el servidor real: importar de nuevo el mapa de BVG y ver las entradas afectadas antes de confirmar.

## Alcance
- La simulación con entradas afectadas, la fecha de la última importación, la comprobación de Salud y la marca.

## Fuera de alcance
- Extraer o importar el mapa desde el servidor, programado o no (ver «Para revisar» 1).
- Cambiar el contenido de las entradas afectadas: la marca solo pide revisarlas.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Importación programada**: la auditoría la pide, y contradice la excepción firmada en SC-2026-030 (el servidor no
   recibe credenciales de otra base). **Recomendación**: mantener la excepción; el aviso del mapa viejo y las entradas
   afectadas cubren el riesgo sin guardar en el servidor una credencial de cada base de desarrollo.
2. **Umbral**: ¿90 días? **Recomendación**: 90, configurable; un esquema de desarrollo cambia con cada versión, y una
   versión trimestral es lo habitual.
3. **La marca**: ¿cuánto dura? **Recomendación**: 30 días o hasta un veredicto nuevo, lo que pase primero.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (base_conocimiento\Auditoria del panel Base de conocimiento.pdf), pantalla «Base de datos», página 2. Relacionadas:
  SC-2026-030 (mapa de la base), SC-2026-044 (Salud).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: implementada en `etapa-7` (sesión autónoma, con las 3 recomendaciones firmadas: se mantiene la excepción
  de SC-2026-030, sin importación programada desde el servidor; el umbral es 90 días, configurable; la marca dura 30
  días o hasta un veredicto nuevo).
  - `src/service/db-map-imports.ts`: `recordImport` guarda en `<configDir>/mapas-bd.json` el día de cada importación
    (con cambios o sin ellos) y las tablas cambiadas u obsoletas, 30 días; `importedOn`, `staleMaps` (Salud, con
    `dbMap.staleDays`; un mapa importado antes de esta versión usa el día de su último cambio), `tableChangesByEntry` y
    `tableChangeOf` (la marca), `columnChanges` (columnas que se agregan, cambian o se quitan, comparando la sección
    «Columnas» de la nota de antes y la nueva) y `entriesNaming` (las entradas activas que nombran la tabla en `tablas`).
  - `importSchema`: la respuesta (también al simular) trae `afectadas`, solo las tablas que alguna entrada nombra; una
    importación sin cambios guarda igual su día. El resumen de la base trae `importado_en`.
  - La marca `tabla_cambiada` no se guarda en la ficha: se calcula; la entrada la muestra en su página y la cola de
    conocimiento la suma como suma lo reportado (con el mismo mapa que `pendingOf` ya mira), con la marca en la fila.
    Los números de Inicio y del menú siguen contando lo pendiente y lo reportado.
  - Clave caliente `dbMap.staleDays` (90): 81 claves. `/status` suma `mapas_viejos`.
  - Panel: Proyecto → Base de datos muestra «Última importación» y, en la simulación, las entradas que tocan las tablas
    que cambian, con qué columnas cambian; la entrada muestra «Su tabla cambió el …»; la cola lo marca; Salud tiene «Mapas
    de la base sin importar» e Inicio los cuenta.
  - Pruebas: `test/db-map-imports.test.ts` (criterios 1–4) y `test/web.test.ts` (SC-2026-067).
  - **Mutaciones**: 13/13 detectadas (`herramientas/mutaciones-sc067.json`; tres sobrevivieron la primera vez y se
    agregaron una entrada que menciona la tabla en su texto sin nombrarla en `tablas` y un cambio en una tabla que
    ninguna entrada nombra).

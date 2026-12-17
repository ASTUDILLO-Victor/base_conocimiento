---
id: SC-2026-035-vigencia-y-similares
tipo: cambio
clase: funcion
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-14
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E21
horas: 12
depende_de: [SC-2026-019, SC-2026-022, SC-2026-031]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/knowledge/freshness.ts      # nuevo: cuándo se revisa de nuevo una entrada verificada
  - kb-mcp/src/service/similar.ts          # nuevo: candidatos por título, incidencia y commits, en la familia
  - kb-mcp/src/service/entries.ts          # crear con candidatos; allow_similar con relación o razón; rutas de código
  - kb-mcp/src/service/verification-queue.ts  # «Para revisar de nuevo»
  - kb-mcp/src/service/health.ts           # «Entradas que se parecen»
  - kb-mcp/src/service/repairs.ts          # «Relacionarlas»
  - kb-mcp/policy/frontmatter.schema.json  # `repositorio` y `rutas_codigo` en conocimiento, decisión y arquitectura
  - kb-mcp/web/pages/VerificationPage.js   # tercera pestaña
  - kb-mcp/kit/plugins/kb/skills/cerrar/SKILL.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-035 — El conocimiento se revisa de nuevo y no se duplica entre proyectos hermanos

## Problema
Una entrada verificada queda verificada para siempre: no hay fecha en que alguien vuelva a mirarla. Los parecidos se
detectan solo por el título, dentro de un proyecto y de un tipo, así que el mismo trabajo registrado en dos productos
hermanos (ASM y BVG comparten código) o como fix y como funcionalidad pasa sin aviso, aunque lleve la misma incidencia
de Redmine o los mismos commits.

## Evidencia (verificada contra el código el 2026-11-27 y de nuevo contra `etapa-7` = `99c75bd` y el vault real el 2026-12-14)
- `src/service/health.ts:87-89,116-128`: los avisos por antigüedad son dos, resueltos sin verificar a los 14 días y
  cambios abiertos sin tocar en más de 90; ninguno alcanza a una entrada ya verificada. `:389`: «contenido duplicado»
  detecta solo cuerpos idénticos.
- `src/knowledge/verification.ts:31`: la reverificación se dispara al editar lo que la entrada afirma, nunca por el
  paso del tiempo. `web/core/verification.js:102-104`: el panel ofrece el veredicto solo a lo `pendiente`.
- Lo que «Sigue vigente», «Devolver» y «Retirar» necesitan ya existe: el veredicto con nota (SC-2026-019,
  `src/service/entries.ts:921-944`, que fija `fecha_verificacion` en `:942`) y la propuesta de retirar con su reemplazo
  (SC-2026-022, `web/pages/EntryDetailPage.js:575-576`).
- `src/service/entries.ts:308-316,798-801`: «posible duplicado» compara palabras del título (Jaccard ≥ 0,6), mismo
  proyecto y tipo, entre los 10 primeros resultados; `allow_similar` es un sí o no (`src/mcp/schemas.ts:69`).
- `src/service/entries.ts:126`: solo un cambio y un módulo guardan `repositorio`; `policy/frontmatter.schema.json:87`
  define `rutas_codigo` solo para un módulo.
- `kit/plugins/kb/skills/cerrar/SKILL.md:56-60`: `/kb:cerrar` ya busca por la incidencia antes de crear; `:93` repite
  con `allow_similar` si la entrada «de verdad es distinta», sin decir de cuál.
- Vault real (2089 notas): 21 entradas de conocimiento, decisión o arquitectura, 18 verificadas (entre el 2026-11-09 y
  el 2026-12-14); **ninguna** trae `repositorio` ni `rutas_codigo`, y **ninguno** de los 38 módulos trae
  `rutas_codigo`. De 54 fixes y funcionalidades, 52 traen incidencia (escrita «Rm-27259», «rm 26602», «Redmine 26487»,
  «26556» o «pendiente (…)») y 34 traen commits. Familias: `murano-v2` (ERP, ASM, BVG, CASAV), `murano-v1` (FIDU),
  `murano-v3` (MV3).
- El ejemplo del 2026-11-27 ya no lo es: `FIX-ASM-20261117-HUSE` y `FIX-ASM-20261127-WDDL` se nombran entre sí, tienen
  incidencias distintas (26594 y 26884) y ningún commit. El único par con la misma incidencia es
  `FIX-BVG-20261111-31MW` / `FUN-BVG-20261111-MX4E` (26487: un fix resuelto y una funcionalidad descartada), y el fix
  ya nombra a la funcionalidad.

## Comportamiento esperado
- **Revisar de nuevo**: una entrada de tipo `conocimiento`, `decision` o `arquitectura`, verificada y vigente, se
  revisa de nuevo a los 180 días de su `fecha_verificacion`. La fecha se calcula, no se guarda: no hay campo nuevo ni
  commits en el vault, y vale para las 18 ya verificadas (la primera, el 2027-05-08). Un `fix` o una `funcionalidad`
  no vencen: son historia.
- Verificación suma la pestaña **«Para revisar de nuevo»** (del revisor, como las otras dos), con las vencidas, la
  más vieja primero. En la entrada vencida el panel ofrece el veredicto de SC-2026-019: «Verificado» con la nota es
  **«Sigue vigente»** (corre la fecha otros 180 días), «Devuelta» la devuelve a su autor, y «Retirar esta entrada»
  abre la propuesta de SC-2026-022. La página de la entrada dice cuándo se revisa.
- **Similares al crear**: además del título (como hoy), una entrada nueva se compara por el **número** de la
  incidencia y por los **commits** en común (uno corto y uno largo coinciden por el prefijo), entre fixes y
  funcionalidades, en su proyecto y en los de su **familia**; solo entran los proyectos que quien escribe puede ver.
  El servidor responde `POSSIBLE_DUPLICATE` con cada candidato y por qué se parece. Para seguir, `allow_similar`
  dice con cuál se relaciona (queda en `relacionados`) o por qué es distinta (queda en el commit del vault). Al
  editar no se compara: lo que se junta editando lo encuentra Salud.
- **Salud** suma «Entradas que se parecen»: pares de fixes o funcionalidades de una misma familia con la misma
  incidencia o con commits en común, que no se nombran en ninguna dirección. Dos acciones: «Relacionarlas» (cada una
  nombra a la otra en `relacionados`, en un commit) y «Retirar una a favor de la otra» (abre la propuesta de retirar
  de SC-2026-022 con el reemplazo puesto).
- **Las rutas de código empiezan a juntarse**: una entrada de conocimiento, decisión o arquitectura acepta
  `rutas_codigo` (relativas al repositorio) y, con ellas, guarda su `repositorio`; `/kb:cerrar` las completa con los
  archivos de los que habla la entrada. El aviso de «código cambiado» queda para otra spec, cuando haya entradas con
  rutas contra las que probarlo.

## Contrato
```yaml
- GET /api/admin/verification/review?proyecto&offset&limit      # nuevo, revisor: las vencidas
  respuesta: { total, results: [{ id, titulo, tipo, proyecto, verificado_por, fecha_verificacion, revisar_en }] }
- GET /api/admin/verification/queue                              # por_clase suma `revision` (el número de la pestaña)
- GET /api/admin/entries/:id                                     # + revisar_en?: AAAA-MM-DD, revision_vencida?: true
- create_entry (MCP y POST /api/admin/entries) → error POSSIBLE_DUPLICATE
  details: { similar: [{ id, titulo, similitud, proyecto, estado?, motivos: [titulo|incidencia|commits] }] }
  para seguir: allow_similar: { relacionada_con: ID } | { distinta_porque: string(20..500) }
  allow_similar: true → 400 INVALID_ARGUMENT, diciendo qué falta
- GET /api/admin/health → + entradas_parecidas: [{ a, b, motivos, incidencia?, commits? }]
- POST /api/admin/health/repairs { tipo: entradas_parecidas, a, b, accion: relacionar }
- frontmatter (conocimiento, decision, arquitectura): + rutas_codigo?: string[], repositorio? (con rutas_codigo)
- kit 0.11.0: /kb:cerrar con allow_similar nuevo y rutas_codigo
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/freshness.test.ts` sale 0 con un reloj de prueba: una entrada de conocimiento
   verificada aparece en «Para revisar de nuevo» a los 180 días y no a los 179; un fix verificado no aparece; una
   retirada no aparece; volver a verificarla con nota la saca y corre la fecha; la entrada dice su `revisar_en`.
2. `[mecanico]` `node --test test/similar.test.ts` sale 0: crear en BVG un fix con «Rm-26487» cuando ASM (misma
   familia) tiene uno con «Redmine 26487» responde `POSSIBLE_DUPLICATE` con ese candidato y el motivo `incidencia`;
   un commit en común da `commits`; un proyecto de otra familia o que quien escribe no ve no da candidatos;
   `allow_similar: true` responde 400; con `relacionada_con` la crea relacionada y con `distinta_porque` la crea y el
   commit del vault lleva la razón.
3. `[mecanico]` `node --test test/health.test.ts` sale 0: un par con la misma incidencia que no se nombra aparece en
   Salud; si una nombra a la otra, no; «Relacionarlas» deja a cada una nombrando a la otra en un commit y el par
   desaparece; repetirla responde `FINDING_GONE`.
4. `[mecanico]` `node --test test/entries.test.ts` sale 0: una entrada de conocimiento con `rutas_codigo` guarda su
   repositorio; una ruta absoluta o con `..` responde 400.
5. `[mecanico]` `node --test test/web.test.ts` sale 0: Verificación tiene la tercera pestaña con su número; la entrada
   vencida ofrece el veredicto; Salud muestra el par con sus dos acciones.
6. `[manual]` en el servidor real: se anota en las Trazas qué pares muestra «Entradas que se parecen» (hoy se espera
   ninguno: el único par con la misma incidencia ya se nombra).
7. `[mecanico]` `npm run check` sale 0.

## Alcance
- Revisión a los 180 días, pestaña, veredicto en la vencida, similares al crear, Salud con su reparación, rutas de
  código en el esquema y en el kit, `ciclo-del-conocimiento.md`, ADR-020 anotado, `contratos-mcp.md`, docs/04, kit.

## Fuera de alcance
- El aviso de «código cambiado» (preguntar al constructor por los commits en esas rutas, bajarla en la búsqueda,
  `codigo_cambio` en el MCP): otra spec, cuando haya entradas con `rutas_codigo`.
- Retirar o archivar algo automáticamente: siempre decide una persona.
- Comparar al editar; detectar que dos entradas se contradicen; comparar por significado (vectores).

## Para revisar
Firmada el 2026-12-14 («si»): se implementa con las recomendaciones de abajo, ya volcadas en «Comportamiento
esperado» y en el contrato. Queda en la rama `etapa-7`.

1. ¿Guardar `revisar_en` en la nota? **Recomendación**: calcularla desde `fecha_verificacion`: sin campo nuevo ni
   commits, vale para las ya verificadas, y «Sigue vigente» es volver a verificar con nota (SC-2026-019).
2. ¿Aviso de código cambiado ahora? **Recomendación**: no; ninguna entrada trae rutas. Aquí solo que empiecen a
   juntarse (esquema y `/kb:cerrar`); la detección, en otra spec.
3. ¿Cómo comparar la incidencia? **Recomendación**: por su número, porque se escribe de cinco maneras; también
   commits en común, entre fix y funcionalidad, en la familia, solo en proyectos visibles.
4. ¿Comparar también al editar? **Recomendación**: no; `update_entry` no tiene `allow_similar`, y Salud encuentra lo
   que se junta editando.
5. ¿Romper el contrato de `POSSIBLE_DUPLICATE`? **Recomendación**: no; sigue `details.similar`, cada candidato suma
   `proyecto`, `estado` y `motivos`; `allow_similar: true` responde 400 diciendo qué falta; el kit pasa a 0.11.0.
6. Salud «Entradas que se parecen» con «Relacionarlas» y «Retirar una a favor de la otra».
7. El criterio manual anota qué pares aparecen en el servidor real (hoy, ninguno).
8. Horas: de 18 a 12, sin el aviso de código cambiado.

## Trazas
- Revisión crítica del 2026-11-27 (frente de curación, apartados c y d; consulta en vivo por MCP).
- Evidencia externa: fechas de frescura y dueño por documento como práctica (*Software Engineering at Google*,
  cap. 10); degradación de las respuestas con fuentes en conflicto o desactualizadas (arXiv 2506.08500).
- ADR-020, ADR-022 (un proyecto, varios repositorios; familias), SC-2026-019, SC-2026-022, SC-2026-031.
- Implementada el 2026-12-14 en `etapa-7` (`34e5d06` servidor, `560fab4` panel, `3a3e734` kit 0.11.0, `ddf277f` docs, guía 2 y ADR-020, `7bb914d` y `d07af99` pruebas). Precisiones respecto del texto firmado:
  1. **«Para revisar de nuevo»** es `GET /api/admin/verification/review?project&limit&cursor` (con los nombres de la
     cola, `project` y `cursor`, no `proyecto` y `offset`), del revisor, auditado como `cola_revision`. `por_clase`
     suma `revision` en las tres respuestas de Verificación; Inicio, el menú y los indicadores siguen contando las dos
     clases de siempre.
  2. **La fecha** son días de calendario desde `fecha_verificacion` (lo verificado el 2026-01-10 vence el
     2026-07-09), comparados con el día del servidor. Vence solo lo verificado en persona y vigente: lo aceptado con su
     grupo es catálogo, y lo retirado o archivado no vence.
  3. `get_entry` (MCP) trae también `revisar_en` y `revision_vencida`: el panel y el MCP leen la entrada con el mismo
     servicio. Anotado en `contratos-mcp.md`.
  4. **`allow_similar: true` a secas** sigue sirviendo cuando no hay similares fuertes, así el kit 0.10.0 no se rompe
     al crear algo nuevo; ante un similar fuerte responde 400 `INVALID_ARGUMENT` con los candidatos y la pista de
     cada canal dice qué enviar. Las pruebas que crean entradas parecidas a propósito ahora dicen por qué son
     distintas.
  5. **La razón de «distinta»** va en el commit del vault como `KB-Similar` (los candidatos que frenaban) y
     `KB-Distinta-Porque`. En una propuesta de crear (contenido sensible) queda en la entrada propuesta, y el commit de
     la aprobación no la repite.
  6. **La incidencia** se compara por todo número de 3 a 7 cifras que nombre el campo; «pendiente (…)» no nombra
     ninguno. Un commit se compara desde 7 caracteres, y uno corto y uno largo coinciden por el prefijo. Solo entran
     fixes y funcionalidades vigentes. El título se compara como antes (mismo proyecto y tipo, Jaccard ≥ 0,6); los
     candidatos son a lo sumo 10, primero los que frenan.
  7. **Solo proyectos visibles**: la familia se arma con las fichas de proyecto que quien escribe ve; un hermano que
     no ve no da candidatos (sus títulos no se filtran).
  8. **Salud** busca los pares por cubeta (un número de incidencia o los 7 primeros caracteres de un commit, dentro
     de la familia), no todos contra todos. «Nombrarse» es cualquier enlace del frontmatter o del cuerpo, en cualquier
     sentido. «Relacionarlas» (`reparar_salud`, tipo `entradas_parecidas`) escribe las dos notas en un commit como una
     edición del administrador (como `add_relation`), sin tocar su verificación. «Retirar … a favor de …» abre la
     página de la entrada con `?retirar_a_favor_de=<ID>`: la propuesta de retirar con el reemplazo puesto.
  9. **Las rutas de código** se normalizan (barras `/`, sin `./`, sin repetir), a lo sumo 30 de 200 caracteres, y se
     rechaza una absoluta o con `..`; también con `set_field rutas_codigo`. El repositorio se guarda solo al crear la
     entrada con sus rutas: `set_field repositorio` sigue siendo solo de un cambio o un módulo (una regla vigente). Desde
     el panel no se cargan: las completa `/kb:cerrar`.
  10. **El panel al crear**: «Crearla aunque haya entradas parecidas» pide elegir con cuál se relaciona o «Es distinta
      de todas» con su razón, y la lista de parecidas dice el motivo de cada una.
  11. **Lo que prueban las pruebas y lo que no**: la fecha, la pestaña y su número, los similares, Salud con su
      reparación, las rutas y lo que el panel envía tienen prueba propia; la página de la entrada (el aviso de revisión
      y la propuesta que abre Salud) se revisa a mano junto con el criterio 6.
- Verificación (criterios 1 a 5 y 7): mutaciones **51/51** de `herramientas/mutaciones-sc035.json`, con el árbol igual
  que antes: 50 sobre `7bb914d`; la que sobrevivía (`REVIEW_DAYS` en 179) pasaba porque la prueba calculaba la fecha
  esperada con la misma constante, y desde `d07af99` la compara con el día escrito (muere). Tipos y lint en 0.
  **Batería 748/748** sobre `7bb914d`, archivo por archivo, y `freshness.test.ts` 2/2 sobre `d07af99`. Antes, las
  pruebas afectadas encontraron las que creaban entradas parecidas a propósito con `allow_similar: true` (precisión 4)
  y la de la cola de 018, que esperaba dos clases en `por_clase`.
- Llegó a `main` el 2026-12-15 (`7d98737`) sin esperar a SC-2026-017: ese día el usuario decidió que la base vive solo
  en esta máquina.
- Criterio 6: el 2026-12-17, en el servidor real reiniciado sobre `ffec09a`, «Entradas que se parecen» no muestra
  ningún par, como se esperaba: Inicio, que lee la misma lista del informe de salud (`entradas_parecidas`), lo
  pone en «Todo en orden» como «No hay entradas que se parezcan» (captura del usuario).

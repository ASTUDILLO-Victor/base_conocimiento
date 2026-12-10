---
id: SC-2026-028-leer-y-editar-notas-sin-obsidian
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-10
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E14
horas: 12
depende_de: [SC-2026-027]
repos: [kb-mcp]
modulos:
  - kb-mcp/web/core/markdown.js            # nuevo: Markdown a datos, sin HTML crudo
  - kb-mcp/web/core/note-views.js          # nuevo: cada vista de Obsidian, a la misma lista en Entradas
  - kb-mcp/web/components/molecules/Markdown.js   # nuevo: esos datos, a nodos del panel
  - kb-mcp/web/components/organisms/EntryBody.js
  - kb-mcp/web/components/organisms/ProposalDetails.js
  - kb-mcp/web/components/organisms/SectionForm.js  # vista previa al editar una sección
  - kb-mcp/web/core/entry-filters.js       # grupos de tipos («Cambios», «Catálogo») para los enlaces de las vistas
  - kb-mcp/src/service/entries.ts          # el panel lee la nota entera
  - kb-mcp/src/http/admin/router.ts
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-028 — Las notas se leen con formato y se editan enteras en el panel, sin abrir Obsidian

## Problema
El panel muestra el cuerpo de cada nota como texto crudo, con los signos de Markdown a la vista, y corta las notas
de más de 60.000 caracteres con el aviso «ábrala en Obsidian». Una nota cortada tampoco se puede editar. Quien
revisa lee tablas y bloques de código sin formato, y Obsidian sigue siendo obligatorio para leer.

## Evidencia (verificada contra el código el 2026-11-27 y de nuevo contra `etapa-7` = `cec60e0` el 2026-12-09)
- `web/components/organisms/EntryBody.js:9-10`: el cuerpo va en un `<pre>` y, si está cortado, dice «Para leerla
  entera, ábrala en Obsidian».
- `src/service/entries.ts:128,355-364`: `get_entry` corta en 60.000 caracteres (`MAX_RESPONSE_CHARS`), también para
  el panel; `web/pages/EntryDetailPage.js:411,413` y `web/core/proposals.js:264`: una nota cortada pierde «Editar
  secciones» y «Reemplazar el contenido».
- `web/components/organisms/ProposalDetails.js:80-84`: una propuesta cortada manda a leer el contenido propuesto en
  el archivo del vault. `src/service/proposals.ts:767`: la propuesta se lee con `getEntry`, con el mismo corte.
- `src/http/admin/schemas.ts:195` y `src/http/admin/router.ts:593`: el servidor ya acepta `?section=`.
- `src/knowledge/views.ts:19-32`: las notas de módulo y los índices de proyecto traen bloques de vistas de Obsidian
  (Bases) que el panel muestra como código.
- `src/http/admin/static.ts:22-26`: el panel tiene una política de contenido estricta y en `web/` no hay
  `innerHTML`: por eso hoy no hay riesgo de que una nota escrita por un agente ejecute algo en el navegador.
- El vault real, el 2026-12-09: 2.093 notas, **ninguna de más de 20 KB** (el corte no alcanza a ninguna), **ninguna
  con imágenes**, 974 con tablas, 57 con bloques de código, 47 con vistas de Obsidian (con nombres de dos épocas:
  «Pendientes de verificación» en los índices viejos, «Conocimiento por verificar» en los nuevos), ninguna con
  Mermaid ni avisos de Obsidian, una con HTML. De los enlaces internos, el 99,5 % apunta a un ID; el resto, a un
  nombre de archivo que empieza con el ID, y unos pocos están dentro de bloques de código PHP.

## Comportamiento esperado
- El cuerpo de una nota se muestra con formato: títulos, párrafos, listas (también anidadas), tablas, bloques de
  código, citas, negritas, cursivas, tachado, código en línea y enlaces. El conversor es propio y corto, sin
  bibliotecas nuevas, limitado a lo que usa el vault, y produce **nodos** (como el resto del panel), nunca HTML
  crudo: el HTML que traiga una nota se muestra como texto.
- Un enlace externo solo se convierte en enlace si es `http` o `https`, y abre en otra pestaña sin referente. Un
  enlace interno (`[[ID]]`, `[[ID|texto]]`) lleva a la página de esa entrada; si no existe, se marca como roto.
  Dentro de un bloque de código o de código en línea, nada se convierte.
- Las imágenes quedan fuera: un `![[...]]` se muestra como el enlace interno que es, y una imagen externa como su
  enlace. La política de contenido del panel no cambia.
- Cada bloque de vistas de Obsidian se reemplaza por un enlace a la misma lista en el panel: en Entradas, con los
  filtros en la dirección (SC-2026-027). Por ejemplo, «Opciones» de un módulo lleva a sus opciones, y «Conocimiento
  por verificar» de un índice, a lo pendiente del proyecto. La lista no se dibuja dentro de la nota.
- Un interruptor «Ver el texto original» muestra el Markdown tal cual, como hoy.
- El panel recibe la nota **entera**, hasta un millón de caracteres, y la propuesta también. Los agentes por MCP
  conservan su corte de 60.000. Con la nota entera, «Editar secciones» y «Reemplazar el contenido» siempre están
  disponibles. Por encima del millón (solo posible editando el archivo a mano), se ve el comienzo con un aviso que no
  menciona Obsidian.
- La página de una propuesta muestra el contenido propuesto completo, con el mismo conversor, junto a la diferencia.
- El editor de una sección tiene vista previa con formato al lado.

## Contrato
```yaml
- GET /api/admin/entries/:id y GET /api/admin/proposals/:id
  cambio: el cuerpo llega entero hasta 1.000.000 de caracteres (antes, 60.000); `truncated` solo es true por encima
- GET /api/admin/entries?tipo=a,b,c          # ya existe; el panel lo usa para las vistas «Cambios» y «Catálogo»
- no cambia ninguna herramienta MCP (get_entry sigue cortando en 60.000)
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/web-markdown.test.ts` sale 0: una tabla, una lista anidada, un bloque de código y
   un enlace interno salen como sus nodos; `<script>`, `<img onerror>` y un enlace `javascript:` salen como texto;
   un enlace `http` lleva `rel="noopener noreferrer"`; cada vista de Obsidian que escribe el servidor (y las de los
   índices viejos) sale como enlace a su lista.
2. `[mecanico]` `node --test test/web.test.ts test/admin-api.test.ts` sale 0: una nota de 150.000 caracteres llega
   entera al panel y se edita una sección, mientras `get_entry` por MCP sigue cortando; ningún texto del panel
   contiene «ábrala en Obsidian».
3. `[mecanico]` la misma prueba: en `web/` sigue sin haber `innerHTML` ni `dangerouslySetInnerHTML`.
4. `[manual]` en el servidor real: abrir la ficha de un módulo de MV3 y seguir el enlace de su vista «Opciones» hasta
   la lista, y ver un fix con tabla y código con su formato.
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- Conversor, vista con formato, notas y propuestas enteras para el panel, enlaces de las vistas, vista previa al
  editar, docs/04 y la guía 2.

## Fuera de alcance
- Un editor visual (negritas con botones, tablas con celdas): se sigue escribiendo Markdown.
- Cargar una nota larga sección por sección: ninguna nota del vault se acerca al corte.
- Imágenes dentro de la nota: ninguna nota las usa.
- Diagramas Mermaid, fórmulas y complementos de Obsidian: se muestran como bloque de código.
- Retirar Obsidian del servidor: sigue siendo la herramienta de curaduría directa del vault (ADR-002); lo que cambia
  es que deja de ser **necesario** para leer o revisar.

## Para revisar
Firmada el 2026-12-09 («si»): se implementa con las recomendaciones de abajo, ya volcadas en «Comportamiento
esperado». Queda en la rama `etapa-7`.

1. ¿Una biblioteca de Markdown o un conversor propio? **Recomendación**: propio y corto (el panel no tiene paso de
   compilación ni dependencias de navegador), limitado a lo que usa el vault.
2. ¿Imágenes del vault en la nota? **Recomendación**: no; ninguna nota las usa. Un `![[...]]` es un enlace interno.
3. ¿Notas largas sección por sección? **Recomendación**: no; el panel recibe la nota entera hasta un millón de
   caracteres, y los agentes conservan su corte.
4. ¿Las vistas de Obsidian como lista dentro de la nota? **Recomendación**: como enlace a la misma lista en
   Entradas, sin duplicar datos.

## Trazas
- Revisión crítica del 2026-11-27 (frente del panel de Gestión, hallazgo 8; inventario consola ↔ panel, fila 65;
  frente de seguridad: «XSS: el Markdown se renderiza como texto», que esta spec debe conservar).
- ADR-002 (Obsidian en el servidor), ADR-003 (índices dinámicos), ADR-015.
- Implementada el 2026-12-09 en `etapa-7` (`4c81671` servidor, `6432425` panel, `827796e` docs/04 y guía 2, `d4c0fba`
  pruebas). Precisiones respecto del texto firmado:
  1. **El tope del panel es interno**: `GetInput.limit`, que solo pasan las rutas del panel (`PANEL_READ_CHARS`, un
     millón; también `GET /documents/:id`). La herramienta `get_entry` no lo acepta: su esquema lo descarta, y un
     agente sigue leyendo hasta 60.000.
  2. **Lo que el conversor no cubre**, porque el vault no lo usa: los títulos subrayados con `===` o `---` (las
     plantillas usan `#`), las tareas `- [ ]`, las notas al pie, el resaltado `==`, las referencias `[texto][ref]` y
     las entidades HTML (`&amp;` se ve tal cual). Un salto de línea dentro de un párrafo se conserva, como en
     Obsidian. Los títulos de la nota bajan un nivel (`#` es `h2`), porque la página ya tiene el suyo.
  3. **Un enlace interno nombra una entrada si su primera palabra es un ID**: así resuelven también los que llevan
     el nombre del archivo (`[[FIX-… rm-…]]`). Uno que no empieza con un ID se ve como su texto, sin marcarse roto.
     Se marca roto el que nombra un ID que no está entre los enlaces que el servidor resolvió (`links.out`, y la
     propia nota). En una propuesta y en la vista previa ninguno se marca: el servidor no indexa el bloque de la
     propuesta, y en la vista previa hay enlaces que todavía no se guardaron.
  4. **Las vistas se reconocen por su nombre**, el que escribe `src/knowledge/views.ts` y los de los índices viejos
     («Pendientes de verificación», «Pendientes»), y llevan a Entradas con el proyecto (y el módulo, en la nota de un
     módulo). Para «Cambios», «Conocimiento por verificar» y «Catálogo por aceptar», el filtro «Tipo» de Entradas
     ganó tres grupos (Cambios, Conocimiento y Catálogo), que la API ya aceptaba como lista; «Todos menos este tipo»
     con un grupo deja afuera cada uno de sus tipos. «Contribuciones», «Proyectos» y «Propuestas» están en archivos
     sin ficha, que el panel no abre; si apareciera una vista desconocida, se ve un aviso.
  5. **El conversor trabaja en tiempo lineal**: la primera versión tardaba de 3 a 14 s con 60.000 caracteres de
     `*`, `_`, `~~`, `[` o `[[` sin cerrar (cada marca buscaba su cierre hasta el final). Ahora recuerda dónde
     buscó en vano, empareja los corchetes en una sola pasada, limita a 2.000 caracteres la dirección y el título de
     un enlace, y a 24 niveles las citas, las listas y los énfasis anidados. Sobre las 2.093 notas del vault real:
     ninguna falla y la más lenta tarda 1,1 ms.
  6. **La propuesta conserva el diff por líneas** que ya tenía, ahora siempre (la entrada llega entera), y debajo
     muestra «Cómo queda» con formato; el borrador hablaba de una diferencia por secciones, que no se hizo. Las
     secciones de una propuesta de crear también se ven con formato.
  7. **«Ver el texto original» es un interruptor de la página**: vuelve a «con formato» al recargarla.
  8. **Lo que prueban las pruebas y lo que no**: el conversor, los nodos, las vistas, los grupos, el cuerpo y la
     propuesta tienen prueba propia; la vista previa se comprueba en el texto de `SectionForm.js`, y lo que conecta
     la página (los enlaces resueltos y las vistas que pasa `EntryDetailPage`, los grupos en el filtro de Entradas)
     queda para el criterio 4, manual.
- Verificación (criterios 1, 2, 3 y 5): mutaciones 44/44 (`herramientas/mutaciones-sc028.json`, 43/44 sobre `d4c0fba`;
  la que sobrevivió quitaba la regla de que un guion bajo pegado a una palabra no abre una cursiva, y la mata la
  prueba de `48ea2d8`, `herramientas/mutaciones-sc028-dos.json`, 1/1). Tipos y lint en 0 sobre `48ea2d8`. El
  criterio 3 lo cubre la prueba de `web.test.ts` que ya buscaba `innerHTML` en `web/`. La batería sobre `48ea2d8` se
  cortó dos veces por falta de memoria en la máquina (99 y 167 pruebas pasadas, ninguna falla); el 2026-12-10 se
  corrió lo que faltaba en tandas de menos de 10 minutos, con las pruebas de cada archivo cortado repetidas hasta
  pasar enteras: **709/709**, sin fallas de aserción. Falta el criterio 4 (manual, en el servidor real, con esta spec
  en `main`) y el paso a `main`, que espera a SC-2026-017 en la red.

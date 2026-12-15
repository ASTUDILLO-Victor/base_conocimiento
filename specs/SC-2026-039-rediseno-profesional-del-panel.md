---
id: SC-2026-039-rediseno-profesional-del-panel
tipo: cambio
clase: refactor
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-15
actualizada: 2026-12-15
programa: Después de la Etapa 7 — pedido del usuario del 2026-12-15 («rediseño profesional del sistema web»)
paso: —
horas: 32
depende_de: [SC-2026-036]
repos: [kb-mcp]
modulos:
  - kb-mcp/web/styles/tokens.css                     # tokens en tres capas: primitivos, semánticos y de componente
  - kb-mcp/web/styles/components.css                 # botones, tablas, formularios, encabezado, menú lateral
  - kb-mcp/web/components/templates/AppShell.js      # menú lateral que se pliega en pantallas angostas
  - kb-mcp/web/components/templates/PageTemplate.js  # encabezado con estado y jerarquía de acciones
  - kb-mcp/web/components/atoms/StatusBadge.js       # nuevo: el estado de una entrada con su color
  - kb-mcp/web/components/molecules/ActionMenu.js    # nuevo: «Más acciones», accesible con teclado
  - kb-mcp/web/components/molecules/LifecycleTrail.js # nuevo: el recorrido del estado de una entrada
  - kb-mcp/web/pages/DashboardPage.js                # Inicio
  - kb-mcp/web/pages/EntryDetailPage.js              # la entrada en dos columnas
  - kb-mcp/web/pages/EntriesPage.js                  # la barra de filtros
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-039 — Rediseño profesional del panel

## Problema
El panel funciona y ya usa la marca Viamatica (SC-2026-036 cerró lo que faltaba del prototipo), pero se ve como un
conjunto de pantallas armadas una por una: todo va en tarjetas iguales, casi todos los botones pesan lo mismo, los
estados se muestran como texto crudo y en un teléfono el menú ocupa la primera pantalla entera. El pedido del
2026-12-15 es que parezca un producto hecho de cero por un equipo de diseño, **sin cambiar lo que hace**.

## Diagnóstico (2026-12-15, panel de prueba local sobre `main` = `7d98737`)
Capturas del estado actual: `C:\Users\vastudillo\Desktop\base_conocimiento\capturas-rediseno\antes\` (17 rutas
en claro a 1440 px, más Inicio, Entradas y una entrada en oscuro y a 390 px). Sin errores en la consola.

**Reconocimiento**: Preact 10 + htm sin compilación (módulos con `importmap`), 32 páginas, 128 componentes en
diseño atómico (13 átomos, 23 moléculas, 90 organismos, 2 plantillas), íconos SVG propios (`Icon.js`), Plus Jakarta
Sans servida por el mismo panel (CSP `'self'`), estilos en `tokens.css` (124 líneas: marca, claro y oscuro),
`base.css` y `components.css` (1.972 líneas, clases `kb-*`). Sin librerías visuales. Nada de esto se reemplaza.

**Problemas, por prioridad**
1. **En pantallas angostas el menú tapa todo** (`01-inicio-390.png`): a 390 px la barra lateral ocupa la primera
   pantalla y el contenido empieza después de 15 enlaces.
2. **Sin jerarquía de acciones**: en los encabezados casi todo es `secondary` (105 usos en el panel). La entrada
   tiene seis botones iguales en fila, con «Retirar esta entrada» al lado de «Editar campos» (`06-entrada-claro.png`); en
   Entradas, «Nueva entrada» pesa lo mismo que «Eliminadas».
3. **Lo importante de la entrada queda abajo**: Verificación, Uso y Evidencia van en tres tarjetas a todo el ancho
   antes del contenido; el título se repite dentro del contenido; las siete secciones vacías dicen «Pendiente.» una
   por una; los renglones de texto pasan los 150 caracteres.
4. **Estados en texto crudo**: las tablas muestran `en-analisis`, `resuelto`, `vigente` en minúscula y sin color
   (`05-entradas-claro.png`, `03-proyecto-claro.png`); solo la verificación tiene insignia.
5. **Inicio repite y desordena**: los ceros aparecen dos veces («Todo en orden» y cinco fichas en 0); nueve fichas
   del mismo tamaño dejan «Commit servido» y «Grafos de código» solas en su fila; «Su sesión» repite la tarjeta del
   usuario del menú.
6. **Filtros de Entradas**: nueve campos en una grilla que no alinea (la casilla «Todos menos este tipo» flota, el
   texto de «Tipo» se corta) y un párrafo de tres renglones de explicación debajo.
7. **Formularios a todo el ancho**: en «Nueva entrada» un campo de título mide 1.080 px; un formulario corto se lee
   mejor angosto.
8. **Detalles de estilo que lo hacen ver de plantilla**: encabezados de tabla y grupos del menú en mayúsculas,
   el tema elegido con una lista desplegable con su etiqueta, y la misma sombra en cada tarjeta.

Lo que está bien y se conserva: la paleta y la tipografía de la marca, el contraste AA probado en los dos temas, el
foco visible, el movimiento reducido, los íconos propios, las migas, el buscador con Ctrl K y la ayuda por sección.

## Dirección de diseño
**Idea**: el panel es la mesa donde el conocimiento del equipo se **verifica**. Lo que distingue a este producto es
el recorrido de cada entrada (reportada → en análisis → resuelta → verificada) y la evidencia que la respalda; eso es
lo único que se destaca. Todo lo demás queda callado y ordenado, estilo suizo: grilla, aire, una sola familia.

- **Color** (la marca no cambia): navy `#0A1E46` para el marco (menú), azul `#1652C8` solo para la acción principal y
  los enlaces, cian `#00A3CC` solo como indicador (página activa, foco del menú), tinta `#0F1B33`, página `#F4F6FA`.
  El verde `#0F7546` queda reservado a «verificada»; ámbar a lo que espera; rojo a lo que falla o se borra. Un color
  sin significado no se usa.
- **Tipografía**: Plus Jakarta Sans para todo; monoespaciada solo para lo que de verdad es código (IDs, commits,
  rutas). Escala 12 · 13 · 14 · 16 · 18 · 24 · 28; título de página 28/34 semibold; texto largo con renglones de
  72 caracteres como máximo.
- **Superficies**: menos tarjetas. Las listas y los detalles van en una superficie; los grupos internos se separan
  con líneas finas y espacio, no con otra tarjeta. Radios por jerarquía (6 insignias, 10 controles, 14 superficies,
  20 diálogos) y dos sombras: ninguna en reposo, una para lo que flota (menús, diálogos, avisos).
- **Lo memorable**: el **recorrido del estado** en el encabezado de cada entrada, con la verificación como sello
  verde al final; las insignias de estado de las tablas usan el mismo código de color.

```
Escritorio (≥ 1024 px)                          Teléfono (< 1024 px)
┌────────┬───────────────────────────────┐    ┌──────────────────────┐
│ marca  │ [Buscar en la base  Ctrl K] ◐ │    │ ☰  Viamatica      🔍 │
│        ├───────────────────────────────┤    ├──────────────────────┤
│ Inicio │ Inicio › Entradas             │    │ Inicio › Entradas    │
│ ...    │ Rm-26487: el cobro…  [Fix]    │    │ Rm-26487: el cobro…  │
│        │ ●──●──●──○ Resuelto · ERP     │    │ ●──●──●──○ Resuelto  │
│        │ [Dar el veredicto] [Editar] ⋯ │    │ [Dar el veredicto] ⋯ │
│        ├────────────────────┬──────────┤    ├──────────────────────┤
│        │ Contenido          │ Verific. │    │ Verificación         │
│        │ (72 caracteres)    │ Evidencia│    │ Evidencia · Uso      │
│ usuario│                    │ Ficha    │    │ Contenido            │
└────────┴────────────────────┴──────────┘    └──────────────────────┘
```

**Revisión contra lo genérico** (lo que se descartó y por qué): fichas de números con borde de color y degradé (es
el tablero de cualquier SaaS; acá los números van en una sola franja con separadores); etiquetas en mayúsculas
sobre cada bloque (se pasan a tipo oración); un modo oscuro casi negro con un solo acento chillón (se mantiene el
oscuro azulado ya probado); animaciones de entrada en cada sección (solo se anima lo que responde a una acción:
abrir el menú, desplegar, confirmar).

## Comportamiento esperado
1. **Marco**: en anchos de 1024 px o más, el menú lateral como hoy. En menos, una barra superior con «Menú» abre el
   menú como panel deslizable (diálogo modal: Escape y el fondo lo cierran, el foco vuelve al botón); el contenido
   queda primero. El tema se elige con tres botones de ícono (Claro, Oscuro, Del sistema) con su nombre accesible.
2. **Encabezado de página**: migas, título, insignias de estado y, debajo, las acciones: **una principal** (azul
   lleno), las frecuentes como secundarias y las raras o destructivas en **«Más acciones»** (menú con teclado:
   flechas, Enter, Escape, foco de vuelta). Ninguna acción desaparece.
3. **Entrada**: el recorrido del estado en el encabezado; dos columnas desde 1200 px (contenido a la izquierda con
   renglones de 72 caracteres; Verificación, Evidencia, Uso y Ficha a la derecha); el título no se repite; las
   secciones vacías se juntan en una línea («Sin completar: Síntomas, Causa raíz, …»).
4. **Tablas**: estados con `StatusBadge` («En análisis», «Resuelto», «Vigente»…), encabezado en tipo oración y fijo al
   desplazar, fila resaltada al pasar, fechas y números alineados a la derecha, desplazamiento horizontal con aviso
   de sombra cuando no entra.
5. **Filtros**: la búsqueda arriba y a lo ancho; los demás filtros en una grilla alineada; la explicación larga
   pasa a la ayuda de la sección.
6. **Inicio**: «Requiere su atención» como lista principal (cada tarea con su número delante y su botón); al costado,
   «Todo en orden» compacto; los indicadores en una franja con separadores, los que están en cero atenuados; el
   servidor en una ficha compacta con sus acciones. «Su sesión» sigue, más chica.
7. **Formularios**: ancho máximo de 45 rem; campos cortos de a dos desde 768 px; ayuda debajo del campo y error junto
   al campo, como hoy.
8. **Estados vacíos y de carga** con el mismo componente en todas las listas.
9. La API, las rutas, los datos y las reglas no cambian; tampoco los textos, salvo los que se mueven a la ayuda.

## Contrato
```yaml
- API: sin cambios. Rutas del panel: sin cambios (las 25 y el ingreso).
- Tokens: tokens.css en tres capas; los nombres --kb-* de hoy siguen existiendo (los componentes los usan).
- Componentes nuevos: StatusBadge (átomo), ActionMenu y LifecycleTrail (moléculas). Sin dependencias nuevas.
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/web.test.ts` sale 0: las pruebas de hoy siguen pasando (se ajustan solo los
   selectores que cambian, sin quitar lo que comprueban) y se agregan las de «Más acciones» (teclado y foco), el menú
   plegable y `StatusBadge` (cada estado conocido tiene su nombre y su tono).
2. `[mecanico]` `node --test test/web-tokens.test.ts test/web-theme.test.ts` sale 0: los tonos nuevos de estado
   cumplen 4,5:1 en los dos temas.
3. `[mecanico]` las mutaciones de la spec mueren (la acción principal, el menú plegable, el teclado de «Más
   acciones», el mapa de estados).
4. `[manual]` recorrido con Playwright de las 25 rutas y el ingreso, en claro y en oscuro, a 1440 y a 390 px, con
   capturas «antes» y «después» lado a lado; sin errores en la consola, sin desplazamiento horizontal de la página y
   con las acciones de cada página todavía disponibles. La persona mira el resultado y lo aprueba.
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- Tokens, estilos y componentes de `web/`; las páginas que muestran los problemas 1 a 8; docs/04 y la guía 2 donde
  describen la pantalla.

## Fuera de alcance
- Cambiar de Preact, agregar compilación, Tailwind u otra librería visual.
- Funciones nuevas, endpoints o reglas nuevas.
- Gráficos: Indicadores ya muestra las semanas en tabla; un gráfico se agrega solo si responde una pregunta concreta
  (otra spec).
- El logotipo oficial y los hex definitivos de la marca (siguen provisionales: cambian solo en `tokens.css`).

## Para revisar
Firmada el 2026-12-15 («si, firmo la 039 con las 6 recomendaciones»): se implementa con las
recomendaciones de abajo, en la rama `etapa-7`; pasa a `main` con el OK del usuario.

1. **¿Se rediseña todo el panel o por partes?** **Recomendación**: todo en esta spec, en cinco pasos con commit
   propio (fundaciones → marco → patrones → páginas → recorrido), para poder parar después de cualquiera.
2. **La marca no se toca**: la dirección trabaja dentro de la paleta y la tipografía de Viamatica. **Recomendación**:
   sí; un rediseño que cambie la marca lo decide Viamatica, no el panel.
3. **Acciones raras en «Más acciones»**: «Retirar esta entrada», «Ver en la auditoría» y «Validar» dejan de estar a
   la vista. **Recomendación**: sí, con teclado completo y nombre accesible; la acción principal de cada página queda
   siempre visible.
4. **«Su sesión» en Inicio**: repite la tarjeta del menú. **Recomendación**: dejarla más chica, no quitarla.
5. **Mayúsculas**: los encabezados de tabla y los grupos del menú pasan a tipo oración, aunque el sistema de
   Viamatica define un estilo en mayúsculas. **Recomendación**: sí; se lee mejor y no cambia la marca.
6. **Horas**: 32 (fundaciones 5, marco 5, patrones 8, páginas 9, recorrido y ajustes 5).

## Trazas
- 2026-12-15: diagnóstico con el panel de prueba local (`demo036/demo.mts`) y Playwright; skills usadas:
  frontend-design (dirección), ui-ux-pro-max (estilo suizo para paneles internos, tablas con desplazamiento,
  navegación móvil) y design-system (tokens en tres capas).
- Implementada el 2026-12-15 en `etapa-7`: `3112a28` pasos 1 y 2 (fundaciones y marco), `80fcf7c` paso 3 (patrones),
  `e56b18b` paso 4 (páginas, pruebas, docs/04 y guía 2), `da8350d` una prueba más. Precisiones respecto del texto
  firmado:
  1. Los pasos 1 y 2 van en un solo commit: comparten `components.css`, y partir el archivo habría pedido preparar
     los cambios a mano.
  2. **El encabezado de la tabla no queda fijo al desplazar la página**: la tabla se desplaza de lado dentro de su
     recuadro (`overflow-x`), y un encabezado `sticky` dentro de ese recuadro no se pega a la ventana sin
     JavaScript. En su lugar, la sombra en el borde que todavía tiene columnas para ver.
  3. En una pantalla angosta, la entrada muestra primero el contenido y después Verificación, Evidencia y Uso: el
     orden visual es el del documento, el que siguen el teclado y el lector de pantalla (el esquema dibujaba la
     verificación primero).
  4. «Commit servido» sale de la franja de indicadores de Inicio: está completo en «Servidor». Quedan ocho, en
     cuatro por dos.
  5. El verde: las fichas que están en cero ya no llevan punto verde (atenuadas, alcanza). El estado «Activo» de
     un usuario y las marcas de «Todo en orden» siguen en verde: dicen que algo está bien, como lo verificado, y
     ninguna entrada usa el verde para otro estado.
  6. Los filtros: todas las grillas alinean las etiquetas arriba (un campo con ayuda debajo ya no sube su
     etiqueta); un botón o una casilla sueltos van al pie de la fila. «Tipo» y «Todos menos este tipo» comparten
     una celda de dos columnas; «Cómo se ordena la lista» queda plegado al pie del filtro, con el mismo id, así los
     campos que lo nombran siguen describiéndose con él.
  7. La entrada: qué acción va dónde lo decide `web/core/entry-actions.js` (una función pura, probada); el
     recorrido del estado sale de `web/core/status.js`; el título repetido y las secciones vacías, de
     `web/core/reading.js`, que solo quita un `# título` igual al de la página.
  8. «Más acciones» se abre hacia la derecha cuando el botón está a menos de 264 px del borde izquierdo (un
     teléfono), para no salirse de la pantalla.
  9. `test/web-tokens.test.ts` sigue las referencias `var(--kb-…)` como el navegador, sin bajar lo que exige.
- Verificación (criterios 1 a 3 y 5): mutaciones **36/36** de `herramientas/mutaciones-sc039.json`, con el árbol
  igual que antes: 35 sobre `e56b18b`; la que sobrevivía (quitar la detección de los bloques de código en
  `reading.js`) pasaba porque con el bloque cerrado no cambia lo que se muestra, y desde `da8350d` la prueba usa
  uno sin cerrar (muere). Tipos y lint en 0. **Batería 762/762** sobre `e56b18b`, archivo por archivo (91
  archivos); `test/web-patterns.test.ts` también 7/7 sobre `da8350d`.
- Criterio 4: Claude recorrió con Playwright las 25 rutas y el ingreso, en claro y en oscuro, a 1440 y a 390 px (104
  capturas en `C:\Users\vastudillo\Desktop\base_conocimiento\capturas-rediseno\despues\`; «antes» y «después» lado a
  lado en `capturas-rediseno\comparacion.html`): ninguna página más ancha que la ventana y ningún error de consola
  (solo el 404 esperado de un documento que no existe, pedido a propósito). «Menú» abre el panel, el foco entra en
  «Cerrar el menú», Escape lo devuelve a «Menú» e ir a otra página lo cierra; «Más acciones» recorre con las flechas
  y Escape devuelve el foco. El usuario miró `comparacion.html` y aprobó el resultado el 2026-12-15; ese día
  `etapa-7` pasó a `main`.

---
id: SC-2026-042-rediseno-del-panel-sobre-tailwind
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-21
actualizada: 2026-12-22
programa: Etapa 8 — pedido del 21/12
paso: 0 (propuesta visual) → A (compilación) → B (tema) → C (migración) → D (calidez) → E (distribución) → F (accesibilidad) → G (empaquetado)
horas: 110
depende_de: [SC-2026-043]
repos: [kb-mcp]
modulos:
  - kb-mcp/web/styles/*                        # tokens.css pasa a ser el tema de Tailwind; components.css desaparece
  - kb-mcp/web/components/**, web/pages/**     # 142 archivos con clases
  - kb-mcp/web/components/atoms/Icon.js        # de 19 a unos 50 iconos
  - kb-mcp/web/index.html, web/dist/           # el panel empaquetado
  - kb-mcp/src/http/admin/static.ts            # sirve web/dist; la política del navegador
  - kb-mcp/src/http/account/pages.ts           # las páginas que escribe el servidor, con el mismo tema
  - kb-mcp/package.json                        # dependencias de desarrollo y el paso de compilación
  - kb-mcp/docs/04-panel-administracion.md, docs/02-diseno/adr/ADR-015-panel-de-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false              # cambia la política de seguridad del navegador (CSP): lleva revisión
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-042 — El panel, rediseñado sobre Tailwind

## Problema
El diseño «está muy frío» y se pidió pasarlo a Tailwind, con iconos, SVG e imágenes, y revisar la distribución. Decisión
del 2026-12-21: **rediseño y Tailwind, todo junto** (decisión 1) y **sin logo: la marca es la palabra «Viamatica»**
(decisión 2). El panel nunca usó Bootstrap.

## Evidencia (medida sobre `main` = `e3398b3`; capturas en `capturas-2026-12-21\`)
- **Estilos de hoy**: `web/styles/` tiene 3 hojas y 2.696 líneas (`tokens.css` con 152 variables en tres capas,
  `components.css` con 381 reglas). Unas 240 clases `kb-…`, usadas 791 veces en 142 archivos. Hay clases armadas por
  partes (`web/components/molecules/StatTile.js`: `kb-tile--${tone}`), que Tailwind no detecta.
- **Sin compilación**: `web/index.html` carga los módulos uno por uno. Al abrirse, el panel hace 235 pedidos y baja
  1.098 KB sin comprimir ni minificar, y vuelve a preguntar por 234 archivos en cada apertura (hallazgo H-22).
- **Política del navegador** (`src/http/admin/static.ts:18-32`): no admite estilos en línea ni scripts de otros sitios. El
  script de Tailwind para usarlo sin compilar no sirve (además, su documentación lo da solo para desarrollo).
- **Lo frío**: sin marca gráfica; un solo color (azul marino y grises); 19 iconos, usados en 6 componentes (el menú y la
  barra); ninguna ilustración (`web/components/molecules/EmptyState.js` es un título y un texto); Indicadores es una
  tabla de números; Inicio muestra la ruta del vault y un commit de 40 caracteres.
- **Distribución**: los nueve defectos D1 a D9 de `analisis-pedido-2026-12-21.md` (sección 3.3). D6 es un error visible:
  en Indicadores → «Uso» la columna del valor queda de unos 45 px y el título se parte de a sílabas.
- **Accesibilidad** (hallazgos H-25 y H-27): no hay enlace «Saltar al contenido»; unos 13 de 86 campos muestran su error
  sin asociarlo al campo (el peor, `web/components/organisms/SessionConfirmation.js:65-71`); tres contrastes por debajo
  de 3:1 que `test/web-tokens.test.ts` no mira (los campos de Indicadores sobre la página, el tema elegido, el borde de
  los campos en `src/http/account/pages.ts`); el anillo de foco recortado en los números de Inicio; nunca se probó con
  un lector de pantalla.
- **Pruebas**: las del panel nombran clases en 49 lugares (acoplamiento bajo); `test/web.test.ts` tiene 84 pruebas.

## Comportamiento esperado
**Paso 0 — Propuesta visual, antes de migrar nada.** Tres pantallas (Inicio, Entradas y una entrada), en claro y oscuro,
hechas con Tailwind y datos de prueba. El administrador las aprueba o pide cambios. Recién entonces sigue el resto.

Dirección de la propuesta:
- La marca sigue siendo la palabra «Viamatica», con la paleta y la tipografía que ya tiene (azul marino, azul de acción,
  cian de acento, Plus Jakarta Sans).
- **Color con significado**: cada familia de tipo de entrada (corrección, funcionalidad, decisión, conocimiento,
  catálogo, documento) y cada estado tiene su color, que se repite en el icono, la insignia y la franja de la fila.
- **Iconos en el contenido**, no solo en el menú: en tablas, botones, pestañas, avisos y números.
- **Ilustraciones propias en SVG**, de trazo simple y con la paleta: ingreso, página no encontrada y seis estados vacíos.
- **Gráficos en SVG**: barras por semana en Indicadores; una tendencia pequeña junto a los números de Inicio.
- Fotos no: pesan y no informan en una herramienta de trabajo.

**Paso A — Compilación.** `npm run build:web` genera los estilos con la herramienta de Tailwind. Lo generado se guarda en
el repositorio (`web/dist/`): el servidor sigue sirviendo archivos fijos y no necesita compilar al instalarse.

**Paso B — Tema.** Las variables de `tokens.css` pasan a ser el tema de Tailwind: colores, radios, tipografía y
espaciado, en claro y oscuro, con el interruptor de tema de hoy.

**Paso C — Migración.** Los 142 archivos pasan a clases de Tailwind escritas completas. Cada componente conserva su
interfaz. `components.css` desaparece; queda una hoja corta con lo que no se expresa con utilidades.

**Paso D — Calidez.** Lo aprobado en el paso 0, en todo el panel: unos 50 iconos, color por tipo y estado, ilustraciones,
gráficos, y estados vacíos que dicen qué hacer y lo ofrecen.

**Paso E — Distribución.**
- Inicio (D1 a D3): sin el hueco bajo «Requiere su atención», sin fichas huérfanas, y sin el bloque técnico del servidor,
  que queda en una línea de estado con su enlace a Servidor.
- Entradas y Verificación (D4): una barra con la búsqueda y los dos o tres filtros más usados; el resto, en «Más
  filtros». En una pantalla de 900 px de alto se ven por lo menos 6 filas.
- Salud (D5): lo que está en cero, en una lista corta de «todo en orden»; solo lo que tiene hallazgos se muestra entero.
- Indicadores (D6): el valor nunca queda en una columna más angosta que su texto.
- Grafos (D7): pestañas (Grafos, Constructor, Credenciales), como Servidor.
- Servidor (D8) e ingreso (D9): todas las secciones en tarjeta; el botón deshabilitado se lee como botón.

**Paso F — Accesibilidad.** Enlace «Saltar al contenido». Todo campo con error lo tiene asociado
(`aria-invalid`, `aria-describedby`). Los tres contrastes corregidos y dentro de la prueba. El foco siempre visible.
Las páginas que escribe el servidor (cambio de contraseña, ingreso de OAuth) usan el mismo tema.

**Paso G — Empaquetado.** `npm run build:web` también junta y minifica el JavaScript del panel. Los archivos llevan la
huella de su contenido en el nombre y se guardan en caché sin volver a preguntar; `index.html` no. La política del
navegador sigue sin admitir nada en línea ni de terceros.

## Contrato
```yaml
- package.json:
    devDependencies: tailwindcss, @tailwindcss/cli y un empaquetador (ver «Para revisar»)
    scripts: build:web                         # escribe web/dist/ (estilos y JavaScript, con huella en el nombre)
- GET /admin/                                  # index.html de web/dist, Cache-Control: no-cache
- GET /admin/<archivo con huella>              # Cache-Control: public, max-age=31536000, immutable
- Content-Security-Policy del panel: script-src 'self'; style-src 'self' (sin el hash del mapa de importación)
- Presupuesto del panel (lo comprueba una prueba): hasta 6 pedidos para abrir; JavaScript ≤ 350 KB minificado;
  estilos ≤ 100 KB (eran 60 KB; el administrador lo subió el 2026-12-24: el rediseño recibido ya pesaba unos 95 KB,
  18 KB con gzip)
- Sin cambios en la API.
```

## Criterios de aceptación
1. `[manual]` **Paso 0**: el administrador aprueba la propuesta visual (tres pantallas, claro y oscuro). Sin esa
   aprobación no empieza el paso C.
2. `[mecanico]` `node --test test/web-build.test.ts` (nueva) sale 0: `web/dist/` es lo que produce `npm run build:web`
   sobre las fuentes de hoy (si alguien cambia una fuente y no compila, falla), y cumple el presupuesto.
3. `[mecanico]` `node --test test/web.test.ts test/web-shell.test.ts test/web-patterns.test.ts test/web-theme.test.ts
   test/web-markdown.test.ts` sale 0, con las pruebas llevadas a las clases nuevas y sin perder ninguna.
4. `[mecanico]` una prueba recorre `web/` y falla si hay una clase armada por partes, un `style=` o un `innerHTML`.
5. `[mecanico]` `node --test test/web-tokens.test.ts` sale 0: los 32 pares de hoy más los tres que faltaban, en claro y
   oscuro.
6. `[mecanico]` una prueba recorre los formularios: todo campo con error tiene `aria-invalid` y `aria-describedby`; la
   plantilla tiene el enlace «Saltar al contenido».
7. `[mecanico]` `node --test test/admin-api.test.ts test/http-panel.test.ts` sale 0: la política del navegador, las
   cabeceras de caché de `index.html` y de un archivo con huella.
8. `[mecanico]` `npm run check` sale 0.
9. `[manual]` recorrido de las 32 páginas en claro y oscuro, a 1440, 1024 y 360 px, con capturas de antes y después: sin
   desbordes, sin texto partido, sin huecos. Lo aprueba el administrador.
10. `[manual]` cinco flujos con teclado y con Narrador o NVDA (ingresar, buscar, verificar una entrada, resolver un
    hallazgo de Salud, crear un usuario), anotados aquí.
11. `[manual]` revisión de seguridad corta del cambio de la política del navegador y de cómo se sirve `web/dist/`.

## Alcance
- Todo el panel (`web/`), cómo lo sirve el servidor, las páginas que escribe el servidor, `docs/04` y ADR-015.

## Fuera de alcance
- Cambiar Preact o htm, o pasar a otro framework.
- Las acciones nuevas de Salud (SC-2026-044) y las pantallas del ciclo con compuerta (SC-2026-045): se hacen después,
  ya con estos componentes.
- Un logo: se decidió seguir con la palabra.
- Cambiar textos de ayuda o el orden del menú.

## Para revisar
Firmada el 2026-12-22 («sí», a firmarla con sus cinco recomendaciones): se implementa con las recomendaciones de abajo,
en la rama `etapa-7`; el paso 0 (la propuesta visual) va primero y el administrador la aprueba antes del paso C; pasa a
`main` con el OK del usuario, después del criterio 9.

1. **Empaquetador**: hace falta una dependencia de desarrollo más para juntar y minificar el JavaScript.
   **Recomendación**: esbuild (un solo ejecutable, sin configuración, el más usado para esto). Se revisa su procedencia
   como pide SUP-003.
2. **Iconos**: ¿dibujar los 30 que faltan o tomar los trazos de una colección abierta? **Recomendación**: copiar los
   trazos de Lucide (licencia ISC, se anota) a `Icon.js`, sin sumar una dependencia: mismo estilo de línea que los de
   hoy y calidad pareja.
3. **Lo generado en el repositorio**: `web/dist/` se guarda en git, con una prueba que avisa si quedó viejo.
   **Recomendación**: sí; la alternativa es compilar en el servidor, que exige instalar las dependencias de desarrollo
   en producción.
4. **Hoja de reinicio de Tailwind (Preflight)**: **Recomendación**: usarla; se reescribe todo, así que no hay estilos
   viejos que proteger.
5. **Orden de la migración**: átomos, moléculas, organismos, páginas, con la batería del panel al final de cada grupo.
   Mientras dura, el panel real sigue con la versión anterior: nada pasa a `main` hasta el criterio 9.

## Trazas
- 2026-12-21: borrador. Decisiones 1 y 2 del usuario ese día. Origen: `analisis-pedido-2026-12-21.md` (secciones 3 y 7) y
  los hallazgos H-22, H-25 y H-27 de `cumplimiento-WEB-ENG-STD-001.md`. El foco al cambiar de página va en SC-2026-043.
- 2026-12-22: firmada con las cinco recomendaciones (esbuild con su procedencia revisada; los trazos de Lucide en
  `Icon.js`, sin dependencia; `web/dist/` en git con una prueba que avisa si quedó viejo; Preflight; la migración por
  capas, sin pasar a `main` hasta el criterio 9); pasa a `lista`. Las capturas del «antes», de las 27 páginas que recorre
  `herramientas/capturas-ui.mjs` en claro y oscuro (sobre `main` = `8cbc81c`), están en
  `base_conocimiento\capturas-panel\antes-042\`.
- 2026-12-22: **paso 0 aprobado** (criterio 1: «sí, apruebo la dirección»). La propuesta está en
  `base_conocimiento\propuesta-042\` (`LEAME.md`, el tema en `src\input.css`, las pantallas en `src\`, y capturas de Inicio,
  Entradas, una entrada y un muestrario, en claro y oscuro, a 1440 y 390 px). Lo aprobado: un color por familia de entrada
  (fix naranja, funcionalidad magenta, decisión violeta, conocimiento cian, catálogo azul marino, documento gris) que se
  repite en el icono, la insignia y el lomo de la fila; los estados con otros colores y el verde solo para lo verificado;
  iconos de Lucide en el contenido; la tendencia de cada número de Inicio y las barras por semana en SVG; ilustraciones de
  trazo simple (la base como biblioteca); el saludo «Hola, …» en Inicio; Inicio con lo que pide acción en superficie y lo
  de consulta plano, y el servidor en una línea de estado; Entradas con las familias como filtro de tipo y una sola barra;
  la entrada con su cabecera del color de su familia y la verificación a la derecha. El tema se arma con papeles que
  cambian con `data-theme` (`@theme inline`), como hoy.
- 2026-12-22: **paso A** en `etapa-7` (`c36fe67`). `tailwindcss` y `@tailwindcss/cli` 4.3.5, exactas, revisadas como
  piden SUP-003 y SUP-007 (en ADR-015, «Dependencias de desarrollo del panel»: 34 paquetes de licencias permisivas salvo
  `lightningcss`, MPL-2.0; el script de instalación de `@parcel/watcher` no se ejecuta y no hace falta). `npm run
  build:web` (`scripts/build-web.mjs`) compila `web/styles/panel.css` en `web/dist/estilos.css`, minificado; la hoja lee
  solo las fuentes del panel (`source(none)` y un `@source` por carpeta). `web/dist/` se guarda en git (`.gitignore` lo
  exceptúa de `dist/`) y Biome no lo revisa; Biome lee la sintaxis de Tailwind. `test/web-build.test.ts` (criterio 2):
  `web/dist/` es lo que sale de las fuentes de hoy y la hoja pesa menos de 60 KB (hoy 5,9 KB: todavía nadie la usa; el
  panel la carga en el paso C). Mutaciones (`herramientas/mutaciones-sc042a.json`) 6/6; las pruebas del panel y de cómo
  se sirve, 157/157.
- 2026-12-23: **paso B** en `etapa-7`, en dos commits. `cc1e0bb`: los tokens semánticos toman el nombre de su papel
  (`--kb-bg` pasa a `--kb-page`, `--kb-text` a `--kb-ink`, `--kb-accent` a `--kb-action`, `--kb-cyan` a `--kb-accent`…) y
  el marco, sus propios papeles (`--kb-nav`, `--kb-nav-raised`) en vez de primitivos de la marca; sin cambiar ningún
  color: las 1.252 referencias de las hojas de componentes dan el mismo valor en los dos temas. Hacía falta porque
  `accent` era el azul de la acción y en la propuesta es el cian. `0baadcf`: `web/styles/panel.css` importa
  `tokens.css` y le da a cada token una clase con su mismo nombre (`@theme inline`: `bg-page` es `var(--kb-page)`), así
  la clase sigue al tema claro u oscuro; `dark:` sigue a `data-tema`, como los tokens. La paleta, la escala de texto, los
  radios y las sombras propios de Tailwind se vacían: una clase de fuera del sistema no se genera. Entra la paleta
  aprobada en el paso 0: un color por familia de entrada (tinta, fondo y lomo), los estados «info» y «neutro», la línea
  fuerte (bordes de botones secundarios), el marco más oscuro que la página en el tema oscuro, el ámbar y el rojo más
  oscuros, y un gris de metadatos que también se lee sobre el fondo hundido. Pruebas: los 32 pares de contraste de hoy
  más el gris sobre el fondo hundido y 28 de familias y estados (el lomo repite lo que dicen el icono y la insignia: no
  tiene mínimo); el tema toma cada token por su nombre y todo color del sistema tiene su clase; con el tema se generan
  las clases del sistema y no las de la paleta de Tailwind. El panel de hoy, que sigue con `components.css`, se ve
  igual salvo esos colores (54 capturas). Mutaciones (`herramientas/mutaciones-sc042b.json`) 18/18 sobre `0baadcf`; la
  batería completa (tipos, Biome y pruebas) 803/803 sobre `7f9405d` (los tipos estrictos de la prueba nueva).
- 2026-12-23: **paso C** en `etapa-7`. `003c5d7`: el panel carga solo `web/dist/estilos.css`; Tailwind va por partes y,
  mientras dura la migración, la hoja de antes en la capa `components`, debajo de las utilidades. `d0e2c4d`: los catorce
  átomos, con mapas de clases enteras (`BADGE_TONES`, `buttonClass`, `FIELD`, `SPINNER`); un átomo no tiene margen
  exterior (`Heading` recibe `class` para el espacio donde va); el botón del menú marino es la variante `nav`; el tamaño
  del título de página es `title-page` (como `page` chocaba con el color `page`, y una prueba rechaza ahora un tamaño de
  letra con nombre de color); la reducción de movimiento de los tokens pasa a `tokens.css`, fuera de toda capa. `8dd1458`:
  moléculas, organismos, plantillas y páginas, traducidos clase por clase desde `components.css` y fusionados como su
  cascada (`herramientas/traducir-css.mjs`, `migrar-clases.mjs` y `mapa-ajustes.json` con lo decidido a mano); lo que
  dependía de dónde estaba un componente pasó al componente (grupos y `peer`, variantes del contenedor, mapas donde una
  clase se armaba al ejecutar); lo que una tabla dice de sus celdas y el reseteo de márgenes de una pila valen cero
  (`:where`), así la clase del hijo gana como antes; `components.css` se borró. `e99a3bf`: `test/web-classes.test.ts`
  (criterio 4). `2cf299a`: Preflight, debajo de `base.css`; lo que dependía del navegador lo dice ahora (los marcadores y
  el relleno de las listas que los tenían, los tamaños de los títulos de una nota, el relleno de los dos buscadores).
  `3bbbcb9`: README y `docs/04`. Verificación con una red nueva (`herramientas/estilos-ui.mjs` y `comparar-estilos.mjs`):
  el estilo calculado de cada elemento de 68 páginas (34 en claro y en oscuro), antes del paso C y después. Sin Preflight
  da igual en los 21.889 elementos; con Preflight ningún elemento cambia de tamaño, y lo que difiere no se dibuja (el
  relleno de controles de tamaño fijo, el aspecto nativo de los botones, un icono que ya era elemento flexible, un título
  solo para lectores de pantalla). La hoja pesa 50 KB. Mutaciones (`herramientas/mutaciones-sc042c.json`) 16/16 sobre
  `3bbbcb9`; la batería completa (tipos, Biome y pruebas) 805/805.
- 2026-12-24: **el rediseño recibido** (2026-12-23, «Rediseño del panel (1).zip»: el panel rehecho por el diseñador,
  empaquetado con esbuild y con su hoja compilada) reemplaza la propuesta del paso 0. Sin fuentes sin empaquetar, se
  reconstruyó del paquete (`herramientas/reconstruir-modulos.mjs`): de sus 235 módulos, los 181 que no cambió quedan
  como los nuestros, con sus comentarios; a los 54 que sí cambió se les aplicaron solo sus cambios, y los 10 nuevos se
  escribieron tipados con nuestros nombres (`core/preferences.js`, `core/new-data.js`, `NewMark`, `BrandMark`,
  `Combobox`, `Charts`, `Illustrations`, `FilingCabinet`, `ProjectPicker`). `1bbb9bc`: el rediseño sobre nuestros
  módulos, con su tema (tokens en español, tres paletas, el color de cada sección, Marcellus para los títulos), el menú
  que se pliega y los proyectos fijados, «Crear», el buscador que también lleva a las secciones y los gráficos de Inicio
  e Indicadores; los datos que agrega y el servidor no guarda (SC-2026-049) no se envían: «—» donde van y sus campos
  deshabilitados. `d7254bc`: su hoja de componentes era la salida compilada de Tailwind; cada clase se lee de vuelta
  como las utilidades que la producen y se comprueba compilándolas (`herramientas/descompilar-css.mjs`: 263 clases, 0
  diferencias); las reglas de un contexto van con grupos, `peer` y variantes, y lo que un componente sabe lo dice con un
  atributo propio; sin estilos en línea (`core/style-steps.js`); `components.css` se borró. La migración entera se
  rehace con `herramientas/migracion-rediseno.sh`. Verificación con la red de estilos contra el panel con su hoja: 68
  páginas, 24.700 elementos, sin diferencias salvo el foco con teclado, que ahora se ve (en su hoja no se dibujaba). El
  contraste de su paleta llega a 4,5:1 y 3:1 en las tres paletas, en claro y oscuro. La hoja pesa 98,6 KB (18 KB con
  gzip): el administrador subió el tope a 100 KB el 2026-12-24. Pruebas del panel llevadas al rediseño y nuevas para su
  lógica (`test/web-redesign.test.ts`). Mutaciones (`herramientas/mutaciones-sc042-rediseno.json`) 17/17 sobre
  `4962767`; la batería completa 756/806: las 50 que faltan son las de MySQL, que no respondía (`172.16.1.172`), y no
  cambió nada de `src/` desde el paso C (805/805): se repiten cuando vuelva.
- 2026-12-24: **comparación con el prototipo del diseñador** (sus capturas, `rediseno-042-capturas`): las doce
  secciones, en claro y en cuatro de ellas también en oscuro, tienen la misma distribución, los mismos componentes y
  los mismos colores; lo que cambia son los datos de prueba y los campos de la SC-2026-049, deshabilitados. Lo que el
  prototipo trae y el paso E corrige: el hueco bajo «Semana a semana» en Inicio (D1), el valor largo partido en una
  columna angosta en Indicadores (D6), Grafos sin pestañas (D7), el texto cortado de las listas «Módulo» y «Orden» en
  Documentos, y la tabla de Auditoría que se desliza de costado cuando los usuarios son largos.
- 2026-12-24: **paso E** (D1 a D9), sobre el rediseño recibido, por decisión del administrador del 2026-12-24
  («aplicá el paso E como dice la spec»), aunque se aparta de su prototipo en esas partes. `8843196`: Inicio en dos
  columnas sin nada debajo (D1), las fichas de grafos una bajo la otra al costado (D2) y el servidor en una línea al
  pie con «Ver el servidor» (D3; también al pie con una sola columna); el vault, «Sincronizar» y «Recargar» pasan a
  Servidor → Estado. Entradas y Verificación filtran desde una barra y lo demás va en «Más filtros», abierto si la
  lista llega filtrada por algo de ahí (D4): a 1440 × 900 se ven 10 filas de Entradas (eran 7), y a 1024 × 900, 8.
  Salud muestra enteras solo las comprobaciones que encontraron algo; las que están en cero van juntas en «Todo en
  orden» (D5). Las cifras de Indicadores toman el ancho de su texto y la etiqueta cede (D6). Grafos en pestañas, y
  `?pestana=` abre una desde las fichas de Inicio y el asistente (D7). Cada parte de las tres pestañas de Servidor es
  una tarjeta (D8). El botón principal deshabilitado conserva su borde y su texto sobre fondo hundido (D9). Además,
  los filtros de Documentos ya no cortan su texto y la referencia de Auditoría se parte en dos renglones para que
  «Ver» quede a la vista. Ayudas, docs/04 y guía 2 al día. Pruebas nuevas en `test/web-distribution.test.ts` (7);
  el panel y lo que lo sirve, 156/156; mutaciones (`herramientas/mutaciones-sc042-pasoE.json`) 15/15. La hoja pesa
  99,1 KB. Revisado a ojo a 1440 y 1024 px, en claro.
- 2026-12-24: **paso F** (hallazgos H-25 y H-27). `3f10683` y `c725501`: «Saltar al contenido», primera parada de
  Tab, lleva el foco al título de la página (el foco al cambiar de página ya lo hacía SC-2026-043). `Field` le pasa a
  su control `aria-invalid` y `aria-describedby` con su pista y su error, así que todo campo con error lo tiene
  asociado aunque quien lo llame no lo pase (el diálogo del segundo factor pasaba solo la pista); también el selector
  de nodos de Contratos. Los tres contrastes: el borde de los campos era `--control` al 70 % (lo traía el rediseño) y
  daba 2,1–3,0:1 aunque la prueba, que medía el color solo, decía 3,3; ahora es entero (3,1–4,8:1 sobre fondo y
  superficie); el tema elegido lleva ese borde (era 1,09:1 y queda en 3,06–4,65:1); y las páginas que escribe el
  servidor (contraseña nueva, ingreso por OAuth) llevan los colores, las letras y las formas del panel, en claro y
  oscuro, con el borde de campo a 3,3:1 (era 1,29:1) y su problema asociado a los campos. El foco se ve en el panel
  de unas pestañas y en el campo de Ctrl K, y la opción marcada no queda fuera de la lista. Pruebas:
  `test/web-a11y.test.ts` (5: los campos del panel —152— y de las páginas del servidor, el enlace, el foco visible) y
  `test/web-tokens.test.ts` (los tres pares, lo que se dibuja, los colores de las páginas del servidor iguales a
  `tokens.css`): criterios 5 y 6. El panel 162/162; cuentas, OAuth y sesión 57/57; mutaciones
  (`herramientas/mutaciones-sc042-pasoF.json`) 15/15. Hoja 99,7 KB. Falta el criterio 10 (teclado y lector de
  pantalla, a mano).
- 2026-12-24: **paso G**. `75f6215`: `npm run build:web` también junta el panel con Preact y htm en un archivo
  minificado (esbuild 0.28.2, exacta, revisada en ADR-015 como pide SUP-003: firmas del registro verificadas, sin
  dependencias salvo su ejecutable por plataforma, su script de instalación sin ejecutar y sin hacer falta), minifica
  `theme.js` y escribe `web/dist/index.html`, la página que sirve el servidor. Cada archivo construido lleva en el
  nombre los primeros diez dígitos del SHA-256 de su contenido y sale con `public, max-age=31536000, immutable`; lo
  demás, `index.html` primero, con `no-cache`. Sin el mapa de módulos la página no tiene nada en línea: la CSP queda
  en `script-src 'self'`, sin hash. `web/index.html` queda como fuente, y el servidor la usa si falta el build. El
  build vacía `web/dist` antes y se repite igual. El panel pesa 654 KB minificado en un archivo (eran 1.098 KB en 234
  archivos). Pruebas: `web-build` compara todo `web/dist` con un build nuevo y revisa lo que carga `index.html`;
  `admin-api` revisa la CSP y la caché de la página construida y de un archivo con huella (criterio 7); las de textos y
  del panel no leen lo construido, que sale de las fuentes que ya leen. Servidor y panel 221/221; mutaciones
  (`herramientas/mutaciones-sc042-pasoG.json`) 6/6.
- 2026-12-24: **criterio 8**. `npm run check` sobre `e18d12f`: tipos y lint en 0 (el chequeo de tipos del panel ya no
  lee `web/dist`, lo construido) y la batería completa 830/830, con las 50 de MySQL (el equipo de pruebas volvió a
  responder), en 58 min. Quedan los criterios manuales 9 (recorrido de las 32 páginas), 10 (teclado y lector de
  pantalla) y 11 (revisión de seguridad de la CSP y de cómo se sirve `web/dist/`), y el paso a `main` con el OK del
  administrador.
- 2026-12-24: **criterio 11**, revisión de seguridad corta (agente de seguridad, solo lectura, sobre
  `git diff 625967d 66e020d`). Aprobación condicional, sin hallazgos altos ni medios, y los tres que pedían cambio,
  arreglados:
  - **SEC-1 (baja)**: `npm run build:web -- --out` sin carpeta vaciaba la carpeta actual (desde la raíz, el repositorio
    entero). Ahora `--out` exige una carpeta, y el build solo vacía una nueva, vacía o con lo que escribe un build
    (`index.html` y archivos con huella); si no, se detiene sin borrar nada. Prueba nueva en `web-build`.
  - **SEC-2 (baja)**: el «un año, `immutable`» se ponía por el nombre antes de saber si el archivo existía, así que un
    404 con forma de archivo con huella (la página nueva pidiendo un archivo que todavía no está, en medio de una
    actualización) quedaba guardado un año. Ahora sale `no-cache` y el año se pone solo al enviar de verdad un archivo
    con huella, comprimido o no. La prueba del criterio 7 suma el 404 y el archivo comprimido.
  - **SEC-3 (informativa)**: ADR-015 decía que npm no ejecuta los scripts de instalación de esbuild y de
    `@parcel/watcher`, y sí los ejecuta en la instalación de desarrollo (el `.npmrc` no lo impide); corregido, con lo
    que hay que repetir al actualizar estas herramientas (`npm audit` completo, rehacer `web/dist/`, esta revisión).
    El paso G de arriba repite ese error.
  - Sin cambio: **SEC-4** (`public` en lo que va detrás de `panelGate`: es código del panel, sin datos, y el contrato
    dice `public`) y **SEC-5** (seis paquetes sin `integrity` en el lock: dependencias empaquetadas de una plataforma
    `wasm32` que no se instala aquí).
  - Revisado y en orden: la CSP del panel queda más estricta que en `main` (`script-src 'self'` sin hash) y la de las
    páginas del servidor igual salvo el hash de su estilo, que se calcula sobre los mismos bytes que se envían, sin
    nada del usuario adentro. Lo variable de esas páginas pasa por `escapeHtml` (también el nombre del cliente OAuth).
    `/admin` no deja salir de `web/` (`..`, archivos ocultos, `\0`) ni lista carpetas, y `web/dist/` no expone nada
    nuevo (sin `.map` ni rutas locales). Los archivos estáticos se sirven sin token, detrás de `panelGate`, igual que
    en `main`. esbuild y Tailwind están fijados en su versión exacta, con `integrity` y del registro de npm, y no llegan
    al servidor (`npm ci --omit=dev` en las Guías 1 y 3).
  - `789341a`; pruebas 42/42; mutaciones (`herramientas/mutaciones-sc042-criterio11.json`) 5/5 y las del paso G otra
    vez 6/6 sobre el código nuevo.
- 2026-12-24: **criterio 9, preparado para el administrador**. `herramientas/recorrido-042.mjs` toma las 34 pantallas
  (las 32 páginas, el ingreso y la paleta de Ctrl K) en claro y oscuro a 1440, 1024 y 360 px, en `main` (antes) y en
  `etapa-7` (después), sobre la misma copia del vault de prueba: 204 capturas de cada lado en
  `base_conocimiento\capturas-2026-12-24-sc042\`, con `index.html` para verlas lado a lado
  (`herramientas/visor-recorrido.mjs`). Además mide lo que se puede medir del criterio: la página más ancha que la
  ventana, lo que pasa el borde (fuera de lo que se desliza a propósito), el texto que su caja corta y las palabras
  partidas en medio. Antes: 2 páginas más anchas que la ventana, 2 con algo pasando el borde, 26 con palabras partidas.
  El primer recorrido del después encontró dos cosas a 1024 px, arregladas en `8b47126` (prueba en
  `web-distribution`, mutaciones `herramientas/mutaciones-sc042-criterio9.json` 4/4): el nombre de un archivo partido
  en medio de una palabra en Documentos y en las versiones («manua / l-cxc- / v2.pdf»; ahora con ancho mínimo, como la
  referencia de Auditoría) y la miga actual cortada junto al buscador («Nuevo …»; hasta 80rem las migas muestran la
  página de arriba y la actual). Después del arreglo: ninguna página más ancha que la ventana, nada pasa el borde,
  ningún error de consola. Queda: el nombre del usuario de prueba («Administrador de estilos», 24 letras) cortado con
  «…» en la barra lateral, como lo dibuja el rediseño (el nombre entero está en «Mi cuenta»); a 360 px, la miga de un
  ID largo cortada con «…» (el título de la página lo dice entero); y a 360 px, hashes y rutas partidos donde no tienen
  dónde partirse. Falta que el administrador mire el visor y apruebe.
- 2026-12-24: **criterio 10, la parte de teclado**. `herramientas/teclado-042.mjs` hace los cinco flujos solo con
  teclado sobre una copia del vault de prueba (con un adjunto sin ficha sembrado para que Salud tenga qué reparar) y
  anota cada parada del Tab (`capturas-2026-12-24-sc042\teclado.json`):
  - **Ingresar**: Tab al token, Tab a «Ingresar», Enter; el foco pasa al título de Inicio.
  - **Buscar**: Ctrl K abre la paleta con el foco en el campo, flecha abajo marca una opción y la anuncia
    (`aria-activedescendant`), Enter abre la página con el foco en su título.
  - **Verificar una entrada**: del menú a «Verificación», Enter en una entrada, flecha abajo en «Veredicto», la nota,
    «Dar el veredicto» (queda deshabilitado hasta tener veredicto y nota, así que el Tab no lo encuentra antes) y el
    aviso «Entrada verificada».
  - **Resolver un hallazgo de Salud**: del menú a «Salud», «Revisar de nuevo», «Registrarlo como documento» y el aviso
    «Reparado: acta-suelta.pdf es el documento DOC-PRB-…».
  - **Crear un usuario**: «Crear» → «Nuevo usuario» con el foco en «Nombre»; cada envío incompleto lleva el foco a lo
    que falta (el rol, después los proyectos), y al crearlo el foco queda en el token emitido para copiarlo.
  - En las 93 paradas el foco se ve (salvo al pasar el último control, cuando sale a la barra del navegador) y ninguna
    cae en algo oculto. Falta la parte del lector de pantalla
    (Narrador o NVDA), que es del administrador.
- 2026-12-24: el administrador da por aprobados los criterios 9 y 10 y el paso a `main` («OK», «para todo»), con el
  servidor detenido y después de la batería de `8abdc86`.

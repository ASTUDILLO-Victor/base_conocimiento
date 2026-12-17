---
id: SC-2026-036-rediseno-visual-del-panel
tipo: cambio
clase: refactor
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-15
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E22
horas: 18
depende_de: [SC-2026-018, SC-2026-019, SC-2026-022, SC-2026-026, SC-2026-031, SC-2026-034]
repos: [kb-mcp]
modulos:
  - kb-mcp/web/components/templates/AppShell.js     # buscador global con Ctrl K, interruptor de tema, contadores del revisor
  - kb-mcp/web/components/templates/PageTemplate.js # «¿Cómo funciona esta sección?»
  - kb-mcp/web/styles/tokens.css                    # el tema elegido además del del sistema
  - kb-mcp/web/pages/DashboardPage.js               # «Requiere su atención» y «Todo en orden»
  - kb-mcp/web/pages/VerificationPage.js            # la línea del ritmo
  - kb-mcp/web/components/organisms/GlobalSearch.js # nuevo
  - kb-mcp/web/core/help.js                         # nuevo: la ayuda de cada sección
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-036 — El rediseño del panel: lo que todavía falta del prototipo

## Problema
El prototipo del rediseño (`Rediseño Panel Base de Conocimiento-project.zip`) dibuja las diez listas del panel con
otra jerarquía visual. Desde que se escribió este borrador el panel tomó casi todo lo estructural de él; lo que falta
es lo que cambia el uso diario: elegir el tema, saber qué hace cada sección, que Inicio diga qué atender primero,
buscar en toda la base desde cualquier página, y que el revisor vea cuánto lo espera.

## Evidencia (verificada contra el prototipo el 2026-11-27 y de nuevo contra `etapa-7` = `29d6e14` el 2026-12-15)
- **Ya hecho**: barra lateral por grupos con contadores y el usuario al pie
  (`web/components/templates/AppShell.js:17,49-60`), migas (`web/routes.js:117`), encabezado con descripción y
  acciones (`web/components/templates/PageTemplate.js:21-29`), fichas de números, pestañas con contador, «Todos / Con
  pendientes / Al día» en Proyectos, barras de filtros y paginación. De los 53 colores de `ds/viamatica/tokens.json`,
  44 ya están en `web/styles/tokens.css`; los 9 que faltan son fondos suaves y variantes oscuras.
- **Lo que el prototipo prometía y ya existe**: «Renovar token» (`web/pages/UserDetailPage.js:268`), «Ejecutar
  ahora» en Grafos (reconstruir o actualizar desde el panel, SC-2026-014) y el ritmo de verificación: `GET
  /api/admin/indicators` trae los veredictos por semana (`src/service/indicators.ts:123-150`, SC-2026-034).
- `web/routes.js:48-77`: 25 rutas, más el ingreso, todas con los mismos componentes; el borrador contaba 21.
- **Falta**: el tema solo sigue la preferencia del sistema (`web/styles/tokens.css:93`); ninguna página explica cómo
  funciona (`PageTemplate.js:21`: título, descripción y acciones); Inicio lista «Trabajo pendiente», «Su sesión» y
  «Servidor» (`web/pages/DashboardPage.js:122,160,176`) sin un orden de qué atender; el buscador de la barra superior
  busca solo en Entradas y no tiene atajo (`AppShell.js:79-92`); los contadores del menú son solo del administrador
  (`web/app.js:99,143`: vienen de `/status`).
- Prototipo (`Main.dc.html`, 684 líneas): Ctrl K (`:176`), pasos de ayuda por página (`:202`, textos en `:562-571`),
  «Requiere tu atención» y «Todo en orden» (`:213,231`), la línea del ritmo (`:390`). No se toman: el veredicto en
  la fila y en lote (`:402`, contra SC-2026-018 y SC-2026-019), «revisa GitLab cada 15 min» (`:517`, SC-2026-013
  quitó los ciclos), una sola «Credencial de GitLab» (`:533`, SC-2026-011: varias por alcance), y el tuteo de sus
  textos (el panel usa imperativo formal y `test/texts.test.ts` lo exige).

## Comportamiento esperado
- **Tema**: la barra superior tiene un interruptor «Claro / Oscuro / Del sistema»; la elección se recuerda en el
  navegador y, sin elección, rige la del sistema, como hoy. Los dos temas cumplen contraste AA (4,5:1 en texto).
- **«¿Cómo funciona esta sección?»**: cada una de las 12 secciones del menú (Inicio, Proyectos, Documentos, Entradas,
  Propuestas, Verificación, Usuarios, Auditoría, Salud, Grafos, Indicadores, Servidor) tiene debajo de su título un
  desplegable con tres a cinco pasos, en imperativo formal. Los textos parten de los del prototipo y los revisa una
  persona antes de cerrar la spec.
- **Inicio**: «Requiere su atención» lista, en orden, lo que espera a una persona (problemas del servidor, lo que
  espera verificación, lo que hay que revisar de nuevo, propuestas, resueltos sin evidencia, tokens por vencer,
  personas sin kit…), cada uno con su botón a la página donde se resuelve; «Todo en orden» agrupa las comprobaciones
  que están en cero. «Su sesión» y «Servidor» siguen al costado.
- **Buscador global**: el de la barra superior busca en toda la base, con la búsqueda del servidor (SC-2026-021):
  entradas, proyectos, módulos y documentos, que en el vault son todos entradas, y para el administrador también
  usuarios. Ctrl K (o ⌘ K) lo abre desde cualquier página; las flechas recorren los resultados, Enter abre el elegido
  y Escape lo cierra. «Ver todos» lleva a Entradas con la búsqueda, como hoy.
- **Contadores del revisor**: junto a Propuestas y Verificación, el revisor ve cuántas lo esperan (lo pendiente de
  la cola y las propuestas de otros), como el administrador.
- **Verificación**: arriba de la cola, una línea con el ritmo: «N por verificar · M verificadas esta semana · a este
  ritmo, unas X semanas», con los veredictos por semana de SC-2026-034; sin veredictos en las últimas semanas, no
  promete un plazo.
- **Recorrido visual**: las 25 rutas y el ingreso, en claro y en oscuro y a 360 píxeles de ancho, sin texto cortado
  ni barras horizontales; lo que se corte se corrige.
- Ningún número queda escrito en el código; la API no cambia.

## Contrato
```yaml
- API: sin cambios. El panel usa lo que ya existe: /entries/search, /users, /verification/queue, /proposals,
  /indicators, /status, /health.
- localStorage: kb-tema = claro | oscuro (sin la clave, el del sistema)
- <html data-tema="claro|oscuro">: el tema elegido manda sobre prefers-color-scheme
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/web.test.ts` sale 0: cada sección del menú tiene su ayuda con sus pasos; el menú
   del revisor muestra los contadores de Propuestas y Verificación con lo que dicen la cola y las propuestas.
2. `[mecanico]` `node --test test/web-theme.test.ts` sale 0: cada par de color de texto y de fondo de los dos temas
   cumple 4,5:1; el interruptor elige el tema, lo recuerda y, sin elección, sigue al sistema.
3. `[mecanico]` `node --test test/texts.test.ts` sale 0 (ningún texto en voseo ni tuteo, también en las ayudas), y en
   `web/` no hay `fonts.googleapis.com` ni `react`.
4. `[mecanico]` `node --test test/web.test.ts`: Ctrl K abre el buscador, las flechas recorren los resultados, Enter
   lleva a la página del elegido y Escape cierra; lo que pide el buscador lo acepta la API.
5. `[mecanico]` la misma prueba: «Requiere su atención» ordena las tareas de un informe dado y «Todo en orden» junta
   lo que está en cero; la línea del ritmo sale de los veredictos por semana y no promete plazo sin ellos.
6. `[manual]` recorrido con el navegador: Claude lo hace con Playwright en un servidor local con datos de prueba (las
   25 rutas y el ingreso, en claro y en oscuro y a 360 píxeles) y deja las capturas en las Trazas; la persona lo
   mira en el servidor real cuando esta spec llegue a `main`, y revisa los textos de ayuda.
7. `[mecanico]` `npm run check` sale 0.

## Alcance
- Interruptor de tema, ayuda por sección, Inicio, buscador global, contadores del revisor, línea del ritmo,
  recorrido visual y sus arreglos, docs/04 y guía 2.

## Fuera de alcance
- Cambiar de Preact a React o agregar un paso de compilación.
- Rediseñar una por una las pantallas que el prototipo no dibuja: ya usan los mismos componentes; reciben lo común
  (tema, ayuda, buscador) y los arreglos del recorrido.
- Funciones nuevas: cada una está en su spec.
- Aplicación móvil.

## Para revisar
Firmada el 2026-12-15 («si»): se implementa con las recomendaciones de abajo, ya volcadas en «Comportamiento
esperado» y en los criterios. Queda en la rama `etapa-7`.

1. Lo estructural del prototipo ya está en el panel. **Recomendación**: esta spec hace solo lo que falta.
2. El interruptor de tema, con prueba de contraste en los dos temas.
3. La ayuda en las 12 secciones del menú, en imperativo formal, revisada por una persona.
4. Inicio con «Requiere su atención» y «Todo en orden».
5. El buscador global con Ctrl K, sobre la búsqueda del servidor, y los usuarios para el administrador.
6. Los contadores también para el revisor, y la línea del ritmo en Verificación con los datos de SC-2026-034.
7. El recorrido visual con capturas lo hace Claude con el navegador; la persona lo confirma en el servidor real.
8. Horas: de 30 a 18.

## Trazas
- Revisión crítica del 2026-11-27: lectura completa de `Main.dc.html`, `canvas.json` y `ds/viamatica/tokens.json`,
  comparados con `web/routes.js` y con las specs 011 y 013.
- Fase M (panel con el sistema de diseño de Viamatica, `36fc041`), ADR-015, `docs/04-panel-administracion.md`.
- Decisión del usuario del 2026-12-04: el rediseño va al final; cubre también las pantallas de SC-2026-022 y
  SC-2026-023.
- Implementada el 2026-12-15 en `etapa-7` (`51fc30f` panel, `1999f27` docs y guía 2, `437b2c0` pruebas). Precisiones respecto del texto firmado:
  1. **El tema** lo pone siempre `web/theme.js`, un script clásico que la CSP admite (`'self'`) y que corre antes de
     los colores: `data-tema` es `claro` u `oscuro`, por lo elegido o por el sistema, y la paleta oscura rige solo con
     `:root[data-tema="oscuro"]`. Así la paleta oscura está una sola vez y no también bajo `prefers-color-scheme`.
     Sin JavaScript (que el panel necesita igual), el claro. `web-tokens.test.ts` sigue midiendo el contraste de los
     dos temas; `web-theme.test.ts` prueba que el script y el interruptor deciden igual.
  2. El interruptor es una lista «Tema: Del sistema / Claro / Oscuro», con las tres opciones a la vista, y no un
     botón que alterna.
  3. **La ayuda** está en `web/core/help.js` y `PageTemplate` la muestra como un desplegable debajo de la
     descripción. Los textos parten del prototipo, pero dicen lo que el panel hace hoy: por ejemplo, Verificación no
     ofrece «seleccionar varias». El usuario los revisó el 2026-12-17 y los dejó como están.
  4. **Inicio**: «Requiere su atención» sale de 14 comprobaciones en orden (`web/core/dashboard.js`); los tokens por
     vencer y los archivos sin confirmar se despliegan dentro de su tarea, y los archivos se confirman ahí con
     «Sincronizar». El resumen de salud de Inicio (`HealthSummary`) se quitó: sus problemas son la primera tarea. Al
     costado queda «Su sesión»; «Servidor» pasó a ancho completo, debajo de los indicadores, porque en la columna
     angosta sus rutas largas se partían letra por letra.
  5. **El buscador** es el diálogo modal del navegador: el foco va al campo, Escape cierra y el foco vuelve al botón
     de la barra. El campo es un combobox que dice cuál resultado está marcado. Los usuarios se leen una vez por
     sesión (leerlos queda en la auditoría, SC-2026-032) y se comparan en el panel, sin tildes. Un proyecto, un
     documento, una propuesta y un usuario se abren en su propia página.
  6. **Los contadores del revisor** salen de `/verification/queue?limit=1` (`por_clase`) y de
     `/proposals?estado=pendiente&limit=200`, sin las propuestas propias; se renuevan cada minuto y al cambiar de
     página, como los del administrador.
  7. **El ritmo** es el promedio de las cuatro semanas completas anteriores de `/indicators`; de la semana en curso,
     que está incompleta, solo dice cuántos veredictos lleva.
  8. **El recorrido** se hizo con Playwright sobre un panel local con datos de prueba (proyectos, módulos, entradas,
     una propuesta y un documento). Las 25 rutas, en claro y en oscuro y a 360 píxeles, no tienen barra horizontal;
     las capturas están en `base_conocimiento/capturas-036/`. El recorrido encontró y corrigió: la tarjeta del usuario
     en la barra lateral (el nombre y el rol quedaban en cero píxeles al lado de «Mi cuenta» y «Salir»; ahora los
     botones bajan); la pista de Grafos con una dirección larga, que sobraba 17 píxeles (ahora se parte); «Servidor»
     en Inicio; el foco al cerrar el buscador, que no volvía mientras el diálogo seguía abierto; y la propuesta
     encontrada, que se abría en Entradas. Queda anotado sin cambiar: a 360 píxeles el menú ocupa la primera pantalla.
     Ya era así antes; plegarlo sería una mejora aparte.
  9. `test/texts.test.ts` admite `theme` como palabra inglesa del código, como ya admitía `scheme`.
- Verificación (criterios 1 a 5 y 7): mutaciones **31/31** de `herramientas/mutaciones-sc036.json`, con el árbol igual
  que antes. Tipos y lint en 0. **Batería 752/752** sobre `437b2c0`, archivo por archivo. El criterio 6 lo hizo Claude
  en lo que le toca (precisión 8).
- El paso a `main` ya no esperó a SC-2026-017: el 2026-12-15 el usuario decidió que la base vive solo en esta máquina,
  y `etapa-7` pasó a `main` ese día (`7d98737`); el rediseño de SC-2026-039 llegó encima (`ffec09a`).
- Criterio 6, la parte de la persona: el 2026-12-17, con el servidor real reiniciado sobre `ffec09a`, el usuario miró
  el panel (Inicio con «Requiere su atención» y «Todo en orden», el tema oscuro, la ayuda y el buscador en la barra;
  Servidor con «Código del servidor: commit ffec09a (rama main)») y aprobó los 38 textos de ayuda sin cambios. Lo
  único que se vio, «desde127.0.0.1» en «Sesiones del panel», venía de antes (htm quita el blanco que lleva un salto
  de línea) y se corrigió en `6a1b2f9`, con una prueba que revisa todo `web/`.

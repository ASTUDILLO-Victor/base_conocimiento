---
id: SC-2026-043-url-fija
tipo: cambio
clase: funcion
estado: lista
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-21
actualizada: 2026-12-22
programa: Etapa 8 — pedido del 21/12
paso: —
horas: 10
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/web/core/router.js                 # la página vive en memoria y en el historial, no en la dirección
  - kb-mcp/web/components/atoms/Link.js, EntryRef.js, web/components/molecules/Markdown.js, StatTile.js, RowTitle.js
  - kb-mcp/web/components/organisms/SideNav.js, GlobalSearch.js, web/components/templates/AppShell.js
  - kb-mcp/web/app.js, web/core/session.js    # el foco sigue a la página; volver tras un 401
  - kb-mcp/docs/04-panel-administracion.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-043 — La dirección del panel no muestra los caminos

## Problema
La barra de direcciones muestra en qué página está cada persona y sobre qué entrada o usuario
(`…/admin/#/usuarios/ana`, `…/admin/#/entradas/FIX-ERP-…?…`). Se pidió que la dirección sea fija. Decisión del 2026-12-21:
sí, estricta.

No es un control de seguridad y el estándar no lo pide (SESS-006 habla de tokens de sesión, y no hay ninguno en la
dirección): cada página la protege el servidor, que revisa el rol en cada pedido. Lo que se gana es que los
identificadores y los nombres de usuario no queden en el historial del navegador, en capturas ni al compartir pantalla.

## Evidencia (verificada sobre `main` = `e3398b3`)
- `web/core/router.js:10-17`: la página es el `hash` de la dirección (`location.hash`); `navigate` lo escribe.
- `web/core/router.js:47-49`: `replaceQuery` escribe los filtros de una lista en la dirección «para que se pueda copiar»
  (SC-2026-027).
- `web/core/router.js:76-93`: `useRoute` escucha `hashchange`; la guardia de salida vuelve a la dirección anterior con
  `history.replaceState`.
- Enlaces con `href="#/…"`: `web/components/atoms/EntryRef.js:6`, `web/components/molecules/Markdown.js:42`,
  `web/components/molecules/StatTile.js:21`, y los que arma `Link.js`.
- `web/core/session.js:24-25`: al vencer la sesión guarda `returnTo` para volver a la página después de ingresar.
- Al cambiar de página el foco queda donde estaba (hallazgo H-25 de la auditoría): con teclado son unas 18 paradas de Tab
  hasta el contenido, y un lector de pantalla no oye el cambio.
- `docs/04-panel-administracion.md:128-139,185,534-541` nombra las páginas por su dirección `#/…`.

## Comportamiento esperado
- **La dirección es siempre `…/admin/`**, en todas las páginas, con filtros o sin ellos.
- **Atrás y Adelante siguen funcionando**, página por página, con los filtros que cada una tenía. **F5 se queda en la
  página** en que estaba.
- **Una dirección con camino no abre esa página**: lo que venga después de `#` se descarta al cargar y el panel abre la
  página de inicio del rol. Ningún enlace guardado de antes funciona.
- **Abrir en otra pestaña** (Ctrl + clic, botón del medio) abre el panel en su inicio.
- **Los enlaces siguen siendo enlaces**: se llega con Tab, se activan con Enter y un lector de pantalla los anuncia como
  enlaces.
- **La guardia de salida no cambia**: una página que muestra algo que se perdería (un token recién emitido, un formulario a
  medio llenar) sigue preguntando antes de salir, también con Atrás.
- **Volver tras vencer la sesión no cambia**: al ingresar de nuevo como la misma persona, el panel vuelve a la página en
  que estaba.
- **El foco sigue a la página**: al cambiar de página el foco pasa a su título y un lector de pantalla lo anuncia. El
  título de la pestaña del navegador sigue diciendo la página.
- La documentación del panel nombra las páginas por su lugar en el menú, no por una dirección.

## Contrato
```yaml
- web/core/router.js (la misma interfaz, otra implementación):
    currentPath(): string                      # de la memoria, no de location.hash
    navigate(path), navigateFrom(from, path)   # history.pushState({ kb: path }, '', <la misma dirección>)
    replaceQuery(path, values)                 # history.replaceState, sin tocar la dirección
    useRoute()                                 # escucha popstate
- Sin cambios en el servidor.
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/web.test.ts` sale 0: navegar no cambia la dirección; Atrás vuelve a la página y a los
   filtros anteriores; recargar conserva la página; una dirección con `#/usuarios` abre el inicio del rol y queda sin
   `#`; la guardia de salida frena también el Atrás; volver tras un 401 lleva a la página guardada.
2. `[mecanico]` `node --test test/web-shell.test.ts test/web-markdown.test.ts test/web-patterns.test.ts` sale 0: ningún
   componente escribe un `href` con `#/`; los enlaces del menú, de las referencias a entradas y de las notas navegan con
   un clic y con Enter; al cambiar de página el foco queda en el título.
3. `[mecanico]` una prueba recorre `web/` y falla si aparece `location.hash` fuera de `web/core/router.js`.
4. `[mecanico]` `node --test test/texts.test.ts` sale 0: `docs/04-panel-administracion.md` no nombra direcciones `#/`.
5. `[mecanico]` `npm run check` sale 0.
6. `[manual]` en el servidor real, con el navegador: recorrer cinco páginas y ver que la barra no cambia; Atrás, Adelante y
   F5; pegar una dirección vieja con `#/usuarios` y ver que abre Inicio.

## Alcance
- El ruteo del panel, sus enlaces, el foco al cambiar de página y `docs/04-panel-administracion.md`.

## Fuera de alcance
- El enlace «Saltar al contenido» y el resto de la accesibilidad: SC-2026-042.
- Cualquier forma de enlace directo (por ejemplo, que el agente de QA abra una entrada): se decidió que no.
- Las direcciones de la API (`/api/admin/…`): no se ven en la barra.

## Para revisar
Firmada el 2026-12-22 («sí», con las dos recomendaciones): se implementa con las recomendaciones de abajo, en la
rama `etapa-7`; pasa a `main` con el OK del usuario.

1. **Filtros copiables**: SC-2026-027 puso los filtros en la dirección para poder copiarla; con la dirección fija eso se
   pierde. **Recomendación**: aceptarlo; los filtros se conservan al volver con Atrás y al recargar.
2. **Otra pestaña**: ¿hace falta abrir dos entradas a la vez? **Recomendación**: no hacer nada especial ahora; si un
   revisor lo pide, se agrega un «Abrir en otra pestaña» que pase la página por una nota de un solo uso, sin dirección.

## Trazas
- 2026-12-21: borrador. Decisión 3 del usuario ese día: URL fija, estricta. Suma el foco al cambiar de página, del
  hallazgo H-25 de `cumplimiento-WEB-ENG-STD-001.md`, porque lo gobierna el mismo archivo.
- 2026-12-22: firmada con las dos recomendaciones; pasa a `lista`.

---
id: ADR-015
tipo: decision
titulo: Panel de administración web, apagado por defecto y solo en loopback
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-30
fecha_decision: 2026-10-30
---

# ADR-015 — Panel de administración web, apagado por defecto y solo en loopback

> Las decisiones 1 a 6 se aprobaron con la hoja de ruta del 2026-10-29 (Fase F); la 7, el
> 2026-10-30. Implementada en los pasos F1 a F7 del plan (desde `aaee9b6`), documentada en F8
> ([`docs/04-panel-administracion.md`](../../04-panel-administracion.md)) y probada de punta a punta
> en F9; los arreglos de esos dos pasos son `d45548a`, `6eb98db` y `c0aa279`.
>
> Anotada el 2026-11-30 (SC-2026-017, firmada ese día): el panel puede salir de loopback, a la red
> interna, con TLS y solo desde las redes de `admin.allowedNetworks` (sin ellas, esta máquina), con los
> nombres de `publicUrl` y `allowedHosts`; un revisor o un administrador sin segundo factor activo no
> obtiene sesión desde otra máquina, e Inicio muestra las sesiones de las últimas 24 horas. Es la
> «aprobación aparte» de la decisión 1, y se usa en el servidor real recién con SC-2026-015 (lo que el
> panel puede ejecutar) y SC-2026-016 (segundo factor para lo de alto riesgo) verificadas.
>
> Anotada el 2026-12-22 (SC-2026-042, firmada ese día): la decisión 4 («sin build») cambia en lo que toca a los estilos y,
> en su paso G, al JavaScript. Los estilos se escriben con Tailwind y `npm run build:web` los compila en `web/dist/`, que
> se guarda en el repositorio: el servidor sigue sirviendo archivos fijos y la instalación no compila nada
> (`npm ci --omit=dev` no baja ninguna de estas herramientas). Una prueba (`test/web-build.test.ts`) falla si
> `web/dist/` no es lo que sale de las fuentes de hoy. Preact y htm no cambian. La revisión de las herramientas nuevas
> está en «Dependencias de desarrollo del panel», al final. Paso G hecho el 2026-12-24: `npm run build:web` junta el
> panel con Preact y htm en un archivo minificado (`web/dist/app-<huella>.js`, con esbuild), minifica `theme.js` y
> escribe `web/dist/index.html`, que es la página que sirve el servidor; cada archivo lleva en el nombre la huella de su
> contenido y se guarda un año en el navegador (`immutable`), e `index.html` pregunta siempre. Sin el mapa de módulos,
> la página no tiene nada en línea. `web/index.html`, con el mapa, queda como fuente: el servidor la usa si falta el
> build.

## Contexto
El requerimiento no pide una interfaz, y su §6.3 prohíbe exponer por defecto las operaciones de
administración. Hoy el administrador usa la CLI (usuarios, proyectos, módulos, documentos) y
Obsidian (curaduría); revisar propuestas o consultar la auditoría y la salud del vault exige MCP o
leer archivos a mano. El usuario eligió un panel completo y quiere, más adelante, un chat en la misma
pantalla. Por ADR-014, la CLI, el MCP y el panel llaman a los mismos casos de uso.

## Decisión
1. **Apagado por defecto; al activarlo, solo en loopback.** `admin: { enabled: false, host:
   '127.0.0.1', port: 8788 }`. Con `enabled: true`, la misma aplicación abre un segundo listener en
   `127.0.0.1:8788`, y las rutas del panel responden 404 a una solicitud que no entró por ese puerto:
   el MCP puede escuchar en la red y el panel no. Servirlo en el puerto público exige TLS y una
   aprobación aparte; `kb serve` no arranca con `admin.host` fuera de loopback y sin `tls`.
2. **Identidad: el token de un administrador activo**, con el mismo verificador del MCP
   (`Authorization: Bearer`), sin cookies (no hay CSRF) y sin CORS. El actor lleva `client: 'panel'`
   y `agent: false` (ADR-005): lo que crea queda con `origen: humano` y la auditoría lo distingue del
   MCP y de la CLI. El navegador guarda el token en `sessionStorage`, que se borra al cerrar la pestaña.
   *Ampliada por ADR-018 (2026-11-06): también entra un revisor, que ve Entradas, Propuestas y
   Verificación; lo administrativo sigue exigiendo `admin` en el servicio.*
3. **Backend en `src/http/`**, el adaptador HTTP compartido (`app`, `auth`, `middleware`, `errors` y
   `admin/`, con el router `/api/admin`, sus esquemas zod y los estáticos); `src/mcp/` queda como
   adaptador del protocolo MCP. Las rutas llaman a `KnowledgeService` (ADR-014) y a lecturas nuevas:
   documentos, propuestas, descarga de un documento, estado ampliado del vault, sincronizar y
   recargar, y la auditoría por mes. Cada `KbError` se traduce a su estado HTTP (400, 403, 404, 409,
   413, 422, 500 o 503) y la respuesta lleva el `request_id`.
4. **Frontend en `web/`, sin build**: Preact y htm, dos dependencias exactas (unos 5 KB), servidas
   como módulos ES con un import map. Atomic design (átomos, moléculas, organismos, plantillas) y
   contenedor/presentacional: solo las páginas llaman a la API. Router por hash. Tipado con
   `// @ts-check` y JSDoc, revisado por `npm run check`.
   _Desde la Fase M (2026-11-10), el aspecto sigue el sistema de diseño de Viamatica (marco marino,
   componentes y Proyectos con los datos que la kb tiene; tema oscuro automático; imperativo formal):
   los colores y espacios viven en `web/styles/tokens.css` y la fuente en `web/fonts/`. El detalle,
   en [`docs/04`](../../04-panel-administracion.md) §3.1._
   _Desde SC-2026-042 (2026-12-24), el aspecto es el rediseño recibido el 2026-12-23: sus tokens en español con tres
   paletas y el color de cada sección, Marcellus para los títulos, el menú que se pliega y los proyectos fijados en el
   navegador, «Crear» y el buscador que también lleva a las secciones. Sus componentes son utilidades de Tailwind en
   el marcado, traducidas de su hoja compilada y comprobadas elemento por elemento contra ella; sin estilos en línea.
   Los datos que el rediseño agrega y el servidor no guarda esperan a SC-2026-049._
5. **Cabeceras**: en `/admin/*`, una CSP estricta (`default-src 'none'`, `script-src 'self'` más el
   hash del import map, sin `unsafe-inline`), `nosniff`, `Referrer-Policy: no-referrer` y
   `frame-ancestors 'none'`. El contenido de las notas se muestra como texto, nunca como HTML.
   _Fase M: la CSP suma `font-src 'self'` para Plus Jakarta Sans, alojada en el propio panel; sigue
   sin pedidos a otros sitios._
6. **Lugar para el chat** (no se implementa ahora): `#/chat` será una página más del panel, y
   `/api/chat` usará la misma autenticación y respuestas `text/event-stream`.
7. **Sin autorrevisión, tampoco para el administrador** (ADR-007, decidido por el usuario el
   2026-10-30). Nadie aprueba sus propias propuestas. El panel muestra «requiere otro revisor» en
   una propuesta propia en vez del botón de aprobar. Mientras haya un solo administrador, renombrar,
   mover o eliminar se hace en Obsidian, y queda en el historial como edición manual.
   _Desde la Fase K (2026-11-09), el panel también propone desde la entrada («Proponer un cambio», y
   «Proponer este cambio» cuando un cambio es sensible): la propuesta espera a otro revisor; sin él,
   sigue valiendo Obsidian._

## Consecuencias
- (+) Sin exposición nueva por defecto: con el panel apagado, el servidor se comporta como hoy;
  encendido, solo lo alcanza quien trabaja en el servidor.
- (+) El panel no duplica reglas: usa los mismos casos de uso, la misma auditoría y los mismos
  trailers que la CLI y el MCP.
- (+) Sin bundler ni build, y con componentes con estado para el chat futuro.
- (−) Dos dependencias nuevas que corren en el navegador, servidas desde `node_modules`.
- (−) El token de un administrador se pega en el navegador; si se filtra, da acceso de administrador.
  Lo mitigan el loopback, la CSP, `sessionStorage`, el vencimiento y la renovación del token.
- (−) Sin build, el frontend no se minifica (irrelevante en loopback).

## Evidencia
Hoja de ruta aprobada el 2026-10-29 (plan §3: tecnología, backend, frontend y secuencia F1–F9);
requerimiento §6.3; ADR-005, ADR-007, ADR-012 y ADR-014.

## Alternativas
- **HTML plano con `fetch`**: alcanza para formularios, pero el chat necesitaría un mini-framework de
  estado. Descartada.
- **Lit**: el Shadow DOM complica el CSS global y el patrón contenedor/presentacional, y los
  decoradores necesitan build. Descartada.
- **esbuild + TSX**: agrega un build y dos modos de ejecución. Se reconsidera cuando el chat crezca;
  pasar de htm a JSX es mecánico. Descartada por ahora.
- **Panel en el puerto público por defecto**: contradice el §6.3 del requerimiento. Descartada.
- **Sesión con cookie**: obliga a protegerse de CSRF y a manejar sesiones, y el token ya existe.
  Descartada.
- **Excepción para que el administrador apruebe sus propias propuestas**: más cómoda con un solo
  administrador, pero pierde el control de doble mano sobre los cambios más sensibles. Descartada.

## Dependencias de desarrollo del panel (SC-2026-042)
Revisadas el 2026-12-22 como piden SUP-003 (procedencia, mantenimiento y reputación) y SUP-007 (licencias). Solo se usan
para compilar: ninguna llega al servidor instalado ni al navegador, salvo el CSS que generan.

- **`tailwindcss` y `@tailwindcss/cli` 4.3.5** (publicadas el 2026-11-06), de Tailwind Labs, en
  `github.com/tailwindlabs/tailwindcss`, con publicación continua y tres mantenedores del equipo. Licencia MIT. Versión
  exacta en `package.json` y lock con `integrity` (SUP-004). Traen 34 paquetes en una máquina Windows x64 (65 entradas en
  el lock, con las de las otras plataformas, que no se bajan): todos con licencias permisivas (MIT, ISC,
  BSD-3-Clause, Apache-2.0, BlueOak-1.0.0, 0BSD) salvo `lightningcss` 1.33.0, MPL-2.0, que obliga solo a quien distribuya
  sus fuentes modificadas, no al CSS que produce. El único con script de instalación es `@parcel/watcher` 2.6.0: corre
  en la instalación de desarrollo (`npm ci` sin `--omit=dev`; el `.npmrc` del proyecto no lo impide) y no hace falta,
  porque llega compilado y solo se usa en el modo de vigilancia, que el panel no usa. `npm audit` no encuentra
  vulnerabilidades.
- **`esbuild` 0.28.2** (publicada el 2026-08-08, más de cuatro meses antes de sumarla, el 2026-12-24), de Evan Wallace,
  en `github.com/evanw/esbuild`, con publicación continua. Licencia MIT. Versión exacta en `package.json` y lock con
  `integrity` (SUP-004). No trae dependencias: solo su ejecutable, en un paquete por plataforma (`@esbuild/win32-x64` en
  esta máquina; los otros 25 quedan en el lock como opcionales y no se bajan). `npm audit signatures` verifica la firma
  del registro de `esbuild` y de `@esbuild/win32-x64`. Su script de instalación (`node install.js`) también corre en la
  instalación de desarrollo: comprueba el ejecutable del paquete de su plataforma y no va a la red si ese paquete está.
  No hace falta (la API encuentra el ejecutable por su cuenta), así que `npm ci --ignore-scripts` también sirve. `npm
  audit` no encuentra vulnerabilidades. Lo que produce lleva al final los comentarios de licencia de lo que junta
  (`legalComments: 'eof'`).
- **Al actualizarlas**: el servidor se instala con `npm ci --omit=dev` (Guías 1 y 3) y sirve `web/dist/` ya construido,
  así que `npm run audit` (también `--omit=dev`) no las mira. Al actualizar una de estas herramientas, Preact o htm, se
  corre `npm audit` completo, se rehace `web/dist/` y se repite esta revisión (revisión de seguridad del 2026-12-24,
  criterio 11 de SC-2026-042).

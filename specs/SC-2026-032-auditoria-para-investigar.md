---
id: SC-2026-032-auditoria-para-investigar
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-14
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E18
horas: 14
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/access/audit.ts             # cadena con clave; anclas; cola truncada; última línea ilegible
  - kb-mcp/src/service/audit-trail.ts      # filtros, exportación en CSV, lista de operaciones
  - kb-mcp/src/service/request-context.ts  # la dirección de origen viaja con el pedido
  - kb-mcp/src/service/tracking.ts         # la dirección en cada registro; lecturas sensibles
  - kb-mcp/src/http/middleware.ts
  - kb-mcp/src/http/admin/schemas.ts       # filtros nuevos
  - kb-mcp/src/backup/respaldo.ts          # las anclas viajan en el respaldo
  - kb-mcp/web/pages/AuditPage.js
  - kb-mcp/web/components/organisms/AuditTable.js
  - kb-mcp/web/core/audit.js               # canales que faltan; nombres legibles
cumplimiento:
  datos_personales: true        # usuario y dirección de origen de cada operación
  datos_pago: false
  toca_auth: true               # es el registro de seguridad
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-032 — La auditoría sirve para investigar, y su cadena no se puede rehacer sin la clave

## Problema
La auditoría es una tabla por mes: no se puede preguntar «qué pasó con esta entrada», «qué hizo esta persona entre
dos fechas» ni «desde qué dirección» (la dirección, además, casi nunca se guarda). La cadena que la protege es un
SHA-256 sin clave: quien tiene acceso al disco puede cambiar un registro y recalcular todo lo que sigue, o cortar el
final, sin que la comprobación lo note.

## Evidencia (verificada contra el código el 2026-11-27 y de nuevo contra `etapa-7` = `6b557e1` el 2026-12-14)
- `src/http/admin/schemas.ts:284-301`: filtros por mes, usuario, operación, canal, resultado y referencia (la
  referencia se busca en todos los meses); no por entrada, rango de fechas ni dirección.
- **La dirección de origen no se guarda**: `src/access/audit.ts:19-20` la reserva para los tokens rechazados, y
  `src/http/middleware.ts:131-139` abre el contexto del pedido solo con el canal. `src/service/health.ts:203` manda a
  buscar en la auditoría «desde dónde» vinieron los tokens rechazados; `web/components/organisms/AuditTable.js:12-33`
  no tiene columna de dirección.
- `web/core/audit.js:15`: el filtro de canal no ofrece `api`, `oauth` ni `cuenta`, que sí se registran
  (`src/http/auth.ts:19-21`, `src/service/oauth.ts:236`, `src/service/accounts.ts:644`).
- `web/pages/AuditPage.js:56-57` y `src/service/audit-trail.ts:86-93`: exporta solo JSONL; `AuditPage.js:113-122`:
  «Operación» es un texto exacto con el nombre interno (hay 109 operaciones en el código, ninguna con nombre legible).
- Ninguna página enlaza a la auditoría: la entrada y el usuario no tienen «Ver en la auditoría»; la página solo
  acepta `?referencia=` (`AuditPage.js:40`).
- `src/access/audit.ts:65-71`: cada registro lleva el SHA-256 del anterior, sin clave y desde un inicio conocido;
  `:247-268`: un archivo cortado al final pasa la comprobación y una última línea ilegible se informa como
  «saltada», no como cadena rota. `:248`: la comprobación lee **todo** `.jsonl` de la carpeta.
- Lecturas: `src/service/tracking.ts:50-54` ya registra siempre las lecturas «auditadas» (exportar la auditoría,
  descargar un documento, descargar el kit); siguen sin registrarse `listar_usuarios` (`src/service/users.ts:188`),
  `ver_credenciales_gitlab` (`src/service/graph-credentials.ts:151`) y `ver_configuracion`
  (`src/service/server-config.ts:136`).
- El respaldo diario (SC-2026-025) ya lleva la cabeza de la cadena y la cuenta de registros en su manifiesto firmado
  (`src/backup/respaldo.ts:77,259,308-313`) y la restauración las compara (`src/backup/restaurar.ts:335-336`); copia
  solo los archivos de cada mes (`respaldo.ts:46,255`).
- `src/access/crypto-box.ts:71-73`: el HMAC que ya existe usa `clave.key` tal cual (para los códigos de respaldo
  del segundo factor).

## Comportamiento esperado
- **La dirección de origen** se guarda en cada registro nuevo de un pedido HTTP (panel, API, MCP, OAuth, cuenta). La
  CLI, el MCP local y el servidor no tienen dirección. Los registros viejos quedan sin ella.
- **Filtros**: por entrada (en todos los meses, como la referencia), por rango de fechas, por usuario, por dirección
  de origen, por canal (todos los que existen) y por operación, elegida de una lista con su nombre legible
  («Verificó una entrada», no `verificar_entrada`).
- La tabla muestra la dirección; al abrir un registro se ve completo, con el enlace a la entrada, al usuario o al
  commit del vault que le corresponde.
- La página de una entrada y la ficha de un usuario tienen «Ver en la auditoría», ya filtrada.
- **Exportar** en JSONL y en CSV, con los filtros puestos (queda registrado, como hoy).
- **Cadena con clave**: cada registro nuevo lleva un HMAC-SHA-256 con una clave derivada de `clave.key` (HKDF,
  contexto `auditoria`: no la misma que firma los códigos de respaldo). Los registros anteriores conservan su
  SHA-256 y la comprobación dice desde qué registro rige la clave.
- **Ancla diaria**: una vez al día el servidor anota la cabeza de la cadena (fecha, número de registro, huella, con
  su propio HMAC) en `<configDir>/auditoria/anclas.jsonl`, y el respaldo la lleva. La comprobación lee solo los
  archivos de cada mes y compara contra las anclas: un archivo cortado o rehecho antes de la última ancla se detecta.
- Una última línea ilegible es **cadena rota**. Si la cadena está rota, la pantalla dice en qué registro, conserva
  todo y ofrece exportar el tramo afectado; no ofrece «reparar».
- Se registran las **lecturas sensibles** que faltan: listar usuarios, ver las credenciales de GitLab y ver la
  configuración del servidor.
- `seguridad.md` dice cuánto se conservan los registros (ver «Para revisar» 2).

## Contrato
```yaml
- GET /api/admin/audit/events
  consulta: + desde=AAAA-MM-DD, hasta=AAAA-MM-DD, entrada=<ID>, direccion=<ip>, canal=<cualquiera de los registrados>
- GET /api/admin/audit/export?formato=jsonl|csv&…     # jsonl por omisión, como hoy
- GET /api/admin/audit/operations                     # nuevo: cada operación con su nombre legible
- GET /api/admin/audit/verify                         # sigue siendo GET (es una lectura)
  respuesta: { ok, records, brokenAt?, saltadas, con_clave_desde?, anclas }   # + los dos campos nuevos
- registro nuevo: { …, address?, hash }               # `hash` pasa a ser el HMAC; `v: 2` marca los registros con clave
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/audit.test.ts` sale 0: cambiar un registro y recalcular los SHA-256 siguientes se
   detecta; cortar los últimos 10 registros después de un ancla se detecta; una última línea ilegible da cadena rota;
   el archivo de anclas no se lee como un mes.
2. `[mecanico]` la misma prueba: los registros anteriores a la clave siguen pasando; la comprobación informa desde
   cuál rige.
3. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: el filtro por entrada trae registros de dos meses
   distintos; el de fechas y el de dirección reducen el total; un pedido HTTP deja su dirección; exportar en CSV
   respeta los filtros y queda registrado; listar usuarios queda registrado.
4. `[mecanico]` `node --test test/web.test.ts` sale 0: el filtro de canal ofrece todos los canales que el servidor
   registra y el de operación sus nombres legibles (la prueba los lee del servidor).
5. `[mecanico]` `npm run check` sale 0.
6. `[manual]` revisión de seguridad antes de cerrarla (`toca_auth`).

## Alcance
- Dirección de origen, filtros, detalle, enlaces cruzados, exportación en CSV, cadena con clave, anclas, lecturas
  sensibles, `seguridad.md`, docs/04, guía 2.

## Fuera de alcance
- Enviar la auditoría a un sistema externo (syslog, SIEM): cuando TI lo ofrezca.
- Registrar **todas** las lecturas (cada búsqueda de cada agente): el uso se cuenta en SC-2026-034, sin detalle por
  consulta.
- Reescribir los registros viejos con la clave, o ponerles la dirección.
- Borrar los meses que pasen el plazo de conservación: el primero vencería en 2028 (ver «Para revisar» 2).

## Para revisar
Firmada el 2026-12-14 («si»): se implementa con las recomendaciones de abajo, ya volcadas en «Comportamiento
esperado» y en el contrato. Queda en la rama `etapa-7`.

1. La clave del HMAC sale de `clave.key`, que está en la misma carpeta que la auditoría: protege de una edición
   suelta del archivo, no de quien controla toda la carpeta. **Recomendación**: aceptarlo junto con el ancla en el
   respaldo, que queda fuera de la máquina cuando TI dé la carpeta compartida (y cuyo manifiesto ya va firmado con
   la clave del respaldo).
2. Con esta spec la auditoría guarda la dirección de cada pedido, por tiempo indefinido. **Recomendación**: 24 meses,
   anotado en `seguridad.md`; el borrado de los meses viejos se hace cuando haga falta (2028), no ahora.
3. ¿Cómo se marca un registro con clave? **Recomendación**: mantener el campo `hash` (lo usan la tabla, la cabeza
   que guarda el respaldo y la continuación de la cadena) y agregar `v: 2`, en vez de un campo `mac` nuevo.
4. ¿Qué lecturas se agregan? **Recomendación**: solo las tres que faltan (usuarios, credenciales, configuración):
   la exportación, la descarga de documentos y la del kit ya se registran.
5. Horas: de 12 a 14, por guardar la dirección en cada pedido (no existía) y la lista de 109 operaciones con su
   nombre legible.

## Trazas
- Revisión crítica del 2026-11-27 (frente del panel, hallazgo 9; frente de seguridad, M5).
- ADR-005 (autoría y procedencia), ADR-012 (modelo de confianza), `seguridad.md`.
- Implementada el 2026-12-14 en `etapa-7` (`8a2b673` servidor, `ff1ff79` panel, `c9ca76d` seguridad.md, docs/04 y guía 2, `be7328b` pruebas). Precisiones respecto del texto firmado:
  1. **La dirección ya se guardaba en los ingresos, en OAuth y en los tokens rechazados**: lo nuevo es cada pedido
     HTTP del panel, la API y el MCP. El contexto del pedido la lleva y `trackOperation` la anota; el MCP por HTTP
     ahora abre ese contexto, así que las herramientas de un mismo pedido comparten su referencia, como en el panel.
     Se guarda como llega (`::ffff:10.0.0.5` incluido) y el filtro trata las dos formas como la misma.
  2. **El canal sigue siendo `client` en la consulta** (el contrato decía `canal`); los filtros nuevos van como los
     nombra el panel: `entrada`, `direccion`, `desde`, `hasta`, y `formato` en la exportación. Los días son los
     locales del servidor, los dos incluidos, y se buscan en los meses UTC que pueden tenerlos (uno de margen a cada
     lado). La entrada también sirve para un usuario (`USR-<usuario>`): eso abre «Ver en la auditoría» desde su ficha.
  3. **`kb serve` crea `clave.key` al arrancar** si no existe, para que la cadena tenga clave desde su primer
     registro; la auditoría nunca la crea: una carpeta sin clave escribe como antes. La CLI escribe con la misma clave
     cuando la carpeta la tiene, y el respaldo comprueba la cadena con la que viaja en `config/`.
  4. **Las reglas de la comprobación**: después de un registro con clave, uno sin ella rompe la cadena; un registro con
     clave, o un ancla, sin `clave.key` para comprobarlos, también; un ancla con la firma mal, también; y una cadena
     con menos registros que un ancla («le cortaron el final»). Cada ancla se compara al llegar a su cuenta de
     registros. La respuesta agrega `motivo` (no estaba en el contrato) para decir por qué se rompe. Lo cortado
     después de la última ancla, o el archivo de anclas borrado entero, no se detecta en la máquina (lo aceptado en
     «Para revisar» 1): el respaldo lleva la copia.
  5. **Una última línea ilegible rompe la cadena hasta el próximo registro**, que la deja en el medio; el servidor
     deja de informarla sola, sin reiniciar. Un respaldo hecho en ese momento se hace igual, y su manifiesto dice
     que la cadena está rota en esa línea. Las pruebas de las líneas cortadas cambiaron en consecuencia.
  6. **El ancla** se escribe al arrancar y se mira cada hora: una por día local, ninguna sin registros o sin clave.
     Va en `auditoria/anclas.jsonl`, que la comprobación, los meses y la cabeza de la cadena dejan afuera (antes
     leían todo `.jsonl` de la carpeta: el ancla se habría leído como un mes).
  7. **Las operaciones con su nombre**: 130 operaciones y 9 canales en `src/service/audit-catalog.ts`. Una prueba
     lee el código y exige que toda operación y todo canal que escriben en la auditoría estén ahí, y que el catálogo
     no nombre lo que no existe. El panel toma los nombres del servidor (`GET /audit/operations`); una operación que
     no tiene nombre se muestra por el suyo.
  8. **El CSV**: coma, fin de línea CRLF y BOM UTF-8; una fila de títulos (`fecha`, `usuario`, `rol`, `canal`,
     `direccion`, `operacion`, `descripcion`, `entradas`, `resultado`, `codigo`, `commit`, `referencia`,
     `confirmada`, `veredicto`, `cantidades`, `cambios`, `huella`) y una por registro. Una celda que empieza con
     `=`, `+`, `-`, `@` o un tabulador empieza con un apóstrofo, para que una planilla no la corra como fórmula.
  9. **Las tres lecturas sensibles** (`listar_usuarios`, `ver_credenciales_gitlab`, `ver_configuracion`) pasan a
     registrarse siempre. Grafos pide las credenciales en cada visita del administrador: cada visita deja su línea.
  10. **El detalle de un registro** enlaza las entradas y al usuario; el commit se muestra completo, porque el panel
      no tiene una página por commit (el historial de cada entrada enlazada lo muestra). «Exportar el tramo
      afectado» baja, sin filtros, el mes donde se rompe la cadena.
  11. **Lo que prueban las pruebas y lo que no**: la cadena, las anclas, los filtros, el CSV, la dirección por el
      panel y por el MCP, las lecturas sensibles y la lista de operaciones tienen prueba propia; la página (el detalle,
      los botones de exportar y «Ver en la auditoría») se revisa a mano junto con la revisión de seguridad.
- Verificación (criterios 1 a 5): mutaciones **49/49** de `herramientas/mutaciones-sc032.json` sobre `be7328b`, con
  el árbol igual que antes. Tipos y lint en 0. **Batería 738/738** archivo por archivo: 737 sobre `be7328b`; la que
  faltaba, la del respaldo programado de SC-2026-025 en `admin-api.test.ts`, leía el mes más viejo de la auditoría y
  la prueba de esta spec agrega una línea del mes pasado: lee el de su reloj desde `233340e`, sobre el que
  `admin-api.test.ts` pasó 26/26. Antes, `c19b1c3` arregló una prueba de cuentas que vencía con la fecha real (el
  token de alta dura 30 días desde el reloj de la prueba). Falta el criterio 6 (revisión de seguridad, con la página
  a mano) y el paso a `main`, que espera a SC-2026-017 en la red.

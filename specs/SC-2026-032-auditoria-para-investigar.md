---
id: SC-2026-032-auditoria-para-investigar
tipo: cambio
clase: funcion
estado: lista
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

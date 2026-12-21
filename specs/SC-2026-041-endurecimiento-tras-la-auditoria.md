---
id: SC-2026-041-endurecimiento-tras-la-auditoria
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-21
actualizada: 2026-12-21
programa: Etapa 8 — pedido del 21/12 (auditoría contra WEB-ENG-STD-001)
paso: A (permisos y datos) y B (servidor); cada uno con su commit y su batería
horas: 36
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/knowledge/sensitivity.ts, src/service/entries.ts, src/service/context.ts   # A1, A4
  - kb-mcp/src/mcp/tools.ts, src/mcp/schemas.ts                                            # A2, A4
  - kb-mcp/src/service/audit-trail.ts, backups.ts, server-admin.ts, repairs.ts, users.ts, accounts.ts   # A3, A6
  - kb-mcp/src/access/mysql-accounts.ts, attempts.ts, mysql-oauth.ts                       # A5
  - kb-mcp/src/knowledge/secrets.ts                                                        # B1
  - kb-mcp/src/http/app.ts, middleware.ts, admin/static.ts, lifecycle.ts                   # B2, B3, B4, B8, B9
  - kb-mcp/src/vault/git.ts, src/vault/search-index.ts                                     # B3, B5
  - kb-mcp/src/service/health.ts, src/access/users.ts                                      # B4
  - kb-mcp/src/knowledge/repo-url.ts, src/graph/credentials.ts                             # B6
  - kb-mcp/package.json, package-lock.json                                                 # B7
  - kb-mcp/docs/02-diseno/seguridad.md, contratos-mcp.md, docs/05-guias/*
cumplimiento:
  datos_personales: true        # la retención de intentos de ingreso (usuario tecleado y dirección)
  datos_pago: false
  toca_auth: true               # permisos por propiedad, herramientas del MCP, alcance del administrador
  toca_multitenencia: true      # aislamiento por proyecto en las lecturas por ID
requiere_aprobacion_humana: true
---

# SC-2026-041 — Endurecimiento tras la auditoría contra WEB-ENG-STD-001

## Problema
La auditoría del 2026-12-21 (`cumplimiento-WEB-ENG-STD-001.md`) no encontró nada crítico, pero sí un hallazgo alto de
código y una docena de medios y bajos que se arreglan con código. El alto: quien registra puede quitarle la restricción a
una entrada sin revisión. Los demás dejan al servidor más fácil de detener o de leer de lo que su diseño promete.

## Evidencia (verificada sobre `main` = `e3398b3`; «revisor» = citada por la revisión y no releída por Claude)
- **A1 (H-03, reproducido).** `src/knowledge/sensitivity.ts:37-45`: `classifyChange` mira la confidencialidad y las banderas
  solo en la nota resultante. `src/service/entries.ts:1018-1022`: `set_field` rechaza los campos protegidos y los que
  gestiona el servidor; `confidencialidad` y las cuatro banderas no están en ninguna de las dos listas. En un vault de
  prueba, un contribuidor pasó una entrada de `restringida` con `datos_personales` a `interna` con un `update_entry`.
- **A2 (H-05).** `src/mcp/tools.ts:246-270`: un administrador recibe por MCP `audit_vault` y `restore_version`, con un
  token personal de hasta 365 días y sin segundo factor.
- **A3 (H-07).** Exigen solo `requireRole(actor, 'admin')`: `src/service/audit-trail.ts:48,56,64,119,173`,
  `backups.ts:103,235,340`, `server-admin.ts:51,72,87`. Solo `server-config.ts:210-214` exige administrador de todos
  los proyectos. La lista y la ficha de usuarios (`users.ts:189,198`) no miran el alcance.
- **A4 (H-16, reproducido).** Por un ID de otro proyecto el servidor responde `FORBIDDEN: Sin acceso al proyecto ERP`, y
  por uno inexistente `NOT_FOUND`. `get_entry` devuelve `links` sin filtrar por proyecto (revisor:
  `src/service/entries.ts:372-390`). `entryId` (`src/mcp/schemas.ts:17`) no valida formato.
- **A5 (H-09, revisor).** `src/access/mysql-accounts.ts:172-181` y `attempts.ts:71-73`: cada intento de ingreso guarda lo
  tecleado como usuario y la dirección; ninguna sentencia borra `intento_acceso`, los tokens vencidos ni los
  restablecimientos usados.
- **A6 (H-19, revisor).** `src/service/users.ts:305-337`: la línea de auditoría de `editar_usuario` no lleva el rol ni los
  proyectos de antes y después. Un enlace de restablecimiento con segundo factor sobre un administrador no deja aviso.
- **B1 (H-06, medido).** `src/knowledge/secrets.ts:9-10`: los patrones `jwt` y `url_con_credenciales` crecen con el
  cuadrado del largo de la línea: 80.000 caracteres tardan de 5 a 8 s en el hilo del servidor; un texto normal de 200 KB,
  11 ms.
- **B2 (H-15, comprobado con `curl`).** Toda respuesta trae `X-Powered-By: Express`; un `Host` no permitido responde 403
  sin `X-Content-Type-Options`; fuera de `/api` el 404 es la página de Express.
- **B3 (H-18).** `src/vault/git.ts:85-89`: `execFile` sin `timeout`. Un `git` colgado retiene el candado de escritura hasta
  reiniciar. El servidor HTTP usa los plazos por omisión de Node y el `fetch` del panel no tiene plazo (revisor:
  `web/core/api.js:114`).
- **B4 (H-23, revisor).** `/healthz` lee estado en memoria (`src/service/health.ts:213-230`): puede responder `ok` con
  MySQL caído y los ingresos fallando.
- **B5 (H-24).** `src/vault/search-index.ts:290-296`: la búsqueda arma el fragmento de todas las coincidencias antes de
  paginar. Revisor: cada `upsert` reenlaza todo el índice (`:136-141,185-194`); importar un mapa de 933 tablas congela el
  servidor unos 15 s.
- **B6 (H-17).** `src/knowledge/repo-url.ts:11-27` valida la forma de la dirección, no su servidor ni los segmentos `..`.
- **B7 (H-10, revisor).** `npm audit --omit=dev`: 2 avisos moderados (`hono`, por el SDK de MCP 2.4.0; hay 2.6.0). El
  repositorio no tiene un comando para repetir la revisión.
- **B8 (H-22, medido).** Ninguna respuesta va comprimida.
- **B9 (H-26, revisor).** El servidor no registra cuánto tarda cada pedido.

## Comportamiento esperado
**Paso A — permisos y datos**
- **A1.** `confidencialidad` y las banderas de cumplimiento cambian solo con una propuesta `marcar_restringida` aprobada.
  Un `set_field` sobre ellas (por MCP o por el panel) responde `SENSITIVE_CHANGE` con la sugerencia de proponerlo; una
  propuesta `cambiar_campos` que las incluya se rechaza al crearla.
- **A2.** `restore_version` y `audit_vault` dejan de existir en el MCP, para todos los roles (decisión 7 del 21/12).
  Restaurar una versión y el informe de Salud siguen en el panel, con su segundo factor.
- **A3.** Auditoría, respaldos, reinicio, secretos de arranque y reparaciones de Salud exigen un administrador de todos
  los proyectos; a uno limitado le responden 403. La lista de usuarios muestra a un administrador limitado solo los
  usuarios dentro de su alcance, y la ficha, el estado y el desbloqueo de otro responden 403.
- **A4.** Toda operación por ID sobre una entrada de un proyecto que el usuario no tiene responde lo mismo que si no
  existiera (`NOT_FOUND`, mismo texto). `get_entry` devuelve en `links` solo entradas de proyectos que el usuario ve. Un
  ID con otra forma que la de los IDs del vault se rechaza al validar la entrada.
- **A5.** Una vez por día el servidor borra los intentos de ingreso de más de 90 días, los tokens de sesión y de OAuth
  vencidos o revocados hace más de 90 días (nunca un token personal vigente) y los restablecimientos usados o vencidos
  hace más de 30. Lo tecleado como usuario que no es una cuenta se guarda como una huella, no como texto: el bloqueo por
  intentos sigue igual.
- **A6.** La auditoría de `editar_usuario` trae el rol y los proyectos de antes y de después. Emitir un enlace que
  restablece el segundo factor de un administrador deja un aviso en Inicio para los demás administradores.

**Paso B — servidor**
- **B1.** El detector de secretos tarda en proporción al largo: detecta lo mismo que hoy, y una línea de 200 KB armada a
  propósito se examina en menos de 250 ms.
- **B2.** Ninguna respuesta lleva `X-Powered-By`. Los rechazos por `Host` u `Origin` llevan las cabeceras comunes. Una ruta
  que no existe responde el 404 en JSON del servidor, sin nombrar a Express.
- **B3.** Una llamada a `git` del vault que pasa su plazo (60 s) se corta: el pedido falla con un error claro, el candado
  se libera y Salud lo muestra. El servidor HTTP fija sus plazos a propósito. El panel deja de esperar un pedido a los
  30 s y lo dice.
- **B4.** El servidor comprueba la base de cuentas cada 60 s en segundo plano. Con la base caída, `/healthz` responde 503
  con el problema `base_de_cuentas`, y vuelve solo a 200 cuando responde.
- **B5.** La búsqueda arma el fragmento solo de los resultados que devuelve. Cargar muchas notas de una vez (importar el
  mapa) enlaza el índice una sola vez.
- **B6.** Una dirección de repositorio con segmentos `.` o `..`, o con `//` en la ruta, se rechaza. El constructor habla
  solo con los servidores de `graphs.allowedRepoHosts`; sin esa clave, con los de las credenciales cargadas.
- **B7.** El SDK de MCP, `mysql2` y `preact` pasan a su última versión menor. `npm run audit` (producción) no informa
  avisos altos ni críticos; `npm run sbom` escribe el inventario. Las guías instalan con `npm ci --omit=dev`.
- **B8.** Las respuestas de texto de más de 1 KB van comprimidas (br o gzip) cuando el cliente lo acepta, con
  `Vary: Accept-Encoding`. `/mcp` y `/grafos/mcp` no se comprimen.
- **B9.** Cada pedido deja una línea en el registro del servidor: método, ruta sin parámetros, estado, milisegundos y
  `request_id`. Nunca el cuerpo, la consulta ni una cabecera.

## Contrato
```yaml
- MCP: quita restore_version y audit_vault                       # A2
- update_entry / PATCH /api/admin/entries/:id:
    set_field confidencialidad | datos_personales | datos_pago | toca_autenticacion | toca_multitenencia
      → SENSITIVE_CHANGE (sugerencia: proponer marcar_restringida)    # A1
- get_entry, get_related, get_change_history, validate_entry, report_entry, update_entry, propose_change:
    ID de un proyecto sin acceso → NOT_FOUND (como uno inexistente)   # A4
- GET /api/admin/audit/*, /backups*, POST /server/restart, PUT /server/secrets/*, POST /health/repairs:
    administrador limitado → 403 FORBIDDEN                            # A3
- GET /healthz: 503 { ok: false, problemas: ['base_de_cuentas', …] } con la base caída   # B4
- kb.config.json: graphs.allowedRepoHosts (lista, caliente), auth.retentionDays (30 a 730, por omisión 90, caliente)
- package.json: scripts audit y sbom
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/proposals.test.ts test/entries.test.ts` sale 0: un contribuidor que baja la
   confidencialidad o una bandera recibe `SENSITIVE_CHANGE` y la nota no cambia; la propuesta aprobada sí la cambia.
2. `[mecanico]` `node --test test/http.test.ts test/oauth-http.test.ts test/kit.test.ts` sale 0: ningún rol lista ni
   ejecuta `restore_version` ni `audit_vault`.
3. `[mecanico]` `node --test test/administration.test.ts test/admin-api.test.ts` sale 0: un administrador de `['ERP']`
   recibe 403 en auditoría, respaldos, reinicio, secretos y reparaciones, y no ve usuarios de otro proyecto.
4. `[mecanico]` `node --test test/service.test.ts test/mcp-tools.test.ts` sale 0: una prueba recorre cada herramienta del
   MCP y cada ruta por ID con un usuario de otro proyecto, y todas responden como a un ID inexistente; `links` no trae
   IDs ajenos.
5. `[mecanico]` `node --test test/mysql-accounts.test.ts test/accounts.test.ts` sale 0 (con `KB_TEST_MYSQL`): la purga
   borra lo viejo, conserva lo reciente y el bloqueo por intentos no cambia; un nombre que no es cuenta no queda en texto.
6. `[mecanico]` `node --test test/users.test.ts` sale 0: la auditoría de `editar_usuario` trae antes y después; el enlace
   sobre un administrador deja el aviso.
7. `[mecanico]` `node --test test/knowledge.test.ts` sale 0: 200 KB de `a.` y de `-eyJ` en menos de 250 ms cada uno, y
   las detecciones de hoy siguen.
8. `[mecanico]` `node --test test/http.test.ts test/health.test.ts test/git.test.ts test/search-index.test.ts` sale 0:
   sin `X-Powered-By` en 200, 401, 403 y 404; un `git` que no responde devuelve error y libera el candado; `/healthz` da
   503 con la base caída; el fragmento se arma solo para la página; la compresión respeta `Accept-Encoding`.
9. `[mecanico]` `npm run audit` sale 0 y `npm run check` sale 0.
10. `[manual]` revisión de seguridad corta del cambio, antes de pasar a `main` (toca la autenticación).
11. `[manual]` en el servidor real: `curl` no muestra `X-Powered-By`; el Claude Code del administrador ya no lista las
    dos herramientas; Sistema → Servidor muestra el registro con la duración de los pedidos.

## Alcance
- Lo de «Comportamiento esperado»; `docs/02-diseno/seguridad.md`, `contratos-mcp.md`, las guías 1 y 2 con sus PDF.

## Fuera de alcance
- Lo operativo (respaldos fuera de la PC, certificado, supervisor): no es código.
- TLS hacia MySQL (H-08), el MCP sin TLS fuera de esta PC (H-20) y los documentos con contenido activo (H-12): van como
  excepción en SC-2026-047.
- Empaquetar y minificar el panel (H-22): va en SC-2026-042, que agrega el paso de compilación.
- Las mejoras menores de rendimiento de H-28 (auditoría por páginas, descarga sin copia): a `mejoras-pendientes.md`.

## Para revisar
Firmada el 2026-12-21 («sí, firmo la 041 con las cinco»): se implementa con las recomendaciones de abajo, en la rama
`etapa-7`; pasa a `main` con el OK del usuario, después de la revisión de seguridad corta (criterio 10).

1. **A3**: ¿administrador limitado sin operaciones de servidor (lo de arriba), o prohibir los administradores limitados?
   **Recomendación**: lo de arriba; conserva la figura del administrador de un proyecto.
2. **A4**: responder `NOT_FOUND` también en las escrituras quita el mensaje «pida acceso al proyecto X» cuando se escribe
   por ID. **Recomendación**: sí; el mensaje sigue cuando el pedido nombra el proyecto.
3. **A5**: ¿90 días para los intentos de ingreso? **Recomendación**: 90, configurable. La auditoría del servidor no se
   toca: sigue sin borrarse (24 meses declarados en `seguridad.md`).
4. **B6**: sin `graphs.allowedRepoHosts`, ¿los servidores de las credenciales cargadas? **Recomendación**: sí; hoy es un
   solo GitLab y no hay que configurar nada.
5. **Orden**: ¿paso A primero? **Recomendación**: sí; tiene el hallazgo alto.

## Trazas
- 2026-12-21: borrador. Origen: `cumplimiento-WEB-ENG-STD-001.md`, hallazgos H-03, H-05, H-06, H-07, H-09, H-10, H-15 a
  H-19, H-22 (la compresión), H-23, H-24 y H-26. Decisión 7 del usuario ese día: las dos herramientas salen del MCP.
- 2026-12-21: firmada con las cinco recomendaciones; pasa a `lista`.

---
id: SC-2026-031-salud-que-arregla
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-14
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E17
horas: 14
depende_de: [SC-2026-016]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/health.ts           # informe guardado y rehecho en segundo plano; problemas del servidor
  - kb-mcp/src/service/repairs.ts          # nuevo: una reparación por tipo de hallazgo
  - kb-mcp/src/vault/git.ts                # liberar el vault
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/src/http/lifecycle.ts           # el informe se rehace solo
  - kb-mcp/web/pages/HealthPage.js
  - kb-mcp/web/components/organisms/HealthReport.js
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true  # agrega escritura directa sobre notas que no cargan y sobre el git del vault
---

# SC-2026-031 — Salud arregla lo que encuentra, incluye al servidor y deja de recalcularse en cada visita

## Problema
Salud tiene un solo botón, «Revisar de nuevo»: cada problema que lista se arregla tocando archivos en el servidor.
Los problemas del servidor (vault bloqueado, sincronización fallida, cadena de auditoría rota, certificado por
vencer, respaldo atrasado) no aparecen ahí, así que Salud puede decir «sin problemas» con el servidor roto. Y cada
visita a Inicio vuelve a validar todas las notas y a calcular la suma de cada adjunto.

## Evidencia (verificada contra el código el 2026-11-27 y de nuevo contra `etapa-7` = `e15acfb` el 2026-12-11)
- `web/pages/HealthPage.js:13-22`: la única acción es «Revisar de nuevo»; `web/routes.js:69`: Salud es del
  administrador.
- `web/pages/DashboardPage.js:48` y `src/service/health.ts:263-304`: Inicio pide `/health`, que valida todas las notas
  y calcula el SHA-256 de cada adjunto (hasta 50 MB cada uno) en cada visita.
- `web/app.js:99-117` y `src/service/health.ts:237`: `/status`, que corre `git status`, se pide cada minuto y en cada
  cambio de página.
- `src/service/health.ts:177-209`: los problemas y avisos del servidor (vault bloqueado, sincronización fallida,
  auditoría rota, certificado desde SC-2026-024, respaldo desde SC-2026-025, grafos sin enviar) viven en `status()` y
  se ven en Inicio; Salud no los muestra.
- `src/vault/git.ts:120-155`: un vault bloqueado es un merge o un rebase a medias, un `index.lock` de un git que se
  cortó, o una carpeta que git considera de otro usuario; `docs/05-guias/01-instalacion-servidor.md:552` y
  `docs/03-guia-instalacion-y-pruebas.md:480` mandan a la consola (`git merge --abort`, borrar el lock,
  `safe.directory`).
- `src/service/sync.ts:167-240` y `src/config.ts:103`: las ediciones hechas en Obsidian se confirman solas a los 20
  segundos de quietud, sin validarlas; solo quedan sin confirmar si git falla.

## Comportamiento esperado
- El informe de salud se guarda: se rehace cuando cambia el commit del vault y, como mucho, cada 10 minutos, en
  segundo plano. La suma de un adjunto se recalcula solo si cambió su tamaño o su fecha. Inicio, Salud y
  `audit_vault` por MCP leen el último informe y dicen de cuándo es; «Revisar de nuevo» lo rehace al momento. El
  estado del servidor (`/status`) se guarda 30 segundos.
- Salud muestra también los **problemas y avisos del servidor**: vault bloqueado, sincronización fallida, cadena de
  auditoría rota, certificado que vence en 30 días o menos, respaldo atrasado o sin probar, grafos que el constructor
  dejó de enviar.
- Cada hallazgo tiene su acción en la misma pantalla:
  - **Nota que no carga**: abre su texto crudo con el error; al guardar se valida antes de escribir (sesión
    confirmada). Es la única escritura del panel sin formulario, y solo para notas que no cargan.
  - **ID repetido**: muestra las dos notas y se elige cuál conserva el ID; la otra recibe uno nuevo. Los enlaces que
    ya existían quedan en la que conserva el ID: no dicen a cuál de las dos apuntaban.
  - **Adjunto sin ficha**: «Registrarlo como documento» crea la ficha junto al archivo, con el mismo control de formato
    y de secretos que una subida; «Quitar el archivo» lo saca (queda en el historial).
  - **Documento sin archivo**: «Subir el archivo», que solo se acepta si su suma es la de la ficha, o «Archivar la
    ficha», reversible.
  - **Documento modificado fuera del panel**: «Aceptarlo como versión nueva», con el control de secretos, o «Volver
    al archivo registrado», tomado del historial.
  - **Enlace roto**: lleva a la entrada que lo tiene.
  - **Vault bloqueado**: «Liberar» comprueba que no haya un git en marcha, aborta el merge o el rebase pendiente o
    quita el bloqueo huérfano, y vuelve a sincronizar (sesión confirmada). Una carpeta que git considera de otra
    cuenta no se libera desde el servidor: Salud muestra el comando `safe.directory`.
- Cada reparación queda en la auditoría y en el historial del vault con quién la hizo.
- Salud y sus reparaciones siguen siendo del administrador.

## Contrato
```yaml
- GET  /api/admin/health                 # administrador; + `calculado_en`, `servidor: { problemas, avisos, vault? }`
- POST /api/admin/health/refresh         # administrador: rehace el informe
- GET  /api/admin/health/notes?ruta=     # administrador: el texto crudo de una nota que no carga, con su error
- POST /api/admin/health/repairs         # administrador (+ sesión confirmada en las marcadas)
  cuerpo: uno de
    { tipo: nota_que_no_carga, ruta, contenido }                 # sesión confirmada
    { tipo: id_repetido, conserva: ruta, otra: ruta }
    { tipo: adjunto_sin_ficha, ruta, accion: registrar|quitar }
    { tipo: documento_sin_archivo, id, accion: archivar }
    { tipo: documento_modificado, id, accion: aceptar|volver }
    { tipo: vault_bloqueado }                                    # sesión confirmada
  respuesta: { commit?, detalle }
- POST /api/admin/health/repairs/documents/:id/archivo   # el archivo que falta, como cuerpo (solo con su suma)
- errores: [409 GIT_RUNNING, 400 la nota sigue sin validar (con el error), 409 FINDING_GONE: el hallazgo ya no existe]
- auditoría: `reparar_salud` { tipo, ruta | id }
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/health.test.ts` sale 0: dos pedidos seguidos de `/health` calculan una sola vez;
   tras un commit en el vault el informe se rehace; un adjunto sin cambios no se vuelve a leer (un espía cuenta las
   lecturas).
2. `[mecanico]` `node --test test/repairs.test.ts` sale 0: cada reparación deja el hallazgo en cero y un commit con su
   autor; una nota que sigue inválida no se escribe; «Liberar» con un git en marcha responde 409.
3. `[mecanico]` `node --test test/web.test.ts` sale 0: Salud muestra un vault bloqueado y un certificado por vencer;
   cada tipo de hallazgo tiene su botón.
4. `[manual]` en el servidor real: Inicio abre sin recalcular la auditoría (el registro lo muestra) y el aviso del
   certificado aparece en Salud con su fecha.
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- Informe guardado y en segundo plano, problemas del servidor en Salud, reparaciones, guías 1 y 2 y docs/03 (dejan
  de mandar a la consola para estos casos), docs/04.

## Fuera de alcance
- Editar el texto crudo de una nota que **sí** carga: para eso están los formularios.
- Descartar ediciones hechas en Obsidian: se confirman solas a los 20 segundos; una equivocada se deshace con
  «Volver a esta versión» de su entrada.
- Reparar una cadena de auditoría rota: se informa dónde se corta y se conserva; no se reescribe (SC-2026-032).
- Marcar la carpeta del vault como segura para git (`safe.directory`): pide permisos de administrador de Windows.
- Tocar `_Sistema\` (plantillas y políticas) desde el panel.

## Para revisar
Firmada el 2026-12-11 («si»): se implementa con las recomendaciones de abajo, ya volcadas en «Comportamiento
esperado» y en el contrato. Queda en la rama `etapa-7`.

1. Editar el texto crudo de una nota es la única escritura del panel que no pasa por un formulario.
   **Recomendación**: solo para notas que no cargan, validando antes de escribir y con la sesión confirmada.
2. ¿«Descartar» ediciones hechas en Obsidian? **Recomendación**: no; se confirman solas a los 20 segundos sin validar
   y solo quedan pendientes con el vault bloqueado, que se arregla con «Liberar».
3. ¿Se actualizan los enlaces al cambiar un ID repetido? **Recomendación**: no; los enlaces quedan en la nota que
   conserva el ID.
4. ¿Qué se hace con los documentos? **Recomendación**: registrar o quitar el adjunto sin ficha; subir el archivo que
   falta (solo con su suma) o archivar la ficha; aceptar el modificado como versión nueva o volver al registrado.
5. ¿Salud para el revisor? **Recomendación**: no; Salud y sus reparaciones siguen siendo del administrador.
6. Horas: de 16 a 14, sin «Descartar» ni la actualización de enlaces.

## Trazas
- Revisión crítica del 2026-11-27 (frente del panel: «Salud no arregla nada», «Inicio audita todo el vault en cada
  carga»; inventario consola ↔ panel, filas 52, 54, 60 y 66).
- ADR-001, ADR-015; guía 1 §problemas frecuentes.
- Implementada el 2026-12-11 en `etapa-7` (`1646292` servidor, `56cd5d6` panel, `f119c70` docs/04, docs/03 y guías 1
  y 2, `c92fc21` y `ba48e00` pruebas, `4e0df1b` arreglo, `c338d12` prueba). Precisiones respecto del texto firmado:
  1. **El informe se guarda en la memoria del servidor**, no en disco: el servidor mira cada minuto si cambió el
     commit del vault o pasaron 10 minutos, y lo rehace en segundo plano; después de arrancar, el primero se hace en
     ese primer minuto (o con la primera visita). Dos pedidos a la vez comparten un solo cálculo.
  2. **`audit_vault` por MCP y `kb validar` siguen calculando al momento**: son la revisión a pedido, y quien la pide
     después de arreglar algo espera ver el vault de ahora. Solo Inicio y Salud leen el informe guardado.
     `audit_vault` aprovecha las sumas de los adjuntos que no cambiaron de tamaño ni de fecha.
  3. **Lo que `/status` guarda de `git status` vale 30 segundos y solo para su commit**: después de sincronizar,
     escribir o reparar se vuelve a mirar. La primera pasada de la batería lo encontró (sincronizar a pedido seguía
     mostrando una edición ya confirmada) y lo arregló `4e0df1b`.
  4. **El ID repetido se cambia solo en los registros que llevan la fecha en su ID**: un proyecto, un módulo o una
     tabla se nombran por su código y su copia se corrige a mano en el vault (400 con el motivo). La copia toma el
     nombre de archivo que da su ID nuevo, y el índice se vuelve a leer entero, como al arrancar.
  5. **Documentos**: registrar un adjunto sin ficha es el mismo registro que una subida, con el archivo donde está, y
     solo dentro de la carpeta `doc/` de un proyecto o un módulo. «Subir el archivo» con otra suma responde 400 y
     manda a «Nueva versión» del documento. «Aceptarlo como versión nueva» pide que la versión de la ficha sea un
     número (si no, 400: subirlo desde el documento). «Volver al registrado» lo busca en las últimas 100 versiones; si
     no está, 409 `ATTACHMENT_NOT_IN_HISTORY`. Un documento archivado u obsoleto ya no cuenta como sin archivo ni
     como modificado.
  6. **«Liberar»** se ofrece solo para un merge, un rebase o un bloqueo huérfano (`servidor.vault.liberable`); la
     carpeta de otra cuenta responde 400 con el comando. Después de liberar se vuelve a mirar el vault y se confirman
     las ediciones que esperaban; si el vault sigue sin admitir escrituras, la respuesta lo dice sin fallar.
  7. **Una nota que sigue sin cargar** responde 400 `VALIDATION_FAILED` con `problemas`; una que carga pero con el ID
     de otra nota, 400. Abrir el texto crudo es una lectura y, como las demás, no va a la auditoría.
  8. **La auditoría** `reparar_salud` lleva el tipo de hallazgo en `counts` y los IDs tocados; el commit lleva
     `KB-Operation: reparar-salud` y el autor de quien reparó.
  9. **Lo que prueban las pruebas y lo que no**: el informe, cada reparación, «Liberar», los permisos y la sesión
     confirmada tienen prueba propia (`health.test.ts`, `repairs.test.ts`, `web.test.ts`); el editor del texto crudo
     y el reintento con el código del segundo factor en el panel quedan para el criterio 4, manual.
- Verificación (criterios 1, 2, 3 y 5): mutaciones **40/40**: 38/38 de `herramientas/mutaciones-sc031.json` sobre
  `ba48e00` (antes, la prueba de «Liberar» se hizo independiente para que su fila contara sola) y 2/2 de
  `mutaciones-sc031-dos.json` sobre `c338d12` (lo que `/status` guarda vale solo para su commit). Tipos y lint en 0.
  **Batería 728/728** sobre `c338d12`, archivo por archivo: la primera pasada, sobre `ba48e00`, encontró lo de la
  precisión 3; en la segunda fallaron solo las pruebas de MySQL un día en que la base de pruebas no respondía (pasaron
  al repetirlas el 2026-12-14) y una de `health.test.ts` que editaba antes de que vencieran los 30 segundos
  (`c338d12`). Falta el criterio 4 (manual, en el servidor real, con
  esta spec en `main`) y el paso a `main`, que espera a SC-2026-017 en la red.

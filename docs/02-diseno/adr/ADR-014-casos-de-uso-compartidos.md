---
id: ADR-014
tipo: decision
titulo: Casos de uso compartidos por la CLI, el MCP y el panel
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-29
fecha_decision: 2026-10-29
---

# ADR-014 — Casos de uso compartidos por la CLI, el MCP y el panel

> Aprobada por el usuario el 2026-10-29 con la hoja de ruta (Fase B). Implementada en los commits
> `16b6d6e` … `97c74a3`. El panel de administración (Fase F, ADR-015) es el tercer canal sobre el
> mismo núcleo, desde `aaee9b6`.

## Contexto
ADR-006 define un núcleo hexagonal, pero el núcleo era una sola clase, `KnowledgeService`, de 1285
líneas: mezclaba lecturas, escrituras, propuestas, documentos, sincronización, auditoría y vistas de
Obsidian, y dependía de las clases concretas de git, vault, índice y auditoría. La CLI administraba
usuarios con `UserStore` directamente: sin auditoría, y la ficha del usuario solo aparecía en el
vault con su primera escritura. Los mensajes de error nombraban herramientas MCP y opciones de la
CLI. El panel de administración será un tercer canal: sin un núcleo común, duplicaría esa lógica o
se saltaría la auditoría, como la CLI.

## Decisión
1. **Un solo núcleo**: la CLI (`src/cli/`), el servidor MCP (`src/mcp/`, HTTP y stdio) y el panel
   de administración (`src/http/admin/` y `web/`) llaman a los mismos casos de uso de `src/service/`. Un canal traduce su entrada y su salida; no
   aplica reglas del vault ni escribe por su cuenta en el vault, el historial, la auditoría o
   `usuarios.json`. Si necesita una operación que no existe, se agrega como caso de uso.
2. **Casos de uso como funciones `fn(ctx, actor, input)`**, un módulo por tema: `entries.ts` (cada
   función con el nombre de su herramienta MCP), `proposals.ts`, `documents.ts`, `projects.ts`,
   `users.ts`, `health.ts`, `sync.ts` y `audit-trail.ts` (la lectura de la auditoría para el panel).
   Las reglas puras (vistas de Bases, carpetas y nombres de archivo) están en `src/knowledge/`.
3. **Fachada sin lógica sobre un contexto único**: `KnowledgeService` se conserva, con un método de
   una línea por caso de uso, para que los canales y las pruebas no cambien. Su `ServiceContext` reúne
   los puertos, el mutex de escrituras (ADR-008) y el estado servido: commit, problemas de carga y
   última sincronización. `kb serve` crea una sola instancia: las escrituras que llegan por MCP y
   por el panel, en el mismo proceso, pasan por el mismo mutex. La CLI abre la suya en otro proceso
   y el servidor sirve sus commits en la vuelta siguiente del sondeo.
4. **Puertos** (`ports.ts`): `GitPort`, `VaultPort`, `IndexPort`, `AuditPort` y `UserPort` son
   recortes (`Pick`) de los adaptadores, con solo los métodos que se usan. Una prueba puede pasar un
   objeto propio, por ejemplo un git que falla para comprobar que `WRITE_FAILED` restaura el vault.
5. **El canal identifica al usuario y arma el `Actor`; el caso de uso autoriza**: rol, proyectos
   permitidos, sensibilidad, secretos y versión se verifican en el servicio. Un canal puede además
   ocultar lo que el rol no permite (el MCP no ofrece herramientas de escritura a un lector), pero no
   reemplaza esa verificación. El `Actor` dice por qué canal llega (`client`: `http`, `stdio`, `cli`,
   `panel`) y si actúa un agente (`agent`, solo por MCP: lo que crea queda con `origen: ia`).
6. **Un `request_id` por operación** (`request-context.ts`, con `AsyncLocalStorage` de Node):
   `trackOperation` abre el contexto si el canal no lo abrió y registra en la auditoría las
   escrituras, las lecturas auditadas (descargar un documento, recargar el índice), las lecturas de
   contenido restringido y los fallos; el commit lleva el mismo id en el trailer `KB-Request-Id`. Las
   ediciones manuales se registran con `client: scheduler`, o con el canal y el `request_id` del
   administrador cuando él pide sincronizar. Un canal puede abrir el contexto antes para devolver ese
   id en su respuesta: el panel lo devuelve en la cabecera `X-Request-Id` y en sus errores.
7. **Errores con hecho y sugerencia**: `KbError` describe el hecho sin nombrar herramientas,
   parámetros ni comandos, y trae una `suggestion` de la lista `SUGGESTIONS` (`errors.ts`). El MCP y
   la CLI la convierten en una pista con su vocabulario: `HINTS` en `src/mcp/texts.ts` y
   `src/cli/texts.ts`. La API del panel la entrega en `sugerencia`, y el panel muestra un título por
   código con el mensaje del servidor como detalle.
8. **Usuarios en el mismo núcleo** (`users.ts`, solo admin): crear, editar, renovar el token y
   revocar se auditan. Al crear un usuario o cambiar su nombre o su rol se escribe su ficha
   `USR-<usuario>` en el vault; al revocarlo, la ficha se conserva con `estado: archivado` y vuelve a
   `vigente` si se lo crea de nuevo. El token no llega a la auditoría.

Quedan fuera del servicio, a propósito: `kb init` (todavía no hay vault; usa `vault-init.ts` con sus
propios puertos), la identificación en cada canal (token en HTTP, `--usuario` en stdio) y
`kb auditoria verificar`, que solo lee la cadena de auditoría.

## Consecuencias
- (+) Un caso de uso se escribe una vez y vale para los tres canales, con los mismos permisos,
  validaciones, auditoría y commit.
- (+) Lo que hace el administrador por la CLI o el panel se audita igual que lo que hace un agente, y
  la auditoría y el historial se cruzan por `request_id`.
- (+) Cambiar el texto de un canal no toca el servicio ni a los otros canales.
- (−) Agregar un caso de uso toca dos archivos: su módulo y la fachada.
- (−) Cada sugerencia nueva necesita su pista en algún canal; `test/texts.test.ts` lo exige.
- (−) El mutex es por proceso: una escritura de la CLI no espera a las del servidor; si coinciden,
  git puede rechazar una de las dos.

## Evidencia
Hoja de ruta aprobada el 2026-10-29 (Fase B). Pruebas: `test/service.test.ts` (rollback con un
`GitPort` que falla), `test/audit.test.ts` (mismo `request_id` en la auditoría y en el commit),
`test/texts.test.ts` (mensajes del servicio sin herramientas ni comandos), `test/users.test.ts` y
`test/admin-api.test.ts` (lo que hace el panel queda en la auditoría con `client: panel` y el
`request_id` de su respuesta).

## Alternativas
- **Mantener la clase única**: crecería con cada canal, y el panel tentaría a llamar a `UserStore`
  sin auditoría. Descartada.
- **Un servicio por tema con su propio estado** (`EntryService`, `UserService`…): tendrían que
  compartir el mutex y el commit servido; con dos mutex, dos escrituras llegarían a la vez al mismo
  repositorio. Descartada a favor de funciones sobre un contexto único.
- **Que cada canal use los adaptadores directamente**: duplica reglas y deja huecos en la auditoría,
  como pasaba con la CLI de usuarios. Descartada.
- **Pasar el `request_id` como parámetro**: explícito, pero cada firma y cada función auxiliar lo
  arrastran. Se eligió `AsyncLocalStorage`, que viene con Node.

---
id: ADR-005
tipo: decision
titulo: Autoría desde una identidad verificada y procedencia decidida por el servidor
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
fecha_decision: 2026-10-30
---

# ADR-005 — Autoría desde una identidad verificada y procedencia decidida por el servidor

> Propuesta el 2026-10-28. Revisada y aceptada con la hoja de ruta aprobada por el usuario el
> 2026-10-29 (Fases A y C). Implementada en `baabeaf` (origen por canal), `a238ac9` (identidad de la
> CLI), `fad5db8` (reparación de la autoría) y `c724616` (pruebas de la CLI).

## Contexto
El requerimiento (§3.4) pide distinguir contribuyente, aprobador, fecha, operación y versión
anterior, y prohíbe atribuir cambios por el nombre de un equipo, una sesión o un identificador no
autenticado. Engram no registra identidad, y las notas declaraban su procedencia solo en la prosa.

La primera versión de este ADR suponía que solo `kb-mcp` escribe en el vault. No es así: la CLI
corre en el servidor y también escribe (proyectos, módulos, documentos, usuarios). Hasta `a238ac9`
firmaba todo como `administrador`, un nombre que no estaba en `usuarios.json`, y el agente podía
declarar el `origen` de lo que creaba, por ejemplo `humano` para un texto que había generado.

## Decisión
1. **Cada canal identifica a una persona registrada en `usuarios.json`**, y el `Actor` dice por qué
   canal llega (`client`) y si actúa un agente en su nombre (`agent`):

   | Canal | Cómo se identifica | `authenticated` | `client` | `agent` |
   |---|---|---|---|---|
   | MCP por HTTP | token verificado contra su hash, vigente, de un usuario activo | sí | `http` | sí |
   | MCP por stdio (solo desarrollo) | `--usuario`, sin token | no | `stdio` | sí |
   | CLI en el servidor | `--usuario`, después `KB_USER`, después la cuenta del sistema operativo; debe ser un administrador activo | sí | `cli` | no |
   | Alta del primer administrador | mientras no hay ningún administrador activo, `kb usuarios crear --rol admin` se registra a sí mismo | no | `cli` | no |
   | Panel de administración (ADR-015) | token verificado contra su hash, vigente, de un administrador activo, en cada solicitud | sí | `panel` | no |

   La CLI nunca adivina: si el nombre no es el de un administrador activo, el comando termina con
   un error que dice de dónde salió el nombre, y no escribe. El vencimiento del token no cuenta en
   la CLI, porque no lo usa.
2. **En la CLI, el control es la cuenta del sistema operativo del servidor.** Quien puede ejecutar
   `kb` en el servidor ya puede leer y escribir el vault, `usuarios.json` y la auditoría; pedirle un
   token no agregaría una barrera real. El nombre que da la CLI es una declaración que se contrasta
   con el registro: evita escrituras sin dueño y errores de identidad, no la suplantación entre
   administradores (ADR-012: el acceso al servidor es de confianza). Por eso cada administrador usa
   su propia cuenta del sistema operativo, que es la fuente por defecto.
3. **La autoría queda en cuatro lugares que se cruzan**: el autor del commit (`Nombre <correo>` del
   usuario registrado), los trailers (`KB-Actor`, `KB-Client`, `KB-Request-Id` y
   `KB-Authenticated: false` cuando corresponde), `creado_por` y `actualizado_por` (enlaces a la
   ficha `USR-<usuario>`, que se escribe con la primera escritura o al registrar al usuario), y la
   línea de auditoría con el mismo `request_id`.
4. **La procedencia (`origen`) la decide el servidor, nunca lo que declara quien llama**:
   - Lo que crea un agente (MCP, por HTTP o stdio) queda con `origen: ia`. Las herramientas MCP no
     aceptan `origen`.
   - Lo que crea una persona (CLI, panel) queda con `origen: humano`, salvo que el caso de uso
     declare otra cosa. Proyectos, índices, documentos y fichas de usuario son siempre `humano`:
     solo los crea el administrador.
   - Las propuestas son `ia` en todos los canales: el servicio lo fija al proponer. La API del panel
     acepta `POST /proposals`, y lo que propone una persona por ahí también queda como `ia`; el panel
     no ofrece proponer. Es una limitación conocida (`docs/04-panel-administracion.md` §8): si el
     panel llega a proponer, debe seguir la misma regla que las entradas.
   - `origen`, `creado` y `creado_por` son campos protegidos: ningún caso de uso los cambia después
     de crear la nota (`update_entry` los rechaza y ninguna propuesta los toca). Solo el
     administrador puede corregirlos a mano en Obsidian, y esa edición queda en el historial.
   - Lo migrado llevará `origen: migracion-engram` o `migracion-docs` y `creado_por: desconocido`
     (`mapeo-engram.md`): nunca se atribuye a una persona.
5. **Verificación**: toda nota nace con `verificacion: pendiente`. Solo un revisor o un
   administrador, en persona y nunca su agente (ADR-018), marca `verificado`, y queda en `verificado_por`.
6. **Revisiones**: al aprobar o rechazar (en persona, desde el panel; ADR-018), el servicio registra
   al revisor en el trailer `KB-Aprobado-por` y en `revisado_por` de la propuesta.
7. **Ediciones manuales en el servidor** (Obsidian): el sondeo las confirma con el autor
   configurado en `manualAuthor` y la operación `manual`, y la auditoría las registra como
   `user: servidor`, `tool: edicion_manual`, `client: scheduler`.
8. **Ningún caso de uso reescribe la autoría, salvo uno**: `kb reparar identidad --de <nombre> --a
   <usuario>` acredita a un usuario lo firmado con un nombre que **nunca** fue usuario registrado,
   en un commit `kb(reparar)` auditado. Así se corrigió lo firmado como `administrador` antes de
   `a238ac9` (commit `6ef2547` del vault). Las líneas de auditoría y los commits anteriores conservan
   el nombre viejo.

## Consecuencias
- (+) Detrás de cada escritura hay una persona registrada, o el servidor en las ediciones manuales;
  el historial y la auditoría se cruzan por `request_id`.
- (+) Lo que escribió un agente se distingue de lo que escribió una persona, diga lo que diga el agente.
- (+) Contribuciones por usuario consultables (`get_change_history`, vista `Contribuciones.md`).
- (+) La ficha de un usuario revocado queda con `estado: archivado` y sigue siendo la autora de lo que
  escribió; vuelve a `vigente` si se lo crea de nuevo.
- (−) En la CLI, quien tiene acceso al servidor puede actuar con el nombre de otro administrador. Se
  mitiga con una cuenta del sistema operativo por administrador.
- (−) Las ediciones manuales quedan a nombre del servidor, no de una persona: si varias personas
  comparten la cuenta del servidor, no se distinguen.
- (−) El alta del primer administrador queda como no autenticada, porque nadie puede respaldarla.
- (−) Las líneas de auditoría anteriores a `a238ac9` dicen `administrador`.

## Evidencia
`01-auditoria.md` §2.3 (Engram sin identidad) y §2.5 (documentación que contradice el código).
Pruebas: `test/identity.test.ts` (fuentes y reglas de la identidad de la CLI), `test/cli.test.ts`
(la CLI como proceso: primer administrador, firma del operador, identidad rechazada sin escribir),
`test/service.test.ts` y `test/http.test.ts` (origen por canal, aunque el cliente declare otro) y
`test/users.test.ts` (alta no autenticada del primer administrador, `reparar identidad`).

## Alternativas
- **Confiar en `git config user.name`**: falsificable. Descartada.
- **Autoría solo en el frontmatter**: editable a mano. Se mantiene solo como dato informativo.
- **Un usuario fijo `administrador` para la CLI**: era lo que había hasta `a238ac9`; no distingue
  personas y no estaba registrado. Descartada.
- **Que la CLI pida un token**: no protege nada que la cuenta del servidor no pueda saltear, y suma
  un secreto que guardar en el servidor. Descartada.
- **Que el agente declare `origen`**: podría marcar como humano lo que generó. Descartada.

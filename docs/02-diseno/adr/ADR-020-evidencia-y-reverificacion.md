---
id: ADR-020
tipo: decision
titulo: Un cambio resuelto lleva su evidencia, y lo verificado se vuelve a verificar si cambia
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-12
fecha_decision: 2026-11-11
---

# ADR-020 — Un cambio resuelto lleva su evidencia, y lo verificado se vuelve a verificar si cambia

> Aprobada por el usuario el 2026-11-11 con el plan detallado de la etapa 3 (bloque F) del plan de los
> pedidos de los jefes. Hecha en `kb-mcp` en los pasos F1 a F7 (de `b066f69` a `494aac1`, y los
> textos de este ADR); rige en el servidor real desde el despliegue de la etapa, junto con el kit 0.6.0.

## Contexto
Los jefes pidieron que un fix figure como resuelto solo con evidencia, y que lo resuelto se pueda
verificar. Con ADR-017 el agente ya declaraba el estado, pero el servidor creía cualquier
«resuelto», incluso sin commit, y `estado_cambio` admitía `verificado`, un valor que cualquier
contribuidor podía escribir aunque la verificación es el acto de una persona (ADR-018). Además, una
entrada verificada seguía verificada aunque después le cambiaran el cuerpo, el estado o los commits.

Datos del vault el 2026-11-11: 8 fixes resueltos, todos con `commits` y ninguno con `repositorio`
(`create_entry` comprobaba el repositorio pero no lo guardaba); ninguna entrada con
`estado_cambio: verificado`.

## Decisión
1. **`verificado` deja de ser un estado.** `estado_cambio` admite `reportado`, `en-analisis`,
   `resuelto` y `descartado` (esquema, `CHANGE_STATES`, herramientas MCP y panel). La verificación
   vive solo en `verificacion` y la marca una persona en el panel (ADR-018).
2. **La evidencia de un cambio** es `repositorio` (la URL del remoto, guardada sin credenciales),
   `rama` y `commits[]`, más `commits_en_rama` (si el agente comprobó que los commits están en la rama
   remota) y `fecha_resolucion`, en fix y funcionalidad. Al **declarar `resuelto`** (al crear o al
   pasar a ese estado) las tres primeras son obligatorias: si falta alguna, `VALIDATION_FAILED` con
   `details.faltan` y la sugerencia `declarar_evidencia`. La regla vive en el servicio, no en el JSON
   Schema, para que los resueltos anteriores sigan válidos; un resuelto anterior se sigue completando
   por secciones, y solo muestra su evidencia cuando alguien toca su estado o su evidencia. El
   servidor pone `fecha_resolucion` al entrar a `resuelto` y la quita al salir, salvo que la misma
   actualización la fije. El servidor guarda lo declarado y no consulta GitLab.
3. **El estado no se supone.** Sin `estado`, un fix, una funcionalidad o una decisión no se crea
   (ni por MCP ni por el panel, que ya no preselecciona ninguno).
4. **Cambiar de idea se explica.** Salir de `resuelto` o de `descartado`, o entrar a `descartado`,
   pide `motivo` (`INVALID_ARGUMENT` con `indicar_motivo`); el motivo queda en el historial
   (`KB-Motivo`).
5. **Reverificación.** Una entrada vuelve a `verificacion: pendiente`, sin `verificado_por` ni
   `fecha_verificacion`, cuando cambia lo que afirma: el cuerpo, el título, `estado_cambio`,
   `estado_decision`, `commits`, `rama`, `repositorio`, `fecha_resolucion` o `afecta`; también al
   aprobar `renombrar` o `reemplazar_cuerpo` y al restaurar una versión o una entrada eliminada. No
   la mueven `tags`, `relacionados`, `reemplaza`, `severidad`, `responsable`, ni archivar o mover. Si
   la misma actualización fija `verificacion`, vale ese veredicto: el revisor juzga el resultado.
6. **Colas de trabajo pendiente** en el informe de salud (fix y funcionalidad vigentes): resueltos
   sin evidencia (sin commits), resueltos sin verificar hace más de 14 días (desde
   `fecha_resolucion`) y cambios estancados (reportados o en análisis sin actualizar en más de 90
   días). Son avisos: nada cambia de estado solo, y `kb validar` no cambia su código de salida. El
   panel las muestra en Inicio y en Salud, filtra la cola de verificación por estado y enlaza cada
   commit con su página en GitLab.
7. **Despliegue en un solo día**: el servidor con estas reglas, el kit 0.6.0 (`/kb:cerrar` manda
   `rama` y `commits_en_rama`; el 0.5.0 no manda la rama y su «resuelto» sería rechazado) y
   `mv3-orquestador`, con aviso al equipo.

## Consecuencias
- (+) «Resuelto» significa que hay un commit en un repositorio y una rama nombrados: QA abre el
  commit desde el panel y verifica.
- (+) Un veredicto de verificación se refiere siempre al contenido que se ve.
- (−) Registrar un resuelto pide tres datos más; el kit los toma de git, y sin commit subido el
  estado honesto es `en-analisis`.
- (−) Una corrección menor del cuerpo devuelve la entrada a la cola: se acepta para que lo
  verificado no cambie a espaldas del revisor.
- Reescribe el punto 1 y la última consecuencia de ADR-017, que lo anota.

## Alternativas
- **Conservar `verificado` para leer vaults ajenos** (una lista para leer y otra para declarar):
  ninguna entrada lo usa; descartada.
- **Poner la regla de evidencia en el JSON Schema**: dejaría inválidos los 8 resueltos anteriores y
  bloquearía cualquier edición de ellos; descartada.
- **Consultar GitLab para comprobar el commit**: el servidor no tiene acceso a GitLab ni lo
  necesita para registrar; la comprobación la hace el kit en la máquina del desarrollador.
- **Reverificar ante cualquier cambio**: llenaría la cola con ediciones de etiquetas o relaciones,
  que no cambian lo que la entrada afirma; descartada.

> Anotada el 2026-12-01 (SC-2026-019): «devuelta» es el contrario de «verificada»: la entrada vuelve a `pendiente`
> cuando se edita su contenido, como una verificada, y la nota de la devolución queda en el historial. Un veredicto
> no cuenta como edición: `actualizado_por` sigue siendo quien editó por última vez.

> Anotada el 2026-12-03 (SC-2026-020): lo declarado ahora se comprueba. El servidor no consulta GitLab: le pregunta
> al constructor de grafos que él mismo ejecuta, que guarda aparte, por repositorio, la historia de commits sin
> archivos (`git fetch --filter=tree:0`; su espejo tiene un solo commit y no sirve para esto) y la actualiza antes de
> responder. El resultado (comprobada, no encontrada o sin acceso) es un dato derivado, en
> `<configDir>/evidencia.json`: no se escribe en la nota ni cambia la verificación. Un cambio resuelto cuyos commits
> no están en su rama no se verifica (409 `EVIDENCE_NOT_FOUND`): se devuelve a su autor.

> Anotada el 2026-12-14 (SC-2026-035): lo verificado también se vuelve a mirar por el paso del tiempo. El
> conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días de su
> `fecha_verificacion` (calculado, no guardado): volver a verificarlos con su nota dice que siguen vigentes. Un fix o
> una funcionalidad no vencen. El aviso de «el código cambió desde que se verificó» queda para otra spec: para eso,
> el conocimiento empieza a guardar `rutas_codigo` y su `repositorio`, que `/kb:cerrar` completa.

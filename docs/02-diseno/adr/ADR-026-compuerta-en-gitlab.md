---
id: ADR-026
tipo: decision
titulo: La compuerta del ciclo en GitLab, diseñada y sin activar
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-12-25
fecha_decision: 2026-12-21
---

# ADR-026 — La compuerta del ciclo en GitLab, diseñada y sin activar

> Decisión 6 del usuario del 2026-12-21 (`base_conocimiento/analisis-pedido-2026-12-21.md`, sección 5): el bloqueo del
> merge en GitLab queda **diseñado, sin activar**. Lo que sí funciona desde SC-2026-045 es la compuerta en el servidor y
> en el agente: el servidor dice quién está frenado y por qué (`get_my_work`), y el agente no toma trabajo nuevo
> mientras lo esté (SC-2026-046).

## Contexto
El ciclo de un cambio es: registrar «resuelto» con sus commits en su rama, que QA lo pruebe y emita su veredicto en el
panel, y recién verificado integrarlo a la rama principal, donde el servidor comprueba que llegó (SC-2026-045). Hoy
nada impide en GitLab que alguien integre a la rama principal un cambio que QA todavía no verificó: la compuerta está en
el servidor de la base (que informa) y en el agente (que frena), no en el repositorio.

## Decisión
Se diseña cómo GitLab impediría el merge a la rama principal hasta el «verificado», y no se activa:

1. **Qué se ajusta en cada repositorio.** La rama principal queda protegida («Allowed to merge: Maintainers») y el
   merge request exige que pase un *external status check* (GitLab Premium) o, sin Premium, que el pipeline tenga un
   job `kb-verificado` obligatorio («Pipelines must succeed»).
2. **Qué pregunta el job o el status check.** El servidor de la base responde, para los commits del merge request, si
   la entrada que los declara está verificada: `GET /api/gate?repo=<url>&commits=<sha,…>` (por diseñar), con un token
   de servicio de solo lectura de la base, y responde `200` (verificado) o `409` con el ID de la entrada y su estado.
3. **Qué token hace falta.** En GitLab, un token de proyecto con `api` para registrar el status check (o ninguno con el
   job: corre con el `CI_JOB_TOKEN` y le pregunta a la base con el token de servicio, guardado como variable protegida y
   enmascarada). En la base, una cuenta de servicio `compuerta-gitlab` con rol lector en los proyectos del repositorio.
4. **Si este servidor está apagado.** El job falla y el merge espera: la compuerta no se abre sola. Un maintainer puede
   integrar igual con «Merge immediately» si la urgencia lo pide, y queda en el historial del merge request.

## Por qué no se activa todavía
- La base vive en una sola PC, sin acceso desde los runners de GitLab (decisión del 2026-12-15), y abrirla a la red es
  otra decisión.
- La compuerta del agente (SC-2026-046) y la comprobación de la integración (SC-2026-045) dan la trazabilidad pedida sin
  tocar los repositorios de Murano.
- Activarla cambia la forma de trabajar de todos los equipos: se decide con ellos.

## Consecuencias
- Hasta activarla, un merge sin verificar sigue siendo posible: el servidor detecta lo verificado que no se integró,
  pero no lo integrado sin verificar, y el agente frena solo a quien tiene algo abierto.
- Activarla es configuración de GitLab y una ruta nueva del servidor; nada de lo hecho en SC-2026-045 cambia.

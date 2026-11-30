---
id: SC-2026-005-webhooks-gitlab
tipo: cambio
clase: funcion
estado: abandonada           # 2026-11-30, por SC-2026-037: ahorra a lo sumo 5 minutos por construcción y depende dos veces de TI
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-30
programa: Etapa 6 replanteada — grafos de código
paso: R5
horas: 3
depende_de: [SC-2026-004]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/http/graphs/gitlab.ts    # nuevo
  - kb-mcp/src/http/app.ts
  - kb-mcp/src/graph/config.ts          # el hash del secreto (SC-2026-002)
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true            # endpoint sin token de usuario: lo protege un secreto compartido con GitLab
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-005 — Webhooks de push de GitLab que adelantan la construcción (opcional)

## Problema
El constructor (SC-2026-004) revisa GitLab cada 5 minutos con `git ls-remote`. Para que un push a la rama principal
se refleje en segundos, GitLab puede avisar con un webhook. Es un acelerador opcional: el sondeo sigue siendo la base
(decisión 3), porque GitLab bloquea por defecto los webhooks hacia la red interna.

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- `src/http/app.ts:103-105` — `/api/documents` y `/api/graphs` montados en el listener del MCP, antes de
  `apiNotFound` (`:113`): el lugar de la ruta nueva.
- `src/http/graphs/router.ts:98-101` — la cadena de `/api/graphs`: límite por IP, `watchRejectedTokens`, token, límite
  por usuario. El webhook usa solo el límite por IP: no trae token de usuario.
- `src/access/passwords.ts:163` — `timingSafeEqual` ya se usa para comparar secretos.
- `src/service/repositories.ts:9` — `normalizeRepoUrl`, para reconocer `project.git_http_url` contra las fichas.
- Documentación oficial de GitLab (consultada el 2026-11-19): el evento push trae `ref`, `before`, `after`,
  `checkout_sha` y `project` (`git_http_url`, `web_url`); el secreto llega en `X-Gitlab-Token`; tras 4 fallos seguidos
  GitLab suspende el webhook y tras 40 lo desactiva; los webhooks a direcciones privadas están bloqueados salvo que el
  administrador de la instancia los permita; los webhooks de grupo exigen Premium.

## Comportamiento esperado
- `POST /api/graphs/gitlab` en el listener del MCP, con límite por IP y cuerpo JSON de hasta 1 MB.
- Sin secreto configurado: 404 (la ruta no existe para quien no la activó).
- Un solo secreto para todos los proyectos. `X-Gitlab-Token` se compara en tiempo constante contra el hash guardado en
  `grafos/config.json`; si no coincide, 401 y una línea de auditoría `webhook_rechazado` con la IP (como los tokens
  rechazados).
- Solo `X-Gitlab-Event: Push Hook`; otro evento responde 202 sin hacer nada.
- Identifica el repositorio por `project.git_http_url` (o `web_url`) normalizado contra las fichas de los proyectos.
  Ignora (202) un repositorio desconocido o inactivo, una rama que no es la configurada (`ref` ≠ `refs/heads/<rama>`) y
  un borrado de rama (`after` en ceros).
- Si corresponde, marca el repositorio para revisar ya y responde **202 en el acto**: la construcción la hace el
  constructor en su próximo ciclo (un minuto como mucho), nunca dentro de la petición. El constructor no usa el `after`
  del aviso: toma la cabeza de la rama con `git ls-remote`, como en el sondeo, así un aviso falso no elige qué se
  construye y, sin commit nuevo, no se construye nada.
- Auditoría `aviso_gitlab` con el repositorio y el `after` (solo informativo), una por aviso aceptado. El trabajo que
  resulta queda en el estado del constructor con `origen: webhook` (SC-2026-004), visible en el panel sin pantalla nueva.
- El secreto se genera en el panel, se muestra una sola vez y se guarda solo su hash. **Desde el 2026-11-25 eso es de
  esta spec** (lo eligió el usuario al implementar SC-2026-006): la ruta del administrador que lo genera, el botón
  «Generar secreto» en el bloque del webhook de `/grafos` (hoy dice «sin activar») y la dirección del webhook.

## Contrato
| Ruta | Cabeceras | Respuesta |
|---|---|---|
| `POST /api/graphs/gitlab` | `X-Gitlab-Token`, `X-Gitlab-Event` | `202 { ok: true, data: { marcado: true \| false, motivo? } }` · `401` secreto inválido · `404` sin secreto configurado · `413` cuerpo grande · `429` límite por IP |

`motivo` cuando no marca: `evento`, `repositorio_desconocido`, `inactivo`, `otra_rama`, `rama_borrada`.

## Criterios de aceptación
1. `[mecanico]` `node --test test/graphs-gitlab.test.ts` sale 0: sin secreto 404; secreto malo 401 y auditado; push a la
   rama configurada marca el repositorio (el plan lo entrega con `pedido: webhook`, sin el `after`); otra rama, borrado
   y evento distinto responden 202 sin marcar.
2. `[mecanico]` `npm run check` sale 0.
3. `[manual]` Con TI habiendo permitido la dirección: en GitLab → Settings → Webhooks del proyecto `gateway`, «Test →
   Push events» responde 202 y el panel muestra el repositorio en cola.
4. `[manual]` (venido de SC-2026-006) El secreto del webhook se ve al generarlo en `/grafos` y al recargar la página ya no.

## Alcance
- Ruta, verificación del secreto, filtro del evento, marca para el constructor, auditoría, guía en el README.

## Fuera de alcance
- Construir dentro de la petición (lo hace siempre el constructor).
- Webhooks de grupo (exigen Premium) y otros eventos (merge request, tag).
- La firma HMAC nueva de GitLab (`webhook-signature`): se evalúa si la versión de la instancia la tiene.
- Pedirle a TI el permiso de red: lo hace el administrador, con la dirección que muestra el panel.
- Una lista de los últimos avisos en el panel: alcanza con la auditoría y el `origen` de cada trabajo.
- Implementarla antes de que TI permita la red interna: hasta entonces el sondeo de 5 minutos cubre el caso.

## Para revisar (contestado el 2026-11-23)
1. ¿`/api/graphs/gitlab`? **Sí**: la usa GitLab, no una persona, y queda junto a `/api/graphs`.
2. ¿Un secreto o uno por proyecto? **Uno**: filtrado, solo sirve para pedir «revisá ya»; el código igual viene de GitLab.
3. ¿Vale la pena antes del permiso de TI? **No**: la spec queda `lista` y se implementa cuando TI lo permita.
4. ¿`after` o cabeza de la rama? **Cabeza de la rama**: más simple y no confía en un commit que llega en la petición.
5. ¿Lista de avisos en el panel? **No**: auditoría + `origen: webhook` en el estado del constructor.

## Trazas
- `base_conocimiento/analisis-grafos.md` §5 y §9 (decisión 3).
- Plan `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 (replanteo del 2026-11-19).
- Base: `678aaa5` (G2, router `/api/graphs`), `ff36a23` (G4b, aviso de grafo viejo que el sondeo mantiene).
- **Abandonada el 2026-11-30** (SC-2026-037, firmada ese día): el constructor ya revisa GitLab cada minuto, así que
  el webhook adelantaría a lo sumo 5 minutos construcciones que tardan de 9 a 45, y pide dos permisos a TI (salida
  de GitLab hacia la red interna y el nombre del servidor). No se retira código: lo ya escrito queda sin uso.

---
id: ADR-018
tipo: decision
titulo: La revisión es de personas — revisor en el panel, nunca por MCP
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-05
fecha_decision: 2026-11-05
---

# ADR-018 — La revisión es de personas: revisor en el panel, nunca por MCP

> Aprobada por el usuario el 2026-11-05 con el plan de la Fase J (gobierno).

## Contexto
`estructura-vault.md` y ADR-005 dicen que verificar una entrada y aprobar una propuesta lo hace una
persona, nunca una IA. El código miraba solo el rol: `review` y `set_field verificacion` exigían
`revisor`, y por MCP el actor es siempre un agente (`agent: true`, ADR-005). El agente de un revisor
podía aprobar propuestas y marcar `verificado` sin que la persona leyera nada; con el permiso «ask» de
Claude Code, la persona confirmaba una llamada, no una lectura de la propuesta.

Además, el panel admitía solo a administradores (ADR-015, decisión 2): un revisor que no fuera
administrador no tenía dónde revisar.

## Decisión
1. **Verificar y aprobar exigen una persona.** El servicio aplica `requirePerson` además del rol: un
   actor con `agent: true` recibe `FORBIDDEN` con la sugerencia `revisar_como_persona`, tanto en
   `review` como en `set_field verificacion` con cualquier veredicto. Por MCP, que actúa siempre como
   agente, ninguna de las dos cosas es posible.
2. **`review_proposal` deja de ser una herramienta MCP.** Un agente nunca podría usarla. Las de
   escritura quedan en `create_entry`, `update_entry`, `propose_change` y, para el administrador,
   `restore_version`: 12 herramientas. `propose_change` dice que la revisión se hace desde el panel.
   Esto reemplaza la mención de `review_proposal` en ADR-007.
3. **El panel admite revisores**: entran con su token y ven Entradas, Propuestas y Verificación; todo
   lo demás sigue exigiendo `admin` en el servicio, nunca solo en el router (`requirePanelAccess`
   solo abre la puerta a `revisor` o más; `getUser` deja ver el propio registro a cualquier rol,
   porque la sesión del panel empieza por `GET /me`). El menú y las páginas siguen el rol
   (`web/routes.js`); una dirección de otro rol es «Página no encontrada», y «Volver a esta versión»
   se muestra solo al administrador. Esto reemplaza la decisión 2 de ADR-015 («solo
   administradores»). Implementada el 2026-11-06.

## Consecuencias
- Una propuesta se aprueba o se rechaza, y una entrada se verifica, solo desde el panel de
  administración (o desde la CLI, si algún día lo expone); la auditoría las registra con
  `client: panel` y la persona queda en `revisado_por` o `verificado_por`.
- Los clientes que tenían `review_proposal` en su lista «ask» siguen funcionando: la herramienta ya
  no aparece.
- Un revisor por MCP tiene, en la práctica, las herramientas de un contribuidor.
- ~~`restore_version` y `audit_vault` siguen disponibles al agente de un administrador: restaurar es
  recuperación, no un juicio sobre el contenido.~~ Reemplazado por SC-2026-041 (2026-12-21): las dos
  salen del MCP para todos los roles, porque un token personal dura hasta 365 días y no pide segundo
  factor; restaurar y el informe de Salud quedan en el panel. Un administrador por MCP tiene las mismas
  herramientas que un revisor.

## Alternativas
- **Dejar `review_proposal` respondiendo siempre `FORBIDDEN`**: una herramienta que nunca funciona
  confunde al agente y ensucia la lista. Descartada.
- **Permitir que el agente revise con confirmación «ask»**: la persona confirma una llamada sin haber
  leído la propuesta en el vault. Eso no es una revisión.

## Evidencia
Pruebas: `test/proposals.test.ts` (el agente de un revisor y el de un administrador reciben
`FORBIDDEN`; la propuesta sigue pendiente; la misma persona sin agente sí revisa), `test/service.test.ts`
(verificar como agente → `FORBIDDEN`), `test/http.test.ts` (sin `review_proposal`; 12 herramientas para
el administrador; `update_entry` con `verificacion` por MCP → `FORBIDDEN` con `revisar_como_persona` y
su pista), `test/panel.test.ts` (el revisor entra; un lector no; `/users`, `/status` y `/audit/verify`
le responden 403), `test/admin-api.test.ts` (el revisor ve su registro, rechaza una propuesta ajena
con `revisado_por` y verifica con `verificado_por`; usuarios, estado, salud, sincronizar, auditoría,
descarga y restaurar → 403), `test/users.test.ts` (el propio registro, sí; el de otro, no) y
`test/web.test.ts` (rutas, menú y página inicial por rol; los roles del panel en el orden del servidor).

> Anotada el 2026-12-01 (SC-2026-019): el veredicto se da desde la página de la entrada con una de tres opciones
> —verificada, devuelta al autor o no verificable— y una nota obligatoria de lo que se comprobó. Quien escribió la
> entrada o la editó por última vez no la marca verificada (`OWN_ENTRY`), tampoco al aceptar un grupo del catálogo:
> la persona que revisa es otra. El veredicto no es un cambio sensible.

> Anotada el 2026-12-01 (SC-2026-021): el veredicto de una persona cuenta para quien consume la base. Cada entrada
> de una lista trae su `confianza` (verificada, sin verificar, devuelta, catálogo o referencia); la búsqueda pone
> primero las entradas con todas las palabras y, en cada grupo, multiplica el puntaje de texto por un factor de la
> confianza, y avisa cuántos resultados no están verificados. Lo aceptado con su grupo del catálogo cuenta como
> catálogo, no como verificado: nadie lo abrió de a uno. El kit 0.10.0 toma lo sin verificar como hipótesis.

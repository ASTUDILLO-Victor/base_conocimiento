---
id: SC-2026-016-confirmar-con-segundo-factor
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-11-30
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E2
horas: 12
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/accounts.ts        # confirmación reciente, sesión con inactividad
  - kb-mcp/src/service/users.ts           # el administrador limitado no da lo que no tiene
  - kb-mcp/src/access/attempts.ts         # bloqueo por usuario y origen
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/src/http/middleware.ts         # HSTS con TLS
  - kb-mcp/src/knowledge/secrets.ts       # prefijos de los tokens propios
  - kb-mcp/web/hooks/useAction.js         # pide el código y repite la acción
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-016 — Confirmar con el segundo factor las operaciones de alto riesgo, y límites de la sesión

## Problema
Una sesión de administrador dura 8 horas y con ella sola se quita el segundo factor de otro administrador, se le da
una contraseña y se queda con su cuenta, sin que nadie se entere. Cada operación de consola que pase al panel
(respaldo, configuración, reinicio) hereda ese problema si antes no existe una confirmación reciente.

## Evidencia (verificada contra el código el 2026-11-27; citas revisadas el 2026-11-30 sobre `2dd4c9c`)
- `src/service/accounts.ts:414-429` (contraseña temporal), `:475-502` (enlace de restablecer, con `segundo_factor`),
  `:651-674` (quitar el segundo factor de otro) y `src/http/admin/router.ts:221-231,236-239`: no piden contraseña ni
  código de quien las hace.
- `src/service/users.ts:197-226,265`: crear un administrador y renovar el token de cualquiera, igual.
- `src/service/users.ts:238-261`: al editar un usuario no se comparan sus proyectos con los de quien lo edita; un
  administrador de alcance limitado puede darse «todos».
- `src/service/accounts.ts:26`: la sesión del panel vive 8 horas fijas, sin vencer por inactividad.
- `src/http/middleware.ts:62-65`: las cabeceras base no llevan `Strict-Transport-Security`.
- `src/access/attempts.ts:8`: 50 fallos bloquean la cuenta hasta que un administrador la desbloquee; el contador es
  por nombre, así que cualquiera bloquea a todos los administradores sin conocer una contraseña.
- `src/knowledge/secrets.ts:1-12`: detecta `kb_` pero no `kbp_`, `kba_` ni `kbu_`, los prefijos de sesión, OAuth y
  ticket del propio sistema (`src/service/accounts.ts:27`, `src/service/oauth.ts:36`,
  `src/service/upload-tickets.ts:7`).
- `src/service/accounts.ts:628`: regenerar los códigos de respaldo pide solo la contraseña.

## Comportamiento esperado
- Una operación de **alto riesgo** exige que la sesión tenga una confirmación de menos de 5 minutos. Sin ella responde
  403 `CONFIRMATION_REQUIRED`; el panel abre un diálogo que pide el código del segundo factor, confirma y repite la
  acción sin perder lo escrito.
- Son de alto riesgo: contraseña temporal, enlace de restablecer y quitar el segundo factor de otro; crear o promover
  a revisor o administrador; renovar el token de otro; cargar, reemplazar o quitar una credencial de GitLab; y las que
  agreguen SC-2026-024 (configuración), SC-2026-025 (respaldo) y SC-2026-023 (reinicio y actualización).
- Quitar el segundo factor de un **administrador** o crear un administrador deja además un aviso fijo en Inicio para
  todos los administradores durante 7 días («vastudillo quitó el segundo factor de dfranco, 27 nov 14:30»).
- Un administrador de alcance limitado solo crea o edita usuarios dentro de sus proyectos y nunca da «todos».
- La sesión del panel vence a los 30 minutos sin uso y a las 8 horas en total. Con TLS, el panel envía
  `Strict-Transport-Security: max-age=15552000`.
- El bloqueo cuenta por usuario **y** dirección de origen, con espera creciente (1, 5, 15 minutos) en lugar de bloqueo
  permanente; el bloqueo permanente queda solo a los 50 fallos desde una misma dirección.
- La detección de secretos reconoce `kbp_`, `kba_` y `kbu_`. Regenerar los códigos de respaldo pide contraseña y
  código.

## Contrato
```yaml
- POST /api/admin/me/confirmar            # cualquier sesión del panel
  cuerpo: { codigo }                      # código TOTP o de respaldo
  respuesta: { ok, data: { confirmada_hasta } }
  errores: [401 INVALID_CREDENTIALS (cuenta como intento), 429]
- cualquier ruta de alto riesgo sin confirmación vigente:
  403 { ok: false, error: { code: CONFIRMATION_REQUIRED, message, sugerencia: confirmar } }
- auditoría: `confirmar_sesion` (resultado), y cada operación de alto riesgo anota `confirmada: true`
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/accounts.test.ts` sale 0: cada operación de la lista responde 403
   `CONFIRMATION_REQUIRED` sin confirmación, pasa con una de menos de 5 minutos y vuelve a 403 a los 5 minutos y un
   segundo; un código equivocado cuenta como intento.
2. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: un administrador limitado a `ERP` que edita un usuario
   con `proyectos: todos` recibe 403; la sesión responde 401 a los 30 minutos sin uso.
3. `[mecanico]` `node --test test/passwords.test.ts` sale 0: 50 fallos desde una dirección no bloquean el ingreso del
   mismo usuario desde otra.
4. `[mecanico]` `node --test test/web.test.ts` sale 0: ante `CONFIRMATION_REQUIRED` el panel pide el código y repite
   la acción con el mismo cuerpo.
5. `[manual]` en el servidor real: quitar el segundo factor de un usuario de prueba pide el código y deja el aviso.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Confirmación reciente, lista de operaciones, aviso en Inicio, alcance del administrador limitado, vencimiento por
  inactividad, HSTS, bloqueo por origen, prefijos de secretos, ADR-023 anotado, `seguridad.md`, docs/04.

## Fuera de alcance
- Doble aprobación (que un segundo administrador confirme): hoy hay dos administradores y uno opera; se evalúa cuando
  haya tres.
- Aviso por correo al afectado: el servidor no envía correo.
- Cambiar el algoritmo de las contraseñas o del segundo factor.

## Para revisar
Firmada el 2026-11-30 («firmo 015, 016 y 017»); se implementa con las recomendaciones de abajo.

1. ¿5 minutos de vigencia? **Recomendación**: sí; menos obliga a repetir el código dentro de una misma tarea.
2. ¿Un administrador sin segundo factor activo puede hacer operaciones de alto riesgo? **Recomendación**: no; el panel
   lo lleva primero a activarlo.
3. Con el bloqueo por origen, ¿se mantiene el desbloqueo manual? **Recomendación**: sí, para el bloqueo permanente.

## Trazas
- Revisión crítica del 2026-11-27 (frente de seguridad, hallazgos A2, M6, M7, M8 y la tabla de controles mínimos).
- ADR-023 (cuentas y OAuth), SC-2026-011 «Para revisar» 4 (se decidió no pedir la contraseña porque el panel solo
  escuchaba en esta máquina: esa razón cae con SC-2026-017).

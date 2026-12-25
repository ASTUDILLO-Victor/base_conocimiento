---
id: SC-2026-051-avisos-a-cada-persona
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-24
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 24
depende_de: [SC-2026-042, SC-2026-050]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/ (avisos nuevo, proposals, verification, entries)  # quién recibe qué y cuándo
  - kb-mcp/src/http/admin/ (router, schemas)  # la bandeja de cada persona
  - kb-mcp/src/mcp/tools.ts                   # la misma bandeja por MCP
  - kb-mcp/web/                               # la campana y la bandeja en el panel
  - kb-mcp/docs/04-panel-administracion.md, ../cumplimiento-WEB-ENG-STD-001.md (OBS-006)
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-051 — Avisos a cada persona

## Problema
El panel no avisa a nadie: para saber que algo le toca, una persona tiene que entrar a mirar. La auditoría del
2026-12-23 lo pone segundo entre sus hallazgos. Hoy no avisar es una decisión firmada: «el servidor no envía correo»
(SC-2026-016, 019 y 034) y la excepción OBS-006/007 del estándar, que formaliza el borrador SC-2026-047.

## Evidencia (sobre `main` = `9141592`)
- **Sin canal de salida**: ninguna dependencia de correo (`package.json`, `dependencies`) ni código SMTP o de mensajes
  en `src/`.
- **Las decisiones**: «Aviso por correo al afectado: el servidor no envía correo» (`specs/SC-2026-016-confirmar-con-
  segundo-factor.md:102`), «Avisar por correo o por chat» fuera de alcance (`specs/SC-2026-019-veredicto-con-contenido-
  y-devolucion.md:104`), «alertas por correo» fuera de alcance (`specs/SC-2026-034-senal-de-uso-e-indicadores.md:101`);
  la excepción figura en `base_conocimiento\cumplimiento-WEB-ENG-STD-001.md:100,985`.
- **Lo que ya hay**: avisos de seguridad que solo ve un administrador en el panel
  (`src/service/security-notices.ts:54-84`); lo devuelto y las propuestas propias, a pedido
  (`src/http/admin/router.ts:177-184`).
- **Lo que se entrega a mano**: el enlace de primer ingreso y el de una contraseña nueva se muestran una vez para
  pasarlos «por un canal privado» (`src/service/accounts.ts:96-101`, `src/service/users.ts:279`).

## Comportamiento esperado
- **Una bandeja por persona**, en el panel (una campana con el número de avisos sin leer) y por MCP (`my_notices`).
  Cada aviso dice qué pasó, de qué entrada o propuesta, y lleva a ella.
- **Qué genera un aviso**:
  - al autor: su entrada fue devuelta, verificada o reportada como incorrecta; su propuesta fue aprobada o rechazada;
  - al revisor asignado (SC-2026-052) o a los revisores del proyecto: una propuesta nueva o una entrada resuelta que
    espera verificación;
  - a quien se le pregunta: «Preguntar al autor» desde el detalle de una entrada, con la pregunta como texto.
- **El resumen diario**: una vez al día, a la hora de la configuración, cada persona con avisos sin leer recibe uno solo
  que los junta. Por MCP, el resumen se entrega al abrir la sesión de Claude Code (lo pide el kit con `/kb:contexto`).
- **El correo, después**: solo si la configuración tiene un servidor SMTP (`avisos.smtp`). Sin él, los avisos quedan en
  la bandeja y nadie recibe correo, como hoy.
- Leer un aviso lo marca leído. Los avisos se guardan 90 días.

## Contrato
```yaml
- GET  /api/admin/me/avisos?no_leidos=true     # los propios, para cualquier rol
- POST /api/admin/me/avisos/leidos { ids }     # marcar leídos
- POST /api/admin/entries/:id/pregunta { texto }   # «Preguntar al autor»: un aviso al autor
- MCP: my_notices { no_leidos? }               # la misma bandeja
- Configuración: avisos.resumen_hora (HH:MM), avisos.smtp? { host, puerto, usuario, remitente }  # clave en secreto
```

## Criterios de aceptación
1. `[mecanico]` devolver, verificar o reportar una entrada deja un aviso al autor; aprobar o rechazar una propuesta, al
   solicitante.
2. `[mecanico]` una propuesta nueva deja un aviso al revisor asignado o, sin asignación, a los revisores del proyecto.
3. `[mecanico]` cada persona ve solo sus avisos, en el panel y por MCP; leerlos los marca.
4. `[mecanico]` el resumen diario junta los avisos sin leer y no se repite el mismo día.
5. `[mecanico]` sin `avisos.smtp` no se intenta ningún envío; con él, el correo sale por esa conexión (prueba con un
   servidor SMTP falso).
6. `[manual]` en el servidor real: devolver una entrada y ver el aviso del autor en su bandeja y en Claude Code.

## Alcance
- Los avisos de lo que ya pasa en el panel y en el MCP, la bandeja, el resumen diario y el correo opcional.

## Fuera de alcance
- Chat (Teams, Slack) y avisos al celular.
- Alertas de seguridad o de uso inusual: van en SC-2026-056.

## Para revisar
Firmada el 2026-12-24 («ya revise las firmo») con las tres recomendaciones: se revierten las decisiones de
SC-2026-016, 019 y 034 y la excepción OBS-006/007, primero con la bandeja del panel y el MCP (el correo, cuando haya
un servidor SMTP); el resumen es diario y solo con avisos sin leer; los enlaces y las contraseñas temporales no van por
correo.

1. **Avisar, contra las decisiones firmadas** (SC-2026-016, 019 y 034, y la excepción OBS-006/007): ¿se revierten?
   **Recomendación**: sí. Primero la bandeja en el panel y por MCP, que funciona hoy sin nada de afuera; el correo solo
   cuando haya un servidor SMTP. Hoy no hay soporte de TI para conseguirlo.
2. **El resumen por correo**: ¿diario o semanal? **Recomendación**: diario y solo con avisos sin leer; un correo vacío
   enseña a no leerlos.
3. **Entregar enlaces y contraseñas temporales por correo** (pantalla Usuarios): ¿se agrega con el SMTP?
   **Recomendación**: no por ahora; quien tiene el enlace entra, y el correo no es un canal privado.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), hallazgo 2 «El panel no avisa a nadie», página 1;
  filas Detalle de entrada («preguntar al autor») y Usuarios, página 2; paso 2 «Avisos y responsables», página 3.
  Revierte, si se firma, lo dicho en SC-2026-016, 019 y 034, y cambia la excepción OBS-006/007 de SC-2026-047.
- 2026-12-24: firmada por el administrador con las tres recomendaciones; pasa de `base_conocimiento/specs-etapa-8/` a
  `kb-mcp/specs/`.

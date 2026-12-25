---
id: SC-2026-051-avisos-a-cada-persona
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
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
- 2026-12-25: **implementada** en `etapa-7` (sesión autónoma); falta el criterio 6 manual.
  - **La bandeja** es `src/service/notices.ts`, sobre `avisos.json` en la carpeta de configuración (el mismo patrón que
    `avisos-seguridad.json`). Guarda los avisos 90 días.
  - **Los avisos se dan desde la fachada** (`knowledge-service.ts`), después de cada escritura que los causa, así cubren
    el panel y el MCP:
    - `create` y `update`: un veredicto avisa al autor (devuelta, con su motivo, o verificada), y un cambio que quedó
      resuelto avisa a los revisores del proyecto;
    - `reportEntry`: un reporte de incorrecta o desactualizada avisa al autor, con la nota;
    - `propose`: avisa a los revisores del proyecto;
    - `review`: avisa al solicitante si quedó aprobada o rechazada.

    Nadie recibe aviso de lo que hizo. Una cuenta de servicio o una cuenta revocada no reciben ninguno. Un aviso que no se
    puede escribir no hace fallar la operación.
  - **Rutas**: `GET /me/avisos` y `POST /me/avisos/leidos`, para todos los roles (`OWN_ACCOUNT_ROUTES`), y
    `POST /entries/:id/pregunta` («Preguntar al autor»). Por MCP, `my_notices`, para todos los roles: los sin leer que
    devuelve quedan leídos y, con `resumen`, trae el texto que los junta. El kit 0.11.1 lo pide en `/kb:contexto`.
  - **El resumen diario** corre cada minuto desde `lifecycle.ts` y una vez al día a `avisos.resumenHora` (08:00 por
    omisión). No se repite el mismo día: el día de cada persona queda en `avisos.json`.
  - **El correo** lo manda un cliente SMTP mínimo y sin dependencias (`src/service/smtp.ts`): EHLO, TLS directo o
    STARTTLS, AUTH PLAIN, MAIL, RCPT, DATA en base64 con su `Subject` en RFC 2047. Solo sale con `avisos.smtp`; sin
    cifrar, solo hacia 127.0.0.1. La contraseña va en `KB_SMTP_PASSWORD`. Nunca lleva enlaces ni contraseñas
    (recomendación 3).
  - **El panel**: la campana de la barra superior con los sin leer, la página «Avisos» (todos los roles; abrirla los
    marca leídos) y «Preguntar al autor» en «Más acciones» de una entrada.
  - **Decisiones al implementar.**
    - El revisor asignado es de SC-2026-052. Hasta entonces, una propuesta avisa a todos los revisores del proyecto.
    - El resumen va solo por correo. En la bandeja no se agrega un aviso que repita los demás, y por MCP lo da
      `my_notices`.
    - Las 6 claves de los avisos son en caliente: un cambio del servidor de correo se aplica entero, nunca a medias.
  - **Pruebas.** `test/notices.test.ts` cubre los criterios 1 a 5 y la pregunta al autor. El correo se prueba con un
    servidor SMTP falso en 127.0.0.1. `test/web-shell.test.ts` cubre la campana y la bandeja. Se actualizaron las
    cuentas de herramientas MCP (`test/http.test.ts`) y de claves de configuración (`test/server-config.test.ts`).
  - Mutaciones (`herramientas/mutaciones-sc051.json`) 19/19. Tipos y lint en 0. La hoja de estilos pasó a 100.087
    bytes (la campana), dentro del tope de 102.400.
  - Revierte lo dicho en SC-2026-016, 019 y 034 sobre no avisar, y la excepción OBS-006 queda parcial en
    `base_conocimiento\cumplimiento-WEB-ENG-STD-001.md`.

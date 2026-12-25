---
id: SC-2026-056-alertas-de-uso-inusual
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 16
depende_de: [SC-2026-032, SC-2026-051]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/ (una revisión nueva, cada hora)   # lee la auditoría, el uso y los intentos de acceso
  - kb-mcp/src/config/                                     # los umbrales y el horario habitual
  - kb-mcp/src/http/admin/ (router)                        # las alertas y marcarlas como vistas
  - kb-mcp/web/ (Auditoría, Inicio)                        # la pestaña «Alertas» y su aviso
cumplimiento:
  datos_personales: true        # una alerta nombra a la persona y su dirección
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-056 — Alertas de uso inusual en Auditoría

## Problema
La auditoría registra las operaciones, pero nadie las mira hasta que hay un problema: una descarga masiva de documentos,
una lectura a deshoras o una racha de fallos de acceso pasan sin que el administrador se entere. Los datos para verlo ya
existen; falta evaluarlos y avisar. La auditoría del 2026-12-23 lo marca en la pantalla Auditoría.

## Evidencia
- Cada descarga de un documento queda auditada, con persona, hora y dirección: `descargar_documento` es una lectura
  `audited` (`src/service/documents.ts:264`; las clases de operación en `src/service/tracking.ts:54-58`).
- El uso se cuenta por persona y día (búsquedas, lecturas, consultas a grafos) en `uso/`, sin guardar qué se buscó
  (`src/usage/usage.ts:7-10`, `:138-142`).
- Los fallos de acceso ya bloquean: 5, 10 y 20 fallos en un día esperan 1, 5 y 15 minutos, y 50 dejan la cuenta cerrada
  hasta que la abre un administrador (`src/access/attempts.ts:5-11`); una dirección con 30 fallos en 15 minutos espera
  (`:16`). Los tokens rechazados de la última hora se cuentan por dirección
  (`src/service/rejected-tokens.ts:9-24`, `:45`).
- Hoy solo hay avisos sueltos en el panel (`src/service/security-notices.ts:54`, `:79`). La matriz de cumplimiento
  registra OBS-006 como PARCIAL: «solo se ve en el panel. No hay alerta activa hacia nadie»
  (`base_conocimiento\cumplimiento-WEB-ENG-STD-001.md`, fila OBS-006).

## Comportamiento esperado
- **Una revisión cada hora** evalúa reglas sobre lo que ya se registra, sin guardar nada nuevo:
  - **Descarga masiva**: una persona descarga más de `alerts.downloadsPerHour` documentos (20 por omisión) en una hora.
  - **Lectura masiva**: una persona lee en un día más de `alerts.readsPerDay` entradas (300 por omisión).
  - **Fuera de horario**: una escritura o una descarga fuera de `alerts.hours` (por omisión, 07:00–20:00 de lunes
    a viernes).
  - **Fallos repetidos**: una cuenta llega al bloqueo de 15 minutos o queda cerrada; una dirección llega a su límite; más
    de 20 tokens rechazados de una dirección en una hora.
- **Dónde se ve**: una pestaña «Alertas» en Auditoría (qué regla, quién, desde dónde, cuándo, y el enlace a las líneas de
  auditoría que la dispararon); un aviso en Inicio para los administradores y, con la SC-2026-051, en su bandeja.
- Una alerta se marca «vista» con una nota (queda en la auditoría: `ver_alerta`). Una misma regla y persona no repite su
  alerta en 24 horas.
- **Nada se bloquea solo**: la alerta informa; revocar o cerrar sesiones sigue siendo una decisión del administrador.

## Contrato
```yaml
- Configuración (claves calientes):
    alerts.downloadsPerHour: entero (por omisión 20)
    alerts.readsPerDay: entero (por omisión 300)
    alerts.hours: { desde: "07:00", hasta: "20:00", dias: [lun, mar, mie, jue, vie] }
- <configDir>/alertas.json: [{ id, regla, usuario?, direccion?, desde, hasta, lineas_auditoria, vista_por?, nota? }]
- GET  /api/admin/audit/alerts?vistas=false
- POST /api/admin/audit/alerts/:id/vista  { nota }
- Auditoría: ver_alerta
```

## Criterios de aceptación
1. `[mecanico]` 21 descargas de una persona en una hora dan una alerta «descarga masiva» con sus líneas de auditoría.
2. `[mecanico]` una escritura un sábado a las 23:00 da una alerta «fuera de horario»; la misma persona no repite la alerta
   de esa regla en 24 horas.
3. `[mecanico]` una cuenta que llega al bloqueo de 15 minutos da una alerta «fallos repetidos».
4. `[mecanico]` marcar una alerta vista exige una nota y queda en la auditoría.
5. `[mecanico]` ninguna regla revoca, bloquea ni cierra sesiones.
6. `[manual]` en el servidor real: descargar 21 documentos de prueba y ver la alerta en Auditoría y en Inicio.

## Alcance
- La revisión horaria, las alertas en Auditoría e Inicio, y su configuración.

## Fuera de alcance
- Enviar las alertas a un SIEM, por correo o a un chat: la SC-2026-051 decide los canales.
- Guardar lo que se buscó o leyó: las reglas cuentan, como el uso de hoy (SC-2026-034).

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Revierte en parte la excepción de OBS-006** (borrador SC-2026-047: avisos solo en el panel, sin alerta activa).
   **Recomendación**: alertas evaluadas por el servidor, vistas en el panel y en la bandeja de la 051; un SIEM sigue
   fuera, porque esta PC no tiene uno.
2. **¿Bloquear solo ante una descarga masiva?** **Recomendación**: no; una regla que bloquea a quien trabaja de noche
   corta el trabajo. Avisa, y decide una persona.
3. **Umbrales**: **Recomendación**: los de arriba por omisión, configurables; se ajustan tras el primer mes de alertas.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), pantalla Auditoría (página 2) y orden 5, «alertas
  de auditoría» (página 3). Relacionadas: SC-2026-032 (auditoría), SC-2026-034 (uso), SC-2026-016 (bloqueos),
  SC-2026-047 (excepciones), SC-2026-051 (avisos).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: implementada en `etapa-7` (sesión autónoma, con las 3 recomendaciones firmadas: el servidor evalúa y
  avisa en el panel y en la bandeja, sin SIEM; nada se bloquea solo; los umbrales por omisión, configurables).
  - `src/service/usage-alerts.ts`: `evaluateRules` lee la auditoría de la última hora, el uso del día
    (`UsageStore.days`), los intentos de acceso (`accounts.failuresOf` y `failuresFrom`, con `LOCK_STEPS`,
    `LOCKED_UNTIL_UNLOCKED` y `ADDRESS_LIMIT` de SC-2026-016) y los tokens rechazados por dirección
    (`RejectedTokens.addresses`, nuevo). `checkAlerts` deja fuera lo que la misma regla ya alertó de la misma persona (o
    dirección, cuando no hay persona) en 24 horas, guarda en `<configDir>/alertas.json` (las 500 más nuevas) y avisa
    `alerta_uso` a los administradores de todo el servidor (SC-2026-051). Corre al arrancar y cada hora.
  - **Decisión**: la regla «fuera de horario» necesita saber qué línea de auditoría es una escritura, y la línea no lo
    decía (la clase de operación vivía solo en `trackOperation`). Desde esta versión la línea de una escritura lleva
    `escritura: true`; es un dato de la operación, no de lo que se leyó ni se buscó, y las líneas viejas se leen igual.
  - Fallos repetidos: una cuenta con 20 fallos en un día desde una dirección (el bloqueo de 15 minutos) o 50 (cerrada);
    una dirección con 30 fallos en 15 minutos; más de 20 tokens rechazados de una dirección en una hora. Los
    candidatos salen de los fallos de acceso auditados de la última hora (`iniciar_sesion`, `autorizar_cliente`,
    `restablecer_contrasena`). Sin base de cuentas no hay intentos que mirar.
  - Las líneas del servidor mismo (`client: scheduler`, `servidor`) y los nombres desconocidos no cuentan para
    descargas ni horario.
  - `GET /audit/alerts?vistas=` y `POST /audit/alerts/:id/vista { nota }` (10 a 500 caracteres, auditoría
    `ver_alerta`), del administrador de todo el servidor. `/status` suma `alertas_sin_ver`.
  - 5 claves calientes: `alerts.downloadsPerHour` (20), `alerts.readsPerDay` (300), `alerts.hours.desde` (07:00),
    `alerts.hours.hasta` (20:00, sin incluirla) y `alerts.hours.dias` (lun–vie). 77 claves en total.
  - Panel: Auditoría en dos pestañas («Registro» y «Alertas», `?pestana=alertas`), la tabla de alertas con su enlace a
    las líneas (la referencia si es una, los registros de la persona si son varias) y el diálogo «Marcar vista» con su
    nota; Inicio con «Ver las alertas». Ayuda de Auditoría y `docs/04` al día.
  - Pruebas: `test/usage-alerts.test.ts` (criterios 1–5, la lectura masiva y las claves calientes) y `test/web.test.ts`
    (SC-2026-056), `server-config.test.ts` (77 claves).
  - No probado mecánicamente: que las líneas del propio servidor no cuenten (`personal`), y la llamada al arrancar y
    cada hora en `lifecycle.ts`.
  - **Mutaciones**: 24/24 detectadas (`herramientas/mutaciones-sc056.json`; dos sobrevivieron la primera vez y se
    agregaron los casos: escritura un día hábil después de las 20:00, y 25 operaciones que no son descargas).
  - De paso: `audit-catalog.test.ts` estaba rojo desde las specs 044–057 (22 operaciones nuevas sin nombre legible en
    `src/service/audit-catalog.ts`); se agregaron los nombres.

---
id: SC-2026-057-calendario-de-vencimientos
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 14
depende_de: [SC-2026-049]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/ (vencimientos, respaldos)   # junta lo que ya se calcula y programa la prueba mensual
  - kb-mcp/src/http/admin/ (router)                 # la ruta del calendario
  - kb-mcp/src/config/                              # el día de la prueba mensual
  - kb-mcp/web/ (Sistema → Vencimientos, Inicio)    # la página y su aviso
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-057 — El calendario de vencimientos y la prueba mensual del respaldo

## Problema
Lo que vence está repartido: los tokens avisan en Inicio, el certificado en la consola y en Inicio, las credenciales de
Git en Grafos, las revisiones a 180 días en Verificación, y la prueba del respaldo solo avisa cuando ya pasaron 35 días.
Nadie ve en un solo lugar qué vence este mes. Además, probar que un respaldo se restaura es un paso manual que se olvida.

## Evidencia
- **Tokens**: aviso 14 días antes (`src/service/health.ts:86`, `:286`).
- **Certificado**: aviso desde 30 días y problema desde 7 (`src/service/certificate.ts:13`, `:15`, `:43-46`).
- **Credenciales de Git**: `vence_en` con aviso 14 días antes (`src/service/graph-credentials.ts:34`, `:47`, `:142`).
- **Revisión del conocimiento**: 180 días después del veredicto (`src/knowledge/freshness.ts:11`, `:28-33`), que la cola
  muestra como `revisar_en` (`src/service/verification-queue.ts:182`).
- **Prueba del respaldo**: aviso a los 35 días sin una prueba correcta (`src/service/backups.ts:48`, `:453`). La prueba
  (`runTest`, `:307`) solo la lanza un administrador (`testBackup`, `:354-362`); el respaldo diario, en cambio, ya se
  programa y se revisa cada minuto (`tickBackups`, `:383`; `src/http/lifecycle.ts:99-103`).
- **Documentos y fin de acceso**: la SC-2026-049 (borrador) agrega «revisar el» del documento y «trabaja hasta» de la
  persona.

## Comportamiento esperado
- **Sistema → Vencimientos**: una sola lista, ordenada por fecha, de lo que vence en los próximos 90 días y de lo ya
  vencido: tokens, certificado, credenciales de Git, revisiones de conocimiento, documentos para revisar, fin de acceso
  de personas y la próxima prueba del respaldo. Cada fila dice qué es, cuándo vence, cuántos días faltan y lleva a donde
  se resuelve (la persona, Grafos, la entrada, el documento, Servidor). Filtra por clase y por proyecto.
- **No calcula nada nuevo**: cada clase sale de la función que ya la calcula; la página solo las junta.
- **Prueba mensual del respaldo**: el día `backup.testDay` de cada mes (1 por omisión), la misma revisión de cada minuto
  que hace el respaldo diario lanza `runTest` sobre el último respaldo correcto, con el usuario del sistema que ya
  programa el respaldo. El resultado queda en el historial de respaldos y, si falla, en Inicio como problema (y en la
  bandeja de los administradores con la SC-2026-051). La prueba a mano sigue igual.
- Inicio muestra «Vence este mes: N» con enlace al calendario, para los administradores.

## Contrato
```yaml
- GET /api/admin/expiries?dias=90&clase=&proyecto=
    → [{ clase: token | certificado | credencial_git | revision | documento | fin_acceso | prueba_respaldo,
         id, nombre, vence, dias, enlace }]
- Configuración: backup.testDay: entero 1–28 | null (null: sin prueba automática; por omisión 1)   # clave caliente
- Historial de respaldos: la prueba automática con origen «programado», igual que el respaldo diario
```

## Criterios de aceptación
1. `[mecanico]` el calendario incluye un token que vence en 10 días, un certificado a 20 días, una credencial de Git a
   5 días y una revisión vencida, ordenados por fecha, cada uno con su enlace.
2. `[mecanico]` cada clase sale de su función de hoy: cambiar `TOKEN_NOTICE_DAYS` o `REVIEW_DAYS` cambia el calendario
   sin tocar su código.
3. `[mecanico]` el día `backup.testDay`, la revisión de cada minuto lanza una sola prueba sobre el último respaldo
   correcto; un servidor que estuvo apagado ese día la hace al arrancar, una vez.
4. `[mecanico]` una prueba automática fallida aparece en Inicio como problema y queda en el historial.
5. `[mecanico]` `backup.testDay: null` no lanza pruebas automáticas.
6. `[manual]` en el servidor real: ver el calendario con el certificado (vence el 2027-01-28) y la primera prueba
   automática del respaldo en el historial.

## Alcance
- La página de vencimientos, su ruta, el aviso de Inicio y la prueba automática mensual del respaldo.

## Fuera de alcance
- Renovar algo desde el calendario: lleva a donde se renueva.
- Los datos que agrega la SC-2026-049: el calendario los muestra cuando existan.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **¿Página propia o sección de Inicio?** **Recomendación**: página propia en Sistema, con un resumen de una línea en
   Inicio; la lista completa no cabe en Inicio.
2. **Prueba automática**: ¿mensual o cada vez que hay respaldo? **Recomendación**: mensual (la prueba restaura el vault
   entero en una carpeta temporal y tarda); el aviso de 35 días queda como red por si no corre.
3. **Horizonte**: **Recomendación**: 90 días por omisión, con lo vencido siempre arriba.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), función nueva «Calendario de vencimientos»
  (página 3) y pantalla Servidor, «prueba mensual automática, con aviso del resultado» (página 2). Relacionadas:
  SC-2026-025 (respaldo), SC-2026-024 y SC-2026-031 (certificado), SC-2026-011 (credenciales), SC-2026-035 (revisión a
  180 días), SC-2026-049 (documentos y fin de acceso), SC-2026-051 (avisos).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: implementada en `etapa-7` (sesión autónoma, con las 3 recomendaciones firmadas).
  - **Calendario**: `src/service/expiries.ts` (`collectExpiries`, `expiries`, `expiringThisMonth`) junta lo que ya se
    calcula: `users.expiringSoon` y la fecha del token, `runningCertificate`, las credenciales de GitLab
    (`credentialExpiries`, nueva en `graph-credentials.ts`, sin el sellado), `reviewDue`/`reviewDate` y
    `documentReviewDue` preguntados por el último día del horizonte, `datos.fin_acceso` de las personas y la próxima
    prueba del respaldo (`nextScheduledTest`, o sin prueba mensual el aviso de 35 días desde la última correcta).
    Cada fila lleva `avisa`, que sale del umbral de aviso que su clase ya usa (`TOKEN_NOTICE_DAYS` para el token y el
    fin de acceso, `CERTIFICATE_NOTICE_DAYS`, `EXPIRY_WARNING_DAYS`; una revisión, un documento y la prueba, el mismo
    día): así el criterio 2 se cumple también con el token, y el panel no repite el número 14.
  - `GET /api/admin/expiries?dias&clase&proyecto` (`expiriesQuery`: 90 por omisión, 1 a 365), solo del administrador
    de todo el servidor (`requireWholeServer`): junta datos de todos los proyectos y del servidor. Lo vencido va siempre
    (cualquier antigüedad); lo futuro, hasta el horizonte.
  - `/status` suma `vencen_este_mes` (30 días, 0 para quien no administra todo el servidor); Inicio lo muestra con
    «Ver el calendario». Página `web/pages/ExpiriesPage.js` en Sistema → Vencimientos, con filtros recordados.
  - **Prueba mensual**: `backup.testDay` (clave caliente; 1 por omisión; 0 o `null`, ninguna; el panel guarda un
    número, por eso vale también el 0). `tickBackupTest` corre en la misma revisión de cada minuto que el respaldo
    diario y una vez al arrancar: desde el día del mes, si ese mes no se probó, prueba el último respaldo correcto
    como `servidor`. El mes se marca antes de correr (`ultima_prueba_programada` en el historial), igual que el día del
    respaldo programado: un reinicio a mitad no la repite. Espera si corre un respaldo o una prueba, y sin la clave no
    hace nada (el aviso de la clave ya está).
  - La prueba guarda su `origen` (`programado` | `pedido`). Si falla una programada, avisa
    `prueba_respaldo_fallida` a los administradores de todo el servidor. Inicio muestra como problema la última prueba
    fallida, sea programada o a mano (antes una prueba fallida solo se veía en el historial).
  - Pruebas: `test/expiries.test.ts` (criterios 1–5, la configuración por omisión, el permiso y la ruta),
    `test/web.test.ts` (SC-2026-057), `server-config.test.ts` (57 claves).
  - No probado mecánicamente: la llamada al arrancar en `lifecycle.ts` (el criterio 3 la cubre con un servicio nuevo
    sobre el mismo historial, que es lo que hace el arranque).
  - **Mutaciones**: 23/23 detectadas (`herramientas/mutaciones-sc057.json`).

---
id: SC-2026-025-respaldo-desde-el-panel
tipo: cambio
clase: funcion
estado: verificada
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-07
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E11
horas: 18
depende_de: [SC-2026-016, SC-2026-023, SC-2026-024]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/backup/respaldo.ts          # siempre cifrado; manifiesto firmado
  - kb-mcp/src/backup/cifrado.ts
  - kb-mcp/src/backup/restaurar.ts         # firma del manifiesto; configuración validada
  - kb-mcp/src/service/backups.ts          # nuevo: programar, ejecutar, probar, estado
  - kb-mcp/src/config.ts                   # claves backup.dir, backup.time, backup.keep
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/web/pages/ServerPage.js         # pestaña «Respaldo»
cumplimiento:
  datos_personales: true        # el respaldo lleva la exportación de usuarios
  datos_pago: false
  toca_auth: true               # lleva `clave.key` y la configuración
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-025 — El respaldo se programa, se ejecuta y se prueba desde el panel

## Problema
El respaldo es un comando en una tarea de Windows y el panel no dice si el último salió bien, cuándo fue ni dónde
está. Sin la clave en una variable de entorno, el vault y la configuración se escriben **sin cifrar** y solo avisa
por consola, con `clave.key` adentro. La revisión semanal y el simulacro mensual de restauración son comandos que hoy
hace una sola persona.

## Evidencia (verificada contra el código el 2026-11-27 y de nuevo el 2026-12-07 sobre `etapa-7` = `01fe7af`)
- `src/cli/kb.ts:839-866`: `kb respaldo <carpeta> [--conservar] [--fuentes]`; `createBackup` solo se llama ahí.
- `src/backup/cifrado.ts:8,26-29`: sin `KB_RESPALDO_CLAVE` el respaldo va en claro, con un aviso
  (`src/cli/kb.ts:843`).
- `src/backup/respaldo.ts:35`: lleva `kb.config.json`, `usuarios.json`, `clave.key` y `grafos/config.json`. Desde
  SC-2026-037 lleva además `codigo.bundle` (el código, solo cifrado) y `descifrar.mjs` en claro
  (`src/backup/respaldo.ts:20-26`).
- `src/backup/restaurar.ts:111-118` y `:124-139`: el manifiesto solo trae sumas SHA-256, sin firma; la configuración se
  restaura sin validarla.
- `src/cli/kb.ts:341-385`: `kb restaurar` se niega sobre una carpeta con contenido y nunca toca la del servidor.
- `docs/05-guias/01-instalacion-servidor.md:460-515`: clave, tarea «KB respaldo» y simulacro mensual, por consola;
  la revisión semanal de la carpeta está en `docs/05-guias/02-configuracion-y-uso.md:172`.
- Con SC-2026-023 el servidor corre con la cuenta `kb-servicio` y recibe sus secretos (entre ellos la clave del
  respaldo, `src/supervisor/protocol.ts:15-20`) por el canal del supervisor; esa cuenta no escribe en el perfil del
  administrador, donde hoy está el destino (`OneDrive\Respaldos-KB`).
- En `web/` la palabra «respaldo» aparece solo en «códigos de respaldo» y en «Secretos de arranque» (SC-2026-023).

## Comportamiento esperado
- **Sistema → Servidor → Respaldo** (administrador): el último respaldo (fecha, tamaño, duración, resultado, carpeta),
  los 30 anteriores, la programación (hora diaria y cuántos conservar) y «Respaldar ahora».
- El servidor programa y ejecuta el respaldo él mismo; la tarea de Windows deja de hacer falta.
- **Dónde vive la programación**: en `kb.config.json`, con el mecanismo de SC-2026-024 (validada, auditada, con su
  versión anterior): `backup.dir` (la carpeta de destino) es de **instalación** y se muestra; `backup.time` (HH:MM) y
  `backup.keep` (1 a 365) se aplican **en caliente**. «Programar» en la pestaña escribe esas dos claves por el mismo
  camino.
- **Destino fuera de los perfiles**: `backup.dir` no puede estar bajo `C:\Users\` (la cuenta del servidor no escribe
  ahí); por omisión, `<carpeta de configuración>\..\respaldos` (en la instalación de SC-2026-023, `C:\kb\respaldos`).
  La copia fuera de la máquina la hace una carpeta compartida de TI con permiso de escritura para `kb-servicio`.
- **La clave**: el servidor la toma del canal del supervisor (SC-2026-023) y la guarda solo en su memoria; lanzado a
  mano, de `KB_RESPALDO_CLAVE`. Nunca la escribe en disco ni la devuelve por ninguna ruta.
- **Siempre cifrado**: sin clave de respaldo, «Respaldar ahora» y el respaldo programado responden 409
  `NO_BACKUP_KEY` y el panel lo dice en Inicio. `kb respaldo` por consola hace lo mismo: ya no escribe en claro.
- El manifiesto va firmado con una clave derivada de la clave de respaldo; restaurar rechaza un manifiesto sin firma
  válida o con archivos de otro respaldo.
- **Probar la restauración**: restaura el respaldo elegido en una carpeta temporal, corre la validación del vault y
  la de la cadena de auditoría, muestra el resultado (notas, commits, problemas) y borra la carpeta. Reemplaza al
  simulacro mensual; Inicio avisa si pasaron más de 35 días sin una prueba correcta.
- Inicio avisa si el último respaldo correcto tiene más de 26 horas o si el último intento falló.
- El código del servidor ya viaja cifrado en el respaldo (`codigo.bundle`, SC-2026-037): esta spec no lo cambia.
- Restaurar la configuración de un respaldo valida `kb.config.json` con el esquema estricto y no pisa las claves de
  instalación sin que se pida de forma expresa.

## Contrato
```yaml
- GET  /api/admin/backups                         # administrador
  respuesta: { programacion: { hora, conservar }, destino, clave_cargada: boolean,
               respaldos: [{ id, en, tamano, duracion_s, resultado: ok|fallo, motivo?, cifrado: true,
                             prueba?: { en, resultado, notas, problemas } }] }
- PUT  /api/admin/backups/schedule                # administrador de todos los proyectos + confirmación;
                                                  # { hora: HH:MM, conservar: 1..365 } → backup.time, backup.keep
- POST /api/admin/backups                         # administrador + confirmación; 202, corre en segundo plano
- POST /api/admin/backups/:id/test                # administrador; 202
- errores: [409 NO_BACKUP_KEY, 409 BACKUP_RUNNING]
- auditoría: `respaldar` (resultado, tamaño), `probar_respaldo`, `programar_respaldo` (con `cambios[]` de SC-2026-024)
- no existe ninguna ruta que descargue un respaldo ni que devuelva la clave
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/backup.test.ts` sale 0: sin clave no se escribe ningún archivo y responde
   `NO_BACKUP_KEY`; con clave, ningún archivo del respaldo contiene texto en claro del vault; un manifiesto alterado o
   con un archivo de otro respaldo se rechaza al restaurar.
2. `[mecanico]` la misma prueba: «probar» restaura en una carpeta temporal, informa el número de notas y la borra al
   terminar, también si falla.
3. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: la programación corre a su hora con un reloj de prueba y
   conserva solo los últimos N; dos respaldos a la vez responden 409 `BACKUP_RUNNING`.
4. `[manual]` en el servidor real: «Respaldar ahora» y «Probar la restauración» terminan en verde y la tarea de
   Windows «KB respaldo» se quita.
5. `[mecanico]` `npm run check` sale 0.

## Alcance
- Programación, ejecución, estado, cifrado obligatorio, firma, prueba de restauración, avisos, las tres claves
  `backup.*`, guías 1, 2 y 3, docs/03, `seguridad.md`.

## Fuera de alcance
- **Descargar un respaldo por la web**: se lleva el vault entero y `clave.key`. El respaldo se recoge en su carpeta.
- **Restaurar sobre el vault en uso desde el panel**: exige el servidor detenido y es el caso en que el panel puede
  no estar. Queda como procedimiento de consola, documentado y ensayado con «Probar la restauración».
- Cambiar la carpeta de destino desde el panel (es de instalación).
- El `git bundle` del código: ya lo hizo SC-2026-037.

## Para revisar
Firmada el 2026-12-07 («si»): se implementa con las siete recomendaciones de abajo, ya volcadas en «Comportamiento
esperado». Toca la autenticación y datos personales: lleva revisión de seguridad antes de cerrarse. Queda en la rama
`etapa-7` y pasa a `main` con SC-2026-023 y SC-2026-024. Antes de desplegarla, la clave del respaldo tiene que estar
cargada (Sistema → Servidor → Secretos de arranque): desde entonces la tarea «KB respaldo» sin clave falla, a propósito.

1. Los respaldos anteriores a esta spec pueden estar sin cifrar en OneDrive. **Recomendación**: revisarlos una vez y
   borrar los que estén en claro, después de tener uno cifrado y probado.
2. ¿`clave.key` dentro del respaldo? **Recomendación**: sí, mientras el respaldo sea siempre cifrado; sin ella no se
   recuperan los segundos factores.
3. Las credenciales de GitLab siguen fuera del respaldo (SC-2026-011): tras restaurar se cargan de nuevo.
4. ¿Dónde viven la programación y el destino? **Recomendación**: en `kb.config.json`, con el mecanismo de SC-2026-024:
   `backup.dir` de instalación, `backup.time` y `backup.keep` en caliente.
5. El destino de hoy (OneDrive, en el perfil del administrador) no lo puede escribir la cuenta del servidor.
   **Recomendación**: un destino fuera de los perfiles (`C:\kb\respaldos`, o una carpeta compartida de TI con permiso
   para `kb-servicio`, que hace la copia fuera de la máquina); pedirla a TI junto con el puerto y el DNS.
6. ¿De dónde sale la clave? **Recomendación**: del canal del supervisor, solo en memoria; lanzado a mano, de
   `KB_RESPALDO_CLAVE`.
7. El `git bundle` del código ya lo dejó SC-2026-037. **Recomendación**: sacarlo del alcance.

## Trazas
- Revisión crítica del 2026-11-27 (inventario consola ↔ panel, filas 22, 23 y 50; frente de seguridad, hallazgo A4).
- ADR-001 (vault con git local), guía 1 §respaldo, SC-2026-011 (qué no viaja en el respaldo), SC-2026-037 (el código
  en el respaldo), SC-2026-023 (secretos por el canal), SC-2026-024 (claves de la configuración).
- Implementación (2026-12-07, en `kb-mcp-e7`, rama `etapa-7`):
  - `src/backup/`: `cifrado.ts` (`sign` y `verify` del manifiesto, HMAC-SHA256 con una clave derivada de la del respaldo
    con su propia sal y un propósito aparte), `respaldo.ts` (sin clave no escribe nada, `NO_PASSPHRASE`; manifiesto
    versión 2 con `id` y `firma`), `restaurar.ts` (firma antes de descifrar; versión 1 solo con `acceptUnsigned`;
    configuración validada con `configProblems` y sin las claves de la instalación salvo `keepInstallation`),
    `historial.ts` (`respaldos.json`: los respaldos, su prueba y el día del último programado).
  - `src/config.ts`: `backup.dir` (instalación; por omisión `respaldos` al lado de la configuración), `backup.time` y
    `backup.keep` (en caliente): la configuración pasa de 37 a 40 claves.
  - `src/service/backups.ts` (estado, «Respaldar ahora», «Probar la restauración», programación, el respaldo del día y
    los avisos de Inicio), rutas `/backups`, códigos `NO_BACKUP_KEY` y `BACKUP_RUNNING` (409), el respaldo del día
    mirado cada minuto por el servidor, y `kb serve` le pasa la clave (del supervisor, o de `KB_RESPALDO_CLAVE`).
  - CLI: `kb respaldo` sin clave sale con 2 sin escribir nada; `kb restaurar --sin-firma --con-instalacion`.
  - Panel: Sistema → Servidor → pestaña «Respaldo» (`ServerBackupTab`, `BackupBox`, `web/core/backups.js`).
  - Documentación: `docs/03` (Parte 8), `docs/04`, `seguridad.md` y las guías 1, 2 y 3 con sus PDF.
  - Pruebas: `test/backup.test.ts` (criterios 1 y 2, avisos de Inicio, configuración restaurada), `test/admin-api.test.ts`
    (criterio 3), `test/restaurar.test.ts`, `test/cli.test.ts`, `test/config.test.ts`, `test/web.test.ts`.
- Precisiones:
  1. Desde esta spec no hay respaldo sin clave, tampoco por consola: las pruebas que respaldaban en claro pasan a
     cifrar, y un byte cambiado lo detecta el descifrado (GCM) antes que el sha256.
  2. Un manifiesto que dice otra cosa ya no llega a la comparación: lo frena la firma. La comparación con
     «DIFERENCIAS» queda para un manifiesto de versión 1 restaurado con `--sin-firma`.
  3. «Un archivo de otro respaldo» se rechaza por el sha256 firmado del manifiesto: descifrado con la misma clave, su
     contenido no es el que el manifiesto lista. No hizo falta atar cada archivo al `id` del respaldo.
  4. Restaurar deja afuera, salvo `--con-instalacion`, `auth.database`, `trustProxy`, `admin.enabled` y `tls` entero
     (sin la clave privada el certificado no sirve), y también `auth.personalTokensUntil`, que sin la base de cuentas
     no deja arrancar. El simulacro en la misma máquina usa `--con-instalacion`; una mudanza, no.
  5. La prueba separa `problemas` (lo que hace fallar la restauración: un error o un dato del manifiesto que la copia no
     tiene) de `hallazgos` (lo que la validación encuentra en el vault, como enlaces rotos, que también sale en Salud):
     los problemas propios del vault no hacen fallar el respaldo.
  6. La carpeta en un perfil de usuario se avisa y hace fallar el respaldo solo con el supervisor (la cuenta del
     servidor no escribe ahí); un servidor lanzado a mano, y las pruebas, que usan la carpeta temporal del usuario,
     respaldan igual.
  7. El respaldo del día se mira cada minuto y se marca antes de correr: uno que falla no se repite cada minuto; queda
     como un registro y en Inicio. Un servidor apagado a esa hora lo hace al volver el mismo día.
  8. Inicio no dice nada de los respaldos en un servidor que nunca respaldó, sin hora y sin supervisor (uno lanzado a
     mano para probar); con cualquiera de las tres, avisa lo que falta.
  9. La auditoría anota el pedido (`pedir_respaldo`, `pedir_prueba_respaldo`) y, al terminar, el resultado
     (`respaldar`, `probar_respaldo`) con `counts` (bytes y segundos; notas y commits). Los respaldos hechos por
     consola no entran en el historial del panel.
  10. «Programar» usa el guardado de SC-2026-024 (`applyConfigChanges`, auditado como `programar_respaldo`); su hora
      vacía (`null`) deja de respaldar solo.
- Verificación (2026-12-07): criterios 1, 2, 3 y 5 en verde. Mutaciones 32/32 (`herramientas/mutaciones-sc025.json`: 28 a la
  primera; las 4 que sobrevivieron murieron tras reforzar las pruebas en `7689357`, `mutaciones-sc025-dos.json`); batería
  682/682 sobre `c451094` (48 min), con tipos y lint en 0. Quedan el criterio
  4 (manual, en el servidor real) y la revisión de seguridad (toca la autenticación y datos personales).
- Criterio 4, en el servidor real (código `ffec09a`, lanzado a mano con `herramientas/levantar-servidor.ps1`),
  el 2026-12-17:
  - «Respaldar ahora»: `kb-respaldo-20261217-1142`, resultado ok, 50,9 MB en 36,9 s, en
    `base_conocimiento\respaldos` (el destino por omisión, al lado de la carpeta de configuración).
  - «Probar la restauración» sobre ese respaldo, a las 13:51: ok, 2082 notas y 1778 commits, sin problemas
    (`respaldos.json`).
  - La tarea de Windows «KB respaldo» ya no existía: `Unregister-ScheduledTask` respondió que no la encuentra. Su
    último respaldo en `OneDrive\Respaldos-KB` es del 2026-11-24.
  - Recomendación 1 de «Para revisar»: los 17 respaldos viejos de `OneDrive\Respaldos-KB` (del 05/11 al 24/11)
    están cifrados; fuera de `manifiesto.json`, ningún archivo en claro. No hay nada que borrar.
- Revisión de seguridad (2026-12-17, solo lectura, de un revisor que no vio las conclusiones de quien implementó;
  cada hallazgo se comprobó después contra el código): **ni crítico ni alto**. Se sostienen las afirmaciones de
  la spec: siempre cifrado y sin clave no escribe nada; sal por respaldo e IV por archivo; la firma con su propia
  clave derivada, comparada en tiempo constante y comprobada antes de descifrar; ninguna ruta descarga un respaldo
  ni devuelve la clave; el `id` de `/backups/:id/test` solo busca en el historial; la prueba borra su carpeta
  también si falla; el panel muestra todo como texto. Hallazgos:
  - Medios: (1) la clave no tiene largo mínimo (`src/service/server-admin.ts:89`) y `scrypt` usa N=2^15
    (`src/backup/cifrado.ts:32`); (2) `descifrar.mjs` va en claro fuera de la firma (`src/backup/respaldo.ts:297`)
    y `docs/06-relevo.md` lo ejecuta con la clave en el entorno.
  - Bajos: (3) la clave en el entorno del usuario llega a cada `git` hijo (`src/vault/git.ts:80-81`); (4) la copia
    en claro del temporal no se barre si el proceso muere; (5) respaldar y probar no exigen un administrador de
    todos los proyectos; (6) la poda borra por nombre de carpeta; (7) la prueba no ata la carpeta a su registro;
    (8) `ruta` del manifiesto sin validar con `--sin-firma`; (9) el manifiesto en claro trae rutas y el equipo;
    (10) menores: un respaldo programado y uno pedido pueden arrancar juntos, un fallo al anotar el resultado no
    deja rastro, y la guía no dice que al cambiar la clave hay que conservar la anterior.
  - Decisión del usuario (2026-12-17): la spec pasa a `verificada`; 1 (el largo mínimo), 2, 3 (el entorno de
    `git`), 4, 6, 7, 8 y 10 van a **SC-2026-040**; el `scrypt` más caro (pide un formato nuevo), 5 y 9 quedan
    fuera por ahora.

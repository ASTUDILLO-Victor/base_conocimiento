---
id: SC-2026-040-respaldo-endurecido
tipo: cambio
clase: funcion
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-17
actualizada: 2026-12-18
programa: Etapa 7 — curación y todo desde el panel (revisión de seguridad de SC-2026-025)
paso: —
horas: 10
depende_de: [SC-2026-025]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/backup/cifrado.ts           # largo mínimo de la clave para respaldar
  - kb-mcp/src/backup/respaldo.ts          # poda solo lo firmado con la clave; huella del descifrador
  - kb-mcp/src/backup/restaurar.ts         # `ruta` del manifiesto dentro de la carpeta
  - kb-mcp/src/backup/historial.ts         # el registro guarda el `id` y el commit del manifiesto
  - kb-mcp/src/service/backups.ts          # prueba atada al registro; carrera y fallos sin rastro
  - kb-mcp/src/service/server-admin.ts     # el secreto «respaldo» con largo mínimo
  - kb-mcp/src/vault/git.ts, src/builder/git.ts   # `git` sin los secretos en su entorno
  - kb-mcp/src/cli/kb.ts                   # `kb serve` barre el temporal; `kb respaldo` con largo mínimo
  - kb-mcp/web/components/organisms/BackupBox.js  # huella del descifrador; clave corta
  - kb-mcp/docs/06-relevo.md, docs/03-guia-instalacion-y-pruebas.md, docs/05-guias/*
cumplimiento:
  datos_personales: true        # el respaldo lleva la exportación de usuarios
  datos_pago: false
  toca_auth: true               # la clave del respaldo y `clave.key`
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-040 — El respaldo, endurecido tras su revisión de seguridad

## Problema
La revisión de seguridad de SC-2026-025 (2026-12-17) no encontró nada crítico ni alto, pero sí dos hallazgos medios y
varios bajos que, juntos, dejan al respaldo más débil de lo que promete: una clave de un carácter cifra igual; el
programa que abre el respaldo en una máquina nueva va sin firma y se ejecuta con la clave en el entorno; una copia en
claro puede quedar olvidada en el temporal; la poda y la prueba confían en el nombre de la carpeta.

## Evidencia (verificada contra el código el 2026-12-17 sobre `etapa-7` = `92bca77`)
- `src/backup/cifrado.ts:37-39` y `src/service/server-admin.ts:89`: cualquier clave no vacía sirve, también por el
  panel (`src/http/admin/schemas.ts:263`, de 1 a 500 caracteres). `docs/03-guia-instalacion-y-pruebas.md:352` pide
  veinte o más, pero nada lo exige.
- `src/backup/respaldo.ts:297`: `descifrar.mjs` se copia al respaldo fuera de `archivos`, así que la firma del
  manifiesto no lo cubre; `docs/06-relevo.md:58-66` lo ejecuta con `KB_RESPALDO_CLAVE` cargada.
- `src/vault/git.ts:80-81` y `src/builder/git.ts:94`: cada `git` hijo hereda `process.env` entero, con la clave del
  respaldo y la de la base si el servidor se lanzó a mano (`docs/03-guia-instalacion-y-pruebas.md:357` la guarda en
  el entorno del usuario).
- `src/backup/respaldo.ts:219`, `src/service/backups.ts:272` y `src/backup/restaurar.ts:305`: la copia en claro (el
  vault, `usuarios.json`, `clave.key`) se arma en el temporal y solo se borra en un `finally`; nada barre las que deja
  un proceso que muere.
- `src/backup/respaldo.ts:159-173`: la poda cuenta y borra las carpetas cuyo nombre cumple `kb-respaldo-…`, sin mirar
  qué tienen.
- `src/service/backups.ts:274-279` y `src/backup/historial.ts:26-41`: la prueba restaura la carpeta del registro y la
  compara solo con su propio manifiesto; el registro no guarda el `id` ni el commit del respaldo.
- `src/backup/restaurar.ts:157-160` y `:239`: `ruta` del manifiesto va a `path.join` sin comprobar que quede dentro de
  la carpeta; con la firma (versión 2) solo la controla quien tiene la clave, con `--sin-firma` (versión 1) no.
- `src/service/backups.ts:332-341`: `tickBackups` mira `running`, espera `markScheduled` y recién después lanza; en
  ese tiempo puede entrar «Respaldar ahora». `launch` (`:189-205`) limpia `running` al terminar aunque ya sea de otro, y
  un error al anotar el resultado (`:177`, `:298`) de un respaldo pedido o de una prueba no deja rastro (el del
  programado sí sale en la consola, `src/http/lifecycle.ts:90`).

## Comportamiento esperado
- **Clave de 20 caracteres o más para respaldar.** El secreto «respaldo» más corto se rechaza al guardarlo (400
  `INVALID_ARGUMENT`). Un servidor que arranca con una clave corta no respalda: «Respaldar ahora» y el programado
  responden 409 `NO_BACKUP_KEY` con el motivo, y Inicio y la pestaña lo dicen. `kb respaldo` sale con 2 sin escribir
  nada. Restaurar y «Probar la restauración» aceptan cualquier clave: los respaldos viejos se siguen abriendo.
- **La huella del descifrador, fuera del respaldo.** La pestaña Respaldo y `kb respaldo` muestran el sha256 de
  `descifrar.mjs`; `docs/06-relevo.md` lo trae escrito, dice que se guarde junto con la clave en el gestor de
  contraseñas, y que antes de ejecutarlo se compare con `Get-FileHash`. Si no coincide, no se ejecuta.
- **`git` sin secretos.** Los procesos `git` del servidor reciben el entorno sin `KB_RESPALDO_CLAVE` ni
  `KB_DB_PASSWORD`.
- **El temporal, barrido.** Al arrancar, `kb serve` borra del temporal las carpetas `kb-respaldo-*`,
  `kb-prueba-respaldo-*` y `kb-restaurar-*` de más de una hora (un respaldo tarda menos de un minuto; una restauración
  por consola en curso es más nueva).
- **La poda, solo de lo propio.** Cuentan y se borran solo las carpetas cuyo `manifiesto.json` tiene una firma válida
  con la clave actual; las demás no se tocan y se nombran en los avisos del respaldo.
- **La prueba, atada a su registro.** El registro guarda el `id` y el commit del manifiesto; la prueba falla si la
  carpeta trae otro respaldo. Un registro anterior a esta spec se prueba como hoy y lo dice en `hallazgos`.
- **Las rutas del manifiesto, dentro.** Una `ruta` absoluta, con unidad, con `..` o que sale de la carpeta rechaza
  el respaldo antes de descifrar o copiar nada, con firma o sin ella.
- **Un trabajo por vez, y con rastro.** El respaldo programado reserva el turno antes de esperar; `launch` solo limpia
  el turno que es suyo; un error al anotar el resultado sale en la consola del servidor.
- **Cambiar la clave**: las guías dicen que la anterior se conserva mientras haya respaldos hechos con ella.

## Contrato
```yaml
- GET /api/admin/backups                          # agrega:
    clave_corta: boolean                          # hay clave, pero no llega al mínimo: no se respalda
    descifrador_sha256: string                    # huella de descifrar.mjs, el de este código
- PUT /api/admin/server/secrets/respaldo          # valor < 20 caracteres → 400 INVALID_ARGUMENT
- historial (respaldos.json): cada respaldo ok agrega manifiesto: { id, commit }
- errores: los mismos (409 NO_BACKUP_KEY con el motivo de la clave corta)
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/backup.test.ts` sale 0: con una clave de 19 caracteres no se escribe nada y responde
   `NO_BACKUP_KEY`; con esa clave un respaldo existente se restaura y se prueba; la poda deja una carpeta con nombre
   de respaldo y sin firma válida, y la nombra en los avisos; la prueba de una carpeta con otro respaldo válido falla.
2. `[mecanico]` `node --test test/restaurar.test.ts` sale 0: un manifiesto de versión 1 con `--sin-firma` y una
   `ruta` con `..` se rechaza sin escribir nada fuera de la carpeta de destino.
3. `[mecanico]` `node --test test/git.test.ts` sale 0: un `git` lanzado por el servidor no ve `KB_RESPALDO_CLAVE` ni
   `KB_DB_PASSWORD`.
4. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: el secreto «respaldo» corto se rechaza; el programado y
   «Respaldar ahora» a la vez dejan un solo respaldo y un 409 `BACKUP_RUNNING`; `descifrador_sha256` es el sha256 de
   `scripts/descifrar-respaldo.mjs`.
5. `[mecanico]` `node --test test/lifecycle.test.ts` sale 0: al arrancar se borran las carpetas del temporal de más
   de una hora y quedan las más nuevas.
6. `[mecanico]` `node --test test/texts.test.ts` sale 0: la huella escrita en `docs/06-relevo.md` es la del
   descifrador de hoy (si alguien lo cambia, la prueba obliga a actualizar la guía).
7. `[mecanico]` `npm run check` sale 0.
8. `[manual]` en el servidor real: «Respaldar ahora» y «Probar la restauración» en verde, y la huella de la pestaña
   coincide con `Get-FileHash` del `descifrar.mjs` del respaldo nuevo.

## Alcance
- Lo de «Comportamiento esperado»; `docs/03`, `docs/06-relevo.md`, guías 1, 2 y 3 con sus PDF, `seguridad.md`.

## Fuera de alcance
- **Un `scrypt` más caro** (N=2^17): pide un formato nuevo de archivo cifrado (`KBR2`, con los parámetros en la
  cabecera) y que `descifrar.mjs` lea los dos. Con una clave de 20 caracteres o más, el de hoy alcanza.
- Que respaldar y probar exijan un administrador de todos los proyectos (hallazgo 5): hoy hay un solo administrador.
- Sacar del manifiesto en claro las rutas y el nombre del equipo (hallazgo 9).
- Pedir la clave en cada arranque en lugar de guardarla en el entorno: lo resuelve el supervisor, con la mudanza a
  `C:\kb` (SC-2026-023).

## Para revisar
Firmada el 2026-12-17 («si, firmo la 040 con las 4 recomendaciones»): se implementa con las
recomendaciones de abajo, en la rama `etapa-7`; pasa a `main` con el OK del usuario.

1. ¿Cuántos caracteres como mínimo? **Recomendación**: 20, lo que la guía ya pide. La clave de hoy tiene 34 (contada
   por el usuario el 2026-12-17 con `.Length` de la variable, sin mostrarla): no hay que cambiarla.
2. ¿Dónde queda la huella del descifrador? **Recomendación**: en `docs/06-relevo.md` y en el gestor de contraseñas,
   junto con la clave: los dos lugares están fuera de la carpeta de respaldos.
3. ¿La poda por firma o por el historial del servidor? **Recomendación**: por firma, que sirve también para
   `kb respaldo --conservar`. Consecuencia: después de cambiar la clave, los respaldos con la anterior no se podan
   solos; se borran a mano cuando ya no hagan falta.
4. Tras implementarla, **Recomendación**: una revisión de seguridad corta del cambio, como la de SC-2026-025.

## Trazas
- Revisión de seguridad de SC-2026-025, 2026-12-17: hallazgos 1 (el largo mínimo), 2, 3 (el entorno de `git`), 4, 6,
  7, 8 y 10. Decisión del usuario ese día: SC-2026-025 pasa a `verificada` y estos arreglos van a esta spec.
- Implementada el 2026-12-17/18 en `etapa-7`: `4fab17c` (el cambio), `db46102`, `065ec1c` y `e6f0809` (pruebas).
  Mutaciones 55/55 muertas (`herramientas/mutaciones-sc040.json`, más 3 de consola en
  `mutaciones-sc040-consola.json`). Criterios 1 a 7 cumplidos el 2026-12-18: batería por archivo 773/773 en 91
  archivos sobre `e6f0809`, `typecheck` y `biome check` en 0. Huella de `descifrar.mjs` de hoy:
  `e44428a71516d340fd0134ca36938f0dd7ae619ad6c8db952bc43709a65b92fb`.
- Precisiones de la implementación:
  - La nota de un registro anterior a esta spec va en los `avisos` de la prueba, no en `hallazgos`: la prueba no
    encontró nada malo, solo no pudo comprobar algo.
  - El respaldo mira la clave corta antes de crear la carpeta: con 19 caracteres no queda nada escrito.
  - La carrera se cerró marcando el día dentro del trabajo lanzado (el turno se toma en el mismo tic que mira
    `running`); con eso `launch` ya no puede limpiar un turno ajeno y no hizo falta la guarda de «solo el suyo».
  - El barrido del temporal usa el reloj real y nunca borra una carpeta con el nombre de los respaldos de verdad
    (`FOLDER_NAME`); la poda verifica una firma por carpeta.
  - El formulario del panel también exige los 20 caracteres; que `ServerPage` le pase el nombre del secreto no tiene
    prueba propia.
  - `src/builder/git.ts` también hereda el entorno sin los dos secretos.
- El servidor real no tiene `backup` en su `kb.config.json`: hoy no se respalda solo. Se programa desde el panel
  (Sistema → Servidor → Respaldo) o con esa clave en el archivo.
- Falta el criterio 8 (manual, en el servidor real después de pasar a `main` y reiniciar) y la revisión de seguridad
  corta de la recomendación 4.
- 2026-12-21, criterio 8, en el servidor real reiniciado con `e3398b3`: al volver después de su hora (13:00), el servidor
  hizo solo el respaldo del día, `kb-respaldo-20261221-1541` (programado, en verde, 16,5 s; en lugar de «Respaldar ahora»,
  el mismo camino); la huella de su `descifrar.mjs` es `e44428a7…92fb`, la del código y la de `docs/06-relevo.md`. La
  prueba de restauración se hizo por consola, a pedido del usuario («pruébalo»): `kb restaurar` sobre carpetas nuevas
  coincide en los 19 controles (commit, 1808 commits, entradas por tipo, 2639 registros de auditoría con la cadena
  íntegra, código `e3398b3`) y `kb validar` de la copia sale sin enlaces rotos, duplicados ni problemas de carga; la copia
  se borró. Es la misma comprobación que «Probar la restauración», sin su registro en el historial del panel. Sigue
  pendiente la revisión de seguridad corta (recomendación 4).
- 2026-12-22, revisión de seguridad corta (recomendación 4), de un revisor independiente sobre `10399fa..e6f0809` leído
  contra el código de `etapa-7`: **aprobación condicional**, sin hallazgos críticos ni altos. Un medio (SEC-1: una copia
  de un respaldo genuino con un nombre «futuro» saca a los reales de la poda, porque la firma no ata el nombre de la
  carpeta; confirmado leyendo el código) y tres bajos (SEC-2: `kb_respaldo_clave` en minúsculas llega a git; SEC-3: la
  copia en claro que no se pudo borrar queda sin aviso y el barrido es solo al arrancar; SEC-4: mirar el destino no
  tiene tope). Revisado y correcto: el largo y la normalización de la clave, la firma (HMAC con clave propia y
  comparación en tiempo constante), las rutas del manifiesto al restaurar, los enlaces y uniones en el barrido y la poda,
  la huella de `descifrar.mjs` y el cifrado. Los arreglos van en SC-2026-048, firmada ese día. Pasa a `verificada`.

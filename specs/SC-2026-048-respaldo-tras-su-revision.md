---
id: SC-2026-048-respaldo-tras-su-revision
tipo: cambio
clase: seguridad
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-22
actualizada: 2026-12-22
programa: Etapa 8 — revisión de seguridad corta de SC-2026-040
paso: —
horas: 8
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/backup/respaldo.ts      # la poda (qué carpeta es propia y en qué orden), el tope del manifiesto, el barrido
  - kb-mcp/src/backup/cifrado.ts       # no guardar claves de sales ajenas
  - kb-mcp/src/vault/git.ts            # qué variables del servidor no hereda un git
  - kb-mcp/src/service/backups.ts      # el barrido también en cada respaldo diario; el aviso si el temporal no se pudo borrar
  - kb-mcp/docs/05-guias/01-instalacion-servidor.md   # el temporal, en una carpeta solo de la cuenta del servicio
cumplimiento:
  datos_personales: true        # el temporal en claro lleva usuarios.json
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-048 — El respaldo, tras su revisión de seguridad

## Problema
La revisión de seguridad corta de SC-2026-040 (criterio pendiente de esa spec), hecha el 2026-12-22 por un revisor
independiente, dio **aprobación condicional**: ningún hallazgo crítico ni alto, uno medio y tres bajos. El medio
rompe justo lo que la 040 prometió: que un extraño con escritura en el destino no pueda sacar los respaldos reales.

## Evidencia (verificada sobre `etapa-7` = `2c2a3f2`)
- **SEC-1 (medio)**, `src/backup/respaldo.ts:194-213` (`prune`): ordena las carpetas por **nombre** y cuenta como propia
  toda la que tenga un manifiesto firmado con la clave. La firma no ata el nombre de la carpeta: `id` es aleatorio
  (`:381`) y nadie compara `creado` con el nombre. Quien copie N veces un respaldo genuino con nombres «futuros»
  (`kb-respaldo-29991231-2359`, `-2`…) llena los primeros N lugares, y el respaldo siguiente borra los reales. Leído por
  el revisor y confirmado leyendo el código; no se ejecutó. Si el extraño también puede borrar, no necesita el truco:
  por eso es medio y no alto.
- **SEC-2 (bajo)**, `src/vault/git.ts:13-20` (`withoutServerSecrets`): copia `process.env` con `{ ...env }`, que en
  Windows pierde la búsqueda sin distinguir mayúsculas, y borra solo `KB_RESPALDO_CLAVE` y `KB_DB_PASSWORD` escritas así.
  Un servidor lanzado a mano con `$env:kb_respaldo_clave` pasa la clave a cada git, a sus hooks y a sus ayudantes de
  credenciales. Comprobado por el revisor con una variable inocua. Tampoco se retiran `KB_TOKEN` ni otras `KB_*`.
- **SEC-3 (bajo)**, `src/backup/respaldo.ts:412-415` y `src/service/backups.ts:330`: el borrado del temporal en claro
  (el vault clonado, `clave.key`, `usuarios.json`) es `rm(...).catch(() => undefined)`: si falla (antivirus, EBUSY), los
  datos quedan en `%TEMP%` sin que nadie se entere; `sweepStaging` (`:224`) corre solo al arrancar el servidor, así que en
  un servidor que no se reinicia pueden pasar semanas. Además, el barrido toma cualquier carpeta que **empiece** con
  `kb-respaldo-`, `kb-prueba-respaldo-` o `kb-restaurar-`, aunque no la haya creado `mkdtemp`.
- **SEC-4 (bajo)**, `src/backup/respaldo.ts:179-188` (`signedWith`): cada carpeta ajena con una sal distinta cuesta una
  derivación scrypt completa (32 MiB, cientos de ms), la clave derivada queda en memoria (`BackupCipher.keys`) y el
  manifiesto se lee sin tope de tamaño. Miles de carpetas con nombre de respaldo, o un manifiesto enorme, alargan o
  tumban el respaldo y el servidor.

## Comportamiento esperado
- **Solo cuenta como propio un respaldo cuyo nombre es el de su manifiesto**: firmado con la clave, con el nombre que
  corresponde a su `creado` (la misma marca de minuto, con o sin `-N`), y una sola vez por `id`; la poda los ordena por
  `creado`, no por el nombre. Una copia de un respaldo genuino, con otro nombre o repetida, es ajena: no se poda y se
  avisa, como hoy las carpetas ajenas.
- **Un git del servidor no hereda ninguna variable `KB_*`**, sin distinguir mayúsculas; lo que un git necesita se le
  pasa explícito, como ya hace el constructor (`src/builder/git.ts:95`).
- **Si el temporal en claro no se pudo borrar, se dice**: en la consola y en los avisos del respaldo («quedó en claro en
  <carpeta>: bórrela»), y el barrido corre también en cada respaldo diario, no solo al arrancar. El barrido toma solo
  carpetas con la forma exacta de las que crea (`prefijo` + 6 caracteres de `mkdtemp`).
- **El costo de mirar el destino tiene tope**: un manifiesto de más de 1 MiB es ajeno sin leerlo; la poda verifica a lo
  sumo 200 carpetas por respaldo (las de nombre más nuevo) y avisa si hay más; una clave derivada de una sal ajena no se
  guarda en memoria.
- La guía de instalación dice que el temporal de la cuenta del servicio debe ser solo suyo.

## Contrato
```yaml
- src/backup/respaldo.ts:
    prune(destination, current, keep, cipher)  # misma firma; propia = firmada + nombre de su `creado` + `id` sin repetir
    MAX_MANIFEST_BYTES = 1_048_576
    MAX_CHECKED_FOLDERS = 200
    STAGING_NAME = /^(kb-respaldo-|kb-prueba-respaldo-|kb-restaurar-)[A-Za-z0-9]{6}$/
- src/vault/git.ts:
    withoutServerSecrets(env)                 # quita toda clave cuyo nombre en mayúsculas empiece con KB_
- Sin cambios en el formato del respaldo, en descifrar.mjs ni en su huella.
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/backup.test.ts` sale 0: tres copias de un respaldo genuino con nombres futuros no
   sacan a ninguno real; una copia con el mismo nombre más `-2` tampoco; las copias salen como ajenas; los propios se
   podan por `creado`.
2. `[mecanico]` `node --test test/git.test.ts` sale 0: con `kb_respaldo_clave`, `Kb_Db_Password` y `KB_TOKEN` en el
   entorno, un git del vault y uno del constructor no ven ninguna (lo comprueba un git falso que vuelca su entorno).
3. `[mecanico]` `node --test test/backup.test.ts` sale 0: un temporal que no se pudo borrar sale en los avisos del
   respaldo y en la consola; el respaldo diario barre los temporales viejos; una carpeta `kb-respaldo-manual` en el
   temporal no se toca.
4. `[mecanico]` `node --test test/backup.test.ts` sale 0: un manifiesto de 2 MiB es ajeno sin leerse; con 250
   carpetas ajenas la poda verifica 200 y avisa; la memoria de claves no crece con sales ajenas.
5. `[mecanico]` `npm run check` sale 0.
6. `[manual]` en el servidor real, después de pasar a `main` y reiniciar: «Respaldar ahora» sale bien y no avisa nada
   nuevo; «Probar la restauración» del último sale bien.

## Alcance
- La poda y el barrido del respaldo, el entorno de los git del servidor, y la línea de la guía.

## Fuera de alcance
- Las observaciones sin severidad de la revisión: subir scrypt (pide un formato nuevo y otro `descifrar.mjs`), sanear
  `problemas` en el manifiesto en claro, guardar la huella de `descifrar.mjs` en el registro de cada respaldo, y que
  `backupStatus` no falle sin el script. Van a `mejoras-pendientes.md`.
- Medir la entropía de la clave: se sigue midiendo el largo (20 caracteres).

## Para revisar
Firmada el 2026-12-22 («firmo la 048 con las dos recomendaciones»): se implementa con las recomendaciones de abajo,
en la rama `etapa-7`; pasa a `main` con el OK del usuario.

1. **Qué variables no hereda un git**: ¿todas las `KB_*` o solo una lista? **Recomendación**: todas las `KB_*`; ninguna
   le hace falta a git y una lista se olvida de las nuevas.
2. **El tope de 200 carpetas**: un destino con más de 200 carpetas con nombre de respaldo ya es raro (con 30 de
   retención). **Recomendación**: 200, con aviso; si alguna vez se queda corto, se sube por configuración.

## Trazas
- 2026-12-22: borrador, desde la revisión de seguridad corta de SC-2026-040 (SEC-1 confirmado leyendo el código).
- 2026-12-22: firmada con las dos recomendaciones (todas las `KB_*`; tope de 200 carpetas); pasa a `lista`.
- 2026-12-22: implementada en `etapa-7` (`b11e52a`, `5b8f330`, `a69296a`). Precisiones:
  - **La premisa de la recomendación 1 era inexacta**: el constructor sí usa variables `KB_*`. `KB_GIT` elige el
    programa (lo lee nuestro código del entorno del proceso, no el git) y el ayudante de credenciales de un constructor
    corrido aparte lee `KB_GITLAB_TOKEN` y `KB_GITLAB_USUARIO`. Queda así: ningún git hereda una `KB_*`; esas dos de la
    cuenta se le pasan al git del constructor por su nombre, como las demás cosas que necesita. La decisión no cambia.
  - **La forma del nombre no alcanzaba para el barrido**: `kb-respaldo-manual` tiene la forma de un nombre de
    `mkdtemp` («manual» son seis letras) y la primera prueba la borró. Toda copia en claro (respaldo, prueba y
    restauración) nace con la marca `.kb-copia-en-claro` (`clearCopyFolder`), y el barrido toma solo las carpetas con
    la forma **y** la marca. Uno que no se pudo borrar no detiene el barrido.
  - La restauración también suelta su copia en claro con `removeClearCopy`: si no se puede borrar, lo dice la consola.
  - El nombre de la carpeta y `creado` se comparan en la hora local, la misma con que se nombra la carpeta.
  - Mutaciones (`herramientas/mutaciones-sc048.json`, 24 filas): 23/24 sobre `5b8f330`. La sobreviviente (sin la
    comprobación del nombre) no era equivalente: las copias de la prueba tenían nombres futuros, y la regla de «el
    primer nombre del minuto gana» ya las dejaba fuera. Una copia con un nombre pasado pasaba por la original. La
    prueba suma esa copia (`a69296a`) y la mutación muere (1/1). Quedaron fuera dos mutantes que parecen equivalentes:
    ordenar los propios por nombre en lugar de por `creado` (con el nombre atado a `creado`, el orden es el mismo
    salvo dentro de un minuto) y empezar `seen` sin el `id` del respaldo recién hecho.
  - Tipos, lint y batería (`npm run check` por partes, concurrencia 2): 799/799 sobre `5b8f330`; `a69296a` solo
    cambia esa prueba, que pasa.
  - La guía de instalación (párrafo de la carpeta temporal de la cuenta del servicio) y `docs/02-diseno/seguridad.md`;
    PDF regenerados.
  - Falta el criterio 6, manual, en el servidor real después de pasar a `main` y reiniciar.
- 2026-12-22: criterio 6 en el servidor real, con `main` = `93e481c` y el servidor reiniciado: «Respaldar ahora» hizo
  `kb-respaldo-20261222-1413` con resultado `ok` y sin avisos, y «Probar la restauración» de ese respaldo salió `ok`
  (`kb-servidor\respaldos.json`); no quedó ninguna copia en claro en el temporal. Pasa a `verificada`.

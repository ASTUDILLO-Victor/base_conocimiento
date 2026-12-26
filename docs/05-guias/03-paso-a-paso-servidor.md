---
titulo: Guía 3 · Paso a paso para poner la base de conocimiento en el servidor
subtitulo: Las tres carpetas y por dónde viaja cada una, y cada paso con dónde se ejecuta, qué se escribe y qué debe verse
corto: Guía 3 · Paso a paso en el servidor
dirigida: Quien haga la instalación por primera vez y sin experiencia previa en el sistema, sea el administrador de la base (Victor) o la persona de TI que lo acompañe. Es la versión guiada de las secciones 1 a 7 de la Guía 1, que tiene el detalle completo.
cubre: El mapa de las tres carpetas y por dónde viaja cada una; la preparación del servidor, común a los dos caminos; el Camino A, migrar desde la PC actual (el caso real); el Camino B, empezar desde cero; lo que sigue en los dos caminos; las tres reglas que no se negocian; qué hacer si algo no sale.
fuente: Guía 1 (secciones 1 a 7 y 12) y README de kb-mcp
---

# Guía 3 · Paso a paso para poner la base de conocimiento en el servidor

Esta guía cuenta, un paso a la vez, cómo pasar la base de conocimiento desde la PC del administrador al servidor definitivo. Cada paso dice **dónde** se hace (en la PC actual o en el servidor), **qué escribir** y **qué tiene que verse** cuando sale bien. No hace falta conocer el código ni git: todos los comandos están listos para copiar.

Hay dos caminos y se elige uno solo:

- **Camino A, migrar** (sección 4): trae la base real, con todas las notas, su historial, los usuarios y sus tokens. Es el caso del servidor definitivo.
- **Camino B, desde cero** (sección 5): una base vacía con el primer administrador y el primer proyecto. Sirve para un ambiente de prueba.

La preparación (sección 3) y lo que sigue después (sección 6) son iguales para los dos.

> Nota: los comandos se escriben en **PowerShell**. Cuando un paso dice «PowerShell como administrador», se abre así: menú Inicio → escribir `PowerShell` → clic derecho → **Ejecutar como administrador**; el título de la ventana empieza con «Administrador:». Los valores que dependen del servidor elegido aparecen en recuadros «A completar por TI». Los comandos largos están partidos en varias líneas: en PowerShell cada línea que sigue termina con un acento grave, en cmd con `^` y en Linux con `\`. Se copian completos, con todas sus líneas, y se pegan de una vez.

## El mapa: tres carpetas, tres formas de viajar

En la PC actual hay tres carpetas dentro de `C:\Users\vastudillo\Desktop\base_conocimiento`. Juntas son la base de conocimiento, pero cada una es algo distinto:

- **`kb-mcp` es el programa**: el servidor MCP, el panel de administración y la CLI `kb`. Es lo único que está en el repositorio del código.
- **`BaseConocimiento` son los datos**: las notas de Obsidian, una por entrada, con los documentos adjuntos y un historial git propio adentro.
- **`kb-servidor` es la configuración**: `kb.config.json`, `usuarios.json` (usuarios y huellas de los tokens), la auditoría y la carpeta `tls\` con el certificado y su clave privada.

Cada una viaja al servidor por un camino distinto:

| Carpeta | En el servidor | Cómo llega |
|---|---|---|
| `kb-mcp` | `C:\kb\kb-mcp` | Con `git clone` desde su repositorio (`https://github.com/ASTUDILLO-Victor/base_conocimiento.git`), sección 3.2. |
| `BaseConocimiento` | `C:\kb\BaseConocimiento` | Dentro del **respaldo cifrado** (Camino A) o nace vacía con `kb init` (Camino B). Nunca por GitLab. |
| `kb-servidor` | `C:\kb\config` | Dentro del respaldo cifrado, salvo `tls\`, que se copia a mano (paso 4.6). Nunca por GitLab. |

> Importante: sobre `BaseConocimiento` nadie hace `git clone`, `git pull` ni `git push`. El único git que la toca es el que ejecuta el propio servidor en cada escritura. Los desarrolladores llegan a la base solo por MCP con su token; el administrador, además, con Obsidian y el panel en el servidor.

Además de esas tres, en el servidor se crean `C:\kb\logs` (para los registros de la tarea programada) y, durante la migración, `C:\kb\migracion` (temporal: se borra al final).

## Antes de empezar

Tenga a mano:

- Una cuenta de Windows en el servidor con permisos de administrador local (para instalar programas y registrar tareas).
- El usuario y la contraseña de GitLab (los mismos con los que se entra a los repositorios de Murano).
- Para el Camino A: la frase `KB_RESPALDO_CLAVE` que cifra los respaldos (la tiene guardada el administrador en su cuenta; nunca se escribe en documentos) y un medio seguro para copiar archivos al servidor (USB o carpeta compartida con permisos).
- La cuenta de servicio que ejecuta el servidor y su contraseña, si TI ya la creó. Si todavía no existe, se puede avanzar hasta la sección 6.4 sin ella.

> A completar por TI: IP fija del servidor: `__________`. Nombre del equipo: `__________`. Cuenta de servicio (por ejemplo `GRUPOVIAMATICA\svc-kb`): `__________`.

## Preparación del servidor (común a los dos caminos)

Todo lo de esta sección se hace **en el servidor**.

### Instalar Node.js y Git

1. Entre a nodejs.org, descargue el instalador de Windows de la versión **24 LTS** y ejecútelo con las opciones por defecto, con «Add to PATH» marcado.
2. Entre a git-scm.com, descargue «Git for Windows» y ejecútelo con las opciones por defecto.
3. Abra una PowerShell nueva (una ya abierta no ve los programas recién instalados) y compruebe:

   ```powershell
   node --version
   git --version
   ```

**Qué tiene que verse**: `v24.` seguido de números en la primera línea y `git version 2.` en la segunda. Si `node` responde con una versión 22 o menor, el servidor no arranca: desinstale esa versión e instale la 24.

### Traer el código desde su repositorio

En la misma PowerShell:

```powershell
New-Item -ItemType Directory -Force -Path C:\kb, C:\kb\logs | Out-Null
git clone https://github.com/ASTUDILLO-Victor/base_conocimiento.git C:\kb\kb-mcp
cd C:\kb\kb-mcp
npm ci --omit=dev
npm run audit
node src\cli\kb.ts --help
```

- El repositorio es público: `git clone` no pide credenciales.
- `npm ci --omit=dev` tarda un par de minutos y termina sin errores; crea la carpeta `node_modules` solo con lo que el
  servidor usa.
- `npm run audit` termina sin avisos altos ni críticos y con «verified registry signatures».

**Qué tiene que verse**: la ayuda de la CLI `kb`, con la lista de comandos (`init`, `serve`, `usuarios`, `proyecto`, `respaldo`, `restaurar`…). Si aparece, el programa está listo.

> Nota: si el servidor no llega al repositorio, el código se lleva como zip (Guía 1, sección 3) y se descomprime en `C:\kb\kb-mcp`; después se siguen los mismos `npm ci --omit=dev`, `npm run audit` y `--help`.

### Hacer que el servidor reconozca su propio nombre

Los desarrolladores llegan al servidor por el nombre `kb-murano.viamatica.com`, y el certificado HTTPS está hecho para ese nombre. Mientras TI no cree el registro DNS, el propio servidor tiene que saber que ese nombre es él mismo. En **PowerShell como administrador**:

```powershell
Add-Content -Path "$env:SystemRoot\System32\drivers\etc\hosts" `
  -Value ([Environment]::NewLine + "127.0.0.1 kb-murano.viamatica.com")
```

**Qué tiene que verse**: nada; el comando no responde. Para comprobarlo, `ping kb-murano.viamatica.com` tiene que responder desde `127.0.0.1`. Cuando exista el DNS, esta línea se quita del archivo `hosts`.

## Camino A: migrar desde la PC actual

Es el camino del servidor definitivo. El respaldo lleva todo lo que importa (las notas con su historial, los usuarios, la auditoría) cifrado en una sola carpeta, y `kb restaurar` lo reconstruye en el servidor. Los pasos 4.1 y 4.2 se hacen **en la PC actual**; del 4.4 en adelante, **en el servidor**.

### Apagar el servidor de la PC actual

Vaya a la ventana donde corre el servidor (la que muestra `[kb] MCP escuchando en …`) y presione **Ctrl + C**.

**Qué tiene que verse**: `[kb] apagando (SIGINT)…` y después `[kb] apagado`. Desde ese momento nadie puede escribir en la base, y eso es justo lo que se busca: que nada cambie mientras se copia.

> Importante: el servidor de la PC actual queda apagado hasta que el nuevo esté verificado. Si hace falta deshacer el cambio, se vuelve a levantar con el mismo comando de siempre y nada se perdió.

### Hacer el respaldo en la PC actual

Abra una PowerShell **nueva** (la frase `KB_RESPALDO_CLAVE` está guardada en la cuenta del administrador y una ventana abierta antes de guardarla no la ve):

```powershell
cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
node src\cli\kb.ts respaldo C:\Users\vastudillo\Desktop\kb-migracion `
  --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor
```

**Qué tiene que verse**: una sola línea como `Respaldo en …\kb-respaldo-AAAAMMDD-HHMM: N commits (…), N entradas, auditoría N registros (cabeza …), N,N MB, cifrado`. La palabra final tiene que ser **`cifrado`**. Si dice `respaldo sin cifrar`, esa ventana no tiene la frase: ciérrela, abra otra y repita.

Queda la carpeta `C:\Users\vastudillo\Desktop\kb-migracion\kb-respaldo-AAAAMMDD-HHMM` con `vault.bundle.enc` (las notas con su historial), `config\*.enc` (usuarios y configuración), `auditoria\*.enc` y `manifiesto.json` (en claro, sin secretos: dice qué debe haber adentro).

### Llevar el respaldo y el certificado al servidor

Con el USB o la carpeta compartida, copie al servidor dos cosas:

1. La carpeta `kb-respaldo-AAAAMMDD-HHMM` **completa**, a `C:\kb\migracion\`. Tiene que quedar `C:\kb\migracion\kb-respaldo-AAAAMMDD-HHMM\manifiesto.json`.
2. Los archivos `fullchain1.pem` y `privkey1.pem` que están en `C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor\tls\`, a `C:\kb\migracion\tls\`.

> Importante: `privkey1.pem` es la clave privada del certificado. Nunca viaja por correo, chat ni carpetas abiertas a todos. Si el USB se pierde, hay que pedir un certificado nuevo a TI.

### Restaurar en el servidor

Las carpetas `C:\kb\BaseConocimiento` y `C:\kb\config` **no tienen que existir** todavía: el comando las crea, y se niega si ya existen con contenido. En una PowerShell normal:

```powershell
cd C:\kb\kb-mcp
$env:KB_RESPALDO_CLAVE = Read-Host 'Clave del respaldo'
node src\cli\kb.ts restaurar C:\kb\migracion\kb-respaldo-AAAAMMDD-HHMM `
  --vault C:\kb\BaseConocimiento --config C:\kb\config
```

- La segunda línea pide la frase del respaldo (la misma de la PC actual) y la guarda solo para esa ventana.
- En la tercera, reemplace `AAAAMMDD-HHMM` por la fecha y hora reales de la carpeta.
- Si el respaldo se hizo antes de SC-2026-025, responde que su manifiesto no tiene firma (versión 1): compruebe que es la carpeta que copió usted en 4.2 y repita agregando ` --sin-firma` al final de la última línea.

**Qué tiene que verse**: una tabla con dos columnas, «esperado» y «encontrado» (commit, cantidad de commits, entradas por tipo, registros de auditoría), y al final **`Restauración completa`**. Si dice `Restauración con DIFERENCIAS`, la copia se dañó en el viaje: no la use, borre `C:\kb\migracion` y repita desde 4.2.

> Nota: los tokens de los usuarios viajan en `usuarios.json` como huellas y siguen valiendo. Nadie tiene que cambiar su `KB_TOKEN`.

### Dejar la configuración como corresponde al servidor

El archivo `C:\kb\config\kb.config.json` se restauró sin las claves de la instalación de la PC actual (`tls`, `admin.enabled`, `auth.database`, `trustProxy`: la salida de `kb restaurar` las nombra) y con lo demás como estaba. Ábralo con el Bloc de notas (clic derecho → Abrir con → Bloc de notas) y deje **exactamente** este contenido:

```json
{
  "vaultDir": "C:\\kb\\BaseConocimiento",
  "host": "0.0.0.0",
  "port": 8787,
  "allowedHosts": ["kb-murano.viamatica.com", "localhost", "127.0.0.1"],
  "tls": { "certFile": "tls\\fullchain1.pem", "keyFile": "tls\\privkey1.pem" },
  "admin": { "enabled": true }
}
```

Reglas para no equivocarse:

- Las rutas de Windows llevan **barra doble** (`C:\\kb\\…`) y entre un valor y el siguiente va una coma.
- Las rutas de `tls` son relativas a `C:\kb\config`: por eso `tls\\fullchain1.pem` significa `C:\kb\config\tls\fullchain1.pem`.
- Si una clave queda mal escrita, el servidor no arranca y dice cuál es. Nada se ignora en silencio.
- Si la instalación no usa `C:\kb`, cambie la ruta de `vaultDir`.

### Poner el certificado en su lugar

En **PowerShell como administrador**:

```powershell
New-Item -ItemType Directory -Force -Path C:\kb\config\tls | Out-Null
Copy-Item C:\kb\migracion\tls\*.pem C:\kb\config\tls\
```

**Qué tiene que verse**: en `C:\kb\config\tls\` los dos archivos `.pem`.

Falta restringir quién puede leer la clave privada: solo los administradores, SYSTEM y la cuenta de servicio. Ese comando lleva el nombre de la cuenta de servicio, así que se ejecuta cuando TI la haya creado (Guía 1, sección 4.2, paso 5). Hasta entonces el servidor funciona igual.

### Comprobar que lo restaurado está sano

En una PowerShell normal:

```powershell
cd C:\kb\kb-mcp
node src\cli\kb.ts validar --config C:\kb\config --usuario vastudillo
node src\cli\kb.ts auditoria verificar --config C:\kb\config
```

**Qué tiene que verse**: el primer comando termina sin errores (si la cuenta de Windows del servidor se llama `vastudillo`, la opción `--usuario` sobra); el segundo dice **«Cadena íntegra»**. Con eso, la base está en el servidor tal como estaba en la PC. Siga con la sección 6.

## Camino B: desde cero

Sirve para un ambiente de prueba o para empezar con una base vacía. Todo se hace **en el servidor**, después de la sección 3.

### Crear el vault y la configuración vacíos

```powershell
cd C:\kb\kb-mcp
node src\cli\kb.ts init --vault C:\kb\BaseConocimiento --config C:\kb\config
```

**Qué tiene que verse**: el comando crea `C:\kb\BaseConocimiento` (con las carpetas del sistema del vault) y `C:\kb\config\kb.config.json`, que por ahora solo tiene `vaultDir`.

### Crear el primer administrador

Es el único usuario que se crea sin que exista nadie antes. El nombre es la cuenta de red de la persona:

```powershell
node src\cli\kb.ts usuarios crear vastudillo --config C:\kb\config `
  --nombre "Victor Astudillo" --email vastudillo@viamatica.com `
  --rol admin --proyectos * --dias 180
```

**Qué tiene que verse**: la ficha del usuario y, una sola vez, su **token** (empieza con `kb_`). Cópielo en ese momento y guárdelo como variable `KB_TOKEN` en la PC del administrador (Guía 2, sección 3). Si se pierde, se crea otro con `usuarios renovar`; el viejo no se recupera.

### Crear el primer proyecto

La URL del repositorio es lo que permite que Claude Code reconozca el proyecto desde la carpeta abierta:

```powershell
node src\cli\kb.ts proyecto crear --config C:\kb\config --codigo ERP `
  --nombre muranov2_erp --slug muranov2-erp --descripcion "ERP Murano V2 en PHP" `
  --tecnologias "PHP 5.5,MySQL" `
  --repos "https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git"
```

**Qué tiene que verse**: `PRY-ERP` creado. Los demás proyectos, los módulos y los usuarios se crean después desde el panel (Guía 2).

### Configuración y certificado

Igual que los pasos 4.5 y 4.6: deje `C:\kb\config\kb.config.json` con el contenido completo y copie los dos `.pem` a `C:\kb\config\tls\`. Los `.pem` los entrega TI para el nombre `kb-murano.viamatica.com`. Sin `tls`, el servidor solo sirve en la propia máquina (`127.0.0.1`); para la red hace falta el certificado. Siga con la sección 6.

## Lo que sigue en los dos caminos

Todo **en el servidor**.

### Levantar el servidor a mano y mirar los mensajes

Antes de dejarlo como tarea programada, conviene verlo arrancar una vez. En una PowerShell normal:

```powershell
cd C:\kb\kb-mcp
node src\cli\kb.ts serve --config C:\kb\config
```

**Qué tiene que verse**, en este orden:

```text
[kb] vault cargado: N entradas
[kb] MCP escuchando en https://0.0.0.0:8787/mcp (todas las interfaces;
     nombres aceptados: kb-murano.viamatica.com, localhost, 127.0.0.1)
[kb] Panel de administración en http://127.0.0.1:8788/admin/
[kb] Ctrl+C apaga el servidor en orden: termina la escritura en curso
     y cierra las conexiones.
```

Una línea `[kb] AVISO: …` (un token o el certificado por vencer) no molesta. Una línea `[kb] PROBLEMA: …` (git bloqueado, auditoría rota, `usuarios.json` ilegible) significa que el servidor arranca pero las escrituras fallan hasta resolverlo: la sección 8 dice qué hacer. Deje esta ventana abierta.

### Comprobar desde otra ventana

Abra una **segunda** PowerShell (en PowerShell, `curl` es un alias de otro comando; por eso va `curl.exe`):

```powershell
curl.exe https://kb-murano.viamatica.com:8787/healthz
```

**Qué tiene que verse**: `{"ok":true,"ultima_sincronizacion":"…","problemas":[],"avisos":[]}`. Si responde `ok: false` con un código 503, hay un problema en la lista `problemas`. Si no responde, revise el paso 3.3 (el nombre) y que el certificado esté en su lugar.

### Abrir el panel

En el navegador del servidor (Edge o Chrome) abra `http://127.0.0.1:8788/admin/`, pegue el token del administrador y presione **Ingresar**.

**Qué tiene que verse**: la pantalla «Inicio» con los indicadores (Entradas, Propuestas pendientes, Pendientes de verificación…). En el Camino A, la cantidad de entradas es la misma que en la PC actual.

Vuelva a la primera ventana y presione **Ctrl + C**: `[kb] apagado`. La prueba a mano terminó.

### Dejarlo con su supervisor

Hasta este punto el servidor corre solo mientras alguien tiene la ventana abierta. Para que arranque solo al encender el equipo, sin sesión abierta, y vuelva a arrancar si se cae, se instala una vez con `scripts\instalar-servidor.ps1` (SC-2026-023): crea la cuenta local `kb-servicio`, que no puede iniciar sesión, guarda sellados la contraseña de la base de cuentas y la clave del respaldo, y registra la tarea «KB supervisor». En PowerShell **como administrador**, desde `C:\kb\kb-mcp`, primero solo comprobar y después instalar:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass `
  -File scripts\instalar-servidor.ps1 -Comprobar -Config C:\kb\config
powershell -NoProfile -ExecutionPolicy Bypass `
  -File scripts\instalar-servidor.ps1 -Config C:\kb\config
```

El detalle está en la **Guía 1, «Dejarlo como servicio: el supervisor»**.

**Qué tiene que verse** al terminar: en el Programador de tareas, «KB supervisor» con estado «En ejecución»; `curl.exe https://kb-murano.viamatica.com:8787/healthz` respondiendo `"ok":true` sin ninguna ventana abierta; y en el panel, Sistema → Servidor diciendo «Supervisor: Sí».

Después:

| Para | Cómo |
|---|---|
| Reiniciar (tras cambiar `kb.config.json`, el certificado o el código) | Panel → Sistema → Servidor → **Reiniciar** |
| Detener el servidor | `Stop-ScheduledTask -TaskName 'KB supervisor'` (PowerShell como administrador) |
| Arrancarlo | `Start-ScheduledTask -TaskName 'KB supervisor'` |

### Respaldo diario y las PC de los compañeros

- **Respaldo diario**: el servidor es un punto único, así que el respaldo fuera del servidor es obligatorio. Desde SC-2026-025 lo hace el propio servidor: en el panel, Sistema → Servidor → Respaldo, «Programar» (13:00, conservar 30), «Respaldar ahora» y «Probar la restauración» (Guía 1, sección 8). Copia todos los días el vault, el código, la configuración y la auditoría, siempre cifrados, a la carpeta `backup.dir` (fuera de `C:\Users\`; la carpeta compartida de TI). La tarea de Windows «KB respaldo» de antes ya no se registra.
- **Los compañeros**: hasta que exista el DNS, cada PC tiene en su archivo `hosts` una línea `10.10.80.68 kb-murano.viamatica.com` que apunta a la PC actual. Hay que cambiar esa IP por la del servidor nuevo (o borrar la línea si ya hay DNS). El comando exacto está en la Guía 1, sección 11. Nadie cambia su token ni reinstala nada.

> A completar por TI: carpeta de destino del respaldo (fuera del servidor): `__________`. Fecha en que el DNS `kb-murano.viamatica.com` apunta al servidor nuevo: `__________`.

### Limpiar

Cuando el servidor nuevo lleve unos días funcionando y los compañeros trabajen contra él:

- Borre `C:\kb\migracion` en el servidor: tiene una copia de la clave privada y del respaldo.
- Borre `C:\Users\vastudillo\Desktop\kb-migracion` en la PC actual, por lo mismo.
- La PC actual deja de ser servidor: su carpeta `base_conocimiento` queda como copia histórica, sin levantar `kb serve` nunca más contra ella.

## Las tres reglas que no se negocian

1. **Un solo servidor encendido.** El día del cambio, primero se apaga el de la PC actual (4.1) y recién después se levanta el nuevo. Dos servidores con el mismo nombre y datos distintos dejan las notas repartidas en dos lugares, y juntarlas después es trabajo a mano.
2. **La clave privada no viaja por chat ni por correo.** `privkey1.pem` solo se mueve en USB o en una carpeta compartida con permisos, y la copia temporal se borra al final (6.6).
3. **El token del administrador se ve una sola vez.** Se guarda en el momento como variable `KB_TOKEN`. Si se pierde, se renueva; no se recupera.

## Si algo no sale

| Qué se ve | Qué significa | Qué hacer |
|---|---|---|
| `npm ci` falla con `engine-strict` o `EBADENGINE` | Node es anterior a 24 | Instalar Node 24 LTS y abrir una PowerShell nueva (3.1) |
| `git clone` falla | El servidor no sale a internet o la dirección está mal escrita | Comprobar la dirección del repositorio; sin salida, llevar el código como zip (Guía 1, sección 3) |
| `kb respaldo` termina en `El respaldo va siempre cifrado` | La ventana no tiene `KB_RESPALDO_CLAVE` | Abrir una PowerShell nueva y repetir (4.2) |
| `kb respaldo` termina en `La clave del respaldo tiene menos de 20 caracteres` | Con una clave corta no se hacen respaldos nuevos | Cambiarla por una más larga y guardar la anterior, que abre los respaldos ya hechos |
| `kb restaurar`: `La carpeta … no está vacía` | `C:\kb\BaseConocimiento` o `C:\kb\config` ya existen con contenido | Restaurar en carpetas nuevas o borrar las vacías creadas a mano |
| `kb restaurar`: `El respaldo está cifrado: defina la variable KB_RESPALDO_CLAVE` | Faltó la segunda línea de 4.4 | Ejecutar `$env:KB_RESPALDO_CLAVE = Read-Host 'Clave del respaldo'` y repetir |
| `Restauración con DIFERENCIAS` | La copia no coincide con su manifiesto | No usarla: borrar `C:\kb\migracion` y repetir desde 4.2 |
| Al arrancar: `Falta "vaultDir"` o una clave desconocida | `kb.config.json` quedó mal escrito o la carpeta `--config` no es la correcta | Revisar el archivo contra el de 4.5; pasar siempre `--config C:\kb\config` |
| Al arrancar: error con `ENOENT` y una ruta `.pem` | Los `.pem` no están en `C:\kb\config\tls\` o el nombre no coincide | Revisar 4.6 y los nombres `fullchain1.pem` y `privkey1.pem` |
| `/healthz` responde 503 con `vault_bloqueado` | Git no admite commits en el vault (otra cuenta lo creó, o un `index.lock` viejo) | Guía 1, sección 12: `git config --system --add safe.directory C:/kb/BaseConocimiento` |
| `curl.exe` no conecta por el nombre | Falta la línea en `hosts` del servidor o el firewall bloquea el 8787 | Repetir 3.3; abrir el puerto con la Guía 1, sección 7 |
| El panel dice 401 con el token correcto | Se pegó con un espacio de más, o el token venció | Pegarlo de nuevo sin espacios; si venció, renovarlo con la CLI |

Lo que no está en esta tabla está en la Guía 1, sección 12 («Problemas comunes»).

---
titulo: Guía 1 · Instalación de la base de conocimiento en un servidor
subtitulo: Cómo instalar kb-mcp, el vault y el panel en un servidor Windows y dejarlo funcionando como servicio, con un anexo para Linux
corto: Guía 1 · Instalación en servidor
dirigida: TI o quien instale el servidor definitivo. No hace falta conocer el código: todos los comandos están listos para copiar.
cubre: Qué se instala y qué necesita; qué va al repositorio del código y qué no; cómo traer el código, actualizarlo y volver a la versión anterior; instalación nueva o migración desde la PC que hoy hace de servidor; la configuración completa; levantar y verificar el servidor; dejarlo como servicio; respaldo diario; certificado; conectar las PC de los compañeros; problemas comunes; anexo para Linux.
anexo: Anexo
---

# Guía 1 · Instalación de la base de conocimiento en un servidor

Esta guía describe cómo instalar la base de conocimiento del equipo Murano en un servidor nuevo y dejarla funcionando sin que nadie tenga la sesión abierta. Hoy el sistema corre en la PC del administrador (`VIA-VASTUDILLO`, 10.10.80.68) y el objetivo es moverlo a un servidor interno. El camino principal es **Windows Server**; el **Anexo Linux** tiene los pasos equivalentes.

Todos los comandos se escriben en **PowerShell**. Cuando un comando necesita permisos de administrador, la guía lo dice («PowerShell como administrador»: menú Inicio → escribir `PowerShell` → clic derecho → **Ejecutar como administrador**; el título de la ventana empieza con «Administrador:»). Los comandos largos están partidos en varias líneas: en PowerShell cada línea que sigue termina con un acento grave, en cmd con `^` y en Linux con `\`. Se copian completos, con todas sus líneas, y se pegan de una vez.

> Nota: los valores que dependen del servidor elegido (ruta de instalación, cuenta de servicio, IP, destino del respaldo) aparecen en recuadros «A completar por TI». La guía usa `C:\kb` como carpeta de instalación; si se elige otra, hay que reemplazarla en todos los comandos.

## Qué se instala

La base de conocimiento son cuatro piezas que viven juntas en el servidor. Los desarrolladores nunca tocan los archivos: todo pasa por el servidor `kb-mcp`, que verifica el token de cada uno y escribe en el vault.

```text
Claude Code de cada desarrollador ──HTTPS + token──►  SERVIDOR
                                     ┌────────────────────────────────────────────┐
Panel (escritorio remoto) ──────────►│ kb-mcp (Node 24)          puerto 8787 HTTPS │
                                     │  · MCP /mcp  · /healthz  · /api/documents  │
                                     │  · panel /admin  solo en 127.0.0.1:8788    │
                                     │              │ lee / escribe               │
                                     │              ▼                             │
                                     │ BaseConocimiento\  (vault de Obsidian)     │
                                     │   └─ .git  (historial local, sin GitLab)   │
                                     │ config\  (usuarios, auditoría, TLS)        │
                                     └────────────────────┬───────────────────────┘
                                                          │ respaldo diario cifrado
                                                          ▼
                                           Carpeta de respaldo fuera del servidor
```

> Hoy, en la PC actual, el servidor corre desde la carpeta del Escritorio `base_conocimiento\kb-mcp`, con el vault en `base_conocimiento\BaseConocimiento` y la configuración en `base_conocimiento\kb-servidor`. Las carpetas `C:\kb\…` de esta guía son las de un servidor nuevo.

| Pieza | Carpeta en el servidor | Qué es |
|---|---|---|
| Código `kb-mcp` | `C:\kb\kb-mcp` | El servidor MCP, el panel de administración y la CLI `kb`. Node 24 ejecuta el código fuente (`src\*.ts`) directamente, sin compilar. |
| Vault `BaseConocimiento` | `C:\kb\BaseConocimiento` | Las notas en Markdown y los documentos adjuntos, con un repositorio git local adentro (historial de cada cambio). Es la base de conocimiento en sí. |
| Configuración | `C:\kb\config` | `kb.config.json` (la configuración), `usuarios.json` (usuarios y huellas de los tokens), `auditoria\` (un archivo por mes) y `tls\` (certificado y clave privada). Queda **fuera** del vault. |
| Respaldos | Carpeta fuera del servidor | Copias diarias cifradas: vault completo, configuración y auditoría. |

### Qué va al repositorio del código y qué no

El repositorio del código (`https://github.com/ASTUDILLO-Victor/base_conocimiento.git`) tiene **solo el código** (`kb-mcp`); a GitLab de la empresa no se sube nada (decisión del 2026-11-23). El vault y la configuración nunca salen del servidor por git: al servidor nuevo llegan únicamente dentro del respaldo cifrado (`kb respaldo` → `kb restaurar`, sección 4.2).

| Carpeta en la PC actual | ¿Al repositorio? | Por qué |
|---|---|---|
| `kb-mcp` (`src`, `web`, `kit`, `scripts`, `docs`, `policy`, `test`) | **Sí** | Es el programa: no tiene datos del equipo ni secretos. Su `.gitignore` deja fuera `node_modules` y `dist`. Al servidor llega con `git clone` (sección 3). |
| `BaseConocimiento` (el vault, la carpeta que abre Obsidian) | **No** | Son los datos: las notas y los documentos del equipo, algunos restringidos. Su carpeta `.git` es el historial que escribe el servidor y no tiene remoto. En un repositorio, cualquiera con acceso leería y cambiaría la base por fuera del servidor: sin token, sin roles, sin propuestas y sin auditoría. Viaja solo en el respaldo cifrado. |
| `kb-servidor` (la configuración: `kb.config.json`, `usuarios.json`, `auditoria\`, `tls\`) | **No** | Tiene secretos: las huellas de los tokens y la clave privada del certificado. Viaja en el respaldo, salvo `tls\`, que se copia a mano (sección 4.2). |
| Estas guías | **Sí** | Están en `kb-mcp\docs\05-guias\` (fuentes `.md`, generador `generar-pdf.py` y los PDF): viajan con el código. |
| Respaldos y carpetas de trabajo (por ejemplo `_carga-manuales-casav`) | **No** | Los respaldos van a su carpeta fuera del servidor (sección 8); las carpetas de trabajo son material de paso. |

> Importante: sobre el vault nadie hace `git clone`, `git pull` ni `git push`. El único git que lo toca es el que ejecuta el servidor `kb-mcp` en cada escritura. Si alguien necesita leer la base, entra por MCP con su token o, el administrador, por Obsidian en el servidor.

| Puerto | Protocolo | Quién lo usa | Alcance |
|---|---|---|---|
| 8787 | HTTPS | Claude Code de los desarrolladores (`/mcp`), el script de documentos (`/api/documents`) y los monitores (`/healthz`, sin token) | Toda la red interna o VPN |
| 8788 | HTTP | El panel de administración (`/admin/`) | Solo `127.0.0.1` del propio servidor: se abre desde el servidor, por escritorio remoto. Opcional: HTTPS desde la red interna (SC-2026-017, «Firewall de Windows») |

> Importante: por omisión el panel de administración responde únicamente en el propio servidor. Los revisores (QA, líderes) y el administrador entran por escritorio remoto al servidor y abren `http://127.0.0.1:8788/admin/` en el navegador. Abrir el puerto 8787 a la red no expone el panel. Desde SC-2026-017 se puede abrir a la red interna, por HTTPS y desde las redes que se permitan.

## Requisitos

### Software en el servidor

| Qué | Versión | Para qué | Dónde |
|---|---|---|---|
| Windows Server | 2019 o superior (Windows 10/11 también sirve) | Sistema operativo del servidor | — |
| Node.js | **24 o superior** (versión LTS actual) | Ejecuta el servidor. `npm ci` se niega con una versión anterior (`engine-strict`). | nodejs.org, instalador para Windows (marcar «Add to PATH») |
| Git para Windows | 2.40 o superior | El servidor guarda cada cambio del vault con git; lo ejecuta desde el `PATH`. | git-scm.com |
| Navegador | Edge o Chrome actual | El panel de administración, en el propio servidor | Ya viene con Windows |
| Obsidian | 1.9 o superior, **sin plugins de la comunidad** | Opcional: el administrador cura el vault a mano por escritorio remoto | obsidian.md |
| Escritorio remoto | Habilitado para el administrador y los revisores | Panel y Obsidian solo se usan en el servidor | Configuración de Windows Server |

No hace falta ninguna base de datos ni Python: todo se guarda en archivos y en el git local del vault.

### Red, nombre y certificado

| Qué | Valor | Quién lo provee |
|---|---|---|
| Nombre DNS interno | `kb-murano.viamatica.com` → IP fija del servidor (registro A) | TI |
| IP fija | Reserva de DHCP o IP estática del servidor | TI |
| Puerto abierto | TCP 8787 entrante, solo desde la red de desarrollo y la VPN | TI (firewall de red) y esta guía (firewall de Windows) |
| Certificado TLS | Para el nombre `kb-murano.viamatica.com`. Hoy es un certificado de Let's Encrypt que vence el **28/01/2027** (90 días); el mismo sirve en el servidor nuevo. | TI lo emite y renueva |

> A completar por TI: IP fija del servidor: `__________`. Nombre del equipo: `__________`. Quién renueva el certificado y cómo entrega los archivos nuevos: `__________`.

> Nota: mientras TI no cree el registro DNS, cada PC (y el propio servidor) reconoce el nombre por una línea en su archivo `hosts`. Hasta hoy así funciona la prueba con el equipo. Con el DNS creado, esas líneas se quitan.

### Cuentas

- **Cuenta de servicio**: la crea el instalador del supervisor (`kb-servicio`, una cuenta local sin privilegios que no puede iniciar sesión), con permiso sobre `C:\kb\BaseConocimiento` y `C:\kb\config`, lectura sobre `C:\kb\kb-mcp` y el derecho «Iniciar sesión como proceso por lotes». No hay que pedirle una a TI.
- **Cuenta del administrador de la base**: la cuenta con la que Victor entra por escritorio remoto para usar el panel, Obsidian y la CLI. La CLI `kb` ejecuta cada comando que escribe como un administrador activo de la base, y toma el nombre de la opción `--usuario`, de la variable `KB_USER` o de la cuenta de Windows (`vastudillo`), en ese orden. Si la cuenta de Windows del servidor no se llama `vastudillo`, cada comando lleva `--usuario vastudillo` al final.

> A completar por TI: cuenta de servicio: `__________`. Cuenta de Windows del administrador en el servidor: `__________`.

## Copiar el código e instalar las dependencias

El código de `kb-mcp` está en su repositorio, `https://github.com/ASTUDILLO-Victor/base_conocimiento.git` (solo el código: sección 1.1; a GitLab de la empresa no se sube nada). Al servidor se trae con `git clone`; las versiones nuevas, con `git pull` (al final de esta sección).

1. **En la PC actual** no hay nada que hacer: el administrador ya sube ahí el código con `git push`.

2. **En el servidor**, crear las carpetas y clonar el repositorio en `C:\kb\kb-mcp`:

   ```powershell
   New-Item -ItemType Directory -Force -Path C:\kb, C:\kb\logs | Out-Null
   git clone https://github.com/ASTUDILLO-Victor/base_conocimiento.git C:\kb\kb-mcp
   ```

   Tiene que quedar `C:\kb\kb-mcp\package.json` (y las carpetas `src`, `web`, `kit`, `scripts`, `docs`).

3. Instalar las dependencias exactas del archivo de bloqueo, **solo las de producción** (`--omit=dev`): el servidor
   no necesita las de desarrollo (TypeScript, Biome, el cliente de MCP de las pruebas), y lo que no se instala no se
   puede atacar. La prueba de humo de la sección 6 usa el cliente de MCP: se corre desde la carpeta de desarrollo del
   administrador, que sí lo tiene, contra la dirección del servidor.

   ```powershell
   cd C:\kb\kb-mcp
   node --version
   npm ci --omit=dev
   npm run audit
   ```

   `node --version` debe mostrar `v24.x` o superior. `npm ci` termina sin errores y crea `node_modules`.
   `npm run audit` revisa las dependencias de producción contra los avisos conocidos y la firma de cada paquete en
   el registro: debe terminar sin avisos altos ni críticos y con «verified registry signatures».

4. Comprobar que la CLI responde (muestra la ayuda):

   ```powershell
   node src\cli\kb.ts --help
   ```

> Nota: no hay nada que compilar: Node 24 ejecuta `src\*.ts` directamente, y así lo usa esta guía (`node src\cli\kb.ts …`).

> Nota: si el servidor no llega al repositorio, el código se lleva como zip del último commit (sin `node_modules`). En la PC actual: `git -C C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp archive --format=zip -o C:\Users\vastudillo\Desktop\kb-mcp.zip HEAD`. En el servidor: `Expand-Archive -Path C:\kb\kb-mcp.zip -DestinationPath C:\kb\kb-mcp -Force`, y después los pasos 3 y 4. Para actualizar se repite con un zip nuevo.

**Actualizar el código más adelante** (una versión nueva en el repositorio): en el servidor, en PowerShell, detener la tarea «KB supervisor» (sección «Dejarlo como servicio: el supervisor»), traer la versión nueva, reinstalar las dependencias (solo cambia algo si cambió `package-lock.json`) y volver a arrancar la tarea:

```powershell
Stop-ScheduledTask -TaskName 'KB supervisor'
git -C C:\kb\kb-mcp pull
cd C:\kb\kb-mcp; npm ci --omit=dev; npm run audit
Start-ScheduledTask -TaskName 'KB supervisor'
```

`git pull` solo cambia `C:\kb\kb-mcp`: el vault y la configuración no se tocan. Si la versión nueva trae cambios en `kit\`, el administrador arma el `kb-kit.zip` nuevo para los compañeros (Guía 2, sección 3.3).

### Volver a la versión anterior

Cada paso del código a `main` lleva una etiqueta con su fecha, `aaaa.mm.dd` (por ejemplo `2026.12.24`), y
`package.json` dice esa misma versión. Antes de cada paso se hace un respaldo (Servidor → Respaldo → Respaldar ahora).
Si la versión nueva falla, se vuelve a la anterior:

```powershell
Stop-ScheduledTask -TaskName 'KB supervisor'
git -C C:\kb\kb-mcp tag --list "20*" --sort=-creatordate
git -C C:\kb\kb-mcp checkout 2026.12.24
cd C:\kb\kb-mcp; npm ci --omit=dev
Start-ScheduledTask -TaskName 'KB supervisor'
```

- **La configuración**: si la versión nueva agregó claves y se cambiaron en el panel, la anterior no las conoce y no
  arranca: el registro nombra la clave. Se quita esa clave de `kb.config.json` o se copia el `kb.config.json` del
  respaldo de ese día.
- **El vault** no vuelve atrás: lo escrito con la versión nueva se queda. Una nota con un campo que la versión anterior
  no conoce aparece en Salud como problema de carga y se sigue leyendo el resto.
- Para volver a la más nueva: `git -C C:\kb\kb-mcp checkout main` y los mismos pasos.

## Dos caminos: instalación nueva o migración

Elija uno:

- **Instalación nueva** (sección 4.1): un vault vacío, el primer administrador y el primer proyecto. Sirve para un ambiente de prueba o para empezar de cero.
- **Migración desde la PC actual** (sección 4.2): trae el vault real con todo su historial, los usuarios con sus tokens vigentes y la auditoría. Es el camino para el servidor definitivo.

### Instalación nueva

1. Crear el vault y la configuración. La carpeta del vault debe ser **nueva y vacía**; la configuración queda fuera del vault:

   ```powershell
   cd C:\kb\kb-mcp
   node src\cli\kb.ts init --vault C:\kb\BaseConocimiento --config C:\kb\config
   ```

   Crea `C:\kb\config\kb.config.json` con solo `vaultDir`. La configuración completa se agrega en la sección 5.

2. Crear el primer administrador. Es el único usuario que se crea sin identidad previa; el nombre debe ser su cuenta de red. **El token se muestra una sola vez**: copiarlo y guardarlo como indica la Guía 2 (variable `KB_TOKEN`).

   ```powershell
   node src\cli\kb.ts usuarios crear vastudillo --config C:\kb\config `
     --nombre "Victor Astudillo" --email vastudillo@viamatica.com `
     --rol admin --proyectos * --dias 180
   ```

3. Crear el primer proyecto. La URL del repositorio es la que permite que Claude Code reconozca el proyecto desde la carpeta abierta:

   ```powershell
   node src\cli\kb.ts proyecto crear --config C:\kb\config --codigo ERP `
     --nombre muranov2_erp --slug muranov2-erp --descripcion "ERP Murano V2 en PHP" `
     --tecnologias "PHP 5.5,MySQL" `
     --repos "https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git"
   ```

   Los demás proyectos, módulos y usuarios se crean después desde el panel (Guía 2).

### Migración desde la PC actual

El comando `kb respaldo` arma una carpeta con todo lo necesario (vault con historial, `kb.config.json`, `usuarios.json`, auditoría), cifrada con la clave `KB_RESPALDO_CLAVE`; `kb restaurar` la reconstruye en el servidor. **La carpeta `tls\` no viaja en el respaldo**: la clave privada del certificado se copia aparte.

1. **En la PC actual**, apagar el servidor (Ctrl+C en su ventana) para que nadie escriba durante la migración, y hacer el respaldo en una ventana nueva de PowerShell (la variable `KB_RESPALDO_CLAVE` ya está guardada en la cuenta de Victor):

   ```powershell
   cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
   node src\cli\kb.ts respaldo C:\Users\vastudillo\Desktop\kb-migracion `
     --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor
   ```

   Responde en una línea `Respaldo en …\kb-respaldo-AAAAMMDD-HHMM: N commits (…), N entradas, auditoría N registros (cabeza …), N,N MB, cifrado`. Si dice `respaldo sin cifrar`, la ventana no tiene la clave: abrir otra ventana o guardar la variable (Guía 2, respaldo).

2. Copiar al servidor, por un medio seguro (unidad compartida con permisos o USB), a `C:\kb\migracion\`:
   - la carpeta `kb-respaldo-AAAAMMDD-HHMM` completa;
   - los archivos `fullchain1.pem` y `privkey1.pem` de `C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor\tls\`, en una subcarpeta `tls\`.

3. **En el servidor**, restaurar en carpetas nuevas. El comando se niega si `C:\kb\BaseConocimiento` o `C:\kb\config` ya existen con contenido: por eso los `.pem` se copian recién en el paso 5.

   ```powershell
   cd C:\kb\kb-mcp
   $env:KB_RESPALDO_CLAVE = Read-Host 'Clave del respaldo'
   node src\cli\kb.ts restaurar C:\kb\migracion\kb-respaldo-AAAAMMDD-HHMM `
     --vault C:\kb\BaseConocimiento --config C:\kb\config
   ```

   Muestra una tabla esperado/encontrado (commit, commits, entradas por tipo, registros de auditoría) y termina con **`Restauración completa`**. `Restauración con DIFERENCIAS` significa que la copia no coincide con su manifiesto: no usarla, repetir el paso 1.

4. Revisar `C:\kb\config\kb.config.json`: `vaultDir` ya apunta al vault nuevo y las claves de la instalación de la PC actual (`tls`, `admin.enabled`, `auth.database`, `trustProxy`) quedaron afuera, porque eran de aquella máquina: la salida de `kb restaurar` las nombra (con `--con-instalacion` vendrían tal cual, con las rutas de `tls` del Escritorio de Victor). Dejarlo como el archivo de la sección 5. Un respaldo hecho antes de SC-2026-025 no tiene la firma del manifiesto: se restaura agregando `--sin-firma`.

5. Copiar los `.pem` a `C:\kb\config\tls\` y proteger la clave privada (PowerShell como administrador; `*S-1-5-32-544` es el grupo Administradores):

   ```powershell
   New-Item -ItemType Directory -Force -Path C:\kb\config\tls | Out-Null
   Copy-Item C:\kb\migracion\tls\*.pem C:\kb\config\tls\
   icacls C:\kb\config\tls /inheritance:r `
     /grant:r "*S-1-5-32-544:(OI)(CI)F" "SYSTEM:(OI)(CI)F" `
     "GRUPOVIAMATICA\svc-kb:(OI)(CI)R" /T
   ```

6. Validar lo restaurado (código de salida 0 y «Cadena íntegra»):

   ```powershell
   node src\cli\kb.ts validar --config C:\kb\config --usuario vastudillo
   node src\cli\kb.ts auditoria verificar --config C:\kb\config
   ```

7. Borrar `C:\kb\migracion` cuando el servidor nuevo esté verificado (sección 10).

> Nota: los tokens de los usuarios viajan en `usuarios.json` como huellas: siguen valiendo en el servidor nuevo. Nadie tiene que cambiar su `KB_TOKEN`.

## La configuración: kb.config.json

`C:\kb\config\kb.config.json` es el único archivo de configuración. Este es el contenido para el servidor (con `tls` en rutas relativas, que se resuelven desde la carpeta de configuración):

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

Reglas del archivo:

- Es JSON: las rutas de Windows llevan barra doble (`C:\\kb\\…`) y entre valores va una coma.
- El servidor lo revisa de forma **estricta**: una clave mal escrita (`alowedHosts`) o un valor del tipo equivocado impide el arranque, con un mensaje que nombra la clave. Nada se ignora en silencio.
- Las rutas relativas (`vaultDir`, `tls`) se toman desde `C:\kb\config`, no desde donde se abrió la ventana.
- Con `tls`, el puerto 8787 habla solo HTTPS, y el servidor acepta pedidos solo con un nombre de `allowedHosts` (una IP que no esté en la lista recibe 403).
- El archivo se escribe a mano solo al instalar. Con el servidor en marcha, cada clave se ve y se cambia en el panel: **Sistema → Servidor → Configuración** (SC-2026-024). Unas se aplican al guardar y las demás al reiniciar; el panel lo dice en cada una y avisa cuáles esperan un reinicio. Antes de escribir, revisa el archivo entero con estas mismas reglas, y deja la versión anterior en `kb.config.json.anterior`.
- Las claves de la instalación (`vaultDir`, `auth.database`, `trustProxy`, `admin.enabled` y `tls.keyFile`) el panel las muestra y no las cambia: se cambian aquí, a mano, y se aplican al reiniciar.
- Un cambio hecho a mano en el archivo se aplica al reiniciar el servidor.

Todas las claves, con su valor por omisión:

| Clave | Omisión | Qué hace |
|---|---|---|
| `vaultDir` | obligatoria | Carpeta del vault. La variable `KB_VAULT` la reemplaza (relativa al directorio actual). |
| `host` | `127.0.0.1` | Interfaz donde escucha el MCP. `0.0.0.0` = todas (para la red). |
| `port` | `8787` | Puerto del MCP. La variable `KB_PORT` lo reemplaza. |
| `allowedHosts` | `["localhost","127.0.0.1"]` | Nombres aceptados en la cabecera `Host` (protección contra DNS rebinding). Debe incluir el nombre DNS del servidor. |
| `allowedOrigins` | igual a `allowedHosts` | Orígenes aceptados desde navegadores. |
| `trustProxy` | sin definir | `true` solo detrás de un proxy inverso, para que el límite por dirección vea al cliente real. |
| `tls` | sin definir | `{ "certFile", "keyFile" }`: enciende HTTPS. Fuera de `127.0.0.1` es lo recomendado (sin él, el servidor arranca con `[kb] ADVERTENCIA: escuchando sin TLS fuera de localhost`); solo es obligatorio si `admin.host` sale de loopback. |
| `manualAuthor` | `Administrador KB <admin-kb@localhost>` | Autor de los commits de las ediciones hechas en Obsidian. |
| `limits.maxBodyBytes` | `204800` | Tamaño máximo del cuerpo de una nota (200 KB). |
| `limits.maxOperations` | `50` | Operaciones máximas en un `update_entry`. |
| `limits.requestsPerMinute` | `120` | Pedidos por minuto por usuario autenticado. |
| `limits.requestsPerMinutePerIp` | `600` | Pedidos por minuto por dirección, antes de autenticar (frena la adivinación de tokens). |
| `limits.maxRequestBytes` | `1048576` | Cuerpo HTTP máximo del MCP (1 MB). |
| `limits.maxDiffBytes` | `51200` | Diff máximo que devuelve el historial (50 KB). |
| `limits.maxDocumentBytes` | `52428800` | Documento adjunto máximo (50 MB). |
| `watchIntervalSeconds` | `10` | Cada cuántos segundos busca ediciones hechas en Obsidian. |
| `quietSeconds` | `20` | Segundos sin cambios antes de confirmar esas ediciones con un commit. |
| `admin.enabled` | `false` | Enciende el panel de administración. |
| `admin.host` / `admin.port` | `127.0.0.1` / `8788` | Dónde escucha el panel. Fuera de loopback exige `tls` (SC-2026-017). |
| `admin.allowedNetworks` | solo esta máquina | Redes desde las que se acepta el panel, en notación CIDR (`10.10.80.0/24`). Desde otra, 403. |
| `backup.dir` | `respaldos` al lado de la configuración (`C:\kb\respaldos`) | Carpeta de los respaldos (SC-2026-025), de la instalación: fuera de `C:\Users\`, donde la cuenta del servidor no escribe; la carpeta compartida de TI. |
| `backup.time` | sin definir | Hora del respaldo diario (`HH:MM`); sin ella el servidor no respalda solo. Se cambia en Sistema → Servidor → Respaldo. |
| `backup.keep` | `30` | Cuántos respaldos se conservan (1 a 365); los más viejos se borran. |

Variables de entorno que lee el servidor y la CLI:

| Variable | Dónde se usa | Qué hace |
|---|---|---|
| `KB_CONFIG_DIR` | servidor y CLI | Carpeta de configuración cuando no se pasa `--config` (omisión: `%USERPROFILE%\.kb-mcp`). Esta guía pasa siempre `--config C:\kb\config`. |
| `KB_VAULT`, `KB_PORT` | servidor y CLI | Reemplazan `vaultDir` y `port`. No hacen falta. |
| `KB_USER` | CLI | Qué administrador ejecuta el comando, si la cuenta de Windows no es la suya. |
| `KB_RESPALDO_CLAVE` | `kb respaldo` y `kb restaurar` (y el servidor lanzado a mano) | Frase que cifra los respaldos (AES-256-GCM) y firma su manifiesto. Sin ella no hay respaldo (SC-2026-025). Con el supervisor, el servidor la toma del secreto «Clave del respaldo», no de la variable. |
| `KB_URL`, `KB_TOKEN` | `scripts\prueba-humo.ts` y las PC de los desarrolladores | Dirección del servidor y token personal. El servidor no las usa. |

## Levantar el servidor a mano y comprobarlo

Antes de dejarlo como servicio, conviene levantarlo una vez a mano para ver los mensajes.

1. Mientras no exista el DNS, el propio servidor también necesita reconocer su nombre. En PowerShell como administrador:

   ```powershell
   Add-Content -Path "$env:SystemRoot\System32\drivers\etc\hosts" `
     -Value ([Environment]::NewLine + "127.0.0.1 kb-murano.viamatica.com")
   ```

2. En una ventana normal de PowerShell:

   ```powershell
   cd C:\kb\kb-mcp
   node src\cli\kb.ts serve --config C:\kb\config
   ```

3. Salida esperada:

   ```text
   [kb] vault cargado: N entradas
   [kb] MCP escuchando en https://0.0.0.0:8787/mcp (todas las interfaces;
        nombres aceptados: kb-murano.viamatica.com, localhost, 127.0.0.1)
   [kb] Panel de administración en http://127.0.0.1:8788/admin/
   [kb] Ctrl+C apaga el servidor en orden: termina la escritura en curso
        y cierra las conexiones.
   ```

   Si antes o después aparece `[kb] AVISO: …` (un token o el certificado por vencer) el servidor funciona; si aparece `[kb] PROBLEMA: …` (git bloqueado, auditoría rota, `usuarios.json` ilegible) arranca, pero las escrituras fallan hasta resolverlo (sección 12).

4. Desde **otra** ventana, comprobar la salud sin token. En PowerShell, `curl` es un alias de otro comando: usar `curl.exe`.

   ```powershell
   curl.exe https://kb-murano.viamatica.com:8787/healthz
   ```

   Respuesta esperada: `{"ok":true,"ultima_sincronizacion":"…","problemas":[],"avisos":[]}`. Con un problema responde 503 y `ok: false`.

5. Prueba de humo por MCP, con el token del administrador (lo pide sin mostrarlo). Usa el cliente de MCP, que el
   servidor no instala (paso 3): se corre desde la carpeta de desarrollo del administrador, instalada con `npm ci`
   completo. La prueba toma `http://127.0.0.1:8787/mcp` por omisión, así que hay que indicar la dirección HTTPS:

   ```powershell
   cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
   $env:KB_URL = 'https://kb-murano.viamatica.com:8787/mcp'
   $env:KB_TOKEN = Read-Host 'Token del administrador'
   node scripts\prueba-humo.ts ERP
   ```

   Respuesta esperada: `Herramientas disponibles (12): search_knowledge, list_entries, …` y `Proyecto PRY-ERP "muranov2_erp" — commit servido …`.

6. Abrir el panel en el navegador del servidor: `http://127.0.0.1:8788/admin/`, pegar el token del administrador e **Ingresar**. Debe aparecer «Inicio» con los indicadores.

7. Apagar con `Ctrl + C` en la ventana del servidor: muestra `[kb] apagando (SIGINT)…` y `[kb] apagado`.

> Nota: `usuarios.json` se vuelve a leer en cada autenticación, así que los usuarios creados con la CLI o el panel funcionan sin reiniciar. Un cambio hecho a mano en `kb.config.json` y un certificado nuevo sí necesitan reinicio; desde el panel, unas claves se aplican al guardar (sección 5).

## Dejarlo como servicio: el supervisor

El servidor no queda en una ventana: lo arranca la tarea «KB supervisor» **al iniciar el sistema**, sin sesión abierta,
con una cuenta local propia (`kb-servicio`) que no puede iniciar sesión, y su supervisor (`kb supervisor`) lo vuelve a
arrancar si se cae (después de 1, 2, 4… minutos, hasta 30). Después de instalarlo, se reinicia y se le cambian los
secretos desde el panel (Sistema → Servidor, SC-2026-023). Instalarlo es lo único que queda en consola, una vez.

Antes de instalar:

- El código, el vault y la configuración van **fuera de los perfiles de usuario** (`C:\kb\kb-mcp`, `C:\kb\BaseConocimiento`,
  `C:\kb\config`): la cuenta del supervisor no entra a `C:\Users\…`, y el instalador se niega si alguno está ahí. Lo
  mismo el certificado (`C:\kb\config\tls`) y los espejos del constructor (`C:\kb-grafos\espejos`).
- Node 24 y git **para todos los usuarios** (`winget install --id Git.Git -e --scope machine`): uno instalado solo para
  el administrador vive en su perfil y la cuenta no lo ve.
- El servidor que corre en una ventana, cerrado (Ctrl+C): la tarea usa los mismos puertos.

Primero, solo comprobar (no cambia nada). En PowerShell **como administrador**, desde `C:\kb\kb-mcp`:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass `
  -File scripts\instalar-servidor.ps1 -Comprobar -Config C:\kb\config
```

Con todo en `OK`, instalar:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass `
  -File scripts\instalar-servidor.ps1 -Config C:\kb\config
```

El instalador:

1. Crea la cuenta local `kb-servicio` (o le renueva la contraseña al azar, que nadie ve), oculta en la pantalla de
   inicio, con el derecho «Iniciar sesión como proceso por lotes».
2. Deja la configuración y el vault solo para esa cuenta, los administradores y quien instala (que los sigue abriendo
   con Obsidian); el código, de solo lectura; y declara el vault y el código seguros para git (`safe.directory`).
3. Pide sin mostrarlas la contraseña de MySQL de las cuentas (si `kb.config.json` tiene `auth.database`) y la clave del
   respaldo, y las guarda en `C:\kb\config\secretos-servidor.json` selladas con DPAPI **por la propia cuenta**: solo
   ella las abre, un administrador tampoco. El servidor ya no necesita las variables `KB_DB_PASSWORD` ni
   `KB_RESPALDO_CLAVE`: con esa clave hace él mismo el respaldo diario (sección siguiente, SC-2026-025).
4. Le niega a la cuenta el inicio de sesión, en la consola y por escritorio remoto.
5. Quita la tarea vieja «KB servidor al iniciar sesion», registra «KB supervisor» y la arranca; espera a que el
   servidor escuche (hasta 3 minutos).

El registro del supervisor y del servidor queda en `C:\kb\config\servidor.log` (rota a los 10 MB); sus últimas 200
líneas y los reinicios de la semana se ven en el panel, en Sistema → Servidor.

| Para | Cómo |
|---|---|
| Reiniciar (tras cambiar `kb.config.json`, el certificado o el código) | Panel → Sistema → Servidor → **Reiniciar** (pide el código del segundo factor). Si una configuración nueva no deja arrancar el servidor en 90 segundos, el supervisor vuelve a la anterior y deja la rechazada en `kb.config.json.rechazado` |
| Cambiar la contraseña de la base o la clave del respaldo | Panel → Sistema → Servidor → «Secretos de arranque»: se reemplazan, nunca se leen. Si con la contraseña nueva el servidor no arranca, vuelve la anterior |
| Detener el servidor | `Stop-ScheduledTask -TaskName 'KB supervisor'` (PowerShell como administrador): el supervisor lo apaga en orden |
| Arrancarlo | `Start-ScheduledTask -TaskName 'KB supervisor'` |
| Ver si corre | `curl.exe https://kb-murano.viamatica.com:8787/healthz` y `Get-Content C:\kb\config\servidor.log -Tail 20` |
| Quitar la tarea | `scripts\instalar-servidor.ps1 -Desinstalar` (la cuenta, las carpetas y los secretos quedan) |

> Nota: lo que no se hace desde el panel, y no se va a poder: instalar el servidor (este paso), **actualizar su código**
> (con el servidor detenido: `Stop-ScheduledTask`, `git pull`, `npm ci --omit=dev`, `Start-ScheduledTask`; subir código por la
> web sería ejecutarlo a distancia) y recuperarlo cuando ni el supervisor arranca (mirar `servidor.log` y la tarea en el
> Programador de tareas).

### Firewall de Windows

Permitir el puerto 8787 solo desde direcciones internas, en redes de dominio y privadas (misma regla que hoy tiene la PC del administrador). PowerShell como administrador:

```powershell
New-NetFirewallRule -DisplayName 'KB MCP 8787' -Direction Inbound -Protocol TCP `
  -LocalPort 8787 -Action Allow -Profile Domain,Private `
  -RemoteAddress 10.0.0.0/8,172.16.0.0/12,192.168.0.0/16
```

El puerto 8788 no se abre mientras el panel sea solo local. Para que los revisores lo abran desde su
PC (SC-2026-017, opcional, recién con SC-2026-015 y SC-2026-016 verificadas), en `kb.config.json` (o, desde el
panel en esta máquina, en Sistema → Servidor → Configuración: `admin.host` y `admin.allowedNetworks`, que se aplican
al reiniciar; el panel no guarda una red que deje afuera a la sesión que la cambia):

```json
"admin": {
  "enabled": true,
  "host": "0.0.0.0",
  "port": 8788,
  "allowedNetworks": ["127.0.0.0/8", "::1/128", "10.10.80.0/24"]
}
```

y una regla que abra el 8788 solo a esa red (PowerShell como administrador):

```powershell
New-NetFirewallRule -DisplayName 'KB panel 8788' -Direction Inbound `
  -Protocol TCP -LocalPort 8788 -Action Allow -Profile Domain,Private `
  -RemoteAddress 10.10.80.0/24
```

El panel queda en `https://kb-murano.viamatica.com:8788/admin/`, con el certificado del MCP. Antes,
cada revisor y cada administrador activa su segundo factor desde el propio servidor: sin él, desde
otra PC no entra, y `kb serve` dice al arrancar quién falta.

## Respaldo diario y prueba mensual de la restauración

El servidor es un punto único: **el respaldo fuera del servidor es obligatorio**. Desde SC-2026-025 lo hace el propio servidor, todos los días, **siempre cifrado**: el vault con todo su historial, el código del servidor, la configuración (`kb.config.json`, los usuarios, `clave.key`) y la auditoría, a una carpeta con fecha, con el manifiesto firmado. La carpeta `tls\` no viaja. Se maneja en **Sistema → Servidor → Respaldo**.

> A completar por TI: carpeta compartida para los respaldos, fuera del servidor y con permiso de escritura para la cuenta `kb-servicio`: `__________`. Esta guía usa `\\servidor-respaldos\kb`.

### La carpeta y la clave (una sola vez)

1. **La carpeta** es `backup.dir` de `kb.config.json`, una clave de la instalación: se escribe a mano en el archivo (`"backup": { "dir": "\\\\servidor-respaldos\\kb" }`) y se aplica al reiniciar. Sin ella, los respaldos van a `C:\kb\respaldos`. Nunca dentro de `C:\Users\`: la cuenta del servidor no escribe en los perfiles, y la pestaña Respaldo lo avisa.
2. **La clave**: una frase de 20 caracteres o más (con menos, el panel no la acepta y el servidor no respalda), guardada en el gestor de contraseñas del equipo: **sin ella el respaldo no se abre**. Si un día se cambia, la anterior se guarda también mientras haya respaldos hechos con ella. En la migración se reutiliza la clave que ya existe en la PC actual. Se carga en el panel, en Sistema → Servidor → **Secretos de arranque → Clave del respaldo** (o la pide `instalar-servidor.ps1`): el supervisor la guarda sellada y el servidor la tiene solo en su memoria. Sin clave no hay respaldo, e Inicio lo muestra como problema.

### La programación (todos los días a las 13:00)

En la pestaña **Respaldo**: «Hora del respaldo diario» 13:00, «Respaldos a conservar» 30 y **Programar** (pide el código del segundo factor). El servidor respalda a esa hora; si estaba apagado, al arrancar ese mismo día. Después, **Respaldar ahora** para el primero: la fila aparece con su resultado, tamaño y duración, y en la carpeta queda `kb-respaldo-AAAAMMDD-HHMM\` con `vault.bundle.enc`, `codigo.bundle.enc`, `config\*.enc`, `auditoria\*.enc`, `descifrar.mjs` y `manifiesto.json` (en claro y firmado; no tiene secretos). Inicio avisa si el último respaldo falló, si el último correcto tiene más de 26 horas o si falta la clave. La pestaña muestra también la **huella de `descifrar.mjs`**: guárdela junto con la clave, porque ese archivo va en claro y sin firma, y antes de ejecutarlo en otra máquina se compara con ella (`06-relevo.md`, sección 4).

**La carpeta temporal de la cuenta del servicio debe ser solo suya** (la de su perfil, `%TEMP%`, ya lo es): ahí se arma la copia en claro, con los usuarios y `clave.key`, antes de cifrarla. Se borra al terminar; si no se puede borrar (un antivirus que retiene un archivo), el registro del respaldo lo avisa con la carpeta, para borrarla a mano, y el servidor barre las que queden de más de una hora al arrancar y antes de cada respaldo diario.

La tarea de Windows «KB respaldo» de las versiones anteriores ya no hace falta. Si existe, quitarla cuando la pestaña muestre un respaldo correcto (PowerShell como administrador): `Unregister-ScheduledTask -TaskName 'KB respaldo' -Confirm:$false`.

A mano, por consola, sigue el comando (en una ventana con `KB_RESPALDO_CLAVE`; sin ella termina sin escribir nada):

```powershell
cd C:\kb\kb-mcp
node src\cli\kb.ts respaldo \\servidor-respaldos\kb --conservar 30 --config C:\kb\config
```

### Prueba mensual de la restauración

En la pestaña Respaldo, **Probar la restauración** en el respaldo más nuevo, una vez por mes: lo restaura en una carpeta temporal, compara el vault y la cadena de auditoría con su manifiesto, valida el vault y borra la carpeta. El resultado (notas, commits y problemas) queda en la fila; Inicio avisa si pasaron 35 días sin una prueba correcta.

Para levantar además un servidor de prueba sobre la copia, en otro puerto, el simulacro por consola (nada toca el vault en uso; en una ventana de PowerShell de la cuenta del administrador con `KB_RESPALDO_CLAVE` visible). `--con-instalacion` conserva las claves de la instalación (TLS, el panel, la base de cuentas), porque la copia corre en esta misma máquina:

```powershell
cd C:\kb\kb-mcp
$respaldo = Get-ChildItem \\servidor-respaldos\kb -Directory -Filter 'kb-respaldo-*' |
  Sort-Object Name | Select-Object -Last 1
node src\cli\kb.ts restaurar $respaldo.FullName `
  --vault C:\Temp\kb-simulacro\vault --config C:\Temp\kb-simulacro\config `
  --con-instalacion
node src\cli\kb.ts validar --config C:\Temp\kb-simulacro\config --usuario vastudillo
```

Debe terminar con `Restauración completa` y `validar` sin problemas. Para la prueba completa, en `C:\Temp\kb-simulacro\config\kb.config.json` cambiar `"port": 8787` por `"port": 18787` y `"enabled": true` por `"enabled": false`; levantar `node src\cli\kb.ts serve --config C:\Temp\kb-simulacro\config` y, desde otra ventana, la prueba de humo con `$env:KB_URL = 'https://kb-murano.viamatica.com:18787/mcp'`. Al terminar, `Ctrl + C` y borrar `C:\Temp\kb-simulacro`. Anotar la fecha del simulacro.

## Certificado TLS: instalación y renovación

- Los archivos van en `C:\kb\config\tls\` con los nombres que indica `kb.config.json` (`fullchain1.pem`: certificado más cadena; `privkey1.pem`: clave privada). La clave privada se lee solo con la cuenta de servicio, SYSTEM y los administradores (sección 7).
- El certificado está atado al nombre `kb-murano.viamatica.com`, no a la máquina: el mismo que hoy usa la PC del administrador sirve en el servidor.
- El servidor **lee el certificado solo al arrancar**. Desde 30 días antes del vencimiento avisa en la consola (`[kb] AVISO`), en `/healthz` (`certificado_por_vencer`) y en Inicio del panel; desde 7 días antes, Inicio lo muestra como problema.
- **Renovar desde el panel** (SC-2026-024), cuando TI entregue el certificado nuevo **para la misma clave privada**: Sistema → Servidor → Configuración → **Cambiar el certificado**, elegir solo el archivo del certificado con su cadena (el `fullchain`, nunca la clave privada) y después **Reiniciar**. El panel comprueba que corresponde a la clave instalada y que no venció, lo guarda en un archivo nuevo al lado del actual (`certificado-vence-AAAA-MM-DD-….pem`) y cambia `tls.certFile`; el actual no se toca, así que si el servidor no arranca con el nuevo, el supervisor vuelve al anterior. Las copias del certificado que lleguen por correo o chat se borran después de instalarlas.
- **Renovar a mano**, si TI entrega también una clave privada nueva: reemplazar los dos `.pem` con los mismos nombres y reiniciar el servidor (sección 7).
- Si la clave privada se copió a un lugar inseguro, se pide a TI un certificado nuevo: la clave se considera comprometida.

## Verificación final

Marcar cada punto antes de dar por instalado el servidor:

- [ ] `node --version` muestra 24 o superior, y `npm ci --omit=dev` y `npm run audit` terminaron sin errores en `C:\kb\kb-mcp`.
- [ ] `C:\kb\config\kb.config.json` es el de la sección 5 y `C:\kb\config\tls\` tiene los dos `.pem` con permisos restringidos.
- [ ] La tarea «KB supervisor» está registrada y corre con `kb-servicio`; `C:\kb\config\servidor.log` muestra «MCP escuchando» y «Panel de administración», y el panel, en Sistema → Servidor, dice «Supervisor: Sí».
- [ ] `curl.exe https://kb-murano.viamatica.com:8787/healthz` responde `"ok":true` desde el servidor y desde una PC de la red (con DNS o con la línea del `hosts`).
- [ ] `node scripts\prueba-humo.ts ERP` muestra 12 herramientas y el proyecto.
- [ ] Reiniciar el servidor y comprobar que el servicio vuelve solo (`/healthz` responde al minuto).
- [ ] El panel abre en `http://127.0.0.1:8788/admin/` por escritorio remoto y el administrador entra con su token.
- [ ] `node src\cli\kb.ts validar --config C:\kb\config --usuario vastudillo` sale con 0 y `auditoria verificar` dice «Cadena íntegra».
- [ ] Sistema → Servidor → Respaldo muestra la programación, un respaldo correcto («Respaldar ahora») y una prueba de restauración correcta, y la tarea de Windows «KB respaldo» ya no existe.
- [ ] Desde una PC de la red, `claude mcp list` muestra `kb: https://kb-murano.viamatica.com:8787/mcp (HTTP) - Connected` con la marca verde de conectado.
- [ ] Regla de firewall «KB MCP 8787» activa; TI confirmó el DNS, la IP fija y el puerto en la red.

## Conectar las PC de los compañeros al servidor nuevo

Como el nombre `kb-murano.viamatica.com` y los tokens no cambian, en cada PC solo cambia cómo se resuelve el nombre:

1. **Con DNS creado por TI**: quitar la línea `kb-murano.viamatica.com` del archivo `hosts` de cada PC (Bloc de notas como administrador sobre `C:\Windows\System32\drivers\etc\hosts`) y ejecutar `ipconfig /flushdns`. Nada más.
2. **Sin DNS todavía**: en cada PC, reemplazar la IP de esa línea por la IP del servidor nuevo.
3. Comprobar desde la PC: `Test-NetConnection kb-murano.viamatica.com -Port 8787` debe decir `TcpTestSucceeded : True`, y en Claude Code `claude mcp list` muestra `kb … Connected`.

El kit de Claude Code (`C:\kb-kit`) y la variable `KB_URL` ya apuntan a `https://kb-murano.viamatica.com:8787`: no hay que reinstalar nada. La configuración de las PC está en la Guía 2.

> Importante: el día del cambio, apagar el servidor de la PC actual antes de levantar el nuevo. Dos servidores con el mismo nombre y vaults distintos dejarían registros en lugares diferentes.

## Problemas comunes

| Síntoma | Causa | Solución |
|---|---|---|
| `npm ci` se niega por la versión de Node | Node anterior a la 24 (`engine-strict`) | Instalar Node 24 LTS y abrir una ventana nueva |
| Al arrancar: `kb.config.json: … clave desconocida` o `debe ser …` | Una clave mal escrita o un valor del tipo equivocado | Corregir la clave que nombra el mensaje; comparar con la sección 5 |
| Al arrancar: error con la palabra `JSON` | Falta una coma, una comilla o una llave en `kb.config.json` | Dejar el archivo igual al de la sección 5 |
| Al arrancar: `Falta "vaultDir"` | La carpeta `--config` no es la correcta | Pasar `--config C:\kb\config` |
| Al arrancar: no encuentra el certificado o la clave | Rutas de `tls` que apuntan a otra máquina (vienen de la migración) o archivos sin permisos | Usar las rutas relativas de la sección 5 y revisar `icacls` |
| `el puerto ya está en uso; otro servidor corre ahí` | Ya hay un `kb serve` corriendo (la tarea y una ventana a la vez) | Detener uno de los dos |
| `/healthz` responde 503 con `vault_bloqueado`; Claude recibe `WRITE_FAILED` | Git no admite commits: `dubious ownership` (otra cuenta creó el vault), un merge a medias o un `index.lock` viejo | Un merge a medias o un `index.lock` viejo: panel → Salud → «Liberar el vault». Otra cuenta: `git config --system --add safe.directory C:/kb/BaseConocimiento`. Se recupera solo en 10 s |
| `/healthz` responde 403 o `Invalid Host` | Se usó una IP o un nombre que no está en `allowedHosts` | Usar `https://kb-murano.viamatica.com:8787` o agregar el nombre a `allowedHosts` y reiniciar |
| Error de certificado en el cliente | Se usó la IP en vez del nombre, o el certificado venció | Usar siempre el nombre; renovar el certificado (sección 9) |
| `prueba-humo.ts` responde `Defina KB_TOKEN` o conecta a `127.0.0.1` por HTTP | Faltan `KB_TOKEN` o `KB_URL` en esa ventana | Definir las dos variables como en la sección 6 |
| La tarea «KB supervisor» termina enseguida (`LastTaskResult` distinto de 0) | Node o git solo en un perfil, o una carpeta dentro de `C:\Users\` | `scripts\instalar-servidor.ps1 -Comprobar -Config C:\kb\config` dice qué falta; leer `C:\kb\config\servidor.log` |
| El panel muestra en Sistema → Servidor «Configuración revertida» | Un `kb.config.json` cambiado no dejó arrancar el servidor en 90 s (o un secreto nuevo): el supervisor volvió al anterior | El detalle dice por qué; la configuración rechazada quedó en `C:\kb\config\kb.config.json.rechazado` para corregirla |
| `/healthz` trae `certificado_por_vencer` o `tokens_por_vencer` | Vencimientos a menos de 30 o 14 días | Renovar el certificado (sección 9) o el token del usuario (Guía 2) |
| `/healthz` trae `tokens_rechazados` | Alguien conecta con un token vencido o revocado | En el panel, Auditoría → filtrar por la operación `autenticar`: cada línea trae la dirección de origen |
| `/healthz` responde 503 con `base_de_cuentas` | El MySQL de las cuentas no responde: nadie entra con contraseña ni con OAuth | Revisar el servidor de MySQL y la red; vuelve a 200 solo, en el minuto siguiente a que responda. Inicio dice desde cuándo y el error |
| `/healthz` trae `git_sin_respuesta` | Un `git` del vault no respondió en 60 s y se cortó (el pedido falló y el candado se liberó) | Inicio y Salud dicen cuál; si se repite, mirar el disco y los antivirus. Si quedó un `index.lock`, Salud ofrece liberarlo |
| `kb restaurar`: `El respaldo está cifrado: defina la variable KB_RESPALDO_CLAVE` | La ventana no tiene la clave | Definirla en esa ventana (`$env:KB_RESPALDO_CLAVE = Read-Host …`) |
| `kb restaurar`: `la clave no corresponde o el archivo fue alterado` | Clave distinta de la usada al respaldar, o un `.enc` dañado | Comprobar la clave en el gestor de contraseñas; probar el respaldo anterior |
| `kb restaurar`: `La firma de manifiesto.json no es válida` | La clave no es la de ese respaldo, o el manifiesto fue cambiado | Comprobar la clave; si es la correcta, no usar esa copia y probar el respaldo anterior |
| `kb restaurar`: `anterior a la firma del manifiesto (versión 1)` | Respaldo hecho antes de SC-2026-025, sin firma | Comprobar de dónde salió y repetir con `--sin-firma` |
| Inicio: `no hay clave de respaldo` o `el último respaldo falló` | Falta el secreto «Clave del respaldo», o la cuenta del servidor no escribe en `backup.dir` | Cargar la clave en Sistema → Servidor → Secretos de arranque; el motivo exacto está en la pestaña Respaldo |
| Inicio o `kb respaldo`: `La clave del respaldo tiene menos de 20 caracteres` | Con una clave corta no se hacen respaldos nuevos | Cambiarla por una más larga en Secretos de arranque y guardar la anterior: abre los respaldos ya hechos |
| `kb restaurar`: `La carpeta … no está vacía` | Las carpetas de destino ya tienen contenido | Restaurar en carpetas nuevas y mover después |
| `Filename too long` al abrir el vault con otro git | Rutas de más de 260 caracteres | `git config --system core.longpaths true` (el servidor ya lo usa en cada llamada) |

## Anexo Linux

Los mismos pasos para un servidor Linux (Debian o Ubuntu). El código es el mismo; cambian las rutas, el usuario de servicio y la forma de dejarlo como servicio (systemd) y de respaldar (cron). Obsidian y el panel necesitan un escritorio en el servidor o un túnel SSH (al final del anexo).

### Paquetes y usuario de servicio

```bash
sudo apt-get update && sudo apt-get install -y git curl unzip
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs
node --version      # v24.x o superior
sudo useradd --system --home /var/lib/kb --create-home --shell /usr/sbin/nologin kb
sudo mkdir -p /opt/kb-mcp /etc/kb-servidor /var/log/kb /var/backups/kb
sudo chown kb:kb /etc/kb-servidor /var/log/kb /var/backups/kb
```

`/etc/kb-servidor` queda **vacío** por ahora: tanto `kb init` como `kb restaurar` exigen una carpeta de configuración nueva o vacía; los `.pem` se copian al final.

### Código, vault y configuración

```bash
sudo git clone https://github.com/ASTUDILLO-Victor/base_conocimiento.git /opt/kb-mcp
cd /opt/kb-mcp && sudo npm ci --omit=dev && sudo npm run audit
sudo chown -R root:kb /opt/kb-mcp && sudo chmod -R g+rX /opt/kb-mcp
```

Solo el código viene del repositorio (sección 1.1); el vault y la configuración llegan con `kb restaurar` o nacen con `kb init`. Sin acceso al repositorio desde el servidor, el zip de la sección 3 se descomprime con `sudo unzip -q kb-mcp.zip -d /opt/kb-mcp`. Para actualizar más adelante: `sudo git -C /opt/kb-mcp pull && cd /opt/kb-mcp && sudo npm ci --omit=dev && sudo systemctl restart kb-mcp`.

Instalación nueva (como el usuario `kb`, que es el dueño del vault; `--usuario vastudillo` identifica al administrador de la base):

```bash
cd /opt/kb-mcp
sudo -u kb node src/cli/kb.ts init --vault /var/lib/kb/BaseConocimiento \
  --config /etc/kb-servidor
sudo -u kb node src/cli/kb.ts usuarios crear vastudillo --config /etc/kb-servidor \
  --nombre "Victor Astudillo" --email vastudillo@viamatica.com \
  --rol admin --proyectos '*' --dias 180
sudo -u kb node src/cli/kb.ts proyecto crear --config /etc/kb-servidor --codigo ERP \
  --nombre muranov2_erp --slug muranov2-erp --descripcion "ERP Murano V2 en PHP" \
  --tecnologias "PHP 5.5,MySQL" \
  --repos "https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git" \
  --usuario vastudillo
```

Migración (el respaldo se hace en la PC actual como en la sección 4.2 y se copia a `/tmp`; `/etc/kb-servidor` debe estar vacío al restaurar):

```bash
cd /opt/kb-mcp
read -s -p 'Clave del respaldo: ' KB_RESPALDO_CLAVE; echo; export KB_RESPALDO_CLAVE
sudo -u kb --preserve-env=KB_RESPALDO_CLAVE node src/cli/kb.ts restaurar \
  /tmp/kb-respaldo-AAAAMMDD-HHMM --vault /var/lib/kb/BaseConocimiento \
  --config /etc/kb-servidor
```

Después de cualquiera de los dos caminos, el certificado (los `.pem` copiados a `/tmp`):

```bash
sudo mkdir -p /etc/kb-servidor/tls
sudo cp /tmp/fullchain1.pem /tmp/privkey1.pem /etc/kb-servidor/tls/
sudo chown -R kb:kb /etc/kb-servidor/tls
sudo chmod 700 /etc/kb-servidor/tls && sudo chmod 600 /etc/kb-servidor/tls/privkey1.pem
```

`/etc/kb-servidor/kb.config.json` (rutas de Linux; el resto igual que en Windows; en la migración, dejar así las rutas de `tls`):

```json
{
  "vaultDir": "/var/lib/kb/BaseConocimiento",
  "host": "0.0.0.0",
  "port": 8787,
  "allowedHosts": ["kb-murano.viamatica.com", "localhost", "127.0.0.1"],
  "tls": { "certFile": "tls/fullchain1.pem", "keyFile": "tls/privkey1.pem" },
  "admin": { "enabled": true }
}
```

### Servicio systemd

`/etc/systemd/system/kb-mcp.service`:

```ini
[Unit]
Description=Base de conocimiento (kb-mcp)
After=network-online.target
Wants=network-online.target

[Service]
User=kb
Group=kb
WorkingDirectory=/opt/kb-mcp
ExecStart=/usr/bin/node src/cli/kb.ts serve --config /etc/kb-servidor
Restart=on-failure
RestartSec=5
KillSignal=SIGTERM
TimeoutStopSec=15

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now kb-mcp
sudo systemctl status kb-mcp --no-pager
journalctl -u kb-mcp -n 20 --no-pager
curl -s https://kb-murano.viamatica.com:8787/healthz
```

`SIGTERM` apaga el servidor en orden (termina la escritura en curso). Reiniciar tras cambiar la configuración o el certificado: `sudo systemctl restart kb-mcp`.

### Firewall y respaldo

```bash
sudo ufw allow from 10.0.0.0/8 to any port 8787 proto tcp
sudo ufw allow from 172.16.0.0/12 to any port 8787 proto tcp
sudo ufw allow from 192.168.0.0/16 to any port 8787 proto tcp
```

La clave del respaldo va en un archivo que solo lee `kb`; el script `/usr/local/bin/kb-respaldo` la carga y hace el respaldo, y cron lo ejecuta:

```bash
sudo bash -c 'read -s -p "Clave del respaldo: " c; echo; \
  echo "KB_RESPALDO_CLAVE=$c" > /etc/kb-servidor/respaldo.env'
sudo chown kb:kb /etc/kb-servidor/respaldo.env
sudo chmod 600 /etc/kb-servidor/respaldo.env
sudo tee /usr/local/bin/kb-respaldo > /dev/null <<'EOF'
#!/bin/bash
set -a; . /etc/kb-servidor/respaldo.env; set +a
cd /opt/kb-mcp && exec node src/cli/kb.ts respaldo /var/backups/kb \
  --conservar 30 --config /etc/kb-servidor
EOF
sudo chmod 755 /usr/local/bin/kb-respaldo
sudo -u kb crontab -e
```

Línea del crontab (todos los días a las 13:00, conservando 30 copias; el destino debe estar montado fuera del servidor):

```text
0 13 * * * /usr/local/bin/kb-respaldo >> /var/log/kb/respaldo.log 2>&1
```

### Panel y Obsidian sin escritorio en el servidor

El panel solo escucha en `127.0.0.1:8788` del servidor. Sin escritorio, un revisor lo abre desde su PC con un túnel SSH y luego entra en `http://127.0.0.1:8788/admin/` en su propio navegador:

```bash
ssh -L 8788:127.0.0.1:8788 usuario@kb-murano.viamatica.com
```

Obsidian necesita un escritorio: si el servidor no lo tiene, el administrador cura el vault con el panel (Entradas, «Editar campos» y «Editar secciones») y deja Obsidian para cuando haya escritorio remoto.

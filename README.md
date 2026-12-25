# kb-mcp — base de conocimiento central (Obsidian + MCP)

Servidor MCP que expone un vault de Obsidian alojado en un servidor interno. Los desarrolladores
conectan su Claude Code al servidor, consultan lo que documentaron otros y registran lo que
resuelven. El administrador cura el vault con Obsidian en el servidor. Cada cambio queda en el
historial git local del vault, con su autor.

- **Guía paso a paso** (instalar, crear el token, conectar Claude Code y probar): [`docs/03-guia-instalacion-y-pruebas.md`](docs/03-guia-instalacion-y-pruebas.md)
- **Panel de administración** (pantallas, API, seguridad y prueba de humo): [`docs/04-panel-administracion.md`](docs/04-panel-administracion.md)
- **Guías en PDF** para TI (Guía 1: instalación en un servidor Windows, con anexo Linux; Guía 3: la misma instalación paso a paso, para quien la hace por primera vez) y para el equipo (Guía 2: configuración y uso): [`docs/05-guias/`](docs/05-guias/); se regeneran con `python docs/05-guias/generar-pdf.py`
- Diseño: [`docs/02-diseno/README.md`](docs/02-diseno/README.md) · Auditoría: [`docs/01-auditoria.md`](docs/01-auditoria.md)
- Esquema de metadatos: [`policy/frontmatter.schema.json`](policy/frontmatter.schema.json)

## Requisitos

- Node.js ≥ 24 y git ≥ 2.40 en el servidor.
- Obsidian ≥ 1.9 en el servidor (para el administrador; usa el plugin core Bases).
- Para el panel de administración, si se enciende: un navegador actual (Edge o Chrome) en el servidor.

## Instalación del servidor

```powershell
# 1. Código (versión fijada) y dependencias exactas
cd C:\kb\kb-mcp
npm ci                   # con las dependencias de desarrollo: scripts/prueba-humo.ts las necesita
npm run build            # genera dist/ (opcional: Node 24 también ejecuta src/*.ts)

# 2. Vault + configuración (la carpeta de configuración queda FUERA del vault)
node src/cli/kb.ts init --vault C:\kb\BaseConocimiento --config C:\kb\config

# 3. Primer administrador, con el mismo nombre que su cuenta del sistema (el token se muestra UNA sola vez)
node src/cli/kb.ts usuarios crear mlopez --config C:\kb\config --nombre "Nombre Apellido" `
  --email mlopez@empresa --rol admin --proyectos * --dias 180

# 4. Primer proyecto
node src/cli/kb.ts proyecto crear --config C:\kb\config --codigo ERP --nombre muranov2_erp `
  --slug muranov2-erp --descripcion "ERP Murano V2 en PHP" --tecnologias "PHP 5.5,MySQL" `
  --repos "https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git"

# 5. Usuarios (el token se muestra UNA sola vez: entregarlo por un canal seguro)
node src/cli/kb.ts usuarios crear jperez --config C:\kb\config --nombre "Nombre Apellido" `
  --email jperez@empresa --rol contribuidor --proyectos ERP --dias 180

# 6. Servidor MCP
node src/cli/kb.ts serve --config C:\kb\config
```

**Identidad de la CLI**: cada comando, salvo `init`, `serve`, `stdio` y `auditoria verificar`, se
ejecuta como un administrador activo de las cuentas (`usuarios.json` o la base de
[Cuentas en MySQL](#cuentas-en-mysql)). El nombre sale de `--usuario <usuario>`, de
la variable `KB_USER` o de la cuenta del sistema operativo, en ese orden; si no es un administrador
activo, el comando falla sin tocar el vault. Mientras no haya ningún administrador,
`kb usuarios crear <usuario> --rol admin` crea el primero, y su alta queda en la auditoría como no
autenticada. Los nombres `servidor`, `administrador`, `desconocido`, `scheduler` y `nuevo` son identidades
del sistema o páginas del panel: `kb usuarios crear` y el panel los rechazan.

`C:\kb\config\kb.config.json` (todos los campos salvo `vaultDir` son opcionales):

```json
{
  "vaultDir": "C:\\kb\\BaseConocimiento",
  "host": "0.0.0.0",
  "port": 8787,
  "allowedHosts": ["kb.interno", "localhost"],
  "allowedOrigins": ["kb.interno", "localhost"],
  "trustProxy": false,
  "tls": { "certFile": "C:\\kb\\certs\\kb.crt", "keyFile": "C:\\kb\\certs\\kb.key" },
  "manualAuthor": { "name": "Administrador KB", "email": "admin-kb@empresa" },
  "limits": {
    "maxBodyBytes": 204800,
    "maxOperations": 50,
    "requestsPerMinute": 120,
    "requestsPerMinutePerIp": 600,
    "maxRequestBytes": 1048576,
    "maxDiffBytes": 51200,
    "maxDocumentBytes": 52428800
  },
  "watchIntervalSeconds": 10,
  "quietSeconds": 20,
  "admin": { "enabled": false, "host": "127.0.0.1", "port": 8788 }
}
```

- **Variables de entorno**: `KB_CONFIG_DIR` es la carpeta de configuración cuando no se pasa
  `--config` (por defecto, `~/.kb-mcp`); `KB_VAULT` y `KB_PORT` reemplazan `vaultDir` y `port`;
  `KB_USER` dice qué administrador ejecuta la CLI. `KB_URL` y `KB_TOKEN` son solo de `scripts/prueba-humo.ts`.
- **Panel de administración** (ADR-015): `admin.enabled` lo activa (viene apagado). Con los valores por
  defecto responde en su propio listener, `admin.host`:`admin.port`, en loopback
  (`http://127.0.0.1:8788/admin/`, con el token de un administrador o de un revisor), y por el puerto del MCP no existe;
  solo comparte el listener del MCP si se le dan el mismo host y puerto. `kb serve` no arranca si
  `admin.host` queda fuera de loopback sin `tls`. Ver [Panel de administración](#panel-de-administración).
- **Red**: escuchar solo en la red interna o VPN, siempre con TLS (`tls` o un proxy inverso HTTPS).
  Abrir el puerto requiere autorización.
- **Dirección pública**: `publicUrl` es la dirección con que el equipo entra al servidor, solo el origen
  (`"publicUrl": "https://kb-murano.viamatica.com:8787"`; `http` solo en `localhost`). De ella salen los
  enlaces que el servidor entrega, como el de `kb usuarios restablecer` o el del panel; sin ella, esos
  enlaces no se emiten. El enlace lleva a `/cuenta/restablecer`, una página del propio servidor en el
  puerto del MCP (el panel queda en loopback): ahí el usuario elige su contraseña.
- **Límites**: `requestsPerMinutePerIp` se cuenta por dirección antes de autenticar (frena la adivinación
  de tokens); `requestsPerMinute`, por usuario; `maxRequestBytes` acota el cuerpo HTTP. Detrás de un proxy
  inverso, `trustProxy: true` para que el límite por dirección vea al cliente real. `allowedOrigins` se
  aplica siempre (por defecto, igual a `allowedHosts`).
- **Servicio**: correr `kb serve` como servicio del sistema, con una cuenta sin privilegios que solo
  tenga acceso a la carpeta del vault y a la de configuración. Se apaga en orden con `Ctrl+C`, SIGTERM
  o al cerrar la ventana: termina la escritura en curso (con su línea de auditoría), cierra las
  conexiones de los agentes y detiene el sondeo; si algo lo traba, sale por la fuerza a los 10 s.
- **Salud**: `GET /healthz` (sin token) responde `{ ok, ultima_sincronizacion, problemas, avisos }` con
  códigos estables y 503 mientras haya un problema (git bloqueado por un merge a medias o un
  `index.lock` viejo, la cadena de auditoría rota, `usuarios.json` ilegible o la base de cuentas sin
  responder: `usuarios_ilegibles`, con la causa en el detalle; la base de cuentas se pregunta cada minuto y, si no
  responde, `base_de_cuentas`); los avisos (certificado o tokens por vencer, tokens rechazados, un `git` del vault que
  no respondió en 60 s y se cortó en la última hora: `git_sin_respuesta`) no bajan `ok`. La consola y el estado del panel traen el detalle.
  Un vault bloqueado se sigue sirviendo para leer; las escrituras responden `WRITE_FAILED` con la causa.
- **Ediciones manuales**: lo que el administrador edite en Obsidian se commitea solo, con autor
  `manualAuthor`, cuando deja de cambiar: el servidor mira cada `watchIntervalSeconds` y confirma tras
  `quietSeconds` sin cambios. Una nota que quede rota sale de las búsquedas y aparece en los problemas
  de `kb validar` hasta que se corrige.

### Cuentas en MySQL

Por defecto los usuarios y el hash de su token viven en `usuarios.json`, en la carpeta de
configuración. Con `auth.database` viven en la base MySQL `kb_usuarios` (ADR-023), que crea el DBA
con [`docs/sql/kb_usuarios-v2.sql`](docs/sql/kb_usuarios-v2.sql) (MySQL 5.7 o posterior):

```json
{
  "auth": {
    "database": { "host": "172.16.1.172", "port": 3306, "database": "kb_usuarios", "user": "kb_app", "tls": false }
  }
}
```

- **Contraseña**: solo en la variable de entorno `KB_DB_PASSWORD` del proceso (servicio o consola);
  `kb.config.json` rechaza cualquier clave de contraseña. `port` (3306), `database` (`kb_usuarios`) y
  `tls` (`false`) son opcionales; `tls: true` solo si el servidor de bases lo ofrece.
- **Usuario de la base**: uno propio de la kb (`kb_app`), con `SELECT`, `INSERT`, `UPDATE` y `DELETE`
  sobre `kb_usuarios` y nada más, creado por el DBA desde la IP del servidor de la kb. Nunca una cuenta
  personal.
- **Al arrancar** se comprueba que estén las tablas y la versión del esquema que este código necesita;
  si no, `kb serve` y la CLI se detienen con el motivo. Si la base no responde, `kb serve` vuelve a
  intentar hasta 6 veces en algo más de un minuto, con el motivo en la consola, antes de detenerse; la
  CLI se detiene a la primera.
- **Si la base deja de responder** con el servidor en marcha: cada consulta se abandona a los 10
  segundos y su conexión se descarta, de modo que nada queda colgado. Los tokens de los agentes siguen
  valiendo con los usuarios ya leídos (la base se vuelve a consultar cada 5 segundos, no en cada
  pedido); el panel y el ingreso con contraseña responden 503 `DATABASE_UNAVAILABLE`, y la consola dice
  el motivo una vez por minuto.
- **Pasar los usuarios de hoy**: con `auth.database` ya puesta, `kb usuarios migrar` copia todos los
  usuarios de `usuarios.json` con sus tokens en una sola transacción (todos o ninguno) y renombra el
  archivo a `usuarios.json.migrado-AAAAMMDD`: los tokens que el equipo ya tiene siguen valiendo. No
  escribe nada si el archivo tiene registros ilegibles, dos usuarios con el mismo correo o un usuario
  que la base ya tiene con otros datos; corrido otra vez, escribe solo lo que falta. Mientras quede un
  `usuarios.json` sin migrar, el servidor con `auth.database` no arranca (leería una base vacía).
- **Deshacer la migración**: quitar `auth.database` y devolverle el nombre `usuarios.json` al archivo migrado
  (lo que se haya cambiado en la base después no vuelve).
- **Respaldo**: `kb respaldo` lee los usuarios de la base (la tarea programada necesita
  `KB_DB_PASSWORD`, además de `KB_RESPALDO_CLAVE`) y los guarda, con el hash de cada token, como el
  `config/usuarios.json` del respaldo, cifrado como lo demás. También lleva `clave.key`, la clave de
  este servidor que cifra los segundos factores guardados en la base: sin ella no sirven, y por eso el
  respaldo debe ir cifrado. Si la base no responde, el respaldo se
  hace igual con el vault y la auditoría, y el problema sale en la consola y en `problemas` del
  manifiesto. `kb restaurar` deja esa copia aparte, como `usuarios.json.respaldo`, porque la base
  sigue siendo la fuente; solo si la base se perdió, el DBA la vuelve a crear con el script, se
  renombra la copia a `usuarios.json` y se corre `kb usuarios migrar`: los tokens de antes siguen
  valiendo.
- **Pruebas**: `KB_TEST_MYSQL=mysql://usuario:clave@servidor:3306/kb_usuarios_prueba` habilita las
  pruebas contra MySQL, que rehacen las tablas de esa base; nunca apuntarla a `kb_usuarios`. Sin la
  variable, esas pruebas se saltan.

### Claude Code con OAuth

Con `auth.database` **y** `publicUrl`, el servidor es también el servidor de autorización OAuth 2.1 de
su `/mcp` (ADR-023): el desarrollador conecta Claude Code sin token, entrando en una página del
servidor con su usuario, su contraseña y, si lo tiene, el código de su segundo factor. Sin alguna de
las dos, nada de esto existe y todo sigue con los tokens `kb_`.

- **Conectar**: `claude mcp add --transport http kb https://kb-murano.viamatica.com:8787/mcp` y, dentro
  de Claude Code, `/mcp` → `kb` → *Authenticate*: se abre el navegador con la página «Conectar Claude
  Code» y, al terminar, el navegador vuelve a Claude Code. `kb serve` muestra ese comando al arrancar.
  La dirección debe ser la de `publicUrl`: con la IP, el token se rechaza. Los grafos de código
  (`kb-grafos`, en `/grafos/mcp`) son otro recurso: se conectan aparte, con su propio *Authenticate*,
  y el token de uno no abre el otro.
- **Antes de conectar**: el usuario necesita una contraseña propia (la elige con el enlace de
  `kb usuarios restablecer`; una temporal no sirve en esa página) y, desde revisor, el segundo factor
  configurado en el panel.
- **Vigencias**: el acceso dura 12 horas y Claude Code lo renueva con un token de renovación que dura
  30 días y cambia en cada uso; si Claude Code no lo renueva, la persona vuelve a entrar una vez por día.
- **Cortar el acceso**: revocar al usuario, cambiar o restablecer su contraseña, o que el administrador
  le quite el segundo factor cierran también sus conexiones de Claude Code. `kb clientes listar` muestra
  los clientes registrados y `kb clientes quitar <client_id>` quita uno y corta sus tokens al instante.
- **Si el registro automático falla**: `kb clientes registrar --nombre "Claude Code de <usuario>"
  --puerto 8080` crea un cliente a mano y muestra el `claude mcp add --client-id … --callback-port 8080 …`
  que el desarrollador corre en su equipo.
- **Sin navegador no hay OAuth**: `claude -p`, la integración continua y las pruebas de humo siguen con
  un token `kb_`, de una **cuenta de servicio** (`kb usuarios crear <nombre> --servicio`: hasta
  contribuidor, sin contraseña). Durante la transición, los `kb_` de las personas también valen.
- **Cortar los tokens de las personas**: `"auth": { "personalTokensUntil": "2026-12-01" }` (con
  `auth.database` y `publicUrl`). Las dos semanas previas, cada respuesta del MCP a quien todavía entra
  con su `kb_` personal trae en `aviso_token` desde cuándo deja de servir y cómo pasar a OAuth
  (`C:\kb-kit\instalar.ps1 -Modo oauth`); desde la medianoche de ese día, en la hora del servidor, ese
  token recibe un 401 con el mismo texto en `/mcp` y en `/api/documents`. Los de las cuentas de servicio
  siguen. `kb serve` muestra la fecha al arrancar. Para postergarlo, se cambia la fecha y se reinicia.
- **Rutas**, en el mismo puerto que `/mcp`: `/.well-known/oauth-protected-resource/mcp`,
  `/.well-known/oauth-protected-resource/grafos/mcp`,
  `/.well-known/oauth-authorization-server`, `/oauth/register`, `/oauth/authorize`, `/oauth/token` y
  `/oauth/revoke`. Amenazas y controles: S8 a S12 en [`seguridad.md`](docs/02-diseno/seguridad.md).

## Conexión de un desarrollador (Claude Code)

Con OAuth activo, el desarrollador no necesita token: ver [Claude Code con OAuth](#claude-code-con-oauth).
Los pasos que siguen son los del token `kb_`.

1. El administrador crea el usuario (`kb usuarios crear …`) y le entrega el token por un canal seguro.
   El alta queda en la auditoría y crea la ficha `USR-<usuario>` en el vault (por eso el vault ya
   debe existir: `kb init` va antes). Revocar un usuario conserva su ficha, porque firma lo que escribió.
2. El desarrollador guarda el token como **variable de entorno de usuario** (no en archivos de los repos):
   ```powershell
   [Environment]::SetEnvironmentVariable('KB_TOKEN', '<token>', 'User')
   ```
3. Agrega el servidor en `~/.claude.json`, **editando el archivo a mano** para que quede el literal
   `${KB_TOKEN}`; Claude Code lo expande al iniciar. `claude mcp add --header` puede guardar el
   valor ya expandido.
   ```json
   {
     "mcpServers": {
       "kb": {
         "type": "http",
         "url": "https://kb.interno:8787/mcp",
         "headers": { "Authorization": "Bearer ${KB_TOKEN}" }
       }
     }
   }
   ```
   Alternativa: `headersHelper` con un script que lea el token del Administrador de credenciales
   de Windows e imprima `{"Authorization": "Bearer …"}`.
4. En `~/.claude/settings.json`, confirmación antes de cada escritura:
   ```json
   {
     "permissions": {
       "ask": ["mcp__kb__create_entry", "mcp__kb__update_entry", "mcp__kb__propose_change"]
     }
   }
   ```
5. Reiniciar Claude Code y verificar con `/mcp` que `kb` está conectado.
6. Para subir documentos (PDF, Word, Excel…) desde su máquina: `/kb:doc` del kit (sección «Kit para
   Claude Code») o el script `kit/plugins/kb/skills/doc/kb-subir.mjs`, con el mismo token (sección
   «Documentos»).

Regla sugerida para el `CLAUDE.md` de cada repo (reemplaza las reglas de Engram). Son las mismas
reglas que el servidor envía como instrucciones (`RULES` en `src/mcp/texts.ts`); `test/texts.test.ts`
comprueba que no se separen:

```markdown
## Base de conocimiento (MCP `kb`)
- Identifique el proyecto con `get_project` y la URL del repositorio (`git remote get-url origin`), no por el nombre del repositorio. Antes de investigar un problema, busque en la base con `search_knowledge` o `get_project`: puede que otro desarrollador ya lo haya resuelto.
- Al cerrar una tarea, registre lo resuelto (fix, funcionalidad, decisión o conocimiento) con `create_entry` en ese proyecto, con la URL en `repositorio` y el estado real en `estado`, y enlace en `afecta` el módulo u opción. Un fix o una funcionalidad `resuelto` lleva en `campos` la rama en `rama` y los commits ya subidos en `commits`; sin commit subido o sin probar, va en-analisis. Si la entrada ya existe, complétela con `update_entry`.
- Nunca guarde contraseñas, tokens ni datos personales.
```

## Kit para Claude Code (`kit/`)

`kit/` es un marketplace de plugins de Claude Code (`viamatica-kb`) con un plugin, `kb`, cuyas skills
se invocan como `/kb:<skill>` (ADR-021). El plugin no trae la conexión al MCP: usa el servidor `kb` de
usuario de los pasos de arriba. Mientras la base corre en la PC del administrador, el kit se reparte
como un zip:

1. El administrador lo arma desde `kb-mcp` (PowerShell); queda `kb-kit.zip` en su Escritorio, con la
   carpeta `kb-kit` adentro:
   ```powershell
   $d = "$env:TEMP\kb-kit"; Remove-Item $d -Recurse -Force -ErrorAction SilentlyContinue; Copy-Item kit $d -Recurse; Compress-Archive $d "$env:USERPROFILE\Desktop\kb-kit.zip" -Force
   ```
2. El compañero lo extrae en `C:\` (queda `C:\kb-kit`) y hace doble clic en
   `C:\kb-kit\instalar.cmd`. El instalador comprueba Node 20 o más y Claude Code; guarda `KB_URL`
   (por omisión `https://kb-murano.viamatica.com:8787`) y `KB_TOKEN` como variables de usuario
   (pide el token una vez, sin mostrarlo, y comprueba su forma); dice si el servidor responde; agrega
   el MCP `kb` si falta (con el texto `${KB_TOKEN}` en la cabecera); agrega la carpeta como
   marketplace e instala o actualiza el plugin. Se puede repetir sin romper nada.

   **Con OAuth** (kit 0.7.0, servidor con [Claude Code con OAuth](#claude-code-con-oauth)): el
   instalador pregunta al servidor si lo ofrece y, en una instalación nueva, agrega el MCP `kb` sin
   cabecera y no pide token; después, en Claude Code, `/mcp` → `kb` → *Authenticate* una sola vez.
   Guarda la forma elegida en la variable de usuario `KB_AUTH` (`oauth` o `token`), para que el
   recordatorio no pida `KB_TOKEN`. Una instalación que ya entra con token la conserva; para pasarla a
   OAuth: `powershell -NoProfile -ExecutionPolicy Bypass -File C:\kb-kit\instalar.ps1 -Modo oauth`
   (quita la conexión con token y agrega la nueva). `-Modo token` hace lo contrario.

   **Grafos de código**: el instalador pregunta si agrega también el MCP `kb-grafos`
   (`<KB_URL>/grafos/mcp`, con la misma forma de entrar que `kb`); por omisión, no, mientras solo
   Murano V3 tenga grafos. `-ConGrafos` lo agrega sin preguntar.
3. Después cierra todas las ventanas de Claude Code, VS Code, PowerShell y cmd y las vuelve a abrir.

Claude Code lee el plugin desde `C:\kb-kit`: esa carpeta no se borra. Una versión nueva es un zip
nuevo descomprimido en el mismo lugar y `instalar.cmd` otra vez.

| Skill | Para qué |
|---|---|
| `/kb:contexto <tarea>` | antes de empezar: arma el contexto de la tarea (Context Pack) con lo que dicen la base y el código, cada dato marcado como verificado, sin verificar (hipótesis), observado, inferido o desconocido (desde el kit 0.10.0: lo sin verificar se comprueba en el código y lo devuelto no entra), y si la tarea toca datos, las tablas del mapa de la base. Desde el kit 0.9.0, con `kb-grafos` conectado consulta primero el grafo central (`graph_query`, `graph_path`) y dice su rama, su commit y sus días; sin él, o si el proyecto no tiene grafo, usa el grafo local si existe y si no, Grep, sin error; no escribe en la base |
| `/kb:cerrar` | al terminar: propone el estado según git (con commit y probado, `resuelto`; si no, `en-analisis`), lo confirma con el usuario y registra o completa la entrada sin duplicar (desde el kit 0.11.0: si el servidor encuentra parecidas, también por la incidencia o los commits en los proyectos hermanos, dice con cuál se relaciona o por qué es distinta, y el conocimiento lleva las rutas de los archivos de los que habla) |
| `/kb:qa [proyecto, módulo o ID]` | para QA: lo resuelto que espera verificación, del que más espera al más nuevo, con sus commits, cómo probarlo y alertas (sin evidencia, commit no encontrado); se verifica en el panel |
| `/kb:lider [proyecto]` | para el líder: pendientes de verificar por módulo, resueltos sin evidencia o que esperan más de 14 días, estancados de más de 90, propuestas abiertas y actividad de la semana, con quién resuelve cada cosa |
| `/kb:doc <archivo>` | sube un documento con su resumen al proyecto y al módulo que corresponden (sección «Documentos») |

El plugin trae además el agente `kb:desarrollador` (desde el kit 0.12; `kb:orquestador` sigue como alias
por una versión), que lleva una tarea de punta a punta (primero el freno: con algo devuelto, sin evidencia,
sin integrar o más cambios esperando a QA que el tope, no empieza lo nuevo; después `/kb:contexto`, plan
corto, cambio y prueba, `/kb:cerrar` y la integración a la rama principal) en los proyectos sin orquestador
propio (Murano V2 y los nuevos; en Murano V3 se usa `mv3-orquestador`), el agente `kb:qa`, que acompaña la
prueba de cada cambio de la cola y la nota del veredicto sin darlo, el gancho `UserPromptSubmit` que antes
de cada pedido consulta `get_my_work` (si el servidor no responde, no frena), y un recordatorio al abrir
Claude Code (hook `SessionStart`, `hooks/recordatorio.mjs`): nombra las skills y avisa si faltan
`KB_TOKEN` o `KB_URL` (con `KB_AUTH=oauth` no hacen falta), sin usar la red. `kit/CLAUDE-bloque.md` es el bloque para el `CLAUDE.md` de cada
repositorio: las reglas de arriba y la línea de las skills.

Cada cambio del kit sube `version` en `kit/plugins/kb/.claude-plugin/plugin.json` (sin eso,
`claude plugin update kb@viamatica-kb` no lo trae); `claude plugin validate --strict kit` revisa los
manifiestos y `test/kit.test.ts` comprueba que skills y agentes tengan un encabezado YAML válido y
nombren solo herramientas, códigos de error, sugerencias, scripts y skills que existen, que el hook
apunte a un archivo del plugin, que el bloque repita las reglas del servidor y que el instalador
(`instalar.ps1` con BOM, para Windows PowerShell 5.1) use los nombres de los manifiestos y acepte los
tokens que emite el servidor.

## Roles

| Rol | Puede |
|---|---|
| `lector` | buscar, leer, ver relaciones e historial |
| `contribuidor` | además, crear y completar entradas (se publican al instante con `verificacion: pendiente`) y proponer cambios sensibles |
| `revisor` | además, aprobar o rechazar propuestas ajenas y marcar `verificado` |
| `admin` | además, auditar el vault y restaurar versiones (MCP o panel) y administrar usuarios, proyectos y documentos (CLI o panel) |

## Panel de administración

Pantalla web para el administrador: usuarios y tokens, proyectos y módulos, documentos, entradas,
propuestas, verificación, auditoría y salud del vault. Un revisor entra con su propio token y ve solo
Entradas, Propuestas y Verificación: aprobar una propuesta y marcar `verificado` se hacen aquí, en
persona, nunca por MCP (ADR-018). Usa los mismos casos de uso que la CLI y el MCP (ADR-014): aplica
las mismas reglas, y cada cambio queda en el historial a nombre de quien lo hizo y en la auditoría
con el canal `panel`. Lo que necesita otro revisor (renombrar, mover, archivar, eliminar, un cambio
sensible) se propone desde la entrada, con «Proponer un cambio»; una entrada nueva se crea con «Nueva
entrada», y si es restringida, se propone.

1. En `kb.config.json`, agregar `"admin": { "enabled": true }` (viene apagado).
2. Reiniciar `kb serve`: aparece `[kb] Panel de administración en http://127.0.0.1:8788/admin/`.
3. Abrir esa dirección en un navegador **del servidor** y pegar el token de un administrador o de un
   revisor activo.

Responde solo en loopback: desde otra máquina no se alcanza, y por el puerto del MCP responde 404. El
token queda en la pestaña (`sessionStorage`) y se borra con «Salir» o al cerrarla. Sigue el sistema de
diseño de Viamatica, en tema claro u oscuro según el sistema operativo. Cada pantalla, su aspecto, la API
`/api/admin`, la seguridad y la prueba de humo: [`docs/04-panel-administracion.md`](docs/04-panel-administracion.md).

## Tareas del administrador

| Tarea | Comando |
|---|---|
| Listar usuarios | `node src/cli/kb.ts usuarios listar --config C:\kb\config` |
| Revocar un token | `node src/cli/kb.ts usuarios revocar <usuario> --config C:\kb\config` |
| Renovar un token (el anterior deja de funcionar) | `node src/cli/kb.ts usuarios renovar <usuario> --config C:\kb\config --dias 180` |
| Dar una contraseña temporal para el panel (con las cuentas en MySQL; se muestra una vez, el usuario la cambia al entrar, y desbloquea la cuenta) | `node src/cli/kb.ts usuarios contrasena <usuario> --config C:\kb\config` |
| Dar un enlace para que el usuario elija su contraseña: la olvidó o todavía no tiene (con las cuentas en MySQL y `publicUrl`; sirve una vez y por 24 horas, se muestra una vez y se entrega por un canal privado tras confirmar quién lo pide; `--con-2fa` también le quita el segundo factor) | `node src/cli/kb.ts usuarios restablecer <usuario> --config C:\kb\config` |
| Desbloquear una cuenta bloqueada por intentos fallidos | `node src/cli/kb.ts usuarios desbloquear <usuario> --config C:\kb\config` |
| Quitar el segundo factor de quien perdió el teléfono (también el propio del administrador, sin código); al entrar configura uno nuevo | `node src/cli/kb.ts usuarios quitar-2fa <usuario> --config C:\kb\config` |
| Crear una cuenta de servicio para un script o la integración continua (con las cuentas en MySQL; solo token, sin contraseña ni OAuth; rol hasta contribuidor; el panel la marca como «cuenta de servicio») | `node src/cli/kb.ts usuarios crear prueba-humo --servicio --rol lector --nombre "Prueba de humo" --email humo@viamatica.com --proyectos * --config C:\kb\config` |
| Ver los clientes OAuth (Claude Code) registrados | `node src/cli/kb.ts clientes listar --config C:\kb\config` |
| Registrar a mano un cliente OAuth para un Claude Code que no se registra solo (muestra el `claude mcp add` que lo usa) | `node src/cli/kb.ts clientes registrar --nombre "Claude Code de <usuario>" --puerto 8080 --config C:\kb\config` |
| Quitar un cliente OAuth (sus tokens dejan de funcionar al instante) | `node src/cli/kb.ts clientes quitar <client_id> --config C:\kb\config` |
| Pasar los usuarios a la base MySQL (una vez, con `auth.database` puesta) | `node src/cli/kb.ts usuarios migrar --config C:\kb\config` (ver [Cuentas en MySQL](#cuentas-en-mysql)) |
| Acreditar a un usuario lo firmado con un nombre que nunca fue usuario (una sola vez, por ejemplo `administrador`) | `node src/cli/kb.ts reparar identidad --de administrador --a <usuario> --config C:\kb\config` |
| Auditar el vault | `node src/cli/kb.ts validar --config C:\kb\config` (código 1 si hay problemas) |
| Verificar la auditoría | `node src/cli/kb.ts auditoria verificar --config C:\kb\config` |
| Probar un despliegue (con el token de la cuenta de servicio `prueba-humo`: el de una persona deja de servir con el corte) | `$env:KB_URL="https://kb.interno:8787/mcp"; $env:KB_TOKEN="kb_..."; node scripts/prueba-humo.ts ERP` |
| Respaldo (cifrado si existe `KB_RESPALDO_CLAVE`; a diario, por tarea programada; con las cuentas en MySQL, también `KB_DB_PASSWORD`) | `node src/cli/kb.ts respaldo D:\respaldos --conservar 30 --config C:\kb\config` |
| Restaurar un respaldo en carpetas nuevas y compararlo con su manifiesto (simulacro mensual) | `node src/cli/kb.ts restaurar D:\respaldos\kb-respaldo-20261105-1300 --vault C:\Temp\kb-simulacro\vault --config C:\Temp\kb-simulacro\config` |
| Crear un módulo | `node src/cli/kb.ts modulo crear --config C:\kb\config --proyecto ERP --codigo AFI --titulo "Activos Fijos"` |
| Crear un módulo en un proyecto de varios repositorios, con el repositorio de su código (uno de los del proyecto) y su rama principal | `node src/cli/kb.ts modulo crear --config C:\kb\config --proyecto MV3 --codigo FIN --titulo Financiero --repositorio https://gitlab.viamatica.com/murano1/muranov3-ia/backend/financiero.git --rama vastudillo` |
| Agregar un documento | `node src/cli/kb.ts doc registrar "C:\docs\Plan de pruebas.xlsx" --config C:\kb\config --proyecto ERP --modulo AFI` |
| Leer la estructura de la base de desarrollo de un proyecto (con el usuario de solo lectura del DBA; contraseña en `KB_BD_PASSWORD`, ver [Mapa de la base de datos](#mapa-de-la-base-de-datos-kb-bd)) | `node src/cli/kb.ts bd extraer --host <servidor> --usuario-bd <usuario> --esquema maestra_empresa --salida C:\Temp\maestra_empresa.json` |
| Importar esa estructura como el mapa de la base del proyecto (primero con `--dry-run`) | `node src/cli/kb.ts bd importar C:\Temp\maestra_empresa.json --proyecto MV3 --dry-run --config C:\kb\config` |
| Guardar el grafo de código de un repositorio, hecho con graphify (ver [Grafos de código](#grafos-de-código-kb-grafo)) | `node src/cli/kb.ts grafo subir C:\kb-grafos\MV3\gateway\graphify-out\graph.json --proyecto MV3 --repositorio https://gitlab.viamatica.com/murano1/muranov3-ia/backend/gateway.git --rama master --config C:\kb\config` |
| Ver los grafos guardados, o borrar uno | `node src/cli/kb.ts grafo listar --proyecto MV3 --config C:\kb\config` · `node src/cli/kb.ts grafo borrar --proyecto MV3 --repositorio gateway --rama master --config C:\kb\config` |
| Versión nueva de un documento | `node src/cli/kb.ts doc actualizar DOC-ERP-20261028-7K3Q "C:\docs\Plan de pruebas v2.xlsx" --config C:\kb\config --notas "Agrega casos de baja"` |

Con el panel encendido, también se hacen desde ahí las tareas de usuarios, proyectos, módulos y
documentos, la auditoría del vault (Salud) y la verificación de la cadena (Auditoría). Acreditar una
identidad, probar un despliegue, respaldar y restaurar siguen en la línea de comandos (la clave de
cifrado, la tarea programada y el simulacro: guía, Parte 8).

## Documentos (`doc/`)

Los documentos de apoyo (Word, Excel, PowerPoint, PDF, imágenes, CSV…) los carga cualquier
contribuidor en sus proyectos (ADR-019): desde su máquina con `/kb:doc` o el script `kb-subir.mjs`
(por `POST /api/documents`), y además con `kb doc registrar` (el administrador, en el servidor) o
desde el panel (revisor o administrador). Se guardan
**intactos**, con una ficha `DOC-…` al lado (título, resumen, formato, versión, sha256, tamaño), en
un solo commit:

- Con `--modulo` van a `Proyectos/<proyecto>/Modulos/<modulo>/doc/` y la ficha del módulo los lista
  (vista Bases); sin `--modulo`, a `Proyectos/<proyecto>/doc/`. El índice del proyecto los lista todos.
- Los desarrolladores ven las fichas por MCP: `list_entries` con `tipo: ["documento"]` y `modulo`.
- Formatos aceptados: pdf, docx, xlsx, pptx, vsdx, odt, ods, odp, doc, xls, ppt, rtf, txt, csv,
  drawio, png, jpg, gif, webp. Se rechazan ejecutables, formatos con macros (`.docm`, `.xlsm`…),
  documentos con macros embebidas, archivos cuyo contenido no corresponde a la extensión, duplicados
  (mismo sha256) y archivos de texto con secretos. Límite: `limits.maxDocumentBytes` (50 MB).
- `kb doc actualizar` reemplaza el archivo y suma la versión a «Notas de versión»; la anterior queda
  en el historial.
- `kb validar` avisa si hay archivos en `doc/` sin ficha, fichas sin archivo o archivos alterados.

### Subir documentos desde su máquina (`kb-subir.mjs`)

Un contribuidor sube un documento a sus proyectos sin pasar por el administrador, con el script
`kit/plugins/kb/skills/doc/kb-subir.mjs` (solo Node 20 o más, sin instalar nada). Con el kit
instalado ya está en su equipo; si no, copie el archivo. Defina `KB_URL` (la dirección del servidor;
sirve la misma URL del MCP) y `KB_TOKEN` (su token) como variables de entorno:

```cmd
node kb-subir.mjs "C:\docs\Manual de cobranza.pdf" --proyecto ERP --modulo CXC --titulo "Manual de cobranza" --resumen "Pasos de la cobranza mensual." --fecha 2026-11-01
node kb-subir.mjs "C:\docs\Manual de cobranza v2.pdf" --version-de DOC-ERP-20261110-7K3Q --notas "Suma el cierre"
```

Muestra `Documento DOC-… registrado: … (commit …)` y termina con 0; si el servidor lo rechaza
(formato, duplicado, proyecto ajeno, token vencido) muestra el código, el mensaje y la sugerencia, y
termina con 1 (2 si faltan datos). Sin `--repositorio` toma el remoto `origin` del repositorio en
que se ejecuta, y el servidor comprueba que sea del proyecto (ADR-016). Va por `POST /api/documents`,
en el puerto del MCP, con las mismas reglas que la CLI y el panel (`docs/02-diseno/contratos-mcp.md` §2).

Desde Claude Code, con el kit instalado, `/kb:doc <archivo>` identifica el proyecto con
`get_project`, lee el documento, redacta el resumen, llama al script e informa el `DOC-…`; ante un
duplicado pregunta si va como versión nueva. Antes de subir pide al MCP un ticket con
`request_upload` y se lo pasa al script (`--ticket`, y `--servidor` con la dirección que devuelve):
el ticket sirve una sola vez, 10 minutos y solo para subir, así que con OAuth el equipo del
desarrollador no necesita `KB_TOKEN` ni `KB_URL`. Con un servidor anterior, sin esa herramienta, el
script usa las variables.

## Mapa de la base de datos (`kb bd`)

La estructura de la base de desarrollo de un proyecto (tablas, vistas, columnas, claves e índices;
**nunca filas ni valores**) queda en la base como una nota `tabla` por tabla, en
`Proyectos/<proyecto>/BaseDatos/<prefijo>/` (ADR-024). Se hace en dos pasos, para revisar lo
extraído antes de importarlo y para que el servidor de la kb no necesite llegar a la base de datos:

1. **Extraer**, en un equipo que llegue a la base de desarrollo, con un usuario de **solo lectura**
   que da el DBA (`SELECT` y `SHOW VIEW` sobre el esquema; la extracción se niega si el usuario puede
   escribir). La contraseña va solo en la variable `KB_BD_PASSWORD`; esta línea la pide sin mostrarla
   (Windows PowerShell 5.1 o PowerShell 7):
   ```powershell
   $env:KB_BD_PASSWORD = [Net.NetworkCredential]::new('', (Read-Host 'Contraseña de la base' -AsSecureString)).Password
   node src/cli/kb.ts bd extraer --host <servidor> --usuario-bd <usuario> --esquema maestra_empresa --salida C:\Temp\maestra_empresa.json
   Remove-Item Env:KB_BD_PASSWORD
   ```
   Con `--puerto` si no es 3306 y `--tls` si el servidor de bases lo pide. El resultado es un JSON que
   se puede leer: revíselo antes de seguir.
2. **Importar**, en el servidor de la kb, primero simulando y después de verdad:
   ```powershell
   node src/cli/kb.ts bd importar C:\Temp\maestra_empresa.json --proyecto MV3 --dry-run --config C:\kb\config
   node src/cli/kb.ts bd importar C:\Temp\maestra_empresa.json --proyecto MV3 --config C:\kb\config
   ```
   Muestra las tablas nuevas, cambiadas y obsoletas, y los comentarios omitidos; todo va en un commit.

- Cuando cambia la estructura de la base se repiten los dos pasos: solo se reescriben las notas que
  cambiaron, y una importación sin cambios no hace commit.
- Cada nota tiene «Descripción» y «Notas» para lo que el equipo sabe de la tabla y la base no dice
  (para qué sirve, quién la llena); las escriben personas y agentes, y la importación las conserva.
  «Columnas», «Índices» y «Relaciones» las reescribe cada importación, y nadie más las edita.
- Una tabla que la base ya no tiene queda `obsoleto`, nunca se borra; si vuelve, vuelve a `vigente`.
- Un comentario de columna que parece un secreto se omite y se informa; los procedimientos y
  funciones se cuentan, pero no se importan.
- Un proyecto tiene un solo esquema de referencia: un modelo de otro esquema se rechaza. Si es una
  copia más nueva de la misma base con otro nombre (por ejemplo, con otra fecha), se importa diciendo
  cuál reemplaza: `--reemplazar-esquema murano_bvg_16julio2026`. Las tablas pasan al esquema nuevo y
  las que la copia no tiene quedan `obsoleto` con el esquema del que venían. Conviene simularlo antes
  con `--dry-run`.
- Los agentes encuentran las tablas con `search_knowledge` y `tipo: ["tabla"]` (por nombre, columna,
  esquema o prefijo), las enlazan desde un fix, una funcionalidad, una opción, un módulo o un
  conocimiento con `tablas`, y ven la antigüedad del mapa en `mapa_bd` de `get_project`.

## Grafos de código (`kb grafo`)

El grafo que graphify hace de un repositorio (símbolos, archivos y quién llama o importa a quién; sin
el código) se guarda en el servidor, uno por repositorio y rama, fuera del vault:
`<configuración>\grafos\<proyecto>\<repo>\<rama>\` (ADR-025). El servidor nunca clona ni corre
graphify: recibe el `graph.json` ya hecho, lo comprueba, lo compacta en un proceso aparte y lo guarda.
Lo normal es que lo construya y lo suba el constructor desde GitLab (más abajo, «El constructor»), y que se
consulte con el MCP `kb-grafos`. A mano hay tres formas de subirlo, para una prueba o un repositorio que el
constructor no grafica:

- En el servidor, con la CLI: `kb grafo subir <graph.json> --proyecto MV3 --repositorio <url> --rama <rama>`.
- Desde otro equipo o desde un pipeline, con el script `scripts/kb-grafo.mjs` (solo Node 20 o más) y el
  token de una **cuenta de servicio** del proyecto (`kb usuarios crear … --servicio`) en `KB_TOKEN`:
  ```powershell
  node scripts\kb-grafo.mjs graphify-out\graph.json --proyecto MV3 --repositorio https://gitlab.viamatica.com/murano1/muranov3-ia/backend/gateway.git --rama master
  ```
- Por `POST /api/graphs`, que es lo que hace el script (contratos-mcp §2).

- `--repositorio` es una de las URL de la ficha del proyecto; la capa de contratos entre repositorios se
  sube como `_contratos`. El commit es el que graphify anotó en el grafo (`built_at_commit`); `--commit`
  lo da cuando falta y, si los dos están, deben coincidir.
- El mismo archivo otra vez no cambia nada, pero queda anotado que llegó (`comprobado_en`): el
  constructor lo envía aunque el repositorio no cambie. Un grafo que no llega hace más de
  `graphs.staleAfterDays` (7) días es un aviso en `/healthz` (`grafos_desactualizados`), en el panel y en
  `kb validar` y Salud: el constructor puede haberse detenido.
- Un grafo con más de un 20 % menos de nodos que el actual
  (`graphs.shrinkTolerance`) se rechaza y queda el actual: si la reducción es correcta (se quitó código o
  cambió `.graphifyignore`), `--forzar`.
- Suben el administrador y las cuentas de servicio; el token de una persona no. Un texto que parece un
  secreto se guarda sin ese texto, y el resultado lo dice.
- Tamaño máximo `graphs.maxGraphBytes` (200 MB); el proceso que lo compacta usa hasta
  `graphs.prepareMemoryMb` (4096 MB). Un grafo de 180 MB se compacta en unos segundos a 30 MB.
- El respaldo no lleva los grafos: se vuelven a construir desde GitLab. Sí lleva qué se grafica
  (`grafos\config.json`).

**Qué se grafica** (SC-2026-002): `<configuración>\grafos\config.json` dice, por proyecto, qué
repositorios de la ficha grafica el constructor, en qué rama (por omisión, la `rama_principal` del módulo o
del proyecto), con qué perfil de exclusiones (`node-ts`, `node-ts-vendor`, `angular`, `gateway`, `php` para PHP con
Zend Framework 1 en `murano/` y `murano_ws/` —deja solo el código propio, `public/js/jsMurano` incluido—, o
`personalizado`, que usa solo las exclusiones propias de `excluir`) y cada cuánto mira GitLab
(`constructor`). Un repositorio de la ficha sin configurar queda inactivo hasta que el administrador lo
active, con el perfil que sugiere su nombre. La lee un revisor o más y la escribe el administrador, por la
API del panel (`/api/admin/graphs/config`, docs/04 §5); cada cambio queda en la auditoría como
`configurar_grafos`. Un repositorio que sale de la ficha conserva su configuración y se muestra como
huérfano.

**Contratos entre repositorios** (SC-2026-003): en un proyecto de varios repositorios, la capa `_contratos`
une los grafos con las llamadas entre servicios (`HTTP_CALL`, por la variable de la URL de cada servicio en
`environments/ms-<repo>.env` y su uso en `src/`), las rutas del gateway (`GATEWAY_ROUTE`) y el proxy de
desarrollo del front (`DEV_PROXY`); un servicio sin grafo en el proyecto queda como `absent::<servicio>`. La
arma `src/graph/contracts/` como lo hacía `generar_contratos.py` en AmbienteErpIA (las mismas 40 aristas de
MV3), con reglas que son datos del proyecto (`contratos` en `grafos\config.json`): cada una que falta toma el
valor de MV3. De los `.env` lee solo los nombres de las variables y su línea, nunca un valor. Un ancla que no
está en su grafo deja afuera solo sus aristas y queda en `anclas_faltantes`. La corre el constructor
(SC-2026-004). Lo que las reglas no ven (una cola, un evento, una tabla compartida) se declara a mano en el panel
(SC-2026-014, `contratos.manuales`): entre nodos que existen en los grafos, entra en la capa con confianza `MANUAL` y,
si su nodo desaparece, queda afuera y se informa en `manuales_sin_nodo`.

**El constructor** (SC-2026-004, SC-2026-013): `kb constructor` es un proceso aparte, junto al servidor, que
mantiene los grafos sin que nadie los suba a mano. Cada minuto pide su plan al servidor (`GET /api/graphs/plan`) e
informa su estado (`POST /api/graphs/status`), que es su latido. Cada repositorio tiene su propio reloj: cuando
pasaron los minutos de su proyecto desde la última vez (`revision`, por omisión `constructor.intervaloMinutos`, 5)
o cuando el panel lo pide, entra en una cola, y los trabajadores (`constructor.paralelo`) toman de la cola apenas se
libera uno: un trabajo largo ocupa un trabajador, nunca el constructor entero. Primero pregunta a GitLab por la
cabeza de su rama (`git ls-remote`). Un repositorio que cambió se trae a su espejo (`C:\kb-grafos\espejos\<PRY>\<repo>`,
o `--espejos`/`KB_ESPEJOS`; sin historia, `fetch --depth 1`), se le escribe el `.graphifyignore` de su perfil y se
construye con graphify solo AST (`update`; de cero con `extract --code-only` una vez por semana, a la hora
`constructor.horaReconstruccion`, cuando cambia la versión de graphify y con «Reconstruir de cero» del panel). Uno que
no cambió se reenvía una vez por día, para que el servidor sepa que describe la rama. Una construcción es **pesada**
si la última de su repositorio tardó más de `constructor.umbralPesadoMinutos` (10), o si nunca se hizo: a lo sumo
`constructor.pesados` (1) corren a la vez, y el resto de los trabajadores queda para las livianas, así que una
construcción de V2 no deja a MV3 sin actualizar. Las reconstrucciones de cero programadas de un pesado esperan la
ventana `constructor.ventana` (de 20:00 a 06:00); un pedido del panel no espera, salvo uno «para esta noche»
(SC-2026-014), que espera la ventana. Los contratos de un proyecto se rehacen cuando termina su último trabajo
pendiente, si algo cambió (también un commit en `environments`, que se espeja sin graficarlo), y en el minuto
siguiente cuando cambian sus reglas (también un contrato a mano), sin esperar ningún trabajo. Cada trabajo informa cuánto tardó cada etapa (git, graphify y servidor). Un repositorio que
falla no frena a los demás y espera 1, 2, 4… veces el intervalo de su proyecto (hasta 12) antes de reintentarse; un solo
constructor por carpeta de espejos. Entra con el token de la cuenta de servicio `constructor-grafos` en `KB_TOKEN`
(y `KB_URL`); la credencial de GitLab sale de `KB_GITLAB_TOKEN` (y `KB_GITLAB_USUARIO`, el usuario del deploy token)
o del administrador de credenciales de la cuenta que lo corre, y nunca aparece en los registros ni en el estado.
`kb constructor --una-vez` mira todos los repositorios una vez y termina.

**Desde el panel** (SC-2026-006, SC-2026-013): Sistema → Grafos muestra a un revisor o más los grafos de
los proyectos que ve, con su estado (al día, en cola, construyéndose desde hace cuánto y cuánto tardó la última vez,
fallido con su error, sin enviar), y el constructor: su último informe, qué construye y qué espera en su cola (y por
qué), si GitLab le responde (nunca la credencial), el disco, cómo trabaja y sus últimos trabajos. El administrador
también cambia ahí cómo trabaja (cada cuánto revisa, cuántos a la vez, cuántos pesados, desde cuántos minutos uno es
pesado, la ventana y la reconstrucción semanal). En cada proyecto, el administrador tiene las pestañas Grafos (cuándo
se revisa el proyecto: cada cierto tiempo o solo a pedido; qué grafica de cada repositorio; «Actualizar», que pregunta
a GitLab ya y construye solo lo que cambió, «Reconstruir de cero» y «Borrar»; y «Actualizar el proyecto» para todos
a la vez) y, con dos o más repositorios con grafo, Contratos (las reglas con una vista previa que el servidor calcula
sin guardar). Inicio muestra cuántos grafos hay y avisa de los que no se envían, las construcciones fallidas y un
constructor sin latido (3 minutos sin informes). Detalle en docs/04 §3 y §5.

**Encenderlo desde el panel** (SC-2026-010): en Sistema → Grafos, «Encender» hace que el servidor corra el constructor
él mismo, como proceso hijo de `kb serve` (`kb constructor --gestionado`), sin ventana ni tarea programada, con la
cuenta del servidor (que necesita git y graphify) y sin token: el hijo pide el plan, informa y sube por el canal del
proceso, y el servidor sube a nombre de `constructor-grafos` solo los grafos de la carpeta de espejos. Queda encendido
en `grafos/config.json` y arranca solo cada vez que se levanta el servidor; si termina por su cuenta, el servidor lo
vuelve a arrancar a los 1, 2, 4… minutos (hasta 30). «Detener» corta lo que construye (git y graphify con sus procesos)
en 5 segundos o menos y «Reiniciar» lo levanta otra vez. La carpeta de espejos y el graphify los fija la instalación en
`grafos/config.json` (`constructor.espejos` y `constructor.graphify`; sin ellos, `C:\kb-grafos\espejos` y el
`graphify` del PATH) y la página solo los muestra (SC-2026-015): ningún pedido los cambia (400). Al arrancar se
comprueban: graphify es `graphify`, el que nombra `KB_GRAPHIFY` en el entorno del servidor o un `.exe` de esta máquina
que existe, nunca un script; la carpeta de espejos es una ruta de esta máquina fuera del vault y de la configuración.
Si no cumplen, el constructor queda en «fallo» con el motivo y no ejecuta nada; se corrige el archivo y se aprieta
«Encender». El registro queda en `<configuración>\grafos\constructor.log` (rotado a 10 MB) y sus últimas 200 líneas, en
la página. Mientras está encendido, un constructor aparte recibe 409 `BUILDER_MANAGED` al pedir su plan. El modo aparte
(la tarea de abajo, con su cuenta de Windows y su token) queda para correrlo en otra máquina.

**Credenciales de GitLab desde el panel** (SC-2026-011): en la misma página, la sección «Credenciales de GitLab»
(solo el administrador) carga un token por grupo de GitLab: su **alcance** es la dirección del grupo
(`https://gitlab.viamatica.com/murano1/muranov3-ia/`) y sirve a todos los repositorios de abajo; si dos alcances
contienen a un repositorio, gana el más largo. El usuario es el del deploy token (`gitlab+deploy-token-…`) o `oauth2`
con un token de acceso. El token se sella con la clave del servidor (`clave.key`, la del segundo factor) en
`<configuración>\grafos\credenciales.json`, **nunca se vuelve a mostrar** (ni en el panel ni en la API), no entra en el
respaldo (tras restaurar se cargan otra vez) y cada carga, reemplazo o baja queda en la auditoría con su alcance, sin el
token. El servidor se las pasa al constructor que corre por su canal, al arrancarlo y cada vez que cambian, y cada `git`
que va a GitLab recibe solo la de su repositorio. La página dice qué repositorios cubre cada una, si GitLab la aceptó en
el último ciclo, cuándo vence (Inicio avisa 14 días antes y cuando una es rechazada) y qué repositorios quedan sin
credencial, con el alcance que los cubriría. El constructor encendido desde el panel usa solo estas credenciales
(SC-2026-015): un repositorio que ninguna cubre falla con «Sin credencial de GitLab…» antes de llamar a git, aunque el
entorno del servidor tenga `KB_GITLAB_TOKEN`, que el hijo además no recibe. El modo aparte, sin credenciales del panel,
entra con `KB_GITLAB_TOKEN` o con la cuenta de Windows que lo corre. `KB_GIT` nombra otro git (uno portátil, por
ejemplo).

**Una sola forma para la dirección de un repositorio** (SC-2026-015): `https://<servidor>/<ruta>`, sin usuario,
contraseña, consulta ni fragmento. La misma función la comprueba en el alta y la edición de la ficha del proyecto
(también por MCP; un repositorio que ya es de otro proyecto responde 409 `POSSIBLE_DUPLICATE`), en la configuración de
grafos, en el asistente y en el constructor, que la rechaza antes de llamar a git. Un repositorio de la ficha se puede
nombrar en cualquier forma que git lo escriba (ssh, sin `.git`): se guarda con la dirección de la ficha. El constructor
pasa la dirección a git después de `--` y llega a GitLab solo por https (`GIT_ALLOW_PROTOCOL=https`; si el entorno del
servidor ya define esa variable, como el de las pruebas con sus repositorios locales, vale la suya).

**El asistente paso a paso** (SC-2026-014): en Proyecto → Grafos, «Configurar paso a paso» (destacado mientras el
proyecto no tiene grafos) guía al administrador en seis pasos, sin escribir ramas ni rutas a mano:

1. **Repositorios**: los de la ficha y otros nuevos por su dirección, que se suman a la ficha al guardar con la misma
   validación y auditoría que su editor; «Probar GitLab» dice, con la credencial de cada grupo, si GitLab responde o
   qué falta (con un atajo a las credenciales).
2. **Rama**: la de cada repositorio, entre las que tiene en GitLab, con `development` elegida cuando existe.
3. **Qué entra en el grafo**: el perfil (el constructor sugiere uno por los archivos del repositorio), las exclusiones
   extra y el `.graphifyignore` propio del repositorio, para sumarlo (nunca se usa en silencio); la vista previa cuenta
   los archivos de código que entran y quedan afuera por carpeta, con ejemplos, el código de terceros que entraría y el
   tamaño estimado, y se recalcula sola un momento después de cada cambio del perfil o de las exclusiones.
4. **Revisar y construir**: el resumen dice qué cambia frente a lo guardado y cuánto puede tardar cada construcción (la
   última, o un rango la primera vez); se guarda de una vez (una sola escritura auditada) y se construye ahora o esta
   noche, en la ventana del constructor, con el avance en vivo; esta noche por omisión si algún repositorio marcado
   todavía no tiene grafo, porque su primera construcción es de cero.
5. **Contratos**, con dos o más repositorios: lo que hallan las reglas y los contratos a mano (una llamada HTTP, un
   evento, una cola o una tabla compartida), con sus extremos elegidos entre los nodos de los grafos.
6. **Probar**: una consulta al grafo, un camino que cruza dos repositorios por los contratos y el comando para Claude
   Code.

El asistente recuerda el paso en que quedó (`grafos\asistente.json`), y la pestaña lo dice mientras quede a mitad de
camino. Lo que necesita de GitLab y de los archivos de la
rama se lo pregunta al constructor que corre, por su canal (el servidor no corre git para los grafos): con el
constructor apagado, esos pasos dicen dónde encenderlo. Lo que deja configurado sigue editable en las pestañas Grafos y
Contratos.

**Instalarlo en el servidor** (SC-2026-007): `scripts\instalar-constructor.ps1` lo deja como la tarea programada
«KB constructor», que arranca con el sistema sin sesión abierta y se reinicia sola si cae (hasta 5 veces, cada
minuto), igual que «KB servidor» en la Guía 1. Antes, una persona con rol Owner o Maintainer crea en GitLab un
deploy token con `read_repository` (del grupo, si es posible), y el administrador crea la cuenta de servicio
del constructor, que muestra su token una sola vez:

```powershell
node src\cli\kb.ts usuarios crear constructor-grafos --servicio --rol contribuidor --proyectos MV3,ERP `
  --nombre "Constructor de grafos" --email constructor@localhost --config C:\kb\config
```

Después, en PowerShell como
administrador, desde la carpeta de kb-mcp (que debe estar fuera de un perfil de usuario, como `C:\kb\kb-mcp`):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\instalar-constructor.ps1 -Comprobar
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\instalar-constructor.ps1
```

`-Comprobar` solo revisa y muestra los requisitos: Node 24 o posterior, git y uv instalados para todos los
usuarios, graphify, al menos 20 GB libres para los espejos, si Windows tiene habilitadas las rutas largas (el
script no lo cambia: por eso los espejos van en `C:\kb-grafos\espejos`) y si el servidor responde. Sin la opción,
el script:

1. Instala graphify en la versión fijada (`-Graphify`, por omisión 0.9.57) en `C:\kb-grafos\graphify`, donde la
   cuenta del constructor lo ve (el de una persona vive en su perfil).
2. Crea la cuenta local `kb-constructor` con una contraseña al azar que nadie ve, oculta en la pantalla de inicio
   de sesión y con el derecho «Iniciar sesión como proceso por lotes».
3. Deja `C:\kb-grafos` solo para esa cuenta y los administradores, y le da lectura sobre la carpeta de kb-mcp.
4. Pide el token `kb_` de `constructor-grafos`, el deploy token y su usuario (`gitlab+deploy-token-…`) sin
   mostrarlos, y los guarda como variables de entorno de `kb-constructor` (`KB_URL`, `KB_TOKEN`, `KB_GITLAB_TOKEN`,
   `KB_GITLAB_USUARIO`, `KB_GRAPHIFY`, `KB_ESPEJOS`): pasan a la cuenta por la entrada estándar de un proceso suyo,
   nunca por un archivo ni por la línea de comandos.
5. Registra la tarea, que corre `scripts\constructor-tarea.ps1`: rota `C:\kb-grafos\constructor.log` pasados 10 MB
   (conserva uno anterior) y arranca `kb constructor`.
6. Corre un ciclo de prueba como `kb-constructor` (`kb constructor --una-vez`; `-SinPrueba` lo salta) y arranca la
   tarea. La primera vez construye cada repositorio de cero, unos minutos por repositorio.

Se puede repetir: rehace lo que falta, pide otra vez las credenciales y vuelve a registrar la tarea. Para **ver
el estado**, Sistema → Grafos del panel (latido, GitLab, trabajos) y `C:\kb-grafos\constructor.log`. Para
**rotar las credenciales** (un token `kb_` renovado o un deploy token nuevo), volver a correr el script: los pide
otra vez y reinicia la tarea. Para detenerlo, `Stop-ScheduledTask -TaskName 'KB constructor'`.

**Actualizar graphify** lo hace el administrador a mano, nunca el constructor solo: probar la versión nueva con
`uvx graphifyy@<versión> extract <repo> --code-only` sobre un repositorio, subir el grafo a un servidor de
prueba y comparar unas consultas con las del actual (como en G3); si coinciden, volver a correr el script con
`-Graphify <versión>`. El constructor ve la versión nueva y reconstruye todo de cero en su próximo ciclo.

**Consultarlos**: los grafos se consultan en un servidor MCP aparte, `kb-grafos`, en `/grafos/mcp` del
mismo puerto (quien solo usa la base no recibe estas herramientas). Entra con el mismo token o, con
OAuth, con su propio *Authenticate*:

```powershell
claude mcp add --transport http --scope user kb-grafos https://kb-murano.viamatica.com:8787/grafos/mcp --header 'Authorization: Bearer ${KB_TOKEN}'
```

Tiene 5 herramientas de lectura, para quien lee el proyecto: `graph_list` (qué grafos hay, de todos los
proyectos que se ven o de uno), `graph_query`, `graph_explain`, `graph_path` y `graph_summary`
(contratos-mcp §3.1). `get_project` del MCP `kb` solo dice cuántos grafos tiene el proyecto.

## Desarrollo

```bash
npm run check       # typecheck, lint y test, en ese orden: debe pasar antes de cada commit
npm run typecheck   # tipos de src/, test/ y scripts/ (tsconfig.check.json) y del panel, web/ (tsconfig.web.json)
npm run lint        # Biome: reglas recomendadas y formato, sin modificar archivos
npm run format      # Biome: aplica el formato
npm run build:web   # compila los estilos del panel (Tailwind) en web/dist/: después de cambiar web/, guárdelo con el cambio
npm test            # dominio, rutas, git, auditoría, documentos, servicio con git real, HTTP, la CLI como proceso y el panel (API y módulos de web/)
```

- Node 24: lo fija `.node-version`, y `.npmrc` (`engine-strict`) hace que `npm ci` no instale con otra versión.
- Biome (`biome.json`) es el único linter y formateador: comillas simples, 2 espacios, líneas de hasta 160
  caracteres. Tres reglas del conjunto recomendado están apagadas porque chocan con convenciones del
  proyecto: `useLiteralKeys` (los objetos con claves dinámicas, como el frontmatter o `process.env`, se leen
  con corchetes), `noNonNullAssertion` (con `noUncheckedIndexedAccess`, el `!` después de un acceso ya
  verificado es lo esperado) y `useTemplate` (agregar `+ '\n'` al final se lee mejor que envolver una lista
  de varias líneas en una plantilla). Una excepción puntual se marca con `biome-ignore` y su motivo.
- `scripts/prueba-humo.ts` usa el cliente MCP, que es una dependencia de desarrollo: no corre en una
  instalación hecha con `npm ci --omit=dev`.

Estructura del código:

| Carpeta | Contenido |
|---|---|
| `src/knowledge/` | dominio puro: tipos, IDs, notas, enlaces y secciones, validación, secretos, sensibilidad, plantillas, vistas de Bases, carpetas y nombres de archivo (`layout.ts`), reglas de texto (`text.ts`) |
| `src/vault/` | infraestructura: guarda de rutas, git local, repositorio con escritura atómica, índice MiniSearch |
| `src/access/` | roles, usuarios con tokens guardados como hash, auditoría encadenada |
| `src/service/` | casos de uso compartidos por la CLI, el MCP y el panel (ADR-014): un módulo por tema (`entries`, `proposals`, `documents`, `projects`, `users`, `health`, `sync`, `sync-scheduler`, `audit-trail`) sobre una base común (`context`, `ports`, `tracking`, `request-context`, `errors`); `knowledge-service.ts` es la fachada y `vault-init.ts` crea el vault |
| `src/http/` | servidor HTTP compartido: la aplicación y sus listeners (`app.ts`), el token y el actor por canal (`auth.ts`), límites y cabeceras (`middleware.ts`) y la API del panel (`admin/`) |
| `src/mcp/` | adaptador MCP: las rutas `/mcp` (la base, herramientas por rol) y `/grafos/mcp` (los grafos de código, `graph-tools.ts`), el sobre de respuesta (`envelope.ts`), primitivas zod (`schemas.ts`), textos para el agente (`texts.ts`), stdio para desarrollo |
| `src/cli/` | CLI `kb`, su identidad (`identity.ts`) y sus pistas |
| `src/config.ts` | lectura de `kb.config.json` con valores por defecto y variables de entorno |
| `web/` | el panel de administración (Preact y htm; `npm run build:web` lo junta en `web/dist/`, en un archivo con la huella de su contenido, SC-2026-042): `core/`, `hooks/`, componentes por nivel (átomos, moléculas, organismos y plantillas), que no llaman a la API y llevan sus clases de Tailwind escritas enteras, `pages/`, los contenedores que piden datos y cambios, `styles/` (los colores del rediseño del panel, con sus tres paletas y el tema oscuro, en `tokens.css`, que son también el tema de Tailwind en `panel.css`), `dist/` (la hoja de estilos que compila `npm run build:web`, guardada en el repositorio) y `fonts/` (Plus Jakarta Sans y Marcellus) |
| `policy/`, `scripts/`, `test/` | esquema del frontmatter, prueba de humo de un despliegue, pruebas automáticas |

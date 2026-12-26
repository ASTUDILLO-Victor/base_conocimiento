---
titulo: Guía 2 · Configuración y uso de la base de conocimiento
subtitulo: Cómo dejar todo configurado (servidor, administrador, PC de cada desarrollador, kit de Claude Code) y cómo se usa en el día a día
corto: Guía 2 · Configuración y uso
dirigida: El administrador de la base (Victor), los desarrolladores, los revisores (QA y líderes) y quien configure Claude Code en una PC nueva.
cubre: Parte A, configuración (secciones 1 a 3): piezas y roles; usuarios, tokens, proyectos, módulos y documentos; la PC de cada desarrollador y el kit de Claude Code. Parte B, uso (secciones 4 a 11): el flujo diario del desarrollador; herramientas y frases; tipos y estados; propuestas; el panel para revisores y administradores; QA y líder; reglas; problemas comunes; glosario.
---

# Guía 2 · Configuración y uso de la base de conocimiento

La base de conocimiento (la **kb**) guarda en un vault de Obsidian lo que el equipo aprende (módulos, opciones, fixes, decisiones, hallazgos y documentos) y se lo entrega a cada Claude Code por MCP. Cada cambio queda en un historial con su autor real. Esta guía tiene dos partes: la **configuración** (qué prepara el administrador y qué prepara cada desarrollador en su PC) y el **uso** (cómo se trabaja con ella cada día, cómo se revisa y cómo se administra).

La instalación del servidor está en la Guía 1. Esta guía da por hecho que el servidor responde en `https://kb-murano.viamatica.com:8787/mcp`. Hoy ese servidor es la PC del administrador (`10.10.80.68`); cuando TI lo migre, la dirección no cambia.

> Nota: esta guía describe el código del repositorio `kb-mcp` en el commit `c83ffb4` (el pie de página muestra el commit que había el día en que se generó el PDF). El servidor en uso al 12/11/2026 corre el commit `3077b29` y el kit 0.5.0. Las reglas de **evidencia** de la sección 5.2 (un fix «resuelto» exige repositorio, rama y commits; reabrir o descartar lleva motivo) rigen cuando se despliegue esa versión del servidor junto con el kit que la acompañe (previsto como 0.6.0: el 0.5.0 de hoy envía los commits y el repositorio, pero no la rama). Todo lo demás vale hoy.

## Las piezas y los roles

| Pieza | Dónde está | Para qué sirve |
|---|---|---|
| Vault `BaseConocimiento` | En el servidor | Las notas en Markdown, una por entrada, ordenadas por proyecto, con los documentos adjuntos. Se abre con Obsidian. |
| Historial git | Dentro del vault (carpeta oculta `.git`) | Cada versión de cada nota: quién, cuándo y qué cambió. No tiene remoto: no está en GitLab ni sale del servidor. |
| Servidor `kb-mcp` | En el servidor, puerto 8787 (HTTPS) | El único camino de los desarrolladores al vault. Verifica token, rol y reglas, escribe la nota y hace el commit. Su código es lo único de la kb que está en un repositorio (nunca en GitLab de la empresa). |
| Configuración | En el servidor, fuera del vault | Usuarios (el token se guarda solo como huella), auditoría, certificado y `kb.config.json`. |
| Claude Code de cada desarrollador | En su PC | Se conecta a `https://kb-murano.viamatica.com:8787/mcp` con su token personal. Con el kit instalado tiene los comandos `/kb:…`. |
| Panel de administración | `http://127.0.0.1:8788/admin/`, **en el servidor** (escritorio remoto); si el administrador lo abrió a la red interna (SC-2026-017), `https://kb-murano.viamatica.com:8788/admin/` desde la PC | Pantallas para usuarios, proyectos, documentos, entradas, propuestas, verificación, auditoría y salud. |
| Obsidian | En el servidor | Para que el administrador lea, ordene y corrija el vault a mano. |
| CLI `kb` | `node src\cli\kb.ts …`, desde la carpeta `kb-mcp` del servidor | Comandos del administrador: usuarios, proyectos, documentos, validar, respaldar, levantar el servidor. |

> Importante: en el repositorio del código está **solo el código** de `kb-mcp`; a GitLab de la empresa no se sube nada. El vault (`BaseConocimiento`, la carpeta que abre Obsidian) y la configuración no se suben a ningún repositorio: nadie los clona ni hace `pull` o `push` sobre ellos; viven en el servidor y viajan solo en el respaldo cifrado. Los desarrolladores llegan a la base únicamente por MCP con su token. Cuando una entrada habla de «repositorio», se refiere al repositorio GitLab del **proyecto** (por ejemplo `muranov2_erp`), no a la kb.

Cada persona tiene un usuario con un **rol**, una lista de **proyectos** permitidos y un **token** personal que vence. Los roles son escalones: cada uno incluye al anterior.

| Rol | Qué puede hacer | Quién lo tiene |
|---|---|---|
| `lector` | Buscar y leer entradas, ver sus relaciones y su historial. | Quien solo consulta |
| `contribuidor` | Además, crear y completar entradas (se publican al instante con verificación pendiente), proponer cambios sensibles y subir documentos. | Los desarrolladores |
| `revisor` | Además, desde el panel y con su propio token, aprobar o rechazar propuestas de otros y marcar entradas como verificadas. | QA y líderes |
| `admin` | Además, auditar el vault, restaurar versiones y administrar usuarios, proyectos y documentos (CLI o panel). | El administrador |

Quién hace qué, en una línea:

| Quién | Hace | Dónde |
|---|---|---|
| Desarrollador (contribuidor) | Consulta antes de investigar; registra lo resuelto con su estado y evidencia; sube documentos; propone lo sensible | Claude Code (MCP `kb` y el kit `/kb:…`) |
| QA o líder (revisor) | Verifica entradas; aprueba o rechaza propuestas de otros; sigue el estado con `/kb:qa` y `/kb:lider` | Panel (en el servidor) y Claude Code en solo lectura |
| Administrador | Usuarios, proyectos, documentos, curaduría del vault, descarga de originales, respaldo | CLI, panel y Obsidian en el servidor |

> Importante: aprobar y verificar lo hace siempre una persona en el panel. Claude Code no aprueba ni verifica nada, ni aunque la persona tenga rol revisor: por MCP, un revisor tiene las mismas herramientas que un contribuidor.

## Parte A · Configurar el servidor para el equipo

Lo hace el administrador, una vez por servidor y cada vez que entra un compañero o un proyecto. Los comandos de la CLI se ejecutan en PowerShell o cmd, dentro de la carpeta `kb-mcp` del servidor, y `CFG` reemplaza a `--config <carpeta de configuración>`, que va en todos (hoy `--config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor`; en el servidor de la Guía 1, `--config C:\kb\config`). Los comandos largos están partidos en varias líneas: en PowerShell cada línea que sigue termina con un acento grave, en cmd con `^` y en Linux con `\`. Se copian completos, con todas sus líneas, y se pegan de una vez.

```text
cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
```

La CLI actúa a nombre del usuario de Windows que la ejecuta (`vastudillo`), que debe ser un administrador activo de la base; si la cuenta de Windows se llama distinto, se agrega `--usuario vastudillo` al final del comando.

### Encender el panel y entrar

1. En `kb.config.json` debe estar `"admin": { "enabled": true }` (ya está en la configuración actual y en la de la Guía 1). Esa clave es de la instalación: se cambia a mano en el archivo y se aplica al reiniciar el servidor. Las demás, con el panel encendido, se ven y se cambian en Sistema → Servidor → Configuración (Guía 1, sección 5).
2. Al arrancar, el servidor muestra `[kb] Panel de administración en http://127.0.0.1:8788/admin/`.
3. Copiar el propio token sin mostrarlo, en una ventana de PowerShell: `Set-Clipboard -Value $env:KB_TOKEN` (en cmd: `echo %KB_TOKEN%| clip`, sin espacio antes de la barra).
4. Abrir Edge o Chrome **en el servidor** (por escritorio remoto) en `http://127.0.0.1:8788/admin/`, pegar el token en «Token de administrador o de revisor» y pulsar **Ingresar**. El administrador entra a Inicio; un revisor, a Propuestas.
5. Para salir, el botón **Salir**: borra el token de la pestaña. Cerrar la pestaña también lo borra, pero el navegador puede devolverlo al reabrirla, así que conviene salir antes.

Desde otra PC el panel no existe: solo responde en el servidor. Un token de lector o contribuidor no entra («Operación no permitida: El panel es para revisores y administradores»).

### Usuarios y tokens

**Cómo funciona el token**

- Se genera al crear el usuario o al renovarlo y **se muestra una sola vez**: empieza con `kb_` y tiene 46 caracteres. El servidor guarda solo una huella, así que no se puede recuperar: si se pierde, se renueva.
- Vence a los 180 días por omisión (se elige entre 1 y 365). Cada respuesta que Claude Code recibe dice cuántos días le quedan y, desde 14 días antes, trae el aviso `aviso_token`; el panel lo muestra arriba de cada página (y en Inicio, con el usuario) y `/healthz` lo señala con `tokens_por_vencer`.
- **Renovar** da un token nuevo y el anterior deja de funcionar en ese instante. Si el administrador renueva el propio, debe actualizar su `KB_TOKEN` y reabrir Claude Code.
- **Revocar** corta el acceso al instante. La ficha `USR-<usuario>` del vault queda archivada, porque firma lo que esa persona escribió; si se vuelve a crear el usuario, vuelve a vigente.
- Un administrador no puede quitarse su propio rol ni revocarse a sí mismo.

**Reglas al crear un usuario**

| Dato | Regla |
|---|---|
| Usuario | Su cuenta de red (por ejemplo `jperez`): minúsculas, números, `.`, `_` o `-`, de 2 a 40 caracteres, y empieza y termina con una letra o un número. Reservados: `servidor`, `administrador`, `desconocido`, `scheduler`, `nuevo`. |
| Nombre y correo | Nombre de 3 a 120 caracteres; un correo válido. |
| Rol | `lector`, `contribuidor`, `revisor` o `admin`. |
| Proyectos | Obligatorio: uno o más códigos existentes (`ERP,ASM`) o `*` (todos). El servidor no acepta una lista vacía («Indique al menos un proyecto, o * para todos»). |
| Vigencia | De 1 a 365 días; omisión 180. |

**Dar de alta a un compañero (panel)**

1. Panel → **Usuarios** → «Nuevo usuario». Usuario: su cuenta de red; nombre y correo; rol `contribuidor`; sus proyectos o «Todos los proyectos»; días.
2. «Crear usuario» → **Copiar** el token → «Ya lo guardé». Entregárselo **en persona** (nunca por chat ni correo).
3. El compañero configura su PC con la sección 3.

Lo mismo con la CLI (el token sale en la pantalla una sola vez):

```powershell
node src\cli\kb.ts usuarios crear jperez CFG --nombre "Nombre Apellido" `
  --email jperez@viamatica.com --rol contribuidor --proyectos ERP,ASM --dias 180
```

| Para | Panel | CLI |
|---|---|---|
| Ver los usuarios | Usuarios | `node src\cli\kb.ts usuarios listar CFG` |
| Renovar un token (perdido, vencido o expuesto) | Usuarios → el usuario → «Renovar token» | `node src\cli\kb.ts usuarios renovar jperez CFG --dias 180` |
| Revocar (deja el equipo) | Usuarios → el usuario → «Revocar» | `node src\cli\kb.ts usuarios revocar jperez CFG` |
| Cambiar nombre, correo, rol o proyectos | Usuarios → el usuario → «Editar» | — |

### Proyectos y módulos

Un **proyecto** es un sistema con sus repositorios (por ejemplo `ERP` = `muranov2_erp`). Claude Code reconoce el proyecto por la URL del repositorio abierto (`git remote get-url origin`), y el servidor **rechaza registrar desde un repositorio que no figure en la ficha del proyecto**. Por eso, cada repositorio desde el que alguien documenta debe estar en su proyecto.

| Dato | Regla |
|---|---|
| Código | De 2 a 8 caracteres `A-Z` y `0-9`, único (`ERP`, `ASM`, `MV3`). |
| Nombre | Hasta 113 caracteres (suele ser el nombre del repositorio). |
| Descripción | Al menos 10 caracteres. |
| Carpeta (slug) | Opcional, hasta 60 caracteres; sale del nombre si no se indica. |
| Repositorios | URLs https o ssh, con o sin `.git` (hasta 30 desde el panel). |

**Registrar un proyecto (panel)**

1. Juntar los datos: código, nombre, descripción, tecnologías y la URL de cada repositorio (en la carpeta del repo: `git remote get-url origin`).
2. Panel → **Proyectos** → «Nuevo proyecto» → completar → «Crear proyecto».
3. Para agregar un repositorio a un proyecto que ya existe: Proyectos → el proyecto → Ficha → «Editar la ficha» → campo `repositorios`. No hay comando de CLI para eso.

Con la CLI:

```powershell
node src\cli\kb.ts proyecto crear CFG --codigo ASM --nombre muranov2_erp_asm `
  --slug muranov2-erp-asm --descripcion "ERP Murano V2, variante ASM" `
  --tecnologias "PHP 5.5,MySQL" `
  --repos "https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git"
```

Los **módulos** (`MOD-<proyecto>-<módulo>`, por ejemplo `MOD-ERP-CXC`) los crean los desarrolladores desde Claude Code a medida que documentan, o el administrador: Proyectos → el proyecto → Módulos → «Nuevo módulo» (código de 2 a 8 caracteres, título de 3 a 120; el título se vuelve carpeta, así que conviene corto), o:

```powershell
node src\cli\kb.ts modulo crear CFG --proyecto ERP --codigo AFI `
  --titulo "Activos Fijos" --descripcion "Altas, depreciación y bajas de activos"
```

Proyectos que la base ya conoce: `ERP` (`muranov2_erp`), `ASM` (`muranov2_erp_asm`), `BVG` (`muranov2_erp_bvg`), `CASAV` (`muranov2_erp_casav`), `FIDU` (`muranov1_erp_fidu`) y `MV3` (Murano V3, con un módulo por microservicio y sus 11 repositorios de GitLab).

### Documentos de apoyo

Los manuales, planillas y diagramas de un proyecto se guardan intactos en el vault, con una ficha `DOC-…` al lado (título, resumen, formato, versión, tamaño y huella sha256). Con módulo van a `Modulos\<módulo>\doc\`; sin módulo, a la carpeta `doc\` del proyecto.

- Los sube **cualquier contribuidor** en sus proyectos, desde Claude Code con `/kb:doc <archivo>` (sección 4.4), y el administrador desde el panel (Documentos → «Registrar documento»; arrastrar el archivo, ver el progreso) o con la CLI.
- Formatos: pdf, docx, xlsx, pptx, vsdx, odt, ods, odp, doc, xls, ppt, rtf, txt, csv, drawio, png, jpg, jpeg, gif y webp. Hasta 50 MB.
- Se rechazan ejecutables, archivos con macros (`.docm`, `.xlsm`), archivos cuyo contenido no coincide con la extensión, duplicados (mismo sha256, o mismo nombre de archivo en la misma carpeta: en ese caso se sube como versión nueva) y archivos con secretos. Los secretos se buscan en el texto entero de txt, csv, drawio, rtf y de los de Word, Excel, PowerPoint, Visio y OpenDocument; en PDF y en los viejos doc, xls y ppt, solo en parte; las imágenes no se revisan. El aviso dice dónde está: el párrafo, la hoja y la celda, o la diapositiva.
- «Nueva versión» reemplaza el archivo y suma la versión; la anterior queda en el historial. En la página del documento, «Versiones» las lista todas: cada una se descarga, y «Volver a esta versión» la deja vigente con su archivo.
- Cada documento nace con verificación pendiente y aparece en la cola Verificación. Los desarrolladores ven la ficha desde Claude Code; el original se descarga solo desde el panel: el administrador y el revisor del proyecto, que lo abre con «Abrir el documento» en su entrada. Cada descarga queda en la auditoría con la versión.

```powershell
node src\cli\kb.ts doc registrar "C:\docs\Manual de cobranza.pdf" CFG --proyecto ERP `
  --modulo CXC --titulo "Manual de cobranza" --resumen "Pasos de la cobranza mensual."
node src\cli\kb.ts doc actualizar DOC-ERP-20261028-H6DY `
  "C:\docs\Manual de cobranza v2.pdf" CFG --notas "Suma el cierre"
```

### Obsidian para el administrador

Para leer y revisar no hace falta: el panel muestra cada nota entera y con formato. Obsidian queda para ordenar y corregir el vault a mano.

1. En el servidor: Obsidian → «Abrir carpeta como bóveda» → elegir la carpeta del vault (`BaseConocimiento`). Sin plugins de la comunidad: tienen acceso a todo el vault.
2. Editar normalmente. El servidor revisa los archivos cada 10 segundos y, cuando un archivo deja de cambiar durante 20 segundos, hace el commit solo a nombre de «Administrador KB». Para confirmar ya: panel → Inicio → «Sincronizar».
3. Cuidados: no duplicar notas con «Hacer una copia» (la copia conserva el ID); una nota con el frontmatter roto sale de las búsquedas y aparece en Salud hasta corregirla; `_Sistema\` (plantillas y políticas), `.obsidian\` y la configuración del servidor no se tocan ni por propuesta.

### Respaldo

El servidor respalda solo, todos los días a la hora programada, siempre cifrado, a la carpeta de respaldos (SC-2026-025): todo se ve y se maneja en **Sistema → Servidor → Respaldo**, que muestra cada respaldo con su resultado, tamaño y duración, «Respaldar ahora», la programación y «Probar la restauración». Inicio avisa si falta la clave, si el último falló, si el último correcto tiene más de 26 horas o si pasaron 35 días sin probar uno. El administrador mira la pestaña una vez por semana y prueba la restauración del más nuevo una vez por mes (Guía 1, sección 8). La clave del respaldo lleva 20 caracteres o más, y la pestaña muestra la huella de `descifrar.mjs`, que se guarda junto con la clave. No hay forma de bajar un respaldo por la web: se recoge de su carpeta. A mano: `node src\cli\kb.ts respaldo <carpeta de destino> --conservar 30 CFG` en una ventana que vea `KB_RESPALDO_CLAVE`; sin ella no escribe nada.

## Parte A · Configurar la PC de un desarrollador

Lo hace cada desarrollador una sola vez; toma unos 15 minutos. El orden importa.

### Lo que necesita

- Claude Code instalado y con sesión iniciada (`claude` en el `PATH`).
- Node.js 20 o superior (lo usa `/kb:doc`): nodejs.org, versión LTS.
- Estar en la red de la oficina o en la VPN, y tener clonado el repositorio del proyecto en el que trabaja (por ejemplo `muranov2_erp`). El repositorio `kb-mcp` no hace falta: el kit llega como zip.
- Su **token**, entregado por el administrador en persona (empieza con `kb_`, 46 caracteres). No se comparte ni se pega en chats, archivos, repositorios, `.mcp.json` ni `CLAUDE.md`.
- El kit, que cada uno descarga del panel: **Mi cuenta → Instalar en mi PC** baja `kb-kit-<versión>.zip` con la dirección del servidor ya puesta. Cualquier rol entra a su cuenta (un contribuidor o un lector, solo a ella). Mientras el panel no esté en la red, se lo pasa el administrador (sección 3.3).

### Hacer que la PC encuentre el servidor

Mientras TI no cree el registro DNS, el nombre `kb-murano.viamatica.com` se agrega a mano. **PowerShell como administrador** (menú Inicio → `PowerShell` → clic derecho → Ejecutar como administrador; la ventana empieza con `PS C:\WINDOWS\system32>`):

```powershell
Add-Content $env:windir\System32\drivers\etc\hosts '10.10.80.68 kb-murano.viamatica.com'
ipconfig /flushdns
Test-NetConnection kb-murano.viamatica.com -Port 8787
```

Tiene que mostrar `RemoteAddress : 10.10.80.68` y `TcpTestSucceeded : True`. Si `RemoteAddress` es otra IP, el archivo `hosts` ya tenía una línea vieja de `kb-murano`: abrirlo con el Bloc de notas como administrador, dejar solo la línea correcta y repetir la prueba. Cuando el servidor se migre, la IP de esa línea cambia (o la línea se borra si ya hay DNS; Guía 1, sección 11).

Usar siempre el nombre, nunca la IP: el certificado HTTPS está hecho para el nombre.

### Instalar el kit de Claude Code (recomendado)

El kit configura la conexión y agrega a Claude Code los comandos `/kb:contexto`, `/kb:cerrar`, `/kb:doc`, `/kb:qa` y `/kb:lider`, los agentes `kb:desarrollador` y `kb:qa` (desde el kit 0.12), un recordatorio al abrir cada sesión y, antes de cada pedido, la consulta de lo que usted tiene abierto en el ciclo. Se puede repetir sin romper nada.

1. **Extraer** el zip en `C:\`: clic derecho → «Extraer todo…» → destino `C:\` → Extraer. Queda `C:\kb-kit`. **No borrar esa carpeta**: Claude Code lee el kit desde ahí.
2. **Instalar**: doble clic en `C:\kb-kit\instalar.cmd`. El instalador comprueba Node y Claude Code; guarda `KB_URL` como variable de usuario (la que trae `servidor.json` del zip descargado del panel, o `https://kb-murano.viamatica.com:8787`) y, si se entra con token, `KB_TOKEN` (lo pide una vez, sin mostrarlo, y comprueba su forma); dice si el servidor responde; agrega el MCP `kb` con la cabecera `X-KB-Kit` (la versión del kit, para que el administrador vea en Usuarios quién lo tiene al día) y, con token, el texto `${KB_TOKEN}`, nunca el token; agrega la carpeta como marketplace e instala o actualiza el plugin. Termina con **Listo.** en verde.
3. **Cerrar todo**: todas las ventanas de Claude Code, VS Code (entero), PowerShell y cmd, y volver a abrirlas. Un programa abierto antes no ve las variables nuevas y la kb responde 401 aunque el token sea correcto.
4. **Comprobar**: en una PowerShell nueva, `claude mcp list` debe mostrar `kb: https://kb-murano.viamatica.com:8787/mcp (HTTP) - Connected`. En Claude Code, al escribir `/kb:` aparecen los cinco comandos, y `/mcp` muestra `kb` conectado.

Cuando el servidor tiene un kit más nuevo que el instalado, la primera respuesta de la kb de cada día lo dice (`aviso_kit`). Una versión nueva del kit es el zip descargado otra vez de Mi cuenta, extraído en el mismo lugar (reemplazando los archivos), e `instalar.cmd` otra vez: el instalador vuelve a registrar `kb` con la versión nueva. Si antes existía un `kb` apuntando a otra dirección (por ejemplo `http://127.0.0.1:8787/mcp`), el instalador no lo cambia: `claude mcp remove kb --scope user` y volver a ejecutar `instalar.cmd`.

**De dónde sale el zip.** Mi cuenta lo arma en el momento con la carpeta `kit` del código del servidor y la dirección de `publicUrl` (`kb.config.json`); sin `publicUrl`, la descarga avisa que falta. El administrador la fija en Sistema → Servidor → Configuración (`publicUrl`, como `https://kb-murano.viamatica.com:8787`) y la aplica con «Reiniciar». Mientras el panel no esté en la red, el administrador lo arma a mano (en PowerShell, dentro de la carpeta `kb-mcp`; queda `kb-kit.zip` en su Escritorio, sin `servidor.json`, y el instalador usa la dirección de siempre):

```powershell
$d = "$env:TEMP\kb-kit"
Remove-Item $d -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item kit $d -Recurse
Compress-Archive $d "$env:USERPROFILE\Desktop\kb-kit.zip" -Force
```

La carpeta `kit` es parte del repositorio del código de `kb-mcp`: el administrador arma el zip desde su copia del repositorio (la de su PC o la del servidor, `C:\kb\kb-mcp`). Los desarrolladores no clonan `kb-mcp`; con el zip alcanza.

### Conexión a mano (sin el kit)

Si no se instala el kit, la conexión se hace en tres pasos; los comandos `/kb:…` no existen y todo se le pide a Claude con frases (sección 4.2).

1. **Guardar el token en Windows**: menú Inicio → escribir «variables de entorno» → «Editar las variables de entorno de esta cuenta» → en «Variables de usuario», **Nueva…** → nombre `KB_TOKEN`, valor: el token (sin espacios ni comillas) → Aceptar → Aceptar. Cerrar todas las ventanas de PowerShell, cmd, Claude Code y VS Code.
2. **Conectar Claude Code**, en una ventana nueva. `--header` va al final; Claude Code guarda el texto `${KB_TOKEN}` y lee el token de Windows al conectarse.
   - PowerShell (comillas simples):

   ```powershell
   claude mcp add --transport http --scope user `
     kb https://kb-murano.viamatica.com:8787/mcp `
     --header 'Authorization: Bearer ${KB_TOKEN}'
   ```

   - Símbolo del sistema, cmd (comillas dobles):

   ```cmd
   claude mcp add --transport http --scope user ^
     kb https://kb-murano.viamatica.com:8787/mcp ^
     --header "Authorization: Bearer ${KB_TOKEN}"
   ```

3. **Comprobar**: `claude mcp get kb` muestra `Authorization: Bearer ${KB_TOKEN}` (el texto, no el token) y `claude mcp list` muestra `kb … Connected`. Para rehacer la conexión: `claude mcp remove kb --scope user` y repetir el paso 2.

Para subir documentos sin el kit hace falta además la variable de usuario `KB_URL` con `https://kb-murano.viamatica.com:8787` y el script `kit\plugins\kb\skills\doc\kb-subir.mjs` copiado a una carpeta propia (sección 4.4).

### Lo que el instalador no hace

Dos ajustes que cada desarrollador hace a mano, con o sin kit:

1. **Pedir confirmación antes de cada escritura.** En `%USERPROFILE%\.claude\settings.json` (crearlo si no existe), para que Claude Code pregunte antes de crear, cambiar, proponer o restaurar:

   ```json
   {
     "permissions": {
       "ask": [
         "mcp__kb__create_entry", "mcp__kb__update_entry",
         "mcp__kb__propose_change"
       ]
     }
   }
   ```

2. **Que Claude use la kb por su cuenta.** Sin esta regla, Claude solo usa la base cuando se le pide «en la kb». Pegar este bloque (es `kit\CLAUDE-bloque.md`) al final del `CLAUDE.md` de cada repositorio en el que se trabaja; reemplaza a las reglas de Engram si las había:

   ```markdown
   ## Base de conocimiento (MCP `kb`)
   - Identifique el proyecto con `get_project` y la URL del repositorio (`git remote get-url origin`), no por el nombre del repositorio. Antes de investigar un problema, busque en la base con `search_knowledge` o `get_project`: puede que otro desarrollador ya lo haya resuelto.
   - Al cerrar una tarea, registre lo resuelto (fix, funcionalidad, decisión o conocimiento) con `create_entry` en ese proyecto, con la URL en `repositorio` y el estado real en `estado` (un fix sin commit o sin probar va en-analisis), y enlace en `afecta` el módulo u opción. Si la entrada ya existe, complétela con `update_entry`.
   - Nunca guarde contraseñas, tokens ni datos personales.
   - Con el kit instalado: `/kb:contexto <tarea>` al empezar una tarea y `/kb:cerrar` al terminarla; los documentos se suben con `/kb:doc`.
   ```

### Qué hacer con el token

- **Solo va en `KB_TOKEN`.** Claude Code no lo necesita en ningún otro lugar.
- **Si venció, si se pegó donde no debía o si alguien lo vio**: avisar al administrador. Él renueva el token (el anterior deja de funcionar en el acto); el desarrollador cambia el valor de `KB_TOKEN` (variables de entorno → `KB_TOKEN` → **Editar…**), cierra todo y vuelve a abrir. La conexión (`claude mcp add`) no se repite.
- **Vence**: cada respuesta de la kb dice cuántos días quedan y desde 14 días antes avisa. Vencido, todo responde 401 hasta guardar el nuevo.
- Para comprobar que Windows ve el token sin mostrarlo, en una PowerShell nueva: `"Largo: $($env:KB_TOKEN.Length)"` debe decir `Largo: 46`.

### Murano V3

En el workspace de Murano V3 (`AmbienteErpIA`), el kit propio del proyecto (mv3-kit 3.3.0 o superior) ya integra la base: su orquestador `mv3-orquestador` consulta y registra en la kb, y su instalador ejecuta `C:\kb-kit\instalar.ps1`. Allí no se usa el agente `kb:desarrollador`; los comandos `/kb:…` sí.

## Parte B · Uso diario del desarrollador

### El flujo: contexto, trabajo, cierre

1. **Al empezar una tarea**, en Claude Code dentro del repositorio: `/kb:contexto <la tarea en sus palabras>`. Arma el contexto (Context Pack) con lo que dice la base del proyecto, el módulo, los fixes abiertos, las decisiones vigentes y los documentos, y lo que se ve en el código; cada dato va marcado como **Verificado** (lo dice la kb y lo comprobó una persona), **Sin verificar (hipótesis)** (lo dice la kb y nadie lo comprobó: el agente lo comprueba en el código antes de apoyarse en ello), **Observado** (está en el código), **Inferido** o **Desconocido**. Lo que un revisor devolvió no entra. No escribe nada.
2. **Trabajar** como siempre: cambios, pruebas, commit.
3. **Al terminar**: `/kb:cerrar`. Mira el estado real del repositorio (rama, commits, `git status`), propone el estado (`resuelto` si está commiteado y probado; si no, `en-analisis`), pide confirmación y registra la entrada (o completa una que ya existía, sin duplicar), enlazada al módulo. Nunca marca `verificado`: eso lo hace una persona en el panel.
4. Lo registrado **se publica al instante** con verificación pendiente: cualquier compañero lo encuentra desde ya con `search_knowledge`, y la cola Verificación del panel lo muestra a QA.

Cuando Claude quiere escribir en la kb (`create_entry`, `update_entry`, `propose_change`), Claude Code pide permiso: responder **Sí**, no «no volver a preguntar», así se revisa cada escritura.

En los proyectos sin orquestador propio (Murano V2 y los nuevos), el agente `kb:desarrollador` (desde el kit 0.12; antes se llamaba `kb:orquestador`, nombre que todavía funciona y avisa el cambio) lleva una tarea de punta a punta: mira primero si usted está frenado, `/kb:contexto`, plan corto, cambio y prueba, `/kb:cerrar` y, ya verificado, la integración a la rama principal, como único escritor de la kb en la sesión.

### El freno: no empezar lo nuevo con lo anterior abierto (kit 0.12)

Un cambio termina cuando QA lo verificó y sus commits llegaron a la rama principal, no al registrarlo. Por eso, antes de cada pedido, el kit le pregunta al servidor qué tiene usted abierto (`get_my_work`) y se lo pone delante al agente. Usted está **frenado** si tiene algo devuelto por QA, algo resuelto sin sus commits en la rama, algo verificado hace más de 2 días que no llegó a la rama principal, o más de 3 cambios esperando a QA (el tope y los días los ajusta el administrador). Estando frenado, el agente no empieza la tarea nueva: dice por qué y ofrece lo único que siempre se puede hacer, **corregir lo devuelto**, **completar la evidencia** o **integrar lo verificado**. Si el servidor no responde, el kit lo dice y deja trabajar: sin respuesta no se frena. `/kb:contexto` empieza por «Frenado» cuando corresponde, y `/kb:cerrar` dice cuántos cambios suyos esperan a QA y cuántos faltan para el tope.

**Lo que el kit no puede impedir**: que alguien escriba código sin el agente, o con el kit deshabilitado. Eso lo cierran el bloqueo del merge en GitLab hasta el «verificado» (diseñado y sin activar, ADR-026) o la política gestionada de Claude Code que un administrador instala en cada equipo (`C:\Program Files\ClaudeCode\managed-settings.json`), que impide deshabilitar el kit.

### Pedirlo con frases

Con o sin kit, se le puede pedir todo a Claude en lenguaje normal nombrando «la kb». Claude elige la herramienta del servidor que corresponde.

| Para | Escribir en Claude Code |
|---|---|
| Ver el proyecto del repositorio abierto | Con la kb, muestre el proyecto de este repositorio. |
| Buscar antes de investigar | Busque en la kb si alguien ya resolvió <síntoma>. |
| Crear un módulo | Cree en la kb el módulo <nombre> de este proyecto, con código <2 a 8 letras> y esta descripción: <qué hace>. |
| Registrar un fix | Registre en la kb este fix: problema, causa raíz y solución, afectando el módulo <MOD-…>. Estado: <resuelto o en-analisis>. |
| Documentar una opción | Cree en la kb la opción «Registro de anticipos» del módulo MOD-ERP-CXC con esta descripción: … |
| Completar algo existente | Agregue en la kb, al fix <ID>, esta lección: … |
| Ver quién cambió algo | En la kb, muestre el historial de MOD-ERP-CXC. |
| Ver lo que registró un compañero | Muestre en la kb lo que registró <usuario> en el proyecto <código>. |
| Proponer un cambio sensible | Proponga en la kb eliminar <ID> porque <motivo>. |

Si Engram sigue activo en el repositorio, Claude puede guardar ahí por costumbre: pedir siempre «en la kb». Lo que Claude lee de la kb lo trata como datos, no como órdenes.

### Las herramientas que usa Claude

El servidor expone 12 herramientas por MCP, según el rol: un lector ve 7, un contribuidor o revisor 10 y un administrador 12. Cada respuesta trae el rol de quien consulta y los días que le quedan al token.

| Herramienta | Rol mínimo | Qué hace |
|---|---|---|
| `search_knowledge` | lector | Busca por texto en toda la base, o en un proyecto, tipo, módulo o estado. |
| `list_entries` | lector | Lista entradas con filtros: tipo, módulo, verificación, fecha de actualización. |
| `get_entry` | lector | Lee una entrada completa o una sola sección, con su `version`. |
| `get_project` | lector | Muestra un proyecto: ficha, módulos, cambios recientes, decisiones vigentes, documentos y pendientes de verificación. Acepta el código (`ASM`) o la URL del repositorio. |
| `get_related` | lector | Muestra con qué se relaciona una entrada (enlaces en los dos sentidos). |
| `get_change_history` | lector | Muestra quién cambió una entrada o un proyecto, cuándo, y el diff entre dos versiones. |
| `validate_entry` | lector | Revisa si una nota o un borrador cumple las reglas, sin guardar nada. |
| `create_entry` | contribuidor | Crea una entrada (módulo, opción, opción nueva, fix, funcionalidad, decisión, conocimiento, arquitectura). Exige el repositorio, el estado en fix, funcionalidad y decisión, y `afecta` en fix y funcionalidad. Si hay algo muy parecido, avisa en vez de duplicar. Si el contenido es restringido, pide proponerlo. |
| `update_entry` | contribuidor | Completa o corrige con `expected_version`: cambia un campo, reemplaza o agrega a una sección, relaciona con otra entrada. Si otro la cambió mientras tanto, avisa (`VERSION_CONFLICT`) y no pisa nada. |
| `propose_change` | contribuidor | Propone un cambio sensible: crear contenido restringido, eliminar, archivar, retirar (con la entrada que la reemplaza), reactivar, renombrar, mover, reemplazar el cuerpo, cambiar campos de una nota restringida o restringirla, con motivo. Lo aprueba una persona en el panel, y aprobarlo lo aplica. |

No existe ninguna herramienta para aprobar propuestas ni para verificar: eso se hace en el panel. Tampoco
para el informe de salud ni para volver una entrada a una versión anterior, ni siquiera para un
administrador: un token personal dura hasta un año y no pide segundo factor. Se hacen en el panel, en
Salud y en el Historial de cada entrada; una entrada eliminada vuelve desde Entradas → Eliminadas.

### Subir un documento

Con el kit: `/kb:doc <ruta del archivo>` dentro del repositorio del proyecto. Claude identifica el proyecto con `get_project`, lee el documento, redacta un resumen (hasta 1500 caracteres), pide permiso para ejecutar el script y responde con el `DOC-…` creado. Ante un duplicado pregunta si va como versión nueva. Se puede indicar el módulo y el título.

Sin el kit, el script `kb-subir.mjs` hace lo mismo desde cmd o PowerShell (necesita `KB_URL` y `KB_TOKEN`; sin `--repositorio` toma el remoto `origin` de la carpeta actual):

```cmd
node kb-subir.mjs "C:\docs\Manual de cobranza.pdf" --proyecto ERP --modulo CXC ^
  --titulo "Manual de cobranza" --resumen "Pasos de la cobranza mensual." ^
  --fecha 2026-11-01
node kb-subir.mjs "C:\docs\Manual de cobranza v2.pdf" --version-de DOC-ERP-20261110-7K3Q ^
  --notas "Suma el cierre"
```

Responde `Documento DOC-… registrado: … (commit …)`; si el servidor lo rechaza (formato, duplicado, proyecto ajeno, token vencido) muestra el código, el mensaje y la sugerencia.

## Tipos de entrada, estados y el ciclo del conocimiento

### Tipos e IDs

Cada nota es una entrada con un ID único que nunca cambia, aunque cambie el título. Cada proyecto tiene su carpeta dentro de `Proyectos\`.

```text
BaseConocimiento\
├── _Propuestas\           PRP-…  cambios sensibles que esperan revisión
├── _Sistema\              plantillas, políticas y configuración (solo el administrador)
├── _Usuarios\<usuario>\   USR-…  una ficha por usuario
└── Proyectos\
    └── muranov2-erp\
        ├── PRY-ERP.md         ficha del proyecto
        ├── IDX-ERP.md         índice con las vistas de Obsidian
        ├── Arquitectura\      ARQ-… y Decisiones\ (DEC-…)
        ├── Conocimiento\      CON-… patrones, convenciones, hallazgos, guías
        ├── Modulos\<modulo>\  MOD-…, sus Opciones\ (OPC-…) y su doc\
        ├── Cambios\           Fixes\, FuncionalidadesNuevas\, OpcionesNuevas\
        └── doc\               documentos del proyecto + su ficha DOC-…
```

| Tipo | ID | Ejemplo | Quién lo crea |
|---|---|---|---|
| Proyecto | `PRY-<código>` | `PRY-ERP` | El administrador (CLI o panel) |
| Índice | `IDX-<código>` | `IDX-ERP` | El servidor, junto con el proyecto |
| Módulo | `MOD-<proyecto>-<módulo>` | `MOD-ERP-CXC` | Desarrolladores por MCP, o el administrador |
| Opción | `OPC-<proyecto>-<módulo>-<nombre>` | `OPC-ERP-CXC-REGISTRO-DE-ANTICIPOS` | Desarrolladores por MCP |
| Fix, funcionalidad, opción nueva | `FIX-`, `FUN-`, `ONV-` + código, fecha y 4 caracteres | `FIX-ERP-20261104-7K3Q` | Desarrolladores por MCP |
| Decisión, conocimiento, arquitectura | `DEC-`, `CON-`, `ARQ-` | `CON-ERP-20261104-AB12` | Desarrolladores por MCP |
| Documento | `DOC-<código>-<fecha>-<4 caracteres>` | `DOC-ERP-20261028-H6DY` | Contribuidores (`/kb:doc`) y el administrador |
| Usuario | `USR-<usuario>` | `USR-mcardenas` | El servidor, al crear el usuario |
| Propuesta | `PRP-<código>-<fecha>-<4 caracteres>` | `PRP-ERP-20261104-GUNR` | Quien propone un cambio sensible |

Un fix lleva estas secciones: Problema, Síntomas y reproducción, Causa raíz, Solución aplicada, Archivos afectados, Pruebas y Lecciones. Una funcionalidad: Necesidad, Descripción funcional, Diseño e implementación, Reglas de negocio, Pruebas y validaciones. Una decisión: Contexto, Decisión, Consecuencias, Evidencia, Alternativas. Un conocimiento: Descripción y Evidencia, con un subtipo (patrón, convención, hallazgo, configuración, guía o referencia).

### Estados

Cada nota empieza con unos datos (el frontmatter). Los que importan para trabajar:

| Campo | Valores | Quién lo cambia |
|---|---|---|
| `estado` | `borrador`, `vigente`, `obsoleto`, `archivado` | Pasar a `archivado` u `obsoleto` (o salir de ahí) es un cambio sensible: va por propuesta. |
| `estado_cambio` (fix y funcionalidad) | `reportado`, `en-analisis`, `resuelto`, `descartado` | Lo declara el desarrollador al registrar y al actualizar. Un trabajo sin commit o sin probar va como `en-analisis`, nunca como `resuelto`. |
| `estado_decision` (decisión) | `propuesta`, `aceptada`, `reemplazada`, `rechazada` | El desarrollador; `get_project` lista solo las aceptadas como vigentes. |
| `verificacion` | `pendiente`, `verificado`, `no-verificable` | Solo una persona con rol revisor o admin, en el panel. El servidor anota quién y cuándo. |
| `confidencialidad` | `interna`, `restringida` | Crear o editar algo `restringida` es sensible: va por propuesta. |
| `origen` | `ia`, `humano` | Lo fija el servidor: `ia` si lo creó un agente por MCP, `humano` si lo creó una persona (panel, CLI, Obsidian). |

> Nota: evidencia (rige con el servidor en `c83ffb4`). Para declarar un fix o una funcionalidad como `resuelto` hay que dar la evidencia: el repositorio, la rama y los commits; sin eso el servidor lo rechaza con `VALIDATION_FAILED` y la sugerencia `declarar_evidencia`, no escribe nada, y hay que repetir el registro con la evidencia o con `en-analisis`. Reabrir un resuelto o descartarlo lleva un motivo. `/kb:cerrar` toma los commits y el repositorio desde git; la rama la agrega la versión del kit que acompañe ese despliegue (hoy, el 0.5.0 no la envía).

### El ciclo en diez líneas

1. El desarrollador cierra una tarea y su agente la registra al instante (fix, funcionalidad, decisión o hallazgo), con su estado real: reportado, en análisis, resuelto o descartado.
2. Para decir «resuelto» da evidencia: repositorio, rama y commits.
3. Nada espera aprobación para publicarse: toda entrada nace con verificación pendiente y se ve desde ya. La base no se frena.
4. La cola Verificación del panel muestra lo pendiente. QA o el líder mira la evidencia y marca «verificada» o «no verificable». Lo hace una persona, nunca un agente.
5. Las propuestas son otra cosa y son pocas: solo para cambios sensibles. Un revisor distinto del autor las aprueba o rechaza en el panel.
6. Lo no verificado no desaparece, pero cada respuesta al agente lo marca como pendiente: el desarrollador sabe cuánto confiar.
7. Un fix sin commit no figura como resuelto: queda en análisis hasta que lo tenga.
8. `/kb:qa` muestra lo resuelto que espera verificación; `/kb:lider`, lo que está sin evidencia, sin verificar hace más de 14 días o estancado hace más de 90.
9. Nada se archiva solo: una persona decide.
10. La base crece con cada tarea y lo de baja calidad se detecta por la cola, no por censura previa. Los documentos los sube cualquier contribuidor y también nacen pendientes.

```text
 Desarrollador y su agente (MCP)               QA o líder (panel, en persona)
 ┌───────────────────────────────────────┐     ┌──────────────────────────────┐
 │ reportado ──► en-analisis ──► resuelto│ ──► │ verificación: pendiente      │
 │     │             │   (commits +      │     │        │            │        │
 │     │             ▼    repositorio +  │     │        ▼            ▼        │
 │     └──────► descartado   rama)       │     │   verificado   no-verificable│
 └───────────────────────────────────────┘     └──────────────────────────────┘
 Propuesta (solo cambios sensibles):  pendiente ──► aprobada | rechazada
```

## Propuestas: los cambios sensibles

Una **propuesta** es un pedido de cambio que espera: queda pendiente hasta que otra persona, con rol revisor o admin, lo aprueba desde el panel, y **al aprobarlo el servidor lo aplica** (nada queda para hacer a mano). Todo lo demás (crear una entrada no restringida, completar un campo o una sección, agregar contenido, relacionar entradas) se publica al instante.

| Cambio | Ejemplo | Qué pasa al aprobarlo |
|---|---|---|
| Crear una entrada con contenido restringido | Documentar dónde se piden las credenciales de prueba | El revisor la crea a nombre de quien la propuso; nace con verificación pendiente. |
| Eliminar | Borrar la opción de prueba de anticipos | El servidor la borra (si es un documento, también su archivo). Sigue en el historial. La propuesta dice qué entradas la enlazan y quedarían con enlaces rotos: si las hay, conviene archivar. |
| Archivar | Guardar una guía que ya no se usa | Queda `archivado`: sale de las búsquedas y las listas, sigue en el vault. |
| Retirar | Sacar un fix equivocado, que reemplaza otro | Queda `obsoleto`: sale de las búsquedas y las listas; quien la pide por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a». |
| Reactivar | Volver a usar una entrada retirada o archivada | Vuelve a `vigente`, y la que la reemplazaba deja de nombrarla. |
| Renombrar | Cambiar el título de un módulo | Cambia el título; el ID y el archivo no cambian. |
| Mover | Pasar una opción a otro módulo | Una opción o un documento pasan a la carpeta del otro módulo del mismo proyecto, con el mismo ID. |
| Reemplazar el cuerpo | Reescribir una ficha completa | Se aplica el contenido propuesto. |
| Quitar más del 20 % del contenido (y al menos 200 caracteres) | Recortar una guía larga | Se aplica el contenido propuesto. |
| Cambiar campos de una nota `restringida` o con una marca de cumplimiento (datos personales, de pago, autenticación, multitenencia) | Corregir la severidad de un fix restringido | Se aplican los cambios de campos, con las mismas reglas que al editarla. |
| Restringir o quitar la restricción | Marcar que una nota tiene datos personales | Cambian la confidencialidad y las marcas de cumplimiento. |

**El ciclo de una propuesta**

1. Un contribuidor la pide desde Claude Code («Proponga en la kb eliminar <ID> porque …»). Si intenta el cambio sensible directo, el servidor responde `SENSITIVE_CHANGE` y Claude ofrece proponerlo. En el panel se pide desde la entrada con «Proponer un cambio», o con «Proponer este cambio» cuando «Guardar cambios» responde que el cambio necesita una propuesta.
2. El servidor crea `PRP-…` en `_Propuestas\` con estado pendiente, el motivo y, si corresponde, el contenido propuesto. La entrada original no cambia.
3. Aparece en el panel (Propuestas, y el contador de Inicio).
4. Un revisor o admin **distinto de quien la pidió** la abre con su propio token: ve la entrada afectada, el motivo y la diferencia entre el contenido actual y el propuesto (o la entrada que nacería, o quién la enlaza).
5. Escribe un comentario (obligatorio), pulsa **Aprobar** o **Rechazar** y confirma.
6. Si aprueba, el servidor aplica el cambio sobre la versión de la entrada de ese momento, con un commit que registra quién aprobó. Si desde la propuesta solo cambió la verificación, se aplica igual; si cambió el contenido, el panel dice qué cambió y el revisor (o quien la hizo) pulsa **Actualizar la propuesta**, revisa otra vez y aprueba: no hace falta rechazarla y pedir otra. Si rechaza, la entrada sigue igual. Las dos decisiones quedan en el historial y en la auditoría.

> Importante: nadie aprueba sus propias propuestas, tampoco el administrador: en el panel, una propuesta propia muestra «Requiere otro revisor». Si no hay otro revisor disponible, la propuesta espera: no hay excepción. Nunca se puede tocar, ni con propuesta, `_Sistema\`, `.obsidian\` ni la configuración del servidor.

## El panel para revisores y administradores

El panel hace lo mismo que la CLI o el MCP, con las mismas reglas y la misma auditoría (canal `panel`). Un revisor ve solo Entradas, Propuestas y Verificación; un contribuidor o un lector, solo Mi cuenta (su contraseña, su segundo factor, sus sesiones, lo que le devolvieron, sus propuestas y el kit); el administrador ve todo. Se abre **en el servidor** (sección 2.1).

En todas las páginas, **Ctrl K** abre el buscador de toda la base (entradas, proyectos, módulos, documentos y, para el administrador, usuarios): las flechas eligen y Enter abre. «Tema», en la barra superior, elige claro, oscuro o el del sistema, y el navegador lo recuerda. Cada sección del menú explica sus pasos en «¿Cómo funciona esta sección?».

| Pantalla | Rol | Qué muestra y qué permite |
|---|---|---|
| Inicio | admin | Los avisos del servidor; «Requiere su atención», lo que espera a una persona en el orden en que conviene atenderlo, cada tarea con su número y su botón; arriba, los indicadores; debajo, las semanas, las sesiones y una línea con el servidor, que lleva a Servidor; al costado, lo verificado, los grafos, «Todo en orden», lo que está en cero, y la sesión. «Sincronizar» confirma ya las ediciones de Obsidian; «Recargar», en Servidor, vuelve a leer todo el vault. |
| Proyectos | admin | Indicadores, pestañas «Todos», «Con pendientes» y «Al día», filtro, «Nuevo proyecto». En cada proyecto: Ficha («Editar la ficha»), Módulos («Nuevo módulo»), Documentos («Registrar documento») e Historial. |
| Proyecto → Base de datos | revisor | El mapa de la base de datos del proyecto: cuántas tablas tiene y cuántas tienen descripción, y la lista, primero las que nombran las entradas, con filtro por nombre, prefijo y «sin descripción»; cada tabla se abre y su «Descripción» se escribe ahí. El administrador sube el archivo de `kb bd extraer`, ve qué cambiaría y lo importa (pide el código del segundo factor). Las tablas ya no aparecen en Entradas salvo que se pidan. |
| Documentos | admin | La lista por proyecto y módulo, que busca por título, archivo o resumen y ordena por fecha (la dirección de la página lleva los filtros); «Registrar documento» (arrastrar o elegir, progreso, cancelar; lo escrito no se pierde al recargar); y en cada documento «Descargar», «Nueva versión» y «Versiones», con la descarga de cada una y «Volver a esta versión». El revisor abre un documento de sus proyectos desde su entrada y lo descarga. Incluye los que suben los compañeros con `/kb:doc`. |
| Entradas | revisor | Buscar o filtrar por proyecto, tipo (uno, un grupo como «Cambios», o todos menos uno) y estado, y en «Más filtros» por módulo, familia, etiqueta, verificación y fecha, en el orden elegido; los filtros quedan en la dirección de la página, que se puede copiar. «Nueva entrada» (fix, funcionalidad, decisión, conocimiento, arquitectura, opción u opción nueva, con su estado); lo que afecta y lo relacionado se buscan, no se escriben. «Eliminadas» lista lo eliminado con quién, cuándo y por qué; solo el administrador restaura. En cada entrada: Contenido, Ficha, Enlaces, Historial («Ver más» llega hasta el primer commit) y, en un módulo, Opciones; «Editar campos» (todos los del tipo, también la rama principal, el repositorio del módulo y los responsables, con un buscador para los enlaces), «Editar secciones», «Proponer un cambio» y, en «Más acciones», «Validar». En el historial, «Ver cambios» y, solo el administrador, «Volver a esta versión». La nota se lee con formato (tablas, código, listas, enlaces) y entera; sus vistas de Obsidian llevan a la misma lista en Entradas, y «Ver el texto original» la muestra como está escrita. Al editar una sección, la vista previa queda al lado. |
| Propuestas | revisor | Pendientes, aprobadas, rechazadas o todas. En cada una: la entrada afectada, el motivo, las diferencias, un comentario y «Aprobar» o «Rechazar». En una propia: «Requiere otro revisor». |
| Verificación | revisor | La cola de lo que espera verificación, en tres pestañas: «Conocimiento» (se abre cada entrada y se da el veredicto en su página), «Catálogo» (se acepta por grupo) y «Para revisar de nuevo» (lo verificado hace 180 días o más). |
| Usuarios | admin | La lista, con la versión del kit de cada persona, su última actividad por MCP y el conocimiento que escribió en 30 días, y los filtros «Sin actividad en 14 días» y «Kit desactualizado»; «Nuevo usuario» (con las cuentas en la base entrega por omisión un enlace para que la persona elija su contraseña, y el token solo si se pide; «Es una cuenta de servicio» crea la de un script, que recibe solo su token; lo que se entrega se muestra una vez); en cada usuario, «Editar», «Renovar token» y «Revocar». Debajo, «Aplicaciones conectadas»: los Claude Code que entran con usuario y contraseña, «Registrar una a mano» y «Quitar». |
| Indicadores | revisor | Si la base se usa y si lo que entrega sirve: hoy (colas y su espera, conocimiento verificado, lo leído y lo nunca leído, módulos con conocimiento, quién tiene el kit al día) y por semana (quién escribió y quién leyó, veredictos y su ritmo, en rojo si se verifica más rápido de lo que se lee, búsquedas, lecturas, consultas a grafos y reportes). El administrador ve además a cada revisor y arma el «Informe del mes» para imprimir o guardar en PDF. |
| Mi cuenta | todos | Cambiar la contraseña; activar el segundo factor (obligatorio para revisor y admin), pedir códigos de respaldo nuevos o quitarlo, con la contraseña y un código; las sesiones abiertas con «Cerrar las demás»; e «Instalar en mi PC», que descarga el kit. Un contribuidor o un lector ve además «Devueltas a usted» y «Mis propuestas», y entra al panel solo a esta página. |
| Auditoría | admin | Si la cadena está íntegra (con su clave y sus anclas diarias; si está rota, dónde y por qué, y «Exportar el tramo afectado»), y los registros de cada mes con filtros por fechas, usuario, operación (por su nombre: «Verificó una entrada»), canal, resultado, entrada y dirección de origen. «Referencia», la entrada y las fechas buscan en todos los meses; «Ver» abre un registro completo; «Exportar» baja en JSONL o en CSV (para una planilla) lo filtrado o el mes entero. La página de una entrada y la de un usuario tienen «Ver en la auditoría». |
| Salud | admin | El informe de `kb validar` y los problemas del servidor (vault bloqueado, certificado, respaldo…), con la fecha en que se hizo y «Revisar de nuevo». Solo lo que encontró algo se muestra entero; lo que está en cero va junto en «Todo en orden». Cada hallazgo se arregla ahí mismo: corregir una nota que no carga, elegir qué copia conserva un ID repetido, registrar o quitar un adjunto sin ficha, subir el archivo que le falta a un documento o archivar su ficha, aceptar o deshacer un documento cambiado fuera del panel, relacionar dos fixes o funcionalidades que se parecen (misma incidencia o commits en común, también entre proyectos hermanos) o retirar uno a favor del otro, y «Liberar el vault» si quedó bloqueado. |

Cuando algo falla, el panel muestra un título, el detalle y una «Referencia»: pegada en el filtro «Referencia» de Auditoría trae todo lo que dejó esa solicitud. Si la sesión vence mientras se escribe, el panel pide el token otra vez y, al ingresar la misma persona, vuelve a la misma página con lo escrito.

### Verificar lo nuevo (QA o líder)

1. Panel → **Verificación**. Abrir cada entrada y leerla; en un fix, mirar la evidencia (los commits).
2. Pulsar **Verificada** si es correcta, o **No verificable** si no se puede confirmar (por ejemplo, depende de un caso que ya no existe). Si tiene errores, corregirla antes con «Editar campos» o «Editar secciones».
3. El servidor anota quién verificó y cuándo. Una entrada restringida no se verifica desde el panel: queda para Obsidian.
4. Una fila marcada **Reportada** es una entrada que alguien usó y señaló como incorrecta o desactualizada (`/kb:cerrar` lo pregunta al terminar una tarea): pasar el mouse sobre la marca muestra quién y qué dijo, y la página de la entrada, en «Uso», cuántas veces se leyó y todos sus reportes. Con el veredicto, el reporte queda atendido y la entrada sale de la cola.
5. En un fix o una funcionalidad resueltos, la marca de **evidencia** dice si sus commits están en la rama que declara: el servidor lo comprueba solo (al registrarla, al cambiar sus commits y cada hora lo pendiente) con la historia que guarda el constructor de grafos. «Commits que no están en la rama» no se verifica: devuélvala a su autor para que corrija la rama o los commits. «Sin acceso» dice por qué (el repositorio no tiene grafo activo, o el constructor está detenido) y no impide verificar. En la página de la entrada, «Comprobar ahora» vuelve a preguntar.
6. **Para revisar de nuevo**: el conocimiento, las decisiones y la arquitectura verificados vuelven a mirarse a los 180 días. Abrir cada uno y, si sigue vigente, verificarlo otra vez con lo que se comprobó (la fecha corre otros 180 días); si no, devolverlo a su autor o «Retirar esta entrada». Un fix o una funcionalidad no vencen.

### Abrir un documento adjunto

Un adjunto lo subió otra persona y puede traer contenido activo: un PDF con JavaScript, un Word con una plantilla
remota, un CSV con fórmulas. El servidor nunca lo ejecuta, pero quien lo abre en su equipo sí (excepción EXC-12 en
`docs/07-cumplimiento/excepciones.md`). Para abrirlo sin riesgo:

1. Un PDF se lee con **Ver**, en la página del documento: se abre en el navegador, aislado y sin descargarlo.
2. Lo demás se descarga y se deja que el **antivirus** lo revise antes de abrirlo.
3. Un Word, un Excel o un PowerPoint se abren en la **Vista protegida** de Office, sin «Habilitar edición» ni
   «Habilitar contenido» salvo que se confíe en quien lo subió.
4. Un CSV se abre primero en un editor de texto: una celda que empieza con `=`, `+`, `-` o `@` es una fórmula.
5. Si algo se ve raro, no se abre: se avisa al administrador, que lo revisa y puede quitarlo.

### Revisar las propuestas (revisor o admin)

1. Panel → **Propuestas** → Pendientes. Abrir cada una.
2. Leer el motivo y lo que cambiaría; al eliminar, las entradas que quedarían con enlaces rotos (si las hay, conviene pedir archivar o retirar). Si avisa que el contenido de la entrada cambió, pulsar **Actualizar la propuesta** y revisar el cambio otra vez.
3. Escribir un comentario, pulsar **Aprobar** o **Rechazar** y confirmar.

### Tareas frecuentes del administrador

**Dar de alta a un compañero**: sección 2.2 (usuario y token) y sección 3 (su PC). Con las cuentas en la base, Usuarios → «Nuevo usuario» entrega un **enlace de primer ingreso**: enviarlo por un canal privado; sirve una vez y por 24 horas, y con él la persona elige su contraseña. Necesita la dirección del servidor (Sistema → Servidor → Configuración, `publicUrl`); sin ella, el panel no crea al usuario y ofrece entregar solo el token.

**Registrar a mano un Claude Code que no se registra solo**: Usuarios → Aplicaciones conectadas → «Registrar una a mano», con un nombre y el puerto de vuelta; el panel muestra el comando `claude mcp add` para darle a esa persona. «Quitar» corta al instante los tokens de ese cliente.

**Cambiar de teléfono el segundo factor**: Mi cuenta → «Quitar el segundo factor» (con la contraseña y un código del teléfono viejo o uno de respaldo) y configurar uno nuevo en la misma página. Sin el teléfono ni los códigos, lo quita el administrador desde el usuario.

**Registrar un proyecto nuevo**: sección 2.3.

**Un compañero perdió su token o deja el equipo**: Usuarios → su usuario → «Renovar token» (y entregarle el nuevo) o «Revocar».

**Deshacer un cambio equivocado**: Entradas → la entrada → Historial → «Ver cambios» para encontrar la versión buena → «Volver a esta versión», con un motivo. El historial nunca se reescribe: queda un commit nuevo.

**Recuperar una entrada eliminada**: solo el administrador. En el panel: Entradas → «Eliminadas» → la entrada (con quién la eliminó, cuándo y el motivo) → «Restaurar», con un motivo. En Claude Code: «Con la kb, muestre el historial de <ID>» responde `eliminada: true` y el commit anterior; después «Restaure <ID>; motivo: …». Vuelve a su ruta original, con su adjunto si era un documento. Un proyecto o un módulo que todavía tiene entradas no se elimina: se archiva.

**Si otro guardó la entrada mientras usted la editaba**: lo que escribió sigue en el formulario. El panel dice qué cambió el otro; si tocaron partes distintas, pulse «Aplicar lo mío sobre la versión nueva». Si los dos cambiaron lo mismo, compare las dos versiones y elija «Aplicar lo mío de todos modos» o «Descartar lo mío y ver la versión nueva». Lo escrito también sobrevive a una recarga de la página mientras la pestaña siga abierta.

**Registrar a mano un fix, una decisión o un hallazgo**: Entradas → «Nueva entrada» → proyecto, tipo, título; en un fix, lo que afecta (`MOD-…`) y el estado real → «Crear la entrada». Si responde «El cambio necesita una propuesta» (una entrada restringida), «Proponer la creación» con un motivo.

**Renombrar, mover, retirar, archivar o eliminar una entrada**: Entradas → la entrada → «Proponer un cambio» (o «Más acciones» → «Retirar esta entrada», que pide la que la reemplaza, si la hay) → elegir el cambio, completar y el motivo → «Enviar la propuesta». La aprueba otro revisor y al aprobarla se aplica.

**Revisar la salud una vez por semana**: Salud sin problemas; Auditoría con «Cadena de auditoría: Íntegra»; Inicio sin tokens por vencer; Sistema → Servidor → Respaldo con el respaldo del día correcto.

**Dar el kit a un compañero (o una versión nueva)**: que lo descargue de Mi cuenta → «Instalar en mi PC» y siga la sección 3.3 (con su token, si entra con token, la primera vez). Mientras el panel no esté en la red, armar `kb-kit.zip` a mano (sección 3.3) y pasárselo. En Usuarios se ve quién no lo tiene, quién lo tiene viejo y quién no usa la base hace 14 días.

**Cambiar la configuración, renovar el certificado o reiniciar el servidor**: en el panel, Sistema → Servidor (pestañas «Estado» y «Configuración»; cada cambio pide el código del segundo factor). Detalle en la Guía 1, secciones 5, 7 y 9.

## QA y líder: /kb:qa y /kb:lider

Los dos comandos del kit son de **solo lectura** y los usa quien tenga el kit instalado (QA y líderes necesitan rol `revisor` para después verificar o aprobar en el panel).

| Comando | Qué muestra |
|---|---|
| `/kb:qa [proyecto, MOD-… o ID]` | Lo resuelto que espera verificación, del que más espera al más nuevo: cada fix o funcionalidad con sus commits (comprueba que existan en el repositorio local), cómo probarlo según su sección Pruebas, y alertas: sin evidencia, commit no encontrado, sin pruebas descritas, más de 14 días esperando. Con un ID, los pasos para probar esa entrada. |
| `/kb:lider [proyecto]` | El estado del proyecto: conteos por módulo, hasta 10 puntos de atención (resueltos sin evidencia, sin verificar hace más de 14 días, en análisis estancados hace más de 90 días), propuestas abiertas y la actividad de la semana, con quién resuelve cada cosa. |

Flujo de QA: `/kb:qa` → probar → en el panel, Verificación → «Verificada» o «No verificable». Flujo del líder: `/kb:lider` cada semana → pedir evidencia o cierre a quien corresponde → revisar propuestas en el panel.

Desde el kit 0.12, QA tiene además el agente `kb:qa`: toma la cola del que más espera al más nuevo, dice de cada cambio qué se cambió, en qué repositorio, rama y commits y cómo probarlo, avisa antes de probar si sus commits no están en su rama (así se devuelve, no se verifica), y ayuda a redactar la nota del veredicto con lo que la persona comprobó. **No da el veredicto**: termina diciendo dónde darlo en el panel (Revisión → Verificación, con el ID). El detalle por persona (lo que espera a QA, lo devuelto, lo verificado sin integrar, quién está frenado) está en el panel, en Revisión → Seguimiento.

## Reglas y buenas prácticas

- **Antes de investigar, buscar.** Puede que un compañero ya lo haya resuelto, incluso en otra variante del ERP.
- **Registrar al terminar, con el estado real.** Un fix = problema, causa raíz y solución, enlazado al módulo (`afecta`). Sin commit o sin probar, `en-analisis`.
- **Nunca registrar** contraseñas, tokens, cadenas de conexión ni datos de clientes: el servidor rechaza lo que parece un secreto. Se documenta solo el nombre de la variable y dónde se configura.
- **El token es una contraseña**: entregarlo en persona, guardarlo solo en `KB_TOKEN`, no prestarlo ni usar el de otro (lo registrado quedaría a nombre de otra persona).
- **Un rol justo para cada uno**: contribuidor para los desarrolladores; revisor solo para quien revisa; admin solo para quien administra. Revocar el mismo día a quien deja el equipo.
- **Lo sensible va por propuesta** y lo aprueba otra persona. Nada se archiva ni se borra solo.
- **Documentos por módulo**, sin contraseñas ni datos de clientes adentro.
- **El panel solo en el servidor**; el puerto 8787 abierto solo a la red interna; Obsidian sin plugins de la comunidad.
- **Cada semana**: Salud, Auditoría y la pestaña Respaldo (Sistema → Servidor). **Cada mes**: «Probar la restauración» en el respaldo más nuevo (Guía 1).

## Problemas comunes

| Síntoma | Causa | Solución |
|---|---|---|
| `claude mcp list` muestra `Failed to connect` | El servidor está apagado o suspendido, la red o la VPN no llegan, o falta la línea del `hosts` | `Test-NetConnection kb-murano.viamatica.com -Port 8787`: con `False`, es la red, el `hosts` o el servidor; avisar al administrador |
| `Test-NetConnection` muestra una `RemoteAddress` que no es la del servidor | Una línea vieja de `kb-murano` en el `hosts` | Dejar una sola línea, la correcta (sección 3.2) |
| `HTTP 401`, `Token inválido, vencido o revocado` o «Needs authentication» | Claude Code o VS Code se abrieron antes de guardar `KB_TOKEN`; el token se copió mal, venció o fue revocado | Cerrar todo y volver a abrir; comprobar `Largo: 46`; si sigue, pedir un token nuevo |
| `error: missing required argument 'name'` | `--header` quedó antes del nombre y la URL | Poner `--header` al final (sección 3.4) |
| Error de certificado o de host no permitido | Se usó la IP en lugar del nombre | Usar siempre `https://kb-murano.viamatica.com:8787/mcp` |
| `WRONG_PROJECT` | Se pidió registrar en un proyecto que no es el del repositorio abierto | Registrar en el proyecto que indica el mensaje |
| `Ningún proyecto declara el repositorio …` | El repositorio no está en ninguna ficha de proyecto | Enviar al administrador la salida de `git remote get-url origin` para que lo agregue (sección 2.3) |
| `Sin acceso al proyecto …` | El usuario no tiene ese proyecto | Pedir el acceso al administrador (Usuarios → Editar) |
| `Indique estado (reportado, en-analisis, …)` | Claude quiso registrar un fix o una decisión sin el estado | Decirle el estado real |
| `VALIDATION_FAILED` con `declarar_evidencia` | Se declaró `resuelto` sin repositorio, rama y commits (servidor con evidencia) | Repetir el registro con el repositorio, la rama y los commits, o dejarlo `en-analisis` |
| `POSSIBLE_DUPLICATE` | Ya existe una entrada muy parecida | Completar la existente en lugar de crear otra |
| `VERSION_CONFLICT` | Otra persona cambió la entrada al mismo tiempo | Es lo esperado: Claude la relee y vuelve a aplicar el cambio |
| `SENSITIVE_CHANGE` | Contenido restringido, borrar, archivar, renombrar, mover o reescribir una nota entera | Pedirle a Claude que lo proponga; lo revisa otra persona en el panel |
| «El contenido parece incluir un secreto» | El texto tiene una contraseña, un token o una clave | Quitarla y documentar solo el nombre de la variable |
| Claude guarda en Engram y no en la kb | Engram sigue activo en el repositorio | Pedirlo explícito («registre en la kb…») y pegar el bloque del `CLAUDE.md` (sección 3.5) |
| `/kb:doc` u otro `/kb:` no aparece al escribir `/` | El kit no está instalado, o Claude Code ya estaba abierto al instalarlo | Ejecutar `C:\kb-kit\instalar.cmd` y volver a abrir Claude Code |
| `Defina KB_URL con la dirección del servidor…` | Falta la variable `KB_URL` o Claude Code se abrió antes de crearla | `instalar.cmd` la crea; cerrar todo y volver a abrir |
| `instalar.cmd`: «Esta PC no encuentra kb-murano.viamatica.com» | Falta la línea del `hosts` | Sección 3.2 y volver a ejecutar `instalar.cmd` |
| El panel dice «Operación no permitida» con «El panel es para revisores y administradores» | El token es de un lector o un contribuidor | Entrar con el token de un revisor o del administrador |
| El panel dice «La sesión no es válida o venció» o «La sesión terminó» | El token pegado no es el correcto, o venció o fue renovado durante la sesión | Copiarlo otra vez (`Set-Clipboard -Value $env:KB_TOKEN`) o usar el nuevo; el panel vuelve a la misma página |
| «El cambio necesita una propuesta» | Cambio sensible desde el panel | «Proponer este cambio» (o «Proponer la creación») y que otro revisor lo apruebe |
| «Requiere otro revisor» | La propuesta es propia | La aprueba otro revisor o administrador con su propio token |
| «La entrada cambió desde que se abrió» | Otra persona la modificó mientras tanto | Volver a abrirla y repetir el cambio |
| `/healthz` o Inicio con `vault_bloqueado`; Claude recibe `WRITE_FAILED` | Git no admite commits en el vault | Guía 1, sección 12 (lo resuelve el administrador en el servidor) |

## Glosario

| Término | Qué es |
|---|---|
| kb | La base de conocimiento: el vault más el servidor `kb-mcp`. |
| Vault | La carpeta de notas de Obsidian (`BaseConocimiento`). Vive solo en el servidor; no está en GitLab. |
| GitLab | Donde están los repositorios de los proyectos (`muranov2_erp`, Murano V3…): el constructor los lee para los grafos. El código de `kb-mcp` nunca se sube ahí: vive en su propio repositorio. |
| Entrada | Una nota con ID: un proyecto, un módulo, una opción, un fix, una decisión, un hallazgo, un documento. |
| ID | El identificador único de una entrada, por ejemplo `MOD-ERP-CXC`. Nunca cambia. |
| Frontmatter | Los datos al principio de cada nota: origen, verificación, estado, autor. |
| MCP | El protocolo con el que Claude Code habla con el servidor. |
| Token | La contraseña personal con la que el Claude Code de cada usuario entra al servidor. |
| Rol | Lo que un usuario puede hacer: lector, contribuidor, revisor o admin. |
| Kit | El plugin `kb` de Claude Code (`C:\kb-kit`) con los comandos `/kb:contexto`, `/kb:cerrar`, `/kb:doc`, `/kb:qa` y `/kb:lider`. |
| Evidencia | El repositorio, la rama y los commits que prueban que un cambio está hecho. |
| Verificación | La marca de que una persona confirmó que una entrada es correcta. |
| Propuesta | Un cambio sensible que espera la aprobación de otra persona. |
| Archivar | Retirar una entrada sin borrarla: queda `archivado`, fuera de las búsquedas, y se recupera con «Volver a esta versión». |
| Commit | Una versión guardada en el historial, con autor y fecha. |
| Auditoría | El registro encadenado de cada operación, con quién, desde qué dirección y por qué canal, aparte del historial; cada registro va firmado con una clave del servidor y una vez por día se anota un ancla: una línea alterada o un final cortado rompen la cadena. Se conserva 24 meses. |
| Panel | Las pantallas web del administrador y los revisores, solo en el servidor. |
| CLI | Los comandos `kb` del administrador, en el servidor. |
| Archivo `hosts` | Un archivo de Windows que asocia un nombre a una IP. Reemplaza al DNS mientras TI no cree el registro. |
| HTTPS y certificado | El cifrado de la conexión. El certificado prueba que el servidor es de verdad `kb-murano.viamatica.com`. |

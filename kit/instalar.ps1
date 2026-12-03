# Instala el kit de la base de conocimiento para Claude Code en esta PC, para el usuario de Windows
# que lo ejecuta. Se puede repetir sin romper nada: completa lo que falta y actualiza el plugin.
# Uso: doble clic en instalar.cmd, o
#      powershell -NoProfile -ExecutionPolicy Bypass -File instalar.ps1 [-Url https://servidor:8787] [-Modo auto|oauth|token] [-ConGrafos]
# -Modo: cómo entra Claude Code a la base. oauth = con usuario y contraseña en el navegador, sin token
# en la PC (ADR-023); token = con KB_TOKEN. auto (por omisión) conserva la forma ya configurada y, en
# una instalación nueva, usa OAuth si el servidor lo ofrece. Para pasar de token a OAuth: -Modo oauth.
# -ConGrafos: agrega también el servidor kb-grafos (grafos de código) sin preguntar; sin la opción, pregunta.
param(
  [string]$Url = 'https://kb-murano.viamatica.com:8787',
  [ValidateSet('auto', 'oauth', 'token')][string]$Modo = 'auto',
  [switch]$ConGrafos
)

# Las tildes se ven bien en cualquier consola, también si la salida va a un archivo.
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$kit = $PSScriptRoot
$marketplace = 'viamatica-kb'
$plugin = 'kb@viamatica-kb'
$tokenFormat = '^kb_[A-Za-z0-9_-]{43}$'
$script:problems = 0
# El kit que se descarga de «Mi cuenta» trae servidor.json con la dirección del servidor y la forma de entrar.
$fromServer = $null
$serverFile = Join-Path $kit 'servidor.json'
if (Test-Path $serverFile) {
  try { $fromServer = Get-Content -Raw -Encoding UTF8 $serverFile | ConvertFrom-Json } catch { $fromServer = $null }
}
$serverUrl = if ($fromServer -and $fromServer.url) { [string]$fromServer.url } else { '' }
# Cada pedido a la base dice la versión del kit: así el administrador ve quién lo tiene al día.
$kitVersion = (Get-Content -Raw -Encoding UTF8 (Join-Path $kit 'plugins\kb\.claude-plugin\plugin.json') | ConvertFrom-Json).version
$kitHeader = "X-KB-Kit: $kitVersion"

function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Done($text) { Write-Host "   OK      $text" -ForegroundColor Green }
function Warn($text) { Write-Host "   AVISO   $text" -ForegroundColor Yellow }
function Fail($text) { Write-Host "   ERROR   $text" -ForegroundColor Red; $script:problems++ }
function ServerBase($text) { ($text.Trim().TrimEnd('/')) -replace '/mcp$', '' }

Step 'Node.js'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Fail 'No se encontró Node.js. Instale la versión LTS desde https://nodejs.org y vuelva a ejecutar este instalador.'
  exit 1
}
$nodeVersion = (& node -p 'process.versions.node').Trim()
if ([int]($nodeVersion.Split('.')[0]) -lt 20) {
  Fail "Node $nodeVersion es anterior a la 20, la que necesita /kb:doc. Actualícelo desde https://nodejs.org."
  exit 1
}
Done "Node $nodeVersion"

Step 'Claude Code'
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
  Fail 'No se encontró el comando claude. Instale Claude Code y vuelva a ejecutar este instalador.'
  exit 1
}
Done 'claude está instalado'

Step 'Variable de usuario KB_URL'
$savedUrl = [Environment]::GetEnvironmentVariable('KB_URL', 'User')
# La dirección que se pasa con -Url manda; después, la que trae el kit; después, la que ya estaba guardada.
$given = $PSBoundParameters.ContainsKey('Url')
if (-not $given -and $serverUrl) {
  $Url = ServerBase $serverUrl
  [Environment]::SetEnvironmentVariable('KB_URL', $Url, 'User')
  Done "KB_URL = $Url (la del servidor que entregó el kit)"
} elseif (-not $given -and $savedUrl) {
  $Url = ServerBase $savedUrl
  Done "KB_URL ya estaba: $savedUrl"
} else {
  $Url = ServerBase $Url
  [Environment]::SetEnvironmentVariable('KB_URL', $Url, 'User')
  Done "KB_URL = $Url"
}
$env:KB_URL = $Url

Step 'Forma de entrar a la base (OAuth o token)'
$existing = (& claude mcp get kb 2>&1 | Out-String)
$current = ''
if ($LASTEXITCODE -eq 0) { $current = if ($existing -match 'Authorization:') { 'token' } else { 'oauth' } }
$offered = $false
try {
  $metadata = Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 "$Url/.well-known/oauth-protected-resource/mcp"
  $offered = $metadata.StatusCode -eq 200
} catch { $offered = $false }
if ($Modo -eq 'auto') {
  if ($current) { $Modo = $current; Done "Se conserva la forma ya configurada: $current (para pasar a OAuth: -Modo oauth)" }
  elseif ($fromServer -and $fromServer.modo -in @('oauth', 'token')) { $Modo = [string]$fromServer.modo; Done "La forma que indica el servidor del kit: $Modo" }
  elseif ($offered) { $Modo = 'oauth'; Done 'El servidor ofrece OAuth: Claude Code entra con su usuario y su contraseña en el navegador, sin token' }
  else { $Modo = 'token'; Done 'El servidor no ofrece OAuth (o no responde ahora): se usa el token' }
} else {
  if ($Modo -eq 'oauth' -and -not $offered) { Warn 'El servidor no publica OAuth ahora (o no responde): se configura igual, y la conexión funcionará cuando lo ofrezca.' }
  Done "Forma elegida: $Modo"
}
[Environment]::SetEnvironmentVariable('KB_AUTH', $Modo, 'User')
$env:KB_AUTH = $Modo

if ($Modo -eq 'token') {
$token = [Environment]::GetEnvironmentVariable('KB_TOKEN', 'User')
if ($token) {
  if ($token -match $tokenFormat) { Done 'KB_TOKEN ya estaba guardado (no se muestra)' }
  else { Warn "KB_TOKEN está guardado pero no tiene la forma de un token (kb_ y 46 caracteres; tiene $($token.Length)): revíselo en las variables de usuario." }
} else {
  $secure = Read-Host -AsSecureString 'Pegue su token de la base (empieza con kb_) y presione Enter'
  $token = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)).Trim()
  if ($token -notmatch $tokenFormat) {
    Fail 'Eso no es un token de la base: empieza con kb_ y tiene 46 caracteres. Vuelva a ejecutar el instalador y péguelo completo, sin espacios ni comillas.'
    exit 1
  }
  [Environment]::SetEnvironmentVariable('KB_TOKEN', $token, 'User')
  Done 'KB_TOKEN guardado como variable de usuario (no se muestra)'
}
$env:KB_TOKEN = $token
}

Step 'Servidor'
$server = [Uri]$Url
$addresses = @()
try { $addresses = [Net.Dns]::GetHostAddresses($server.Host) } catch { $addresses = @() }
if (-not $addresses) {
  Fail "Esta PC no encuentra $($server.Host). Mientras no haya DNS, agregue la línea del archivo hosts (manual de compañeros, sección 1, paso 1) y vuelva a ejecutar este instalador."
} else {
  $client = New-Object Net.Sockets.TcpClient
  $attempt = $client.BeginConnect($server.Host, $server.Port, $null, $null)
  if ($attempt.AsyncWaitHandle.WaitOne(3000) -and $client.Connected) { Done "$($server.Host):$($server.Port) responde ($($addresses[0]))" }
  else { Warn "$($server.Host):$($server.Port) no responde ahora (¿la PC del servidor está encendida? ¿la VPN está conectada?). El kit se instala igual." }
  $client.Close()
}

Step 'Conexión de Claude Code con la base (servidor MCP kb)'
if ($current -and $current -ne $Modo) {
  & claude mcp remove kb --scope user *> $null
  if ($LASTEXITCODE -eq 0) { Done "Se quitó la conexión anterior ($current)"; $current = '' }
  else { Fail "No se pudo quitar la conexión kb anterior ($current): quítela con claude mcp remove kb y vuelva a ejecutar el instalador." }
} elseif ($current -and $existing -notmatch [regex]::Escape($kitHeader)) {
  # Otra versión del kit, o una conexión de antes de que el kit dijera su versión: se registra de nuevo.
  & claude mcp remove kb --scope user *> $null
  if ($LASTEXITCODE -eq 0) { Done "Se quitó la conexión anterior para registrar el kit $kitVersion"; $current = '' }
  else { Fail 'No se pudo quitar la conexión kb anterior: quítela con claude mcp remove kb y vuelva a ejecutar el instalador.' }
}
if ($current) {
  Done "El servidor kb ya estaba configurado (kit $kitVersion)"
} elseif ($Modo -eq 'oauth') {
  & claude mcp add --transport http --scope user kb "$Url/mcp" --header $kitHeader
  if ($LASTEXITCODE -eq 0) { Done "kb agregado sin token: $Url/mcp (kit $kitVersion)" } else { Fail 'claude mcp add no pudo agregar el servidor kb' }
} else {
  & claude mcp add --transport http --scope user kb "$Url/mcp" --header 'Authorization: Bearer ${KB_TOKEN}' --header $kitHeader
  if ($LASTEXITCODE -eq 0) { Done "kb agregado: $Url/mcp (kit $kitVersion)" } else { Fail 'claude mcp add no pudo agregar el servidor kb' }
}

Step 'Grafos de código (servidor MCP kb-grafos, opcional)'
$graphsExisting = (& claude mcp get kb-grafos 2>&1 | Out-String)
$graphsCurrent = ''
if ($LASTEXITCODE -eq 0) { $graphsCurrent = if ($graphsExisting -match 'Authorization:') { 'token' } else { 'oauth' } }
if ($graphsCurrent -and $graphsCurrent -ne $Modo) {
  & claude mcp remove kb-grafos --scope user *> $null
  if ($LASTEXITCODE -eq 0) { Done "Se quitó la conexión anterior de kb-grafos ($graphsCurrent): se agrega de nuevo como kb"; $ConGrafos = $true }
  else { Fail "No se pudo quitar la conexión kb-grafos anterior ($graphsCurrent): quítela con claude mcp remove kb-grafos y vuelva a ejecutar el instalador." }
  $graphsCurrent = ''
}
if ($graphsCurrent) {
  Done 'El servidor kb-grafos ya estaba configurado'
} else {
  $addGraphs = [bool]$ConGrafos
  if (-not $addGraphs) {
    $answer = Read-Host '¿Agregar también los grafos de código (kb-grafos)? Hoy solo los tiene Murano V3. [s/N]'
    $addGraphs = $answer.Trim() -match '^(s|si|sí)$'
  }
  if (-not $addGraphs) {
    Done 'kb-grafos no se agregó (para agregarlo después: instalar.ps1 -ConGrafos)'
  } elseif ($Modo -eq 'oauth') {
    & claude mcp add --transport http --scope user kb-grafos "$Url/grafos/mcp"
    if ($LASTEXITCODE -eq 0) { Done "kb-grafos agregado sin token: $Url/grafos/mcp" } else { Fail 'claude mcp add no pudo agregar el servidor kb-grafos' }
  } else {
    & claude mcp add --transport http --scope user kb-grafos "$Url/grafos/mcp" --header 'Authorization: Bearer ${KB_TOKEN}'
    if ($LASTEXITCODE -eq 0) { Done "kb-grafos agregado: $Url/grafos/mcp" } else { Fail 'claude mcp add no pudo agregar el servidor kb-grafos' }
  }
}

Step 'Plugin kb (skills /kb:...)'
$listed = (& claude plugin marketplace list 2>&1 | Out-String)
$source = [regex]::Match($listed, "$marketplace\s+Source: Folder \(([^)]+)\)").Groups[1].Value
if ($source -and ($source.TrimEnd('\') -ne $kit.TrimEnd('\'))) {
  Warn "El marketplace $marketplace apuntaba a $($source); pasa a esta carpeta."
  & claude plugin marketplace remove $marketplace *> $null
}
& claude plugin marketplace add "$kit"
if ($LASTEXITCODE -ne 0) { Fail "claude plugin marketplace add no pudo agregar $kit" }
& claude plugin install $plugin --scope user
if ($LASTEXITCODE -ne 0) { Fail "claude plugin install no pudo instalar $plugin" }
& claude plugin update $plugin --scope user *> $null

Step 'Comprobación'
& claude mcp list 2>&1 | Select-String -Pattern '^kb(-grafos)?:' | ForEach-Object { Write-Host "   $_" }
& claude plugin list 2>&1 | Select-String -SimpleMatch -Context 0, 2 $plugin | ForEach-Object { Write-Host "   $_" }

if ($script:problems) {
  Write-Host "`nQuedaron $($script:problems) problema(s): corríjalos y vuelva a ejecutar el instalador." -ForegroundColor Red
  exit 1
}
Write-Host "`nListo. Cierre todas las ventanas de Claude Code, VS Code, PowerShell y cmd, y vuelva a abrirlas: los programas abiertos no ven las variables nuevas." -ForegroundColor Green
if ($Modo -eq 'oauth') {
  Write-Host "Después abra Claude Code, escriba /mcp, elija kb y luego Authenticate: se abre el navegador para entrar con su usuario y su contraseña de la base (y el código, si tiene segundo factor). Se hace una sola vez; Claude Code renueva solo la conexión. Si agregó kb-grafos, haga lo mismo con kb-grafos: es otra conexión."
}
Write-Host "Después, en un repositorio, pruebe /kb:contexto con una tarea. No borre esta carpeta ($kit): Claude Code lee el kit desde aquí."
exit 0

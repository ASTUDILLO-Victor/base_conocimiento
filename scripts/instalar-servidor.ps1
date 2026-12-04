# Instala el servidor de la base de conocimiento como tarea «KB supervisor» (SC-2026-023): arranca con la máquina,
# sin sesión abierta, con una cuenta local propia (kb-servicio) que no puede iniciar sesión, y su supervisor lo vuelve
# a arrancar si se cae. Es lo único que queda en consola: después se reinicia y se le cambian los secretos desde el
# panel (Sistema → Servidor). Se puede repetir: rehace lo que falta y renueva la contraseña al azar de la cuenta.
# Uso, en PowerShell como administrador, desde la carpeta de kb-mcp (C:\kb\kb-mcp en el servidor):
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\instalar-servidor.ps1 -Comprobar [-Config C:\kb\config]
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\instalar-servidor.ps1 [-Config C:\kb\config] [-SinArrancar]
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\instalar-servidor.ps1 -Desinstalar
# -Comprobar: solo revisa los requisitos; no pide secretos, no crea la cuenta ni registra nada.
# -SinArrancar: deja la tarea registrada sin arrancarla (arranca sola con el próximo reinicio de la máquina).
# -Desinstalar: detiene y borra la tarea; la cuenta, las carpetas y los secretos quedan.
# El código, el vault y la configuración van fuera de los perfiles de usuario (C:\Users\...): la cuenta del supervisor
# no entra a la carpeta de otra persona, y el script se niega si alguno está ahí.
param(
  [switch]$Comprobar,
  [string]$Config = 'C:\kb\config',
  [string]$Cuenta = 'kb-servicio',
  [switch]$SinArrancar,
  [switch]$Desinstalar
)

[Console]::OutputEncoding = [Text.Encoding]::UTF8
$ErrorActionPreference = 'Stop'
$tarea = 'KB supervisor'
$tareaVieja = 'KB servidor al iniciar sesion'
$kbMcp = Split-Path -Parent $PSScriptRoot
$Config = [IO.Path]::GetFullPath($Config)
$configFile = Join-Path $Config 'kb.config.json'
$secretsFile = Join-Path $Config 'secretos-servidor.json'
$entropy = 'kb-mcp-supervisor'
$administrador = "$env:USERDOMAIN\$env:USERNAME"
$script:problems = 0

function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Done($text) { Write-Host "   OK      $text" -ForegroundColor Green }
function Warn($text) { Write-Host "   AVISO   $text" -ForegroundColor Yellow }
function Fail($text) { Write-Host "   ERROR   $text" -ForegroundColor Red; $script:problems++ }

# Una ruta dentro de un perfil (C:\Users\...): la cuenta del supervisor no la puede leer.
function InProfile($path) { $path -and ([IO.Path]::GetFullPath($path)).StartsWith("$env:SystemDrive\Users\", [StringComparison]::OrdinalIgnoreCase) }

function IsAdmin { ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator) }

# La configuración del servidor, o $null si no se puede leer.
function ReadConfig {
  if (-not (Test-Path $configFile)) { return $null }
  try { return Get-Content -Raw -Path $configFile -Encoding UTF8 | ConvertFrom-Json } catch { return $null }
}

# Una ruta de kb.config.json, absoluta o relativa a la carpeta de configuración.
function ConfigPath($value) {
  if (-not $value) { return $null }
  if ([IO.Path]::IsPathRooted($value)) { return [IO.Path]::GetFullPath($value) }
  return [IO.Path]::GetFullPath((Join-Path $Config $value))
}

# La carpeta de los espejos del constructor: la de grafos\config.json, o la de siempre.
function MirrorsFolder {
  $file = Join-Path $Config 'grafos\config.json'
  if (Test-Path $file) {
    try {
      $graphs = Get-Content -Raw -Path $file -Encoding UTF8 | ConvertFrom-Json
      if ($graphs.constructor.espejos) { return [IO.Path]::GetFullPath($graphs.constructor.espejos) }
    } catch {}
  }
  return 'C:\kb-grafos\espejos'
}

# Lo que se necesita para instalar y para que el servidor corra con otra cuenta. Devuelve $true si no falta nada.
function CheckRequirements {
  $script:problems = 0
  Step 'Requisitos'
  if (IsAdmin) { Done 'PowerShell corre como administrador' } else { Fail 'PowerShell no corre como administrador: ábralo con «Ejecutar como administrador».' }

  $node = Get-Command node -ErrorAction SilentlyContinue
  if (-not $node) { Fail 'No se encontró Node.js: instale la versión 24 o posterior desde https://nodejs.org, para todos los usuarios.' }
  else {
    $version = (& node -p 'process.versions.node').Trim()
    if ([int]($version.Split('.')[0]) -lt 24) { Fail "Node $version es anterior a la 24, la que pide kb-mcp." }
    elseif (InProfile $node.Source) { Fail "Node $version está en un perfil ($($node.Source)): la cuenta $Cuenta no lo ve. Instálelo para todos los usuarios." }
    else { Done "Node $version ($($node.Source))" }
  }
  $gits = @(Get-Command git -All -ErrorAction SilentlyContinue)
  $git = $gits | Where-Object { -not (InProfile $_.Source) } | Select-Object -First 1
  if ($git) { Done "$((& $git.Source --version).Trim()) ($($git.Source))" }
  else { Fail 'No hay un git para todos los usuarios: instálelo con winget install --id Git.Git -e --scope machine' }

  if (-not (Test-Path (Join-Path $kbMcp 'src\cli\kb.ts'))) { Fail "$kbMcp no es la carpeta de kb-mcp (falta src\cli\kb.ts)." }
  elseif (InProfile $kbMcp) { Fail "kb-mcp está en un perfil ($kbMcp): muévalo a una carpeta como C:\kb\kb-mcp (guía 1) y corra el script desde ahí." }
  else { Done "kb-mcp en $kbMcp" }

  $settings = ReadConfig
  if (InProfile $Config) { Fail "La configuración está en un perfil ($Config): muévala a una carpeta como C:\kb\config e indíquela con -Config." }
  elseif (-not $settings) { Fail "No se pudo leer ${configFile}: indique la carpeta de configuración con -Config." }
  else {
    Done "Configuración en $Config"
    $vault = ConfigPath $settings.vaultDir
    if (-not $vault) { Fail "kb.config.json no dice vaultDir." }
    elseif (InProfile $vault) { Fail "El vault está en un perfil ($vault): muévalo a una carpeta como C:\kb\vault y corrija vaultDir." }
    elseif (-not (Test-Path (Join-Path $vault '.git'))) { Fail "$vault no es el vault (no es un repositorio git)." }
    else { Done "Vault en $vault" }
    foreach ($tls in @($settings.tls.certFile, $settings.tls.keyFile)) {
      $file = ConfigPath $tls
      if ($file -and (InProfile $file)) { Fail "El certificado está en un perfil ($file): cópielo junto a la configuración y corrija tls en kb.config.json." }
    }
    if ($settings.auth.database) { Done 'Las cuentas están en MySQL: el script pide la contraseña de la base' }
  }
  $mirrors = MirrorsFolder
  if (InProfile $mirrors) { Fail "La carpeta de los espejos está en un perfil ($mirrors): use una corta fuera, como C:\kb-grafos\espejos." }
  else { Done "Espejos del constructor en $mirrors" }
  $graphify = Get-Command graphify -All -ErrorAction SilentlyContinue | Where-Object { -not (InProfile $_.Source) } | Select-Object -First 1
  if (-not $graphify) { Warn 'graphify no está para todos los usuarios: el servidor arranca, pero su constructor no, hasta que grafos\config.json nombre un graphify.exe fuera de los perfiles (guía 1).' }

  if (Get-LocalUser -Name $Cuenta -ErrorAction SilentlyContinue) { Done "La cuenta $Cuenta ya existe" } else { Warn "La cuenta $Cuenta todavía no existe: la crea la instalación" }
  if (Get-ScheduledTask -TaskName $tareaVieja -ErrorAction SilentlyContinue) { Warn "La tarea vieja «$tareaVieja» se quita: el supervisor la reemplaza" }
  return ($script:problems -eq 0)
}

# Una contraseña al azar para la cuenta, que nadie ve: la usa solo el registro de la tarea.
function RandomPassword {
  $bytes = New-Object byte[] 30
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  return [Convert]::ToBase64String($bytes) + 'a1!'
}

function PlainText([Security.SecureString]$secure) {
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

# Corre PowerShell como la cuenta del supervisor, con su perfil, y le pasa `lines` por la entrada estándar: los secretos
# nunca van a un archivo ni a la línea de comandos. Devuelve lo que escribió, o $null si no pudo correr.
function RunAsAccount([string]$command, [string]$password, [string[]]$lines) {
  try {
    $start = New-Object Diagnostics.ProcessStartInfo
    $start.FileName = (Get-Command powershell.exe).Source
    $start.Arguments = "-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command `"$command`""
    $start.UserName = $Cuenta
    $start.Domain = $env:COMPUTERNAME
    $start.Password = ConvertTo-SecureString $password -AsPlainText -Force
    $start.LoadUserProfile = $true
    $start.UseShellExecute = $false
    $start.WorkingDirectory = $kbMcp
    $start.RedirectStandardInput = $true
    $start.RedirectStandardOutput = $true
    $start.RedirectStandardError = $true
    $process = [Diagnostics.Process]::Start($start)
    foreach ($line in $lines) { $process.StandardInput.WriteLine($line) }
    $process.StandardInput.Close()
    $out = $process.StandardOutput.ReadToEnd()
    $process.WaitForExit()
    if ($process.ExitCode -ne 0) { return $null }
    return $out
  } catch { return $null }
}

# Agrega un derecho de la política local (secedit) a la cuenta, si no lo tiene.
function GrantRight([string]$right, [string]$sid) {
  $work = Join-Path $env:TEMP "kb-supervisor-$([guid]::NewGuid())"
  New-Item -ItemType Directory $work | Out-Null
  try {
    & secedit /export /cfg "$work\actual.inf" /areas USER_RIGHTS | Out-Null
    $line = Select-String -Path "$work\actual.inf" -Pattern "^$right\s*=" | Select-Object -First 1
    if ($line -and $line.Line -match [regex]::Escape("*$sid")) { return }
    $value = if ($line) { "$($line.Line.Split('=', 2)[1].Trim()),*$sid" } else { "*$sid" }
    $inf = "[Unicode]`r`nUnicode=yes`r`n[Version]`r`nsignature=`"`$CHICAGO`$`"`r`nRevision=1`r`n[Privilege Rights]`r`n$right = $value`r`n"
    Set-Content -Path "$work\nuevo.inf" -Value $inf -Encoding Unicode
    & secedit /configure /db "$work\derechos.sdb" /cfg "$work\nuevo.inf" /areas USER_RIGHTS | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "secedit no pudo otorgar $right" }
  } finally {
    Remove-Item -Recurse -Force $work
  }
}

function Grant([string[]]$arguments) {
  & icacls @arguments | Out-Null
  if ($LASTEXITCODE -ne 0) { Fail "icacls no pudo dar los permisos de $($arguments[0])"; exit 1 }
}

# Sella un secreto con DPAPI para la máquina: lo que el supervisor vuelve a sellar para su cuenta la primera vez que lo lee.
function SealForMachine([string]$plain) {
  Add-Type -AssemblyName System.Security
  $bytes = [Security.Cryptography.ProtectedData]::Protect([Text.Encoding]::UTF8.GetBytes($plain), [Text.Encoding]::UTF8.GetBytes($entropy), [Security.Cryptography.DataProtectionScope]::LocalMachine)
  return [Convert]::ToBase64String($bytes)
}

if ($Desinstalar) {
  Step "Desinstalar «$tarea»"
  if (-not (IsAdmin)) { Fail 'Abra PowerShell como administrador.'; exit 1 }
  if (Get-ScheduledTask -TaskName $tarea -ErrorAction SilentlyContinue) {
    Stop-ScheduledTask -TaskName $tarea
    Unregister-ScheduledTask -TaskName $tarea -Confirm:$false
    Done "Tarea borrada: el servidor ya no arranca con la máquina. La cuenta $Cuenta, las carpetas y los secretos quedan."
  } else { Done 'La tarea no estaba registrada' }
  exit 0
}

$ready = CheckRequirements
if ($Comprobar) {
  if ($ready) { Write-Host "`nListo para instalar: corra el script sin -Comprobar." -ForegroundColor Green; exit 0 }
  Write-Host "`nFaltan requisitos: corríjalos y vuelva a comprobar." -ForegroundColor Red
  exit 1
}
if (-not $ready) { Write-Host "`nFaltan requisitos: corríjalos antes de instalar." -ForegroundColor Red; exit 1 }
$settings = ReadConfig
$vault = ConfigPath $settings.vaultDir
$mirrors = MirrorsFolder
$port = if ($settings.port) { [int]$settings.port } else { 8787 }

Step "Cuenta local $Cuenta"
$password = RandomPassword
$securePassword = ConvertTo-SecureString $password -AsPlainText -Force
$user = Get-LocalUser -Name $Cuenta -ErrorAction SilentlyContinue
if ($user) {
  Set-LocalUser -Name $Cuenta -Password $securePassword
  Done 'La cuenta ya existía: contraseña nueva al azar, que nadie ve'
} else {
  $user = New-LocalUser -Name $Cuenta -Password $securePassword -PasswordNeverExpires -UserMayNotChangePassword -AccountNeverExpires `
    -Description 'Supervisor del servidor de la base de conocimiento (tarea KB supervisor)'
  Done 'Cuenta creada, con una contraseña al azar que nadie ve'
}
if (-not (Get-LocalGroupMember -SID 'S-1-5-32-545' -Member $Cuenta -ErrorAction SilentlyContinue)) { Add-LocalGroupMember -SID 'S-1-5-32-545' -Member $Cuenta }
$hidden = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon\SpecialAccounts\UserList'
New-Item -Path $hidden -Force | Out-Null
New-ItemProperty -Path $hidden -Name $Cuenta -Value 0 -PropertyType DWord -Force | Out-Null
GrantRight 'SeBatchLogonRight' $user.SID.Value
Done 'Derecho «Iniciar sesión como proceso por lotes»; oculta en la pantalla de inicio'

Step 'Carpetas y permisos'
New-Item -ItemType Directory -Force $mirrors | Out-Null
# El código, solo lectura; la configuración y el vault, solo para la cuenta, los administradores y quien instala (que
# los sigue abriendo con Obsidian); los espejos, para la cuenta.
Grant @($kbMcp, '/grant', "$($Cuenta):(OI)(CI)RX", '/T')
foreach ($folder in @($Config, $vault)) {
  Grant @($folder, '/inheritance:r', '/grant:r', '*S-1-5-32-544:(OI)(CI)F', '*S-1-5-18:(OI)(CI)F', "$($Cuenta):(OI)(CI)M", "$($administrador):(OI)(CI)M")
}
Grant @($mirrors, '/grant', "$($Cuenta):(OI)(CI)M")
Done "$Config y $vault solo para $Cuenta, los administradores y $administrador; $kbMcp con lectura; $mirrors con escritura"
# git no trabaja en un repositorio de otro dueño si no se lo declara seguro.
$safe = @(& git config --system --get-all safe.directory 2>$null)
foreach ($repo in @($vault, $kbMcp)) {
  $slashes = $repo.Replace('\', '/')
  if ($safe -notcontains $slashes) { & git config --system --add safe.directory $slashes }
}
Done 'git declara seguros el vault y el código para la cuenta'

Step 'Secretos de arranque'
$values = [ordered]@{}
if ($settings.auth.database) {
  $db = PlainText (Read-Host 'Contraseña del usuario de MySQL de las cuentas (no se muestra)' -AsSecureString)
  if (-not $db.Trim()) { Fail 'Falta la contraseña de la base de cuentas.'; exit 1 }
  $values['db'] = $db
}
$backup = PlainText (Read-Host 'Clave del respaldo (no se muestra; Enter si todavía no tiene)' -AsSecureString)
if ($backup.Trim()) { $values['respaldo'] = $backup }
if ($values.Count -eq 0) {
  Warn 'Sin secretos: el servidor arranca sin ellos (se cargan después en Sistema → Servidor).'
} else {
  # Primero, sellados por la propia cuenta (solo ella los abre); si no se puede correr como ella, sellados para la
  # máquina, y el supervisor los vuelve a sellar para su cuenta la primera vez que arranca.
  $lines = foreach ($name in $values.Keys) { [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($values[$name])) }
  $seal = 'Add-Type -AssemblyName System.Security; $e = [Text.Encoding]::UTF8.GetBytes(''' + $entropy + '''); while (($l = [Console]::In.ReadLine())) { $b = [Security.Cryptography.ProtectedData]::Protect([Convert]::FromBase64String($l), $e, [Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.WriteLine([Convert]::ToBase64String($b)) }'
  $out = RunAsAccount $seal $password $lines
  $sealed = @()
  if ($out) { $sealed = @($out.Trim().Split("`n") | ForEach-Object { $_.Trim() } | Where-Object { $_ }) }
  $scope = 'usuario'
  if ($sealed.Count -ne $values.Count) {
    $scope = 'maquina'
    $sealed = @(foreach ($name in $values.Keys) { SealForMachine $values[$name] })
    Warn 'No se pudo correr como la cuenta: sellados para la máquina; el supervisor los sella para su cuenta al arrancar.'
  }
  $stored = [ordered]@{ version = 1; alcance = $scope; valores = [ordered]@{} }
  $index = 0
  foreach ($name in $values.Keys) { $stored.valores[$name] = $sealed[$index]; $index++ }
  [IO.File]::WriteAllText($secretsFile, ($stored | ConvertTo-Json -Depth 4), (New-Object Text.UTF8Encoding $false))
  $values = $null; $db = $null; $backup = $null; $lines = $null
  Done "Guardados en $secretsFile, sellados con DPAPI ($scope); los valores no se muestran ni quedan en claro"
}
# Recién ahora, sin inicio de sesión: ni en la consola ni por escritorio remoto (sellar como ella lo necesitaba).
GrantRight 'SeDenyInteractiveLogonRight' $user.SID.Value
GrantRight 'SeDenyRemoteInteractiveLogonRight' $user.SID.Value
Done "La cuenta $Cuenta no puede iniciar sesión, ni en la consola ni por escritorio remoto"

Step "Tarea programada «$tarea»"
if (Get-ScheduledTask -TaskName $tareaVieja -ErrorAction SilentlyContinue) {
  Unregister-ScheduledTask -TaskName $tareaVieja -Confirm:$false
  Done "Quitada la tarea vieja «$tareaVieja»"
}
$nodeExe = (Get-Command node).Source
$accion = New-ScheduledTaskAction -Execute $nodeExe -WorkingDirectory $kbMcp -Argument "`"$kbMcp\src\cli\kb.ts`" supervisor --config `"$Config`""
$disparador = New-ScheduledTaskTrigger -AtStartup
$ajustes = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) `
  -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -StartWhenAvailable `
  -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -DontStopOnIdleEnd
if (Get-ScheduledTask -TaskName $tarea -ErrorAction SilentlyContinue) {
  Stop-ScheduledTask -TaskName $tarea
  Unregister-ScheduledTask -TaskName $tarea -Confirm:$false
}
Register-ScheduledTask -TaskName $tarea -Action $accion -Trigger $disparador -Settings $ajustes `
  -User "$env:COMPUTERNAME\$Cuenta" -Password $password -RunLevel Limited | Out-Null
$password = $null
Done "Registrada: al iniciar el sistema, como $Cuenta, con su registro en $(Join-Path $Config 'servidor.log')"

if ($SinArrancar) {
  Write-Host "`nListo: arranca sola con el próximo reinicio, o ahora con Start-ScheduledTask -TaskName '$tarea'." -ForegroundColor Green
  exit 0
}
Step 'Arrancar'
if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
  Fail "El puerto $port ya está en uso: cierre el servidor que corre en una ventana (Ctrl+C) y arranque la tarea con Start-ScheduledTask -TaskName '$tarea'."
  exit 1
}
Start-ScheduledTask -TaskName $tarea
$deadline = (Get-Date).AddMinutes(3)
$up = $false
while ((Get-Date) -lt $deadline -and -not $up) {
  Start-Sleep -Seconds 5
  $up = [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}
if ($up) { Done "El servidor escucha en el puerto $port; el panel lo muestra en Sistema → Servidor." }
else { Warn "El servidor no escucha todavía en el puerto ${port}: mire $(Join-Path $Config 'servidor.log')." }
Write-Host "`nPara detenerlo: Stop-ScheduledTask -TaskName '$tarea'. Para reiniciarlo: Sistema → Servidor → Reiniciar, en el panel." -ForegroundColor Green

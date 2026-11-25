# Instala el constructor de grafos (SC-2026-007) en la máquina del servidor de la base: una cuenta local propia
# (kb-constructor), graphify fijado en una versión, la carpeta de los espejos con permisos solo para esa cuenta y los
# administradores, sus credenciales como variables de entorno de esa cuenta y la tarea programada «KB constructor»,
# que arranca con el sistema sin sesión abierta. Se puede repetir: rehace lo que falta y cambia la versión de graphify.
# Uso, en PowerShell como administrador, desde la carpeta de kb-mcp (C:\kb\kb-mcp en el servidor):
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\instalar-constructor.ps1 -Comprobar
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\instalar-constructor.ps1 [-Graphify 0.9.57]
#     [-Espejos C:\kb-grafos\espejos] [-Servidor https://kb-murano.viamatica.com:8787] [-SinPrueba]
# -Comprobar: solo revisa los requisitos y los muestra; no pide credenciales, no crea cuentas ni registra nada.
# -SinPrueba: no corre el primer ciclo (kb constructor --una-vez) antes de arrancar la tarea.
param(
  [switch]$Comprobar,
  [string]$Graphify = '0.9.57',
  [string]$Espejos = 'C:\kb-grafos\espejos',
  [string]$Servidor = 'https://kb-murano.viamatica.com:8787',
  [switch]$SinPrueba
)

[Console]::OutputEncoding = [Text.Encoding]::UTF8
$ErrorActionPreference = 'Stop'
$cuenta = 'kb-constructor'
$tarea = 'KB constructor'
$kbMcp = Split-Path -Parent $PSScriptRoot
$Espejos = [IO.Path]::GetFullPath($Espejos)
$raiz = Split-Path -Parent $Espejos
$graphifyDir = Join-Path $raiz 'graphify'
$graphifyExe = Join-Path $graphifyDir 'bin\graphify.exe'
$registro = Join-Path $raiz 'constructor.log'
$minimoLibreGB = 20
$tokenFormat = '^kb_[A-Za-z0-9_-]{43}$'
$script:problems = 0

function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Done($text) { Write-Host "   OK      $text" -ForegroundColor Green }
function Warn($text) { Write-Host "   AVISO   $text" -ForegroundColor Yellow }
function Fail($text) { Write-Host "   ERROR   $text" -ForegroundColor Red; $script:problems++ }

# Una ruta dentro de un perfil (C:\Users\...): otra cuenta no la puede leer.
function InProfile($path) { $path -and ([IO.Path]::GetFullPath($path)).StartsWith("$env:SystemDrive\Users\", [StringComparison]::OrdinalIgnoreCase) }

# La versión que dice un graphify, o $null si no corre.
function GraphifyVersion($program) {
  try {
    $out = (& $program --version 2>&1 | Out-String).Trim()
    if ($out -match '(\d+\.\d+\.\d+)') { return $Matches[1] }
  } catch {}
  return $null
}

# Lo que se necesita para instalar y para que el constructor corra. Devuelve $true si no falta nada.
function CheckRequirements {
  $script:problems = 0
  Step 'Requisitos'
  $node = Get-Command node -ErrorAction SilentlyContinue
  if (-not $node) {
    Fail 'No se encontró Node.js: instale la versión 24 o posterior desde https://nodejs.org.'
  } else {
    $version = (& node -p 'process.versions.node').Trim()
    if ([int]($version.Split('.')[0]) -lt 24) { Fail "Node $version es anterior a la 24, la que pide kb-mcp." }
    elseif (InProfile $node.Source) { Fail "Node $version está en un perfil ($($node.Source)): la cuenta $cuenta no lo ve. Instálelo para todos los usuarios." }
    else { Done "Node $version ($($node.Source))" }
  }
  # Cualquiera de los del PATH que esté fuera de un perfil: el de la máquina es el que ve la cuenta.
  $gits = @(Get-Command git -All -ErrorAction SilentlyContinue)
  $git = $gits | Where-Object { -not (InProfile $_.Source) } | Select-Object -First 1
  if ($git) { Done "$((& $git.Source --version).Trim()) ($($git.Source))" }
  elseif ($gits.Count) {
    Fail "git está solo en un perfil ($($gits[0].Source)): la cuenta $cuenta no lo ve. Instálelo para todos los usuarios: winget install --id Git.Git -e --scope machine"
  } else { Fail 'No se encontró git: instálelo para todos los usuarios con winget install --id Git.Git -e --scope machine' }
  $uv = Get-Command uv -ErrorAction SilentlyContinue
  if (-not $uv) { Fail 'No se encontró uv, que instala graphify: https://docs.astral.sh/uv/.' }
  else { Done "$((& uv --version).Trim())" }

  $installed = if (Test-Path $graphifyExe) { GraphifyVersion $graphifyExe } else { $null }
  if ($installed -eq $Graphify) { Done "graphify $installed en $graphifyExe" }
  elseif ($installed) { Warn "graphify $installed en $graphifyExe; la instalación lo cambia por la $Graphify (y el constructor reconstruye todo de cero)" }
  else {
    $own = if (Get-Command graphify -ErrorAction SilentlyContinue) { GraphifyVersion 'graphify' } else { $null }
    $seen = if ($own) { "; el de esta sesión es la $own" } else { '' }
    Warn "graphify todavía no está en $graphifyExe; la instalación pone la $Graphify$seen"
  }

  if (-not (Test-Path (Join-Path $kbMcp 'src\cli\kb.ts'))) { Fail "$kbMcp no es la carpeta de kb-mcp (falta src\cli\kb.ts)." }
  elseif (InProfile $kbMcp) { Warn "kb-mcp está en un perfil ($kbMcp): la cuenta $cuenta no lo puede leer. Instálelo fuera, como C:\kb\kb-mcp (Guía 1)." }
  else { Done "kb-mcp en $kbMcp" }

  if ($Espejos.Length -gt 40) { Warn "La carpeta de los espejos tiene $($Espejos.Length) caracteres: graphify falla con rutas de más de 260, use una corta como C:\kb-grafos\espejos." }
  $drive = [IO.DriveInfo]::new([IO.Path]::GetPathRoot($Espejos))
  $free = [math]::Round($drive.AvailableFreeSpace / 1GB, 1)
  if ($free -lt $minimoLibreGB) { Fail "La unidad $($drive.Name) tiene $free GB libres; los espejos necesitan al menos $minimoLibreGB GB." }
  else { Done "$free GB libres en $($drive.Name) para $Espejos" }

  $long = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem' -Name LongPathsEnabled -ErrorAction SilentlyContinue).LongPathsEnabled
  if ($long -eq 1) { Done 'Rutas largas de Windows habilitadas (LongPathsEnabled = 1)' }
  else { Warn 'Rutas largas de Windows deshabilitadas (LongPathsEnabled = 0): por eso los espejos van en una ruta corta. Este script no lo cambia.' }

  & node -e "fetch(process.argv[1] + '/healthz', { signal: AbortSignal.timeout(8000) }).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(2))" ($Servidor.TrimEnd('/'))
  if ($LASTEXITCODE -eq 0) { Done "El servidor responde en $Servidor" }
  else { Warn "El servidor no responde en $Servidor/healthz: levántelo antes de instalar, o indique otro con -Servidor." }

  $admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
  if ($admin) { Done 'PowerShell corre como administrador' } else { Warn 'PowerShell no corre como administrador: la instalación lo necesita.' }
  if (Get-LocalUser -Name $cuenta -ErrorAction SilentlyContinue) { Done "La cuenta $cuenta ya existe" } else { Warn "La cuenta $cuenta todavía no existe" }
  if (Get-ScheduledTask -TaskName $tarea -ErrorAction SilentlyContinue) { Done "La tarea «$tarea» ya está registrada" } else { Warn "La tarea «$tarea» todavía no está registrada" }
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

# Corre un comando de PowerShell como la cuenta del constructor, con su perfil, y le pasa `lines` por la entrada
# estándar: así los secretos nunca van a un archivo ni a la línea de comandos. Muestra su salida a medida que llega.
function RunAsBuilder([string]$command, [string]$password, [string[]]$lines = @()) {
  $start = New-Object Diagnostics.ProcessStartInfo
  $start.FileName = (Get-Command powershell.exe).Source
  $start.Arguments = "-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command `"$command`""
  $start.UserName = $cuenta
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
  $errors = $process.StandardError.ReadToEndAsync()
  while (-not $process.StandardOutput.EndOfStream) { Write-Host "   | $($process.StandardOutput.ReadLine())" }
  $process.WaitForExit()
  $rest = $errors.Result.Trim()
  if ($rest) { $rest.Split("`n") | ForEach-Object { Write-Host "   | $($_.TrimEnd())" } }
  return $process.ExitCode
}

# Otorga a la cuenta el derecho «Iniciar sesión como proceso por lotes», que pide una tarea sin sesión abierta.
function GrantBatchLogon($sid) {
  $work = Join-Path $env:TEMP "kb-constructor-$([guid]::NewGuid())"
  New-Item -ItemType Directory $work | Out-Null
  try {
    & secedit /export /cfg "$work\actual.inf" /areas USER_RIGHTS | Out-Null
    $line = Select-String -Path "$work\actual.inf" -Pattern '^SeBatchLogonRight\s*=' | Select-Object -First 1
    if ($line -and $line.Line -match [regex]::Escape("*$sid")) { return }
    $value = if ($line) { "$($line.Line.Split('=', 2)[1].Trim()),*$sid" } else { "*$sid" }
    $inf = "[Unicode]`r`nUnicode=yes`r`n[Version]`r`nsignature=`"`$CHICAGO`$`"`r`nRevision=1`r`n[Privilege Rights]`r`nSeBatchLogonRight = $value`r`n"
    Set-Content -Path "$work\nuevo.inf" -Value $inf -Encoding Unicode
    & secedit /configure /db "$work\derechos.sdb" /cfg "$work\nuevo.inf" /areas USER_RIGHTS | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'secedit no pudo otorgar el derecho' }
  } finally {
    Remove-Item -Recurse -Force $work
  }
}

$ready = CheckRequirements
if ($Comprobar) {
  if ($ready) { Write-Host "`nListo para instalar: corra el script sin -Comprobar, como administrador." -ForegroundColor Green; exit 0 }
  Write-Host "`nFaltan requisitos: corríjalos y vuelva a comprobar." -ForegroundColor Red
  exit 1
}
if (-not $ready) { Write-Host "`nFaltan requisitos: corríjalos antes de instalar." -ForegroundColor Red; exit 1 }
if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Fail 'Abra PowerShell como administrador y vuelva a ejecutar el script.'
  exit 1
}
if (InProfile $kbMcp) { Fail "kb-mcp está en un perfil ($kbMcp): muévalo a una carpeta como C:\kb\kb-mcp y corra el script desde ahí."; exit 1 }

Step "graphify $Graphify"
if ((GraphifyVersion $graphifyExe) -ne $Graphify) {
  # Todo de uv en la carpeta del constructor: el graphify de un usuario vive en su perfil, que la cuenta no ve.
  $env:UV_TOOL_DIR = Join-Path $graphifyDir 'herramientas'
  $env:UV_TOOL_BIN_DIR = Join-Path $graphifyDir 'bin'
  $env:UV_PYTHON_INSTALL_DIR = Join-Path $graphifyDir 'python'
  & uv tool install --force "graphifyy==$Graphify"
  if ($LASTEXITCODE -ne 0) { Fail "uv no pudo instalar graphifyy==$Graphify"; exit 1 }
}
$version = GraphifyVersion $graphifyExe
if ($version -ne $Graphify) { Fail "graphify en $graphifyExe dice $version, no $Graphify"; exit 1 }
Done "graphify $version en $graphifyExe"

Step "Cuenta local $cuenta"
$password = RandomPassword
$securePassword = ConvertTo-SecureString $password -AsPlainText -Force
$user = Get-LocalUser -Name $cuenta -ErrorAction SilentlyContinue
if ($user) {
  Set-LocalUser -Name $cuenta -Password $securePassword
  Done "La cuenta ya existía: contraseña nueva al azar, que nadie ve"
} else {
  $user = New-LocalUser -Name $cuenta -Password $securePassword -PasswordNeverExpires -UserMayNotChangePassword -AccountNeverExpires `
    -Description 'Constructor de grafos de la base de conocimiento (tarea KB constructor)'
  Done 'Cuenta creada, con una contraseña al azar que nadie ve'
}
# Del grupo Usuarios (para iniciar con su perfil), oculta en la pantalla de inicio de sesión.
if (-not (Get-LocalGroupMember -SID 'S-1-5-32-545' -Member $cuenta -ErrorAction SilentlyContinue)) { Add-LocalGroupMember -SID 'S-1-5-32-545' -Member $cuenta }
$hidden = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon\SpecialAccounts\UserList'
New-Item -Path $hidden -Force | Out-Null
New-ItemProperty -Path $hidden -Name $cuenta -Value 0 -PropertyType DWord -Force | Out-Null
GrantBatchLogon $user.SID.Value
Done 'Derecho «Iniciar sesión como proceso por lotes»'

Step 'Carpetas y permisos'
New-Item -ItemType Directory -Force $Espejos | Out-Null
function Grant([string[]]$arguments) {
  & icacls @arguments | Out-Null
  if ($LASTEXITCODE -ne 0) { Fail "icacls no pudo dar los permisos de $($arguments[0])"; exit 1 }
}
# La raíz: administradores y sistema, y la cuenta modifica (espejos y registro); graphify, solo lectura para ella.
Grant @($raiz, '/inheritance:r', '/grant:r', '*S-1-5-32-544:(OI)(CI)F', '*S-1-5-18:(OI)(CI)F', "$($cuenta):(OI)(CI)M")
Grant @($graphifyDir, '/inheritance:r', '/grant:r', '*S-1-5-32-544:(OI)(CI)F', '*S-1-5-18:(OI)(CI)F', "$($cuenta):(OI)(CI)RX", '/T')
Grant @($kbMcp, '/grant', "$($cuenta):(OI)(CI)RX", '/T')
Done "$raiz solo para $cuenta y los administradores; $kbMcp con lectura para $cuenta"

Step 'Credenciales del constructor'
$kbToken = PlainText (Read-Host 'Token kb_ de la cuenta de servicio constructor-grafos (no se muestra)' -AsSecureString)
if ($kbToken.Trim() -notmatch $tokenFormat) { Fail 'Eso no parece un token de la base (kb_ seguido de 43 caracteres).'; exit 1 }
$gitlabToken = PlainText (Read-Host 'Deploy token de GitLab con read_repository (no se muestra)' -AsSecureString)
if (-not $gitlabToken.Trim()) { Fail 'Falta el deploy token de GitLab.'; exit 1 }
$gitlabUser = (Read-Host 'Usuario del deploy token (gitlab+deploy-token-…)').Trim()
if (-not $gitlabUser) { Warn 'Sin usuario: git usa kb-constructor, que GitLab acepta con un token de proyecto o de grupo pero no con un deploy token.' }
$values = [ordered]@{
  KB_URL = $Servidor.TrimEnd('/')
  KB_TOKEN = $kbToken.Trim()
  KB_GITLAB_TOKEN = $gitlabToken.Trim()
  KB_GITLAB_USUARIO = $gitlabUser
  KB_GRAPHIFY = $graphifyExe
  KB_ESPEJOS = $Espejos
}
$lines = foreach ($name in $values.Keys) { $name; $values[$name] }
$save = '$n = [Console]::In.ReadLine(); while ($n) { $v = [Console]::In.ReadLine(); [Environment]::SetEnvironmentVariable($n, $v, ''User''); Write-Output (''guardada '' + $n); $n = [Console]::In.ReadLine() }'
if ((RunAsBuilder $save $password $lines) -ne 0) { Fail "No se pudieron guardar las variables de $cuenta"; exit 1 }
$kbToken = $null; $gitlabToken = $null; $lines = $null
Done "Variables de entorno de $cuenta guardadas (los valores no se muestran ni se escriben en archivos)"

Step "Tarea programada «$tarea»"
$launcher = Join-Path $kbMcp 'scripts\constructor-tarea.ps1'
$accion = New-ScheduledTaskAction -Execute 'powershell.exe' -WorkingDirectory $kbMcp `
  -Argument "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$launcher`" -Registro `"$registro`""
$disparador = New-ScheduledTaskTrigger -AtStartup
$ajustes = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) `
  -RestartCount 5 -RestartInterval (New-TimeSpan -Minutes 1) -StartWhenAvailable `
  -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -DontStopOnIdleEnd
if (Get-ScheduledTask -TaskName $tarea -ErrorAction SilentlyContinue) {
  Stop-ScheduledTask -TaskName $tarea
  Unregister-ScheduledTask -TaskName $tarea -Confirm:$false
}
Register-ScheduledTask -TaskName $tarea -Action $accion -Trigger $disparador -Settings $ajustes `
  -User "$env:COMPUTERNAME\$cuenta" -Password $password -RunLevel Limited | Out-Null
Done "Registrada: al iniciar el sistema, como $cuenta, con su salida en $registro"

if (-not $SinPrueba) {
  Step 'Prueba: un ciclo del constructor (kb constructor --una-vez)'
  Write-Host '   La primera vez construye cada repositorio de cero: puede tardar varios minutos por repositorio.'
  # Las variables se leen de la cuenta: el proceso hereda las de esta sesión de administrador.
  $names = ($values.Keys | ForEach-Object { "'$_'" }) -join ','
  $loadVars = "$names | ForEach-Object { Set-Item ('env:' + `$_) ([Environment]::GetEnvironmentVariable(`$_, 'User')) }"
  $code = RunAsBuilder "$loadVars; & node src\cli\kb.ts constructor --una-vez" $password
  if ($code -ne 0) { Warn 'El ciclo terminó con errores: revise los repositorios marcados arriba (rama, perfil o credencial de GitLab).' }
  else { Done 'El ciclo terminó sin errores' }
}
$password = $null

Step 'Arrancar'
Start-ScheduledTask -TaskName $tarea
Start-Sleep -Seconds 5
$info = Get-ScheduledTask -TaskName $tarea | Get-ScheduledTaskInfo
Done "«$tarea» corriendo (último resultado: $($info.LastTaskResult)). En el panel, Sistema → Grafos muestra su latido en unos minutos."
Write-Host "`nRegistro: $registro. Para detenerla: Stop-ScheduledTask -TaskName '$tarea'." -ForegroundColor Green

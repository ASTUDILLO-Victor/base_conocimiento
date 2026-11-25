# Lo que corre la tarea programada «KB constructor» (SC-2026-007): rota el registro y arranca el constructor de grafos
# desde la carpeta de kb-mcp. Las credenciales y la carpeta de los espejos llegan como variables de entorno de la cuenta
# kb-constructor (KB_URL, KB_TOKEN, KB_GITLAB_TOKEN, KB_GRAPHIFY, KB_ESPEJOS); este archivo no guarda ninguna.
param(
  [Parameter(Mandatory = $true)][string]$Registro,
  # Pasado este tamaño, el registro actual pasa a <registro>.1 (se conserva uno anterior).
  [int]$MaximoMB = 10
)
$ErrorActionPreference = 'Stop'
$kbMcp = Split-Path -Parent $PSScriptRoot
Set-Location $kbMcp

if ((Test-Path $Registro) -and (Get-Item $Registro).Length -gt ($MaximoMB * 1MB)) {
  Move-Item -Force $Registro "$Registro.1"
}
# Por cmd: la redirección de Windows PowerShell 5.1 escribiría el registro en UTF-16.
& cmd.exe /d /c "node src\cli\kb.ts constructor >> `"$Registro`" 2>&1"
# Si el constructor termina con error, la tarea lo reinicia (hasta 5 veces, cada minuto).
exit $LASTEXITCODE

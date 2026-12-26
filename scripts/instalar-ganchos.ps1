<#
.SYNOPSIS
  Instala los ganchos de git de kb-mcp (SC-2026-047): antes de mover main o de subirlo, corren los tipos, el estilo y
  la revisión de las dependencias (npm run audit).

.DESCRIPTION
  Copia scripts\ganchos\ a la carpeta de ganchos del repositorio (la común: vale también para sus worktrees). Un gancho
  propio con el mismo nombre se guarda antes como <nombre>.anterior. Saltarlos es solo a propósito: con la variable
  KB_SALTAR_GANCHO=1, y se dice en la traza de la spec.

.PARAMETER Repositorio
  La carpeta del repositorio; por omisión, la que contiene esta carpeta scripts.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\instalar-ganchos.ps1
#>
param([string]$Repositorio = (Split-Path -Parent $PSScriptRoot))

$ErrorActionPreference = 'Stop'
$common = (& git -C $Repositorio rev-parse --git-common-dir)
if ($LASTEXITCODE -ne 0 -or -not $common) { throw "$Repositorio no es un repositorio de git" }
$common = $common.Trim()
if (-not [System.IO.Path]::IsPathRooted($common)) { $common = Join-Path $Repositorio $common }
$hooks = Join-Path $common 'hooks'
New-Item -ItemType Directory -Force -Path $hooks | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding $false
foreach ($name in @('kb-comprobar.sh', 'pre-push', 'reference-transaction')) {
  $source = Join-Path $PSScriptRoot "ganchos\$name"
  $target = Join-Path $hooks $name
  # Git for Windows runs the hooks with its own sh: line endings of Unix, without BOM.
  $text = ([System.IO.File]::ReadAllText($source)) -replace "`r`n", "`n"
  if ((Test-Path -LiteralPath $target) -and ([System.IO.File]::ReadAllText($target) -ne $text)) {
    Copy-Item -LiteralPath $target -Destination "$target.anterior" -Force
  }
  [System.IO.File]::WriteAllText($target, $text, $utf8)
}
Write-Host "Ganchos de kb-mcp instalados en $hooks"

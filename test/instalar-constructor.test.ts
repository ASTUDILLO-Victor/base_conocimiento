import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

/**
 * The installer of the graph builder (SC-2026-007): what can be checked without installing anything. Running it
 * (`-Comprobar`, or the installation itself, which creates an account) is a manual criterion of the spec.
 */

const run = promisify(execFile);
const SCRIPTS = new URL('../scripts/', import.meta.url);
const INSTALLER = 'instalar-constructor.ps1';
const LAUNCHER = 'constructor-tarea.ps1';

test('los dos scripts: PowerShell con BOM, que Windows PowerShell 5.1 parsea sin errores', { skip: process.platform !== 'win32' }, async () => {
  for (const name of [INSTALLER, LAUNCHER]) {
    const bytes = await readFile(new URL(name, SCRIPTS));
    assert.deepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf], `${name}: Windows PowerShell 5.1 lee las tildes de un .ps1 solo con BOM`);
    const file = fileURLToPath(new URL(name, SCRIPTS));
    const parse = `$errors = $null; [System.Management.Automation.Language.Parser]::ParseFile($env:KB_SCRIPT, [ref]$null, [ref]$errors) | Out-Null; $errors | ForEach-Object { $_.Message }`;
    const { stdout } = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', parse], {
      env: { ...process.env, KB_SCRIPT: file },
      windowsHide: true,
    });
    assert.equal(stdout.trim(), '', `${name} tiene errores de sintaxis`);
  }
});

test('el instalador pide los secretos sin mostrarlos y nunca los escribe en un archivo; la tarea corre el lanzador como kb-constructor', async () => {
  const script = await readFile(new URL(INSTALLER, SCRIPTS), 'utf8');
  for (const prompt of ['Token kb_ de la cuenta de servicio constructor-grafos', 'Deploy token de GitLab']) {
    assert.match(script, new RegExp(`Read-Host '${prompt}[^']*' -AsSecureString`), `${prompt}: sin eco`);
  }
  for (const secret of ['$kbToken', '$gitlabToken', '$password', '$lines']) {
    for (const writer of ['Set-Content', 'Out-File', 'Add-Content', '>>', 'Write-Host']) {
      const line = script.split('\n').find((text) => text.includes(writer) && text.includes(secret));
      assert.equal(line, undefined, `${secret} no se escribe con ${writer}: ${line}`);
    }
  }
  assert.ok(script.includes('$start.RedirectStandardInput = $true'), 'los valores llegan a la cuenta por la entrada estándar');
  assert.ok(script.includes("SetEnvironmentVariable($n, $v, ''User'')"), 'y la cuenta los guarda como sus variables');
  for (const name of ['KB_URL', 'KB_TOKEN', 'KB_GITLAB_TOKEN', 'KB_GITLAB_USUARIO', 'KB_GRAPHIFY', 'KB_ESPEJOS']) {
    assert.match(script, new RegExp(`^\\s+${name} = `, 'm'), `${name} se guarda`);
  }
  assert.match(script, /\$tokenFormat = '\^kb_\[A-Za-z0-9_-\]\{43\}\$'/, 'el mismo formato de token que el kit');
  assert.ok(script.includes("$tarea = 'KB constructor'") && script.includes("$cuenta = 'kb-constructor'"));
  assert.ok(script.includes("Join-Path $kbMcp 'scripts\\constructor-tarea.ps1'"), 'la tarea corre el lanzador');
  assert.ok(script.includes('-RestartCount 5 -RestartInterval (New-TimeSpan -Minutes 1)'), 'reinicios como la tarea KB servidor de la Guía 1');
  assert.ok(script.includes('-RunLevel Limited'), 'sin privilegios elevados');
  assert.match(script, /if \(\$Comprobar\) \{[\s\S]*?exit [01][\s\S]*?\}\r?\n/, '-Comprobar sale antes de instalar nada');
  // Before that exit there are only checks and function definitions: what changes the machine comes after it.
  const exit = script.indexOf('if ($Comprobar) {');
  for (const change of ['New-LocalUser', 'Set-LocalUser', 'Register-ScheduledTask', 'Read-Host', 'uv tool install', '& icacls', 'GrantBatchLogon $']) {
    assert.ok(script.indexOf(change) > exit, `${change} va después de la salida de -Comprobar`);
  }

  const launcher = await readFile(new URL(LAUNCHER, SCRIPTS), 'utf8');
  assert.ok(launcher.includes('node src\\cli\\kb.ts constructor >>'), 'corre el constructor con su salida al registro');
  assert.ok(launcher.includes('Move-Item -Force $Registro "$Registro.1"'), 'rota el registro');
  assert.ok(launcher.includes('exit $LASTEXITCODE'), 'un error del constructor llega a la tarea, que lo reinicia');
});

# Relevo: qué hacer si quien administra la base de conocimiento no está

> Para el segundo administrador. Actualizado: 2026-11-30 (SC-2026-037). Lo que dice **COMPLETAR** lo
> escribe el administrador titular antes del ensayo; lo que dice **COMPROBAR** se mira en la máquina.
> Este documento vale cuando se ensayó: el segundo administrador lo sigue una vez, sin ayuda, y anota en
> la sección 7 dónde se detuvo. Con eso se corrige.

## 1. Dónde está cada cosa (hoy)

| Qué | Dónde | Nota |
|---|---|---|
| Servidor | La PC de `vastudillo` (**COMPLETAR**: nombre del equipo) | Una sola máquina; se apaga de noche |
| Código | `C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp` | Repositorio git **sin remoto**, rama `main`. `kb version` dice el commit |
| Configuración | `C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor` | `kb.config.json`, `clave.key`, `tls\`, `grafos\`, `auditoria\` |
| Vault | `C:\Users\vastudillo\Desktop\base_conocimiento\BaseConocimiento` | Las notas, con su historial git |
| Cuentas | MySQL `kb_usuarios` en `172.16.1.172`, usuario `kb_app` | Viven fuera de esta PC. La contraseña está en la variable de usuario `KB_DB_PASSWORD`. El esquema es la versión 2 (SC-2026-049): una base de la versión 1 se pasa corriendo `docs/sql/kb_usuarios-v2.sql` sobre ella, antes de arrancar el servidor nuevo |
| Respaldos | `C:\Users\vastudillo\Desktop\base_conocimiento\respaldos` | Los hace el servidor (Sistema → Servidor → Respaldo), a la hora programada ahí (**COMPROBAR**, sección 2). La tarea «KB respaldo» de Windows ya no existe (2026-12-17); los respaldos del 05/11 al 24/11 siguen en `C:\Users\vastudillo\OneDrive\Respaldos-KB` |
| Clave del respaldo | Variable de usuario `KB_RESPALDO_CLAVE` | De 20 caracteres o más. **COMPLETAR**: dónde está la segunda copia, junto con la huella de `descifrar.mjs` (sección 4). Sin la clave, ningún respaldo se abre. Si se cambia, la anterior se guarda mientras haya respaldos hechos con ella |
| Direcciones | MCP `https://kb-murano.viamatica.com:8787/mcp` · panel `http://127.0.0.1:8788/admin` | El panel solo abre en la PC del servidor |

Cuando el servidor pase a correr desde `C:\kb\kb-mcp` (SC-2026-037, criterio 3), se cambian las rutas de
esta tabla y de la sección 3.

## 2. Saber si el servidor anda

1. `curl.exe https://kb-murano.viamatica.com:8787/healthz` responde `"ok":true`. Si además trae avisos
   (`tokens_por_vencer`, `certificado_por_vencer`, `vault_bloqueado`), el panel dice cuáles en Inicio.
2. Qué código corre: en la carpeta del código, `node src\cli\kb.ts version` muestra el commit y si la
   carpeta tiene cambios sin confirmar.
3. El respaldo de hoy: panel → Sistema → Servidor → Respaldo muestra el último, con su resultado, y la
   programación; Inicio avisa si el último falló, si el último correcto tiene más de 26 horas o si falta la
   clave. En la carpeta de respaldos debe haber un `kb-respaldo-AAAAMMDD-HHMM` de hoy con
   `vault.bundle.enc`, `codigo.bundle.enc`, `descifrar.mjs` y `manifiesto.json`. Desde SC-2026-025 no hay
   respaldo sin la clave: uno de antes cuyos archivos no terminan en `.enc` está en claro y **no lleva el
   código**.

## 3. Reiniciarlo

**Con su supervisor instalado** (SC-2026-023, `scripts\instalar-servidor.ps1`; guía 1, «Dejarlo como servicio: el
supervisor»): panel → Sistema → Servidor → **Reiniciar**, con el código del segundo factor. Si no responde ni el panel,
en PowerShell como administrador: `Stop-ScheduledTask -TaskName 'KB supervisor'` y `Start-ScheduledTask -TaskName 'KB
supervisor'`; lo que pasó queda en `servidor.log`, en la carpeta de configuración. La contraseña de la base no hace
falta: la guarda el supervisor, sellada para su cuenta.

**Mientras corra a mano, en una ventana** (como hasta ahora):

1. En la ventana «kb serve», Ctrl+C. Esperar a que diga `apagado`.
2. En una PowerShell nueva, con la sesión de Windows de `vastudillo` (la contraseña de la base sale de su
   variable de usuario):
   ```powershell
   cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
   $env:KB_DB_PASSWORD = [Environment]::GetEnvironmentVariable('KB_DB_PASSWORD', 'User')
   node src\cli\kb.ts serve --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor
   ```
3. Dejar la ventana abierta. Debe anunciar «MCP escuchando» y «Panel de administración». El constructor
   de grafos arranca solo si quedó encendido en Sistema → Grafos.
4. Con otra sesión de Windows la variable no existe: pedir la contraseña de `kb_app` (sección 5).

## 4. Si se pierde la PC: levantar todo en otra máquina

Hace falta Node 24, git, la carpeta del respaldo más nuevo y la clave del respaldo. El código viaja
dentro del respaldo, cifrado; `descifrar.mjs`, que va al lado en claro, lo abre con Node y nada más.

**Antes de ejecutar `descifrar.mjs`, compruebe que es el bueno.** Va en claro y sin firma: quien pudo
escribir en la carpeta de respaldos pudo cambiarlo para llevarse la clave. Su huella se guarda aparte,
junto con la clave en el gestor de contraseñas, y el panel la muestra en Sistema → Servidor → Respaldo:

Huella de `descifrar.mjs` (sha256): `e44428a71516d340fd0134ca36938f0dd7ae619ad6c8db952bc43709a65b92fb`

```powershell
cd <carpeta kb-respaldo-AAAAMMDD-HHMM>
(Get-FileHash descifrar.mjs -Algorithm SHA256).Hash -eq 'e44428a71516d340fd0134ca36938f0dd7ae619ad6c8db952bc43709a65b92fb'
```

Tiene que decir `True`. Si dice `False`, no lo ejecute: use el de otro respaldo cuya huella coincida.
Después:

```powershell
$env:KB_RESPALDO_CLAVE = Read-Host 'Clave del respaldo'
node descifrar.mjs codigo.bundle.enc          # deja codigo.bundle
git clone codigo.bundle C:\kb\kb-mcp
cd C:\kb\kb-mcp
npm ci --omit=dev                             # las dependencias de producción: necesita internet
node src\cli\kb.ts restaurar <carpeta del respaldo> --vault C:\kb\BaseConocimiento --config C:\kb\config
node src\cli\kb.ts validar --config C:\kb\config
```

`restaurar` muestra una tabla esperado/encontrado y termina con `Restauración completa`. Después:

- **Certificado**: `tls\` no viaja en el respaldo. Se pide uno nuevo (sección 5) y se copia a
  `C:\kb\config\tls\`.
- **Cuentas**: siguen en MySQL; se guarda de nuevo `KB_DB_PASSWORD` y se levanta el servidor (sección 3,
  con las rutas nuevas).
- **Credenciales de GitLab del constructor**: no viajan; se cargan otra vez en Sistema → Grafos.
- **Nombre**: `kb-murano.viamatica.com` debe apuntar a la máquina nueva (sección 5).

El detalle de cada paso está en [`03-guia-instalacion-y-pruebas.md`](03-guia-instalacion-y-pruebas.md),
Parte 8, y en la Guía 1, «Migración desde la PC actual».

## 5. A quién pedir qué

| Qué | A quién | Cuándo |
|---|---|---|
| Certificado TLS de `kb-murano.viamatica.com` | **COMPLETAR** (TI) | Vence el 2027-01-28: se pide el 2026-12-29 |
| Registro DNS de `kb-murano.viamatica.com` | **COMPLETAR** (TI) | Pendiente; hoy cada PC lo resuelve con su archivo `hosts` |
| Contraseña de `kb_app` en MySQL | **COMPLETAR** (quien administra la base) | Al reinstalar o con otra sesión de Windows |
| Tokens de GitLab del constructor | **COMPLETAR** | Al vencer; el panel avisa 14 días antes |
| Clave del respaldo | **COMPLETAR** (quién tiene la segunda copia) | Solo para restaurar |

## 6. Qué no tocar

- No subir el código a GitLab ni agregarle un remoto: se decidió el 2026-11-23. La copia del código es
  la del respaldo.
- No borrar ni reemplazar `clave.key`: con ella se pierden los segundos factores de todas las cuentas.
- No restaurar un respaldo sobre el vault en uso: `kb restaurar` solo escribe en carpetas vacías.
- No editar a mano `kb.config.json` con el servidor encendido; un error lo deja sin arrancar. Antes de
  cambiarlo, guardar una copia.
- No pegar tokens, contraseñas ni la clave del respaldo en chats, correos ni archivos.
- No mover ni renombrar las carpetas de la sección 1 sin cambiar `kb.config.json` y la tarea del respaldo.

## 7. Registro del ensayo

| Fecha | Quién | Qué hizo | Dónde se detuvo y qué faltaba en este documento |
|---|---|---|---|
| | | Reiniciar el servidor (sección 3) | |
| | | Restaurar el último respaldo en otra máquina (sección 4) | |

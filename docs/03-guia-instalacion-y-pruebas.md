# Guía paso a paso: instalar la base de conocimiento y conectar Claude Code

Esta guía sirve para tres cosas: **reinstalar todo desde cero** (Parte 1), **conectar el Claude Code
de una persona y hacer pruebas** (Partes 2 a 6) y **usar el panel de administración** (Parte 7). En
esta máquina la Parte 1 ya está hecha.

Rutas usadas en la guía (esta máquina):

| Qué | Ruta |
|---|---|
| Código del servidor (`kb-mcp`) | `C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp` |
| Configuración del servidor (usuarios, auditoría) | `C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor` |
| Vault de Obsidian (la base de conocimiento) | `C:\Users\vastudillo\Desktop\base_conocimiento\BaseConocimiento` |

Todos los comandos se escriben en **PowerShell** (menú Inicio → escribir `PowerShell` → Enter).

---

## Parte 1. Instalación desde cero (solo para reinstalar)

1. Instalar **Node.js 24 o superior** (nodejs.org) y **Git para Windows** (git-scm.com).
   Verificar en PowerShell:
   ```powershell
   node --version     # v24.x o superior
   git --version
   ```
2. Copiar la carpeta `kb-mcp` a la máquina e instalar sus dependencias:
   ```powershell
   cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
   npm ci
   ```
3. Crear el vault y la configuración (el vault debe ser una carpeta **nueva y vacía**):
   ```powershell
   node src/cli/kb.ts init --vault C:\Users\vastudillo\Desktop\base_conocimiento\BaseConocimiento --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor
   ```
4. Crear el usuario administrador. Es el primero, así que se crea sin identidad. Desde ahí, la CLI
   ejecuta cada comando como `vastudillo`, porque coincide con la cuenta de Windows:
   ```powershell
   node src/cli/kb.ts usuarios crear vastudillo --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor --nombre "Victor Astudillo" --email vastudillo@viamatica.com --rol admin --proyectos * --dias 180
   ```
   La pantalla muestra el token una sola vez: guardarlo como indica la Parte 2.3.
5. Crear el proyecto:
   ```powershell
   node src/cli/kb.ts proyecto crear --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor --codigo ERP --nombre muranov2_erp --slug muranov2-erp --descripcion "ERP Murano V2 en PHP" --tecnologias "PHP 5.5,MySQL" --repos "https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git"
   ```
6. (Opcional) Crear módulos y cargar documentos:
   ```powershell
   node src/cli/kb.ts modulo crear --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor --proyecto ERP --codigo CXC --titulo "Cuentas por Cobrar"
   node src/cli/kb.ts doc registrar "C:\Users\vastudillo\Documents\doc\Manual_Usuario_Cuentas_Por_Cobrar.pdf" --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor --proyecto ERP --modulo CXC --titulo "Manual de usuario – Cuentas por Cobrar"
   ```
7. (Opcional) Abrir el vault en Obsidian: Obsidian → **Abrir carpeta como bóveda** → elegir la carpeta
   `BaseConocimiento`.

---

## Parte 2. Obtener el token

El **token** es la contraseña con la que Claude Code se conecta al servidor. Se genera al crear el
usuario y **se muestra una sola vez** en pantalla. El servidor solo guarda una huella del token,
así que después no se puede recuperar: si se pierde, se renueva y el anterior deja de funcionar.

### 2.1 Ver si el usuario ya existe

```powershell
cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
node src/cli/kb.ts usuarios listar --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor
```

### 2.2 Renovar el token

Si `vastudillo` aparece con `active: true`, pedir un token nuevo:
```powershell
node src/cli/kb.ts usuarios renovar vastudillo --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor --dias 180
```
La pantalla muestra algo así:
```text
Token nuevo de vastudillo (se muestra UNA sola vez; el anterior ya no funciona):

kb_AbCdEf...(46 caracteres en total)
```
`--dias` acepta de 1 a 365. Cuando a un token le quedan 14 días o menos, cada respuesta del servidor a
Claude Code trae `aviso_token`: es el momento de renovarlo, antes de que el 401 deje afuera a la persona.
**Copiar el token completo** (empieza con `kb_`): seleccionarlo con el mouse y presionar Enter, o
clic derecho → Copiar. No pegarlo en chats, correos ni documentos.

Si `vastudillo` no aparece (instalación nueva), crearlo como indica la Parte 1, paso 4.

### 2.3 Guardar el token en Windows

1. Menú Inicio → escribir **variables de entorno** → abrir **Editar las variables de entorno de esta cuenta**.
2. En la sección de arriba (**Variables de usuario**), clic en **Nueva…** (si `KB_TOKEN` ya está en
   la lista, seleccionarla y clic en **Editar…**).
3. **Nombre de la variable**: `KB_TOKEN` · **Valor de la variable**: pegar el token → **Aceptar** → **Aceptar**.
4. **Cerrar todas las ventanas de PowerShell y Claude Code** (y VS Code, si se usa Claude Code ahí).
   Los programas solo ven la variable nueva cuando se vuelven a abrir.

**Dónde está el token después**: en esa misma ventana (**Editar las variables de entorno de esta
cuenta** → `KB_TOKEN` → **Editar…**). Para comprobar desde PowerShell que existe, sin mostrarlo entero:
```powershell
$env:KB_TOKEN.Substring(0,6) + "...  (" + $env:KB_TOKEN.Length + " caracteres)"
```
Debe mostrar `kb_...  (46 caracteres)`.

---

## Parte 3. Levantar el servidor

1. Abrir **una ventana nueva de PowerShell** (ventana 1) y ejecutar:
   ```powershell
   cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
   node src/cli/kb.ts serve --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor
   ```
2. Resultado esperado:
   ```text
   [kb] vault cargado: 9 entradas
   [kb] MCP escuchando en http://127.0.0.1:8787/mcp
   [kb] Ctrl+C apaga el servidor en orden: termina la escritura en curso y cierra las conexiones.
   ```
   Si antes de esas líneas aparece `[kb] AVISO: …` (un token o el certificado por vencer, una línea
   cortada en la auditoría) o `[kb] PROBLEMA: …` (git no admite commits, la cadena de auditoría rota,
   `usuarios.json` ilegible), el servidor arranca igual: los avisos se atienden cuando se pueda; un
   problema hay que resolverlo, porque mientras dure las escrituras fallan.
3. **No cerrar esta ventana** mientras se hagan pruebas: si se cierra, el servidor se apaga.
   Para apagarlo a propósito: `Ctrl + C`. Muestra `[kb] apagando (SIGINT)…`, termina la escritura que
   esté en curso, y después `[kb] apagado`. Un segundo `Ctrl + C` lo corta en seco.
4. Para saber desde otra ventana si funciona, sin token: `curl http://127.0.0.1:8787/healthz` responde
   `{"ok":true,"ultima_sincronizacion":"…","problemas":[],"avisos":[]}`. Con un problema responde 503 y
   `ok: false`, con códigos en `problemas` (`vault_bloqueado`, `sincronizacion_fallida`, `auditoria_rota`,
   `usuarios_ilegibles`); los `avisos` (`certificado_por_vencer`, `tokens_por_vencer`, `tokens_rechazados`,
   `auditoria_lineas_ilegibles`, `usuarios_registros_ilegibles`) no bajan `ok`. El detalle, con rutas, está
   en el panel (Inicio) y en la consola del servidor.

---

## Parte 4. Probar el servidor (prueba de humo)

1. Abrir **otra ventana nueva de PowerShell** (ventana 2) y ejecutar:
   ```powershell
   cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
   node scripts/prueba-humo.ts ERP
   ```
2. Resultado esperado:
   ```text
   Herramientas disponibles (12): search_knowledge, list_entries, get_entry, ...
   Proyecto PRY-ERP "muranov2_erp" — commit servido xxxxxxxx
   Módulos: 3 · cambios recientes: 0 · pendientes de verificación: N
   ```
   Si sale `Defina KB_TOKEN`, la ventana no ve el token: revisar la Parte 2.3 y abrir otra ventana.

---

## Parte 5. Conectar Claude Code

1. En la **ventana 2**, registrar el servidor para todos los proyectos. Claude Code guarda el texto
   `${KB_TOKEN}` y lee el token de Windows al conectarse, sin que quede escrito en su configuración.
   **`--header` va siempre al final**: acepta varios valores y, si va antes, se lleva el nombre y la
   URL (`error: missing required argument 'name'`).
   - En **PowerShell** (comillas simples):
     ```powershell
     claude mcp add --transport http --scope user kb http://127.0.0.1:8787/mcp --header 'Authorization: Bearer ${KB_TOKEN}'
     ```
   - En **Símbolo del sistema (cmd)** (comillas dobles; cmd no reemplaza `${...}`):
     ```cmd
     claude mcp add --transport http --scope user kb http://127.0.0.1:8787/mcp --header "Authorization: Bearer ${KB_TOKEN}"
     ```
2. Verificar cómo quedó guardado:
   ```powershell
   claude mcp get kb
   ```
   En los encabezados tiene que verse `Authorization: Bearer ${KB_TOKEN}` (el texto `${KB_TOKEN}`,
   **no** el token).
3. Verificar la conexión (con el servidor de la Parte 3 encendido):
   ```powershell
   claude mcp list
   ```
   Tiene que aparecer `kb: http://127.0.0.1:8787/mcp (HTTP) - ✔ Connected`.
4. Para reinstalar o corregir la conexión: `claude mcp remove kb --scope user` y repetir el paso 1.
5. (Opcional) Para subir documentos (PDF, Word, Excel…) desde su máquina sin pasar por el
   administrador: copiar `kb-mcp\kit\plugins\kb\skills\doc\kb-subir.mjs` a una carpeta propia, guardar
   la dirección del servidor en `KB_URL` (una sola vez, como el token en la Parte 2.3) y ejecutar el
   script con el archivo y el proyecto:
   ```powershell
   [Environment]::SetEnvironmentVariable('KB_URL', 'http://127.0.0.1:8787', 'User')
   ```
   ```cmd
   node kb-subir.mjs "C:\docs\Manual de cobranza.pdf" --proyecto ERP --modulo CXC --resumen "Pasos de la cobranza mensual."
   ```
   Responde `Documento DOC-… registrado: … (commit …)`; con `--version-de DOC-…` sube una versión
   nueva. El detalle de las opciones está en el README («Subir documentos desde su máquina»). Para
   pedirlo desde Claude Code (`/kb:doc <archivo>`), instalar el kit (README, «Kit para Claude Code»):
   trae la skill y el script.
6. En la PC de un compañero, el kit hace de una vez lo de esta parte (el token, la conexión y el
   script de documentos): descomprimir `kb-kit.zip` en `C:\` y ejecutar `C:\kb-kit\instalar.cmd`
   (guarda `KB_URL` y `KB_TOKEN`, agrega el MCP `kb` si falta e instala el plugin con `/kb:contexto`,
   `/kb:cerrar`, `/kb:doc`, `/kb:qa` y `/kb:lider`). La línea del archivo hosts sigue siendo a mano,
   como administrador, mientras no haya DNS.

---

## Parte 6. Pruebas desde Claude Code

1. En la ventana 2, abrir Claude Code en el repositorio del ERP:
   ```powershell
   cd C:\xampp\htdocs\muranov2_erp
   claude
   ```
2. Dentro de Claude Code, escribir `/mcp` y confirmar que `kb` aparece **connected**. Salir con `Esc`.
3. **Claude no usa la base por su cuenta todavía**: en estas pruebas hay que pedírselo de forma explícita
   (mencionar "la kb"). Cuando Claude quiera usar una herramienta de `kb`, Claude Code pide permiso:
   para las de escritura (`create_entry`, `update_entry`) responder **Sí** (no "no volver a preguntar"),
   así se revisa cada escritura. Al registrar, Claude pasa la URL del remoto git del repositorio
   (`git remote get-url origin`), y el servidor rechaza el registro si ese repositorio no figura en la
   ficha del proyecto (ADR-016).

| # | Qué escribir en Claude Code | Resultado esperado |
|---|---|---|
| 1 | `Con la kb, muestre el proyecto ERP: sus módulos y documentos.` | 3 módulos (Anexos e Impuestos, Configuración, Cuentas por Cobrar) y 3 manuales PDF |
| 2 | `En la kb, ¿qué documentos tiene el módulo MOD-ERP-CXC?` | El manual de Cuentas por Cobrar (`DOC-ERP-20261028-H6DY`) |
| 3 | `Cree en la kb una opción del módulo MOD-ERP-CXC llamada "Registro de anticipos", con esta descripción funcional: <describir la opción>.` | Pide permiso para `create_entry` y crea `OPC-ERP-CXC-REGISTRO-DE-ANTICIPOS` |
| 4 | `Agregue en la kb, a la opción OPC-ERP-CXC-REGISTRO-DE-ANTICIPOS, esta regla de negocio: <regla>.` | Pide permiso para `update_entry` y completa la sección «Reglas de negocio» |
| 5 | Resolver un caso real (o repetir un bug ya resuelto) y al final: `Registre en la kb este fix, afectando MOD-ERP-CXC: problema, causa raíz y solución.` | Crea `FIX-ERP-AAAAMMDD-XXXX` enlazado al módulo: `resuelto` con el repositorio, la rama y los commits si el arreglo ya tiene un commit subido; si no, `en-analisis` |
| 6 | Cerrar Claude Code, abrirlo de nuevo y escribir: `Busque en la kb si alguien ya documentó algo sobre anticipos.` | Encuentra la opción y el fix de las pruebas 3 a 5 |
| 7 | `Registre en la kb, en el proyecto ASM, este conocimiento: <texto>.` | El servidor responde `WRONG_PROJECT` (el repositorio es del ERP) y no crea nada en ASM |
| 8 | `Registre en la kb como resuelto un fix de MOD-ERP-CXC, sin commits: <descripción>.` | El servidor responde `VALIDATION_FAILED` con `declarar_evidencia` (falta repositorio, rama o commits); Claude lo registra como `en-analisis` o pide el commit |

4. **Comprobar que los cambios quedaron en la base**, con su nombre como autor:
   - En Obsidian: `Proyectos/muranov2-erp/Modulos/cuentas-por-cobrar/Opciones/` y
     `Proyectos/muranov2-erp/Cambios/Fixes/`.
   - O en PowerShell:
     ```powershell
     git -C C:\Users\vastudillo\Desktop\base_conocimiento\BaseConocimiento log -5 --format="%h %an  %s"
     ```

---

## Parte 7. Panel de administración (opcional)

El panel es una página web para administrar la base sin escribir comandos: usuarios y tokens,
proyectos, módulos, documentos, entradas, propuestas, verificación, auditoría y salud. Viene apagado
y, encendido, **solo se abre desde esta misma máquina**. Detalle de cada pantalla:
[`04-panel-administracion.md`](04-panel-administracion.md).

### 7.1 Encenderlo

1. Si el servidor está corriendo (Parte 3), ir a esa ventana y apagarlo con `Ctrl + C`.
2. Abrir el archivo de configuración en el Bloc de notas (el comando sirve en PowerShell y en cmd):
   ```powershell
   notepad C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor\kb.config.json
   ```
3. Hoy el archivo tiene solo la línea `vaultDir`. Reemplazar **todo** el contenido por este texto (el
   mismo `vaultDir`, más la línea del panel), guardar con `Ctrl + S` y cerrar el Bloc de notas:
   ```json
   {
     "vaultDir": "C:\\Users\\vastudillo\\Desktop\\base_conocimiento\\BaseConocimiento",
     "admin": { "enabled": true }
   }
   ```
4. Levantar el servidor como en la Parte 3. Ahora la ventana muestra una línea más:
   ```text
   [kb] vault cargado: N entradas
   [kb] MCP escuchando en http://127.0.0.1:8787/mcp
   [kb] Panel de administración en http://127.0.0.1:8788/admin/
   ```
   Si la última línea no aparece, el archivo no quedó guardado: repetir los pasos 2 y 3.

### 7.2 Copiar el token

El panel pide el token del administrador: el mismo `KB_TOKEN` de la Parte 2.3. Para copiarlo sin que
se vea en la pantalla, abrir **otra ventana nueva** y ejecutar:

- En **PowerShell**:
  ```powershell
  Set-Clipboard -Value $env:KB_TOKEN
  ```
- En **Símbolo del sistema (cmd)** (sin espacio antes de la barra `|`):
  ```cmd
  echo %KB_TOKEN%| clip
  ```

El comando no muestra nada: el token queda copiado, listo para pegar con `Ctrl + V`.

### 7.3 Entrar

1. Abrir **Microsoft Edge** (o Chrome) en esta máquina.
2. En la barra de direcciones, escribir `http://127.0.0.1:8788/admin/` y presionar Enter.
3. Aparece «Panel de administración» con el campo «Token de administrador o de revisor». Hacer clic
   en el campo, pegar con `Ctrl + V` y hacer clic en **Ingresar**.
4. Resultado esperado: el aviso «Sesión iniciada como Victor Astudillo», el menú lateral y la página
   **Inicio**, con ocho recuadros: Entradas, Propuestas pendientes, Pendientes de verificación,
   Resueltos sin verificar (hace más de 14 días), Resueltos sin evidencia, Ediciones sin confirmar,
   Notas que no cargaron y Commit servido. Arriba aparecen los problemas y
   avisos del servidor, si los hay, y debajo «Trabajo pendiente» cuando hay tokens por vencer o
   archivos editados sin confirmar. Inicio se actualiza solo cada minuto mientras la pestaña está a la
   vista; **Actualizar** vuelve a revisar también la salud.

### 7.4 Usarlo

| Para… | Ir a |
|---|---|
| Ver el estado del vault y los tokens por vencer, y confirmar ya las ediciones hechas en Obsidian | Inicio → **Sincronizar** |
| Crear un proyecto o un módulo | Proyectos → **Nuevo proyecto**; en un proyecto, pestaña Módulos → **Nuevo módulo** |
| Cargar un documento o una versión nueva | Documentos → **Registrar documento**; en un documento, **Nueva versión** |
| Buscar, corregir o restaurar una entrada | Entradas |
| Registrar a mano un fix, una decisión, conocimiento u otra entrada | Entradas → **Nueva entrada** |
| Aprobar o rechazar lo que propuso un desarrollador | Propuestas |
| Renombrar, mover, archivar o eliminar una entrada (lo aprueba otro revisor) | Entradas → la entrada → **Proponer un cambio** |
| Marcar como verificado lo que registraron los agentes (con «Estado» `resuelto`, solo los cambios resueltos; cada commit de la ficha abre su página en GitLab) | Verificación |
| Ver los resueltos sin evidencia, los resueltos sin verificar hace más de 14 días y los cambios estancados más de 90 | Salud (o los recuadros de Inicio) |
| Crear el usuario de un compañero, renovar o revocar un token | Usuarios |
| Ver quién hizo qué y si la auditoría está íntegra; buscar la «Referencia» de un error; exportar un mes en JSONL | Auditoría |
| Revisar enlaces rotos y otros problemas del vault (como `kb validar`) | Salud |

Cuidados:

- **Renovar el propio token** (Usuarios → `vastudillo` → **Renovar token**) deja sin conexión al Claude
  Code que usa el token anterior: guardar el nuevo en `KB_TOKEN` (Parte 2.3) y cerrar y abrir Claude
  Code. El panel sigue funcionando con el nuevo.
- Una propuesta hecha por uno mismo no se aprueba en el panel («Requiere otro revisor»): la aprueba otro
  revisor o administrador con su propio token, o el cambio se hace a mano en Obsidian.
- Una entrada verificada **vuelve a la cola** si alguien cambia su contenido, su título, su estado o
  su evidencia (ADR-020); las etiquetas y las relaciones no la mueven.
- Si «Guardar cambios» responde **«El cambio necesita una propuesta»**, el botón **«Proponer este
  cambio»** la arma con lo que se quiso guardar; se completa el motivo y se envía.
- **Un revisor también entra al panel** (ADR-018): un usuario con rol `revisor` (Usuarios → «Nuevo
  usuario», o `kb usuarios crear … --rol revisor`) pega su token en la misma pantalla y ve solo
  Entradas, Propuestas y Verificación. Puede aprobar o rechazar las propuestas de los demás, marcar
  como verificado, editar campos y secciones, proponer cambios y crear entradas; no ve Usuarios,
  Auditoría ni Salud, y no restaura
  versiones. Por MCP, su Claude Code no revisa ni verifica: eso lo hace la persona, aquí.

### 7.5 Salir y apagarlo

- **Salir**: botón **Salir** del panel. El token se borra de esa pestaña, y para volver a entrar hay que
  pegarlo otra vez. Cerrar la pestaña también lo borra, pero el navegador puede devolverlo al reabrirla:
  conviene usar **Salir** antes.
- **Apagar el panel**: en `kb.config.json`, cambiar `true` por `false`, guardar y reiniciar el servidor
  (`Ctrl + C` en su ventana y levantarlo otra vez, Parte 3). El MCP sigue igual.

---

## Parte 8. Respaldo y restauración

El vault vive solo en el servidor. El respaldo copia a una carpeta fuera de él, siempre cifrado, todo lo
que hace falta para volver a levantarlo en otra máquina; `kb restaurar` reconstruye una copia y comprueba
la firma del manifiesto y que coincide con lo respaldado. Desde SC-2026-025 el servidor respalda solo,
todos los días, a la hora de **Sistema → Servidor → Respaldo**, y «Probar la restauración» prueba en el
panel que el respaldo sirve. Qué lleva un respaldo y cómo se cifra:
[`02-diseno/arquitectura-despliegue.md`](02-diseno/arquitectura-despliegue.md) §6.

### 8.1 La clave de cifrado (una sola vez)

1. Elegir una frase larga (veinte caracteres o más: con menos, ni el servidor ni `kb respaldo` hacen
   respaldos nuevos, SC-2026-040) y guardarla en el gestor de contraseñas. **Sin esa clave el respaldo no
   se abre.** El simulacro mensual confirma que sigue a mano. Si un día se cambia, la anterior se guarda
   mientras haya respaldos hechos con ella.
2. Guardarla como variable de entorno del usuario de Windows, en una PowerShell sin elevar. `Read-Host`
   la pide aparte, para que no quede en el historial de comandos:
   ```powershell
   [Environment]::SetEnvironmentVariable('KB_RESPALDO_CLAVE', (Read-Host 'Clave del respaldo'), 'User')
   ```
   Las ventanas nuevas la ven; las abiertas, no. Con el servidor instalado con su supervisor (SC-2026-023),
   la clave del servidor es el secreto «Clave del respaldo» de Sistema → Servidor → Secretos de arranque.
3. Sin la clave no hay respaldo: `kb respaldo` termina con `El respaldo va siempre cifrado` (salida 2)
   sin escribir nada, y el servidor lo muestra en Inicio como problema.

### 8.2 Respaldar a mano

Con el servidor encendido o apagado, en una ventana nueva de PowerShell:

```powershell
cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
node src/cli/kb.ts respaldo C:\Users\vastudillo\OneDrive\Respaldos-KB --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor
```

Resultado esperado, en una línea:

```text
Respaldo en C:\Users\vastudillo\OneDrive\Respaldos-KB\kb-respaldo-20261105-1300: 40 commits (664f91df), 23 entradas, auditoría 44 registros (cabeza 6822facf), código 184 commits (aac219c2), 4,6 MB, cifrado
```

Queda una carpeta `kb-respaldo-AAAAMMDD-HHMM` con `vault.bundle.enc` (todos los commits del vault),
`codigo.bundle.enc` (todos los commits del código del servidor, de todas sus ramas: la carpeta desde la
que corre el comando, o la de `--fuentes <carpeta>`), `config\kb.config.json.enc`,
`config\usuarios.json.enc`, `auditoria\*.jsonl.enc` y `manifiesto.json`,
que va en claro porque no tiene secretos: el commit, los conteos por tipo, el sha256 de cada archivo
y la cabeza de la cadena de auditoría, **firmado** con una clave que sale de la del respaldo (versión 2,
SC-2026-025): nadie lo cambia sin que `kb restaurar` lo note. También va en claro `descifrar.mjs`, que abre un archivo `.enc`
con Node y nada más: es lo que permite recuperar el código cuando se perdió la máquina
([`06-relevo.md`](06-relevo.md) §4). Como va sin firma, su huella (sha256) la dan `kb respaldo` y la
pestaña Respaldo; se guarda junto con la clave y se compara antes de ejecutarlo (SC-2026-040). Si el código tiene archivos sin confirmar, el comando avisa: el
bundle lleva solo commits. La carpeta `tls\` no viaja: la clave privada se queda en el
servidor y TI reemite el certificado. Las ediciones hechas en Obsidian sin confirmar no entran
(aviso `editados a mano sin confirmar`): el bundle lleva solo commits. Con `--conservar 30` se borran
los respaldos más viejos dejando 30; sin la opción no se borra nada.

### 8.3 El respaldo diario lo hace el servidor (SC-2026-025)

En **Sistema → Servidor → Respaldo**: «Programar» con la hora (por ejemplo 13:00) y cuántos conservar
(30). El servidor lo hace solo a esa hora; si estaba apagado, al arrancar ese mismo día. La carpeta es
`backup.dir` de `kb.config.json` (de la instalación; por omisión, `respaldos` al lado de la carpeta de
configuración), **fuera de los perfiles de usuario**: con el supervisor, la cuenta del servidor no
escribe en `C:\Users\…`, así que `OneDrive\Respaldos-KB` deja de servir; la copia fuera de la máquina
la hace una carpeta compartida de TI con permiso para esa cuenta. La pestaña muestra cada respaldo
(fecha, resultado, tamaño, duración y su prueba), e Inicio avisa si falta la clave, si el último falló,
si el último correcto tiene más de 26 horas o si pasaron 35 días sin una prueba correcta.

La tarea de Windows «KB respaldo» de antes ya no hace falta, y sin la clave en su ventana falla: cuando
la pestaña muestre un respaldo correcto, quitarla con
`Unregister-ScheduledTask -TaskName 'KB respaldo' -Confirm:$false`.

### 8.4 Probar la restauración, y el simulacro completo por consola

**Cada mes**, en la pestaña Respaldo, «Probar la restauración» en el respaldo más nuevo: lo restaura en
una carpeta temporal, compara el vault y la cadena de auditoría con el manifiesto, valida el vault (lo
que encuentre, como enlaces rotos, es del vault y también sale en Salud) y borra la carpeta. El
resultado queda en la fila del respaldo. Para levantar además un servidor sobre la copia, el simulacro
por consola:

1. Restaurar el respaldo más nuevo en carpetas nuevas. Nada se escribe sobre el vault en uso: si la
   carpeta tiene algo, el comando se niega. `--con-instalacion` conserva las claves de la instalación
   (TLS, el panel, la base de cuentas), porque la copia corre en esta misma máquina; sin la opción
   quedan afuera y la salida las nombra.
   ```powershell
   cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
   $respaldo = Get-ChildItem C:\kb\respaldos -Directory -Filter 'kb-respaldo-*' | Sort-Object Name | Select-Object -Last 1
   node src/cli/kb.ts restaurar $respaldo.FullName --vault C:\Temp\kb-simulacro\vault --config C:\Temp\kb-simulacro\config --con-instalacion
   ```
   Muestra una tabla esperado/encontrado (commit, commits, entradas por tipo, registros y cabeza de
   la auditoría) y termina con `Restauración completa` (salida 0). `Restauración con DIFERENCIAS`
   (salida 1) significa que el respaldo no coincide con su manifiesto: no usar esa copia, probar el
   respaldo anterior y revisar el servidor. Si responde `El respaldo está cifrado: defina la variable
   KB_RESPALDO_CLAVE`, la ventana no tiene la clave (8.1). Un respaldo anterior a SC-2026-025 no tiene
   firma y se restaura solo agregando `--sin-firma`, después de comprobar de dónde salió.
2. Auditar la copia: `node src/cli/kb.ts validar --config C:\Temp\kb-simulacro\config` sale con 0.
3. Levantar el servidor sobre la copia, en otro puerto y sin panel: en
   `C:\Temp\kb-simulacro\config\kb.config.json` cambiar `"port": 8787` por `"port": 18787` y, dentro
   de `admin`, `"enabled": true` por `"enabled": false`; después
   `node src/cli/kb.ts serve --config C:\Temp\kb-simulacro\config`. Anuncia
   `MCP escuchando en https://kb-murano.viamatica.com:18787/mcp`.
4. Desde otra ventana, la prueba de humo contra la copia (el token del administrador sirve: los
   usuarios viajan en el respaldo):
   ```powershell
   $env:KB_URL = 'https://kb-murano.viamatica.com:18787/mcp'
   node scripts/prueba-humo.ts ERP
   ```
5. La copia del código: repetir el paso 1 con otras carpetas y `--fuentes`, que clona `codigo.bundle`
   con todas sus ramas. La tabla suma `código: commit` y `código: commits`, y el commit debe ser el que
   muestra `node src/cli/kb.ts version` en el servidor.
   ```powershell
   node src/cli/kb.ts restaurar $respaldo.FullName --vault C:\Temp\kb-simulacro-2\vault --fuentes C:\Temp\kb-simulacro-2\kb-mcp
   ```
6. `Ctrl + C` en la ventana del servidor de la copia y borrar `C:\Temp\kb-simulacro` y
   `C:\Temp\kb-simulacro-2`.
7. Anotar la fecha y el resultado en el criterio 14 de
   [`02-diseno/trazabilidad-criterios.md`](02-diseno/trazabilidad-criterios.md).

### 8.5 Recuperar una entrada eliminada

Una propuesta de eliminación aprobada borra el archivo con un commit: el contenido sigue en el
historial del vault. Solo un administrador la trae de vuelta:

- **Por Claude Code** (con el MCP `kb`): «Con la kb, muestre el historial de `FIX-ERP-20261104-2619`»
  responde `eliminada: true`, el commit del borrado y `ultima_version`; después «Restaure
  `FIX-ERP-20261104-2619`; motivo: …». Claude llama a `restore_version` sin `expected_version` y, sin
  `commit`, vuelve la última versión antes del borrado, a su ruta original y con su adjunto si era un
  documento. Con `commit`, vuelve la versión de ese commit.
- **Por la API del panel**: `POST /api/admin/entries/<ID>/restore` con `{"motivo": "…"}`. La pantalla
  Entradas no lista lo eliminado.

Una entrada que existe sigue pidiendo `commit` y `expected_version`: en el panel, Entradas → la
entrada → Historial → «Volver a esta versión».

---

## Problemas comunes

| Síntoma | Causa | Solución |
|---|---|---|
| `claude mcp list` muestra `✘ Failed to connect` | El servidor está apagado | Levantarlo (Parte 3) |
| Error 401 o `Needs authentication` | Claude Code no ve `KB_TOKEN`, o el token fue revocado o venció | Cerrar y abrir PowerShell y Claude Code; comprobar el token (Parte 2.3); si se perdió o venció, renovarlo (Parte 2.2) |
| `claude mcp add` responde `error: missing required argument 'name'` | `--header` quedó antes del nombre y la URL | Poner `--header` al final (Parte 5) |
| Al levantar el servidor sale `el puerto ya está en uso; otro servidor corre ahí` | Ya hay un servidor corriendo en otra ventana | Usar esa ventana o cerrarla con `Ctrl + C` |
| `/healthz` responde 503 con `vault_bloqueado`, y Claude recibe `WRITE_FAILED: El vault no admite escrituras: …` | Git no admite commits en el vault: un merge o rebase a medias, un `index.lock` de un git que se cortó (de más de un minuto), o una carpeta que git considera de otro usuario (se ve al crear el vault desde una PowerShell elevada y usarlo sin elevación, o con una cuenta de servicio) | Leer el detalle en Salud del panel: un merge o un rebase a medias, o un `index.lock` de un git que se cortó, se arreglan con «Liberar el vault» (SC-2026-031), que no toca nada con otro git trabajando; una carpeta de otra cuenta, con el `git config --global --add safe.directory …` que el mensaje trae, en la consola del servidor. Las lecturas siguen funcionando mientras tanto, y el servidor se recupera solo al siguiente sondeo |
| `/healthz` trae `tokens_rechazados`, y la consola dice `token rechazado desde <dirección>` | Alguien conecta con un token inválido, vencido o revocado: un compañero con el `KB_TOKEN` viejo, o alguien adivinando | Buscar en Auditoría del panel la herramienta `autenticar`: cada línea trae la dirección. Si es un compañero, renovarle el token (Parte 2.2) |
| `/healthz` trae `tokens_por_vencer` o `certificado_por_vencer` | Un token vence en menos de 14 días, o el certificado en menos de 30 | La consola del servidor y el panel dicen cuáles. Renovar el token (Parte 2.2) y entregarlo en persona; pedir el certificado nuevo a TI, reemplazar los archivos de `kb-servidor\tls\` y reiniciar |
| `El usuario vastudillo ya existe y está activo` | El usuario ya fue creado | Renovar su token (Parte 2.2) |
| La CLI responde `no está registrado`, `está revocado` o `tiene el rol` | La CLI ejecuta cada comando como un administrador activo y toma el nombre de `--usuario`, de la variable `KB_USER` o de la cuenta de Windows | Ejecutar el comando con la cuenta de Windows del administrador, o agregar `--usuario vastudillo` |
| Claude guarda en Engram en vez de en la kb | Engram sigue activo y Claude no usa la kb por su cuenta | Pedirlo de forma explícita: "registre en la kb…" |
| El navegador no abre `127.0.0.1:8788`: dice que no puede acceder a la página (`ERR_CONNECTION_REFUSED`) | El panel está apagado, o el servidor no se reinició después de editar `kb.config.json` | Revisar que la ventana del servidor muestre `[kb] Panel de administración en …` (Parte 7.1) |
| `http://127.0.0.1:8787/admin/` muestra `"No existe"` | Por el puerto del MCP el panel no existe, a propósito | Usar el puerto 8788 |
| El panel dice «La sesión no es válida o venció» | El token pegado no es el correcto (por ejemplo, en cmd se copió el texto `%KB_TOKEN%` porque la ventana no ve la variable), o fue revocado o venció | Copiar otra vez desde una ventana nueva (Parte 7.2); si venció, renovarlo (Parte 2.2) |
| El panel vuelve a pedir el token, con el aviso «La sesión terminó», en medio del trabajo | El token de la sesión venció, fue renovado (desde Usuarios, o con `kb usuarios renovar`) o fue revocado | Pegar el token vigente: el panel vuelve a la página donde estaba, con lo escrito en los formularios. Si se recarga la página antes, o entra otra persona, lo escrito se pierde. Si venció, renovarlo (Parte 2.2) |
| Arriba de cada página del panel: «Su token vence en N día(s)» | Al token de la sesión le quedan 14 días o menos | El administrador pulsa «Renovar el token», que abre su usuario; un revisor se lo pide al administrador |
| El panel dice «Operación no permitida» al ingresar | El token es de un usuario que no es administrador | Usar el token de `vastudillo` |
| Al levantar el servidor sale un error con la palabra `JSON` | Al editar `kb.config.json` faltó una coma, una comilla o una llave | Abrir el archivo (Parte 7.1, paso 2) y dejarlo igual al ejemplo del paso 3 |
| Al levantar el servidor sale `kb.config.json: … clave desconocida` o `debe ser …` | Una clave mal escrita (p. ej. `alowedHosts`) o un valor del tipo equivocado. El servidor no ignora nada en silencio: una clave ignorada apagaría una protección sin aviso | Corregir la clave o el valor que nombra el mensaje. Las rutas relativas (`vaultDir`, `tls`) se toman desde la carpeta de la configuración, no desde donde se abrió la ventana |
| Al levantar el servidor sale `usuarios.json no se puede leer` | El archivo de usuarios se editó a mano y quedó mal | Corregirlo. Si se rompe con el servidor encendido, los usuarios ya cargados siguen entrando y `/healthz` lo informa; un registro ilegible (p. ej. con `expires` que no es una fecha) se conserva en el archivo pero no autentica, y `kb usuarios listar` lo avisa |
| `kb restaurar` responde `El respaldo está cifrado: defina la variable KB_RESPALDO_CLAVE` | La ventana no tiene la clave | Guardarla como variable del usuario (Parte 8.1) y abrir una ventana nueva |
| `kb restaurar` responde `la clave no corresponde o el archivo fue alterado` | `KB_RESPALDO_CLAVE` es distinta de la usada al respaldar, o un archivo `.enc` cambió | Comprobar la clave en el gestor de contraseñas; probar con el respaldo anterior |
| `kb restaurar` responde `el contenido no coincide con el manifiesto (sha256 distinto)` | Un archivo del respaldo se dañó o fue alterado después de hacerlo | No usar esa copia; probar el respaldo anterior y revisar el disco de destino |
| `kb restaurar` responde `La firma de manifiesto.json no es válida` | La clave no es la de ese respaldo, o alguien cambió el manifiesto | Comprobar la clave; si es la correcta, no usar esa copia y probar el respaldo anterior |
| `kb restaurar` responde `anterior a la firma del manifiesto (versión 1)` | El respaldo es de antes de SC-2026-025 y no tiene firma | Comprobar de dónde salió y repetir con `--sin-firma` |
| Inicio dice `el último respaldo falló` o `no hay clave de respaldo` | Falta la clave del respaldo en el servidor, o la cuenta del servidor no escribe en la carpeta | Cargar la clave en Sistema → Servidor → Secretos de arranque; el motivo exacto está en la fila del respaldo (pestaña Respaldo) |
| Inicio o `kb respaldo` dicen `La clave del respaldo tiene menos de 20 caracteres` | Con una clave corta no se hacen respaldos nuevos (SC-2026-040) | Cambiarla por una más larga y guardar la anterior, que abre los respaldos ya hechos |
| La tarea `KB respaldo` de antes falla desde SC-2026-025 | Corre sin la clave: el respaldo ya no se hace en claro | Quitarla (Parte 8.3): el servidor respalda solo |
| Al abrir la copia restaurada con otro git sale `Filename too long` | Windows corta las rutas en 260 caracteres | En esa carpeta, `git config core.longpaths true` (`kb restaurar` ya lo deja puesto) |

---

## Después: pruebas con compañeros (requiere decisiones)

Hoy el servidor solo acepta conexiones **desde esta misma máquina** (`127.0.0.1`). Para que se
conecten los compañeros de Murano hace falta:

1. **Autorización de TI** para abrir el puerto 8787 en el firewall de la máquina servidor.
2. **TLS (HTTPS)**: un certificado para que los tokens no viajen en claro por la red.
3. Cambiar `host` y `allowedHosts` en `kb-servidor\kb.config.json` con el nombre o IP del servidor.
4. Un usuario por compañero, con rol `contribuidor`:
   ```powershell
   node src/cli/kb.ts usuarios crear jperez --config C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor --nombre "Nombre Apellido" --email jperez@viamatica.com --rol contribuidor --proyectos ERP --dias 180
   ```
   Entregarle el token por un canal seguro (nunca por chat ni por correo en claro). El usuario es el
   nombre de red de la persona; `servidor`, `administrador`, `desconocido`, `scheduler` y `nuevo` están
   reservados y el comando los rechaza.
5. Cada compañero hace la Parte 2.3 (con su token), la Parte 5 (con la URL del servidor en lugar de
   `127.0.0.1`) y la Parte 6.
6. La máquina servidor debe quedar encendida con `kb serve` corriendo; para el piloto con el equipo
   conviene un servidor interno.

# kb-mcp — base de conocimiento central (Obsidian + MCP)

Servidor MCP que expone un vault de Obsidian alojado en un servidor interno. Los desarrolladores
conectan su Claude Code al servidor, consultan lo que documentaron otros y registran lo que
resuelven. El administrador cura el vault con Obsidian en el servidor. Cada cambio queda en el
historial git local del vault, con su autor.

- Diseño: [`docs/02-diseno/README.md`](docs/02-diseno/README.md) · Auditoría: [`docs/01-auditoria.md`](docs/01-auditoria.md)
- Esquema de metadatos: [`policy/frontmatter.schema.json`](policy/frontmatter.schema.json)

## Requisitos

- Node.js ≥ 24 y git ≥ 2.40 en el servidor.
- Obsidian ≥ 1.9 en el servidor (para el administrador; usa el plugin core Bases).

## Instalación del servidor

```powershell
# 1. Código (versión fijada) y dependencias exactas
cd C:\kb\kb-mcp
npm ci
npm run build            # genera dist/ (opcional: Node 24 también ejecuta src/*.ts)

# 2. Vault + configuración (la carpeta de configuración queda FUERA del vault)
node src/cli/kb.ts init --vault C:\kb\BaseConocimiento --config C:\kb\config

# 3. Primer proyecto
node src/cli/kb.ts proyecto crear --config C:\kb\config --codigo ERP --nombre muranov2_erp `
  --slug muranov2-erp --descripcion "ERP Murano V2 en PHP" --tecnologias "PHP 5.5,MySQL" `
  --repos "https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git"

# 4. Usuarios (el token se muestra UNA sola vez: entregarlo por un canal seguro)
node src/cli/kb.ts usuarios crear jperez --config C:\kb\config --nombre "Nombre Apellido" `
  --email jperez@empresa --rol contribuidor --proyectos ERP --dias 180

# 5. Servidor MCP
node src/cli/kb.ts serve --config C:\kb\config
```

`C:\kb\config\kb.config.json` (todos los campos salvo `vaultDir` son opcionales):

```json
{
  "vaultDir": "C:\\kb\\BaseConocimiento",
  "host": "0.0.0.0",
  "port": 8787,
  "allowedHosts": ["kb.interno", "localhost"],
  "tls": { "certFile": "C:\\kb\\certs\\kb.crt", "keyFile": "C:\\kb\\certs\\kb.key" },
  "manualAuthor": { "name": "Administrador KB", "email": "admin-kb@empresa" },
  "limits": { "maxBodyBytes": 204800, "maxOperations": 50, "requestsPerMinute": 120, "maxDiffBytes": 51200 },
  "watchIntervalSeconds": 30
}
```

- **Red**: escuchar solo en la red interna o VPN, siempre con TLS (`tls` o un proxy inverso HTTPS).
  Abrir el puerto requiere autorización.
- **Servicio**: correr `kb serve` como servicio del sistema, con una cuenta sin privilegios que solo
  tenga acceso a la carpeta del vault y a la de configuración.
- **Ediciones manuales**: lo que el administrador edite en Obsidian se commitea solo cada
  `watchIntervalSeconds`, con autor `manualAuthor`.

## Conexión de un desarrollador (Claude Code)

1. El administrador crea el usuario (`kb usuarios crear …`) y le entrega el token por un canal seguro.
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
       "ask": ["mcp__kb__create_entry", "mcp__kb__update_entry", "mcp__kb__propose_change", "mcp__kb__review_proposal", "mcp__kb__restore_version"]
     }
   }
   ```
5. Reiniciar Claude Code y verificar con `/mcp` que `kb` está conectado.

Regla sugerida para el `CLAUDE.md` de cada repo (reemplaza las reglas de Engram):

```markdown
## Base de conocimiento (MCP `kb`)
- Antes de investigar un problema, buscá en la KB: `search_knowledge` o `get_project` con el código del proyecto.
- Al cerrar una tarea, registrá lo resuelto con `create_entry` (fix, funcionalidad, decisión o conocimiento)
  y enlazá en `afecta` el módulo u opción. Si ya existe, completala con `update_entry`.
- Nunca guardes contraseñas, tokens ni datos personales.
```

## Roles

| Rol | Puede |
|---|---|
| `lector` | buscar, leer, ver relaciones e historial |
| `contribuidor` | además, crear y completar entradas (se publican al instante con `verificacion: pendiente`) y proponer cambios sensibles |
| `revisor` | además, aprobar o rechazar propuestas ajenas y marcar `verificado` |
| `admin` | además, auditar el vault y restaurar versiones (vía MCP) y administrar usuarios (CLI) |

## Tareas del administrador

| Tarea | Comando |
|---|---|
| Listar usuarios | `node src/cli/kb.ts usuarios listar --config C:\kb\config` |
| Revocar un token | `node src/cli/kb.ts usuarios revocar <usuario> --config C:\kb\config` |
| Auditar el vault | `node src/cli/kb.ts validar --config C:\kb\config` (código 1 si hay problemas) |
| Verificar la auditoría | `node src/cli/kb.ts auditoria verificar --config C:\kb\config` |
| Probar un despliegue | `$env:KB_URL="https://kb.interno:8787/mcp"; $env:KB_TOKEN="kb_..."; node scripts/prueba-humo.ts ERP` |
| Respaldo | `git -C C:\kb\BaseConocimiento bundle create D:\respaldos\kb-AAAAMMDD.bundle --all` + copia de `C:\kb\config` |
| Fichas desde el código | `node src/cli/kb.ts importar codigo --config C:\kb\config --proyecto ERP --repo <carpeta>` (ver abajo) |

## Fichas de módulos y opciones desde el código (Zend Framework 1)

`kb importar codigo` genera una ficha `MOD` por módulo y una `OPC` por controlador, con `origen: codigo`
y `verificacion: pendiente`. El repositorio de código se lee desde su commit `HEAD` con git y no se
modifica; por eso las fuentes (`repo:<nombre>@<commit>:<ruta>`) apuntan exactamente a lo leído. El
remoto `origin` debe estar declarado en `repositorios` de la ficha del proyecto.

```powershell
# 1. Simulación: crea la tabla de módulos y el reporte; no escribe en el vault.
#    --raiz solo hace falta la primera vez si el repo tiene varias aplicaciones (murano/ y murano_ws/)
node src/cli/kb.ts importar codigo --config C:\kb\config --proyecto ERP --repo C:\xampp\htdocs\muranov2_erp `
  --raiz murano/application/modules --modulos activosfijos --salida C:\kb\muestras
# 2. Revisar C:\kb\config\importar\ERP.modulos.json (códigos, títulos, exclusiones) y las fichas de muestra
# 3. Aplicar: un solo commit en el vault (todo o nada)
node src/cli/kb.ts importar codigo --config C:\kb\config --proyecto ERP --repo C:\xampp\htdocs\muranov2_erp `
  --modulos activosfijos --aplicar
```

- **Tabla de módulos** (`<config>/importar/<COD>.modulos.json`): una fila por carpeta con `codigo` y
  `titulo`, más `excluir_modulos` y `excluir_controladores`. El importador propone las filas de las
  carpetas nuevas: código por el prefijo de las clases (`Afi…` → `AFI`) y título por `@subpackage`.
  Una fila con `revisar` no se aplica hasta que una persona la corrija y borre ese campo. No se
  aplica nada mientras la tabla tenga filas nuevas sin revisar.
- **El código de un módulo no se cambia después de importarlo**: el ID de sus fichas depende de él.
- **Exclusiones automáticas**: carpetas con fecha (`comercial_2023-11-20`), el módulo `default` y
  controladores que son copias (`SegArea20150715Controller.php`, `… - copia.php`).
- **Regenerar** (después de cambios en el código) reemplaza solo la sección «Referencia de código» y
  los campos `codigo_modulo`, `rutas_codigo`, `artefactos`, `dependencias` e `integraciones`, más las
  fuentes de ese repositorio; el resto de la ficha (título, descripción, reglas, enlaces) es de las
  personas y no se toca. Si nada cambió, no hay commit.
- El reporte completo queda en `<config>/importar/<COD>.reporte.json`. Las opciones que ya no están en
  el código se listan en `sin_codigo` y no se borran solas.
- Puede correr con el servidor encendido: el servidor recarga el índice cuando detecta commits de la CLI.

## Desarrollo

```bash
npm test            # 32 pruebas: dominio, rutas, servicio con git real, importador y HTTP de punta a punta
npm run typecheck
```

Estructura del código:

| Carpeta | Contenido |
|---|---|
| `src/knowledge/` | dominio: tipos, IDs, notas y secciones, validación, secretos, sensibilidad, plantillas |
| `src/vault/` | infraestructura: guarda de rutas, git local, repositorio con escritura atómica, índice MiniSearch |
| `src/access/` | roles, usuarios con tokens guardados como hash, auditoría encadenada |
| `src/service/` | casos de uso (`KnowledgeService`) e inicialización del vault |
| `src/importers/` | lectura de solo lectura de repos de código (`source-repo.ts`) y el importador de Zend Framework 1 (`zf1/`) |
| `src/mcp/` | adaptador MCP: herramientas por rol, HTTP con token, stdio para desarrollo |
| `src/cli/` | CLI `kb` |

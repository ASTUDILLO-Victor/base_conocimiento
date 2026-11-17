---
name: doc
description: Sube un documento (PDF, Word, Excel, PowerPoint, imagen, CSV…) a la base de conocimiento del equipo (MCP kb) desde la máquina del desarrollador, con su resumen, en el proyecto y el módulo que corresponden. Úsela cuando el usuario pida guardar, subir, registrar o dejar un documento, manual, especificación o diagrama en la base de conocimiento o en la KB.
---

# /kb:doc — subir un documento a la base de conocimiento

Un archivo binario no viaja por el MCP: lo sube el script `kb-subir.mjs`, que está en la carpeta de
esta skill, contra `POST /api/documents` del servidor. Para decir quién sube, el script usa un ticket
de un solo uso que usted pide al MCP con `request_upload` (en el equipo no queda ningún token
guardado) o, con un servidor que no ofrece esa herramienta, el token del usuario (`KB_TOKEN`). El
servidor escribe la ficha `DOC-…`, valida el formato y detecta duplicados; el resumen lo redacta usted
después de leer el archivo.

## Pasos

1. **Archivo.** Confirme la ruta del archivo que el usuario quiere subir. Si no existe, pregunte.
2. **Proyecto.** Ejecute `git remote get-url origin` en el repositorio en que trabaja y consulte
   `get_project` del MCP `kb` con esa URL: tome `codigo` y la lista `modulos`. Si el usuario nombró
   otro proyecto, úselo solo si confirma que el documento es de ese proyecto. Si `get_project`
   responde `NOT_FOUND` con `registrar_repositorio`, el repositorio no está en ninguna ficha: pida al
   administrador que lo agregue y deténgase.
3. **Módulo.** Elija el módulo por lo que dijo el usuario (código o título dentro de `modulos`). Si
   hay dudas entre dos, pregunte una sola vez. Sin módulo, el documento queda en la carpeta del
   proyecto (vale para manuales generales).
4. **Resumen.** Lea el archivo (la herramienta Read abre PDF, imágenes y texto; para Word, Excel o
   PowerPoint, si no puede leerlo, pida al usuario dos líneas) y redacte un resumen de hasta 1 500
   caracteres: qué es, versión o fecha si figuran, qué módulo u opciones cubre y para quién sirve.
   Nunca copie contraseñas, tokens ni datos personales (nombres de clientes o pacientes, cédulas,
   correos); si el documento los contiene, avise y no lo suba hasta que el usuario lo confirme con el
   administrador.
5. **Título y fecha.** Título corto desde la portada o el nombre del archivo (`--titulo`); fecha del
   documento si figura (`--fecha AAAA-MM-DD`); versión si la trae (`--version`).
6. **Ticket.** Justo antes de subir, consulte `request_upload` del MCP `kb`: devuelve `ticket` (vale
   una vez y 10 minutos, hasta `vence`) y, si el servidor la conoce, `servidor`. Pida uno por archivo
   y por intento, porque se gasta al usarlo aunque el servidor rechace la subida. No lo muestre al
   usuario ni lo guarde en ningún archivo. Si el MCP no tiene `request_upload` (un servidor anterior),
   siga sin ticket: el script usa `KB_TOKEN`.
7. **Subida.** Ejecute, desde el repositorio del proyecto:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/skills/doc/kb-subir.mjs" "<archivo>" --proyecto <CODIGO> --modulo <MOD-…> --titulo "<título>" --resumen "<resumen>" --ticket "<ticket>" --servidor "<servidor>" [--fecha AAAA-MM-DD] [--version <v>]
   ```
   Sin `servidor` en la respuesta de `request_upload`, omita `--servidor`: el script usa `KB_URL`
   (admite la URL del MCP). Sin ticket, omita `--ticket`: el script usa `KB_TOKEN`. Si falta lo que
   necesita, el script lo dice y termina con 2: pida al usuario que defina la variable que nombra.
8. **Resultado.** Informe el `DOC-…` y la ruta que devolvió el script. Si el usuario trabaja en una
   entrada relacionada (fix, opción, módulo), ofrezca enlazarla con `update_entry` (`add_relation` en
   `relacionados`).

## Si el servidor rechaza la subida

| Respuesta | Qué hacer |
|---|---|
| `POSSIBLE_DUPLICATE` con `nueva_version_documento` | Ya existe un `DOC-…` con ese mismo archivo o ese nombre. Pregunte si es una versión nueva; si lo es, pida otro ticket y repita con `--version-de <DOC-…> --notas "<qué cambió>"` |
| `WRONG_PROJECT` con `usar_proyecto_del_repositorio` | El repositorio es de otro proyecto (`details.proyectos`): use ese código |
| `NOT_FOUND` con `registrar_repositorio` | Ningún proyecto declara el repositorio: lo agrega el administrador |
| `FORBIDDEN` | El usuario no tiene rol contribuidor o no tiene ese proyecto: lo resuelve el administrador |
| `INVALID_ARGUMENT` con `problemas` | Formato no permitido, macros, archivo que no corresponde a su extensión o secreto en un archivo de texto: explique el problema y no lo reintente sin cambiar el archivo |
| `TOO_LARGE` | Supera el límite del servidor (50 MB): pida al administrador |
| `invalid_token` (401) | Con ticket: venció o ya se usó; pida otro con `request_upload` y repita una sola vez. Sin ticket: el token del usuario venció o fue revocado, y pide uno nuevo al administrador |

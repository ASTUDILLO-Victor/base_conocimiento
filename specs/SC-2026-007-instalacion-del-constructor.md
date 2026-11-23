---
id: SC-2026-007-instalacion-del-constructor
tipo: cambio
clase: funcion
estado: lista
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-23
programa: Etapa 6 replanteada — grafos de código
paso: R7
horas: 4
depende_de: [SC-2026-004]
repos: [kb-mcp]
modulos:
  - kb-mcp/scripts/instalar-constructor.ps1
  - kb-mcp/README.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # token de la cuenta de servicio y credencial de GitLab en la máquina
  toca_multitenencia: false
requiere_aprobacion_humana: true  # la credencial de GitLab la crea y la guarda una persona
---

# SC-2026-007 — Instalar el constructor en el servidor como servicio

## Problema
El constructor (SC-2026-004) tiene que correr siempre, junto al servidor de la base, arrancar solo con la máquina y
sobrevivir a reinicios, con sus requisitos (git, graphify fijado en una versión) y sus dos secretos (el token de su
cuenta de servicio y la credencial de GitLab) guardados fuera del panel y del vault. Hoy no hay guía ni script para eso.

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- `package.json:7-8`: el paquete exige Node ≥ 24; en esta PC `node -v` = v24.18.0, `git` 2.55.0, `uv` 0.12.7,
  `graphify --version` = 0.9.57 (herramienta de uv).
- `scripts/kb-grafo.mjs:9,23`: el patrón de variables que ya usa el kit para subir (`KB_URL`, `KB_TOKEN`).
- `src/service/users.ts:210-212`: la cuenta de servicio del constructor necesita `auth.database`; el servidor real
  (`kb-servidor/kb.config.json`) la tiene desde el 2026-11-19.
- `docs/05-guias/01-instalacion-servidor.md:360-422`: la Guía 1 deja el servidor como tarea programada «KB servidor»
  (`Register-ScheduledTask`, al iniciar el sistema, cuenta de servicio sin sesión abierta, hasta 5 reinicios cada
  minuto, salida a un log) y trae la alternativa con NSSM (`:436`). El constructor sigue el mismo patrón.
- En esta PC `LongPathsEnabled` = 0 (registro `HKLM\SYSTEM\CurrentControlSet\Control\FileSystem`, 2026-11-23), y el
  servidor real no arranca solo: se levanta a mano con una ventana (el 2026-11-23 estaba caído tras un reinicio).
- Medido el 2026-11-19: graphify **falla** en Windows si la ruta del espejo es larga: con el espejo en la carpeta
  temporal de la sesión, la caché `graphify-out\cache\ast\v0.9.57-s2\<64 hex>.<sufijo>.tmp` llegó a 275 caracteres
  (> 260, límite clásico de Windows) y `graphify update` salió con error a los 17 s. La raíz de los espejos debe ser
  corta (`C:\kb-grafos\espejos`) o la máquina debe tener habilitadas las rutas largas.
- `docs/05-guias/` (guías PDF) las mantiene otra sesión: aquí solo se anota que deben actualizarse.
- Las copias del usuario en esta PC usan sus credenciales personales de git (comprobado con `git ls-remote`, ~5 s por
  repositorio): el servidor necesita una credencial propia que no dependa de una persona.

## Comportamiento esperado
- `scripts/instalar-constructor.ps1` (UTF-8 con BOM, como `kit/instalar.ps1`), corrido una vez como administrador
  en la máquina del servidor (`-Graphify <versión>`, por omisión 0.9.57):
  1. Comprueba Node ≥ 24, git, uv, `graphify --version` = la fijada (si falta o es otra: `uv tool install
     graphifyy==<versión>`) y al menos 20 GB libres en la unidad de los espejos (SC-2026-004). Informa
     `LongPathsEnabled` pero no lo cambia.
  2. Crea la cuenta local `kb-constructor` (distinta de la del servidor, con una contraseña al azar que nadie ve) y el
     derecho «Iniciar sesión como proceso por lotes».
  3. Crea `C:\kb-grafos\espejos` (o la carpeta indicada, con aviso si la ruta supera 40 caracteres) con permisos solo
     para `kb-constructor` y los administradores.
  4. Pide el token `kb_` de la cuenta de servicio `constructor-grafos` y el deploy token de GitLab con
     `Read-Host -AsSecureString`, y los guarda como variables de entorno de `kb-constructor` (`KB_URL`, `KB_TOKEN`,
     `KB_GITLAB_TOKEN`); nunca los muestra ni los escribe en archivos.
  5. Registra la tarea programada «KB constructor» como la «KB servidor» de la Guía 1 (`Register-ScheduledTask`, al
     iniciar el sistema, con `kb-constructor`, sin sesión abierta, sin límite de tiempo, hasta 5 reinicios cada minuto)
     que corre `node src\cli\kb.ts constructor` desde la carpeta de kb-mcp, con su salida en
     `C:\kb-grafos\constructor.log` (rotado).
  6. Prueba de humo: `kb constructor --una-vez` contra el servidor; muestra repos vistos, construidos y errores.
- README: sección «Constructor de grafos» (requisitos, instalación, cómo ver el estado en el panel, cómo rotar las
  credenciales) y «Actualizar graphify»: lo hace el administrador a mano, nunca solo: probar la versión nueva con `uvx`
  sobre un repo, subirla a un servidor de prueba y comparar consultas como en G3; si coincide, volver a correr el script
  con `-Graphify <versión>`; el constructor ve el cambio y reconstruye todo de cero (SC-2026-004).

## Criterios de aceptación
1. `[mecanico]` `node --test test/texts.test.ts` sale 0 con la sección nueva del README y el script (imperativo formal,
   sin voseo).
2. `[mecanico]` `powershell -NoProfile -File scripts\instalar-constructor.ps1 -Comprobar` sale 0 en esta PC y
   lista los requisitos encontrados (con el disco libre y `LongPathsEnabled`) sin pedir credenciales, crear cuentas
   ni registrar nada.
3. `[manual]` instalación real en la máquina del servidor: tras reiniciarla, el panel muestra el latido del constructor
   en menos de 2 minutos, la tarea corre como `kb-constructor`, otra cuenta que no es administradora no puede abrir
   `C:\kb-grafos\espejos`, y `constructor.log` no contiene ninguno de los dos tokens.
4. `[manual]` medir la primera construcción completa de front, financiero y CASAV desde cero en esa máquina
   (no se midió aquí: el intento en la carpeta temporal falló por la ruta larga).

## Alcance
- Script de instalación con modo `-Comprobar`, cuenta local, tarea programada, carpeta y permisos, guardado de las
  credenciales, secciones del README.

## Fuera de alcance
- Las guías PDF (`docs/05-guias`): las actualiza la sesión que las mantiene.
- Linux: el servidor del equipo es Windows; el anexo Linux se escribe si se muda.
- Instalar la base misma o activar `auth.database`: prerrequisitos del programa, con su propia guía.
- Crear el deploy token en GitLab: lo hace una persona con rol Owner o Maintainer (análisis §5).
- Registrar como tarea el servidor de esta PC (hoy se levanta a mano): lo cubre la Guía 1 en el servidor definitivo;
  aquí queda como pendiente aparte.
- Habilitar las rutas largas de Windows o actualizar graphify de forma automática.

## Para revisar (contestado el 2026-11-23)
1. ¿Tarea programada o NSSM? **Tarea programada**, igual que «KB servidor» en la Guía 1; NSSM queda como alternativa
   de TI.
2. ¿Qué cuenta de Windows? **Una local propia, `kb-constructor`, distinta de la del servidor**: el servidor es lo
   expuesto a la red y el constructor guarda el token que lee todos los repos.
3. ¿Variables de entorno o almacén de credenciales? **Variables de entorno de esa cuenta**: Windows no trae cómo leer el
   almacén sin una dependencia nueva (`cmdkey` solo guarda).
4. ¿Rutas largas o raíz corta? **Raíz corta**; habilitar las rutas largas cambia toda la máquina y además pide ajustar git.
5. ¿Quién actualiza graphify? **El administrador, a mano**, con los pasos del README; el cambio de versión dispara la
   reconstrucción de cero.

## Trazas
- `base_conocimiento/analisis-grafos.md` §4.2, §5 y §10 (decisiones 2 y 4, aprobadas el 2026-11-19).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 (antes G5: tarea programada en esta PC).
- G4b `ff36a23` (aviso de grafo viejo si el constructor deja de enviar), SC-2026-004.

---
id: SC-2026-007-instalacion-del-constructor
tipo: cambio
clase: funcion
estado: borrador
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-19
programa: Etapa 6 replanteada — grafos de código
paso: R7
horas: 4
depende_de: [SC-2026-004]
repos: [kb-mcp]
modulos:
  - kb-mcp/herramientas/instalar-constructor.ps1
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

## Evidencia (verificada contra el código el 2026-11-19)
- `package.json:7-8`: el paquete exige Node ≥ 24; en esta PC `node -v` = v24.18.0, `git` 2.55.0, `uv` 0.12.7,
  `graphify --version` = 0.9.57 (herramienta de uv).
- `scripts/kb-grafo.mjs:9,23`: el patrón de variables que ya usa el kit para subir (`KB_URL`, `KB_TOKEN`).
- `src/service/users.ts:210-212`: la cuenta de servicio del constructor necesita `auth.database`; el servidor real
  (`kb-servidor/kb.config.json`) todavía no la tiene.
- Medido el 2026-11-19: graphify **falla** en Windows si la ruta del espejo es larga: con el espejo en la carpeta
  temporal de la sesión, la caché `graphify-out\cache\ast\v0.9.57-s2\<64 hex>.<sufijo>.tmp` llegó a 275 caracteres
  (> 260, límite clásico de Windows) y `graphify update` salió con error a los 17 s. La raíz de los espejos debe ser
  corta (`C:\kb-grafos\espejos`) o la máquina debe tener habilitadas las rutas largas.
- `docs/05-guias/` (guías PDF) las mantiene otra sesión: aquí solo se anota que deben actualizarse.
- Las copias del usuario en esta PC usan sus credenciales personales de git (comprobado con `git ls-remote`, ~5 s por
  repositorio): el servidor necesita una credencial propia que no dependa de una persona.

## Comportamiento esperado
- `herramientas/instalar-constructor.ps1` (UTF-8 con BOM, como `kit/instalar.ps1`), corrido una vez como administrador
  en la máquina del servidor:
  1. Comprueba Node ≥ 24, git, uv y `graphify --version` = la fijada (si falta: `uv tool install graphifyy==0.9.57`).
  2. Crea `C:\kb-grafos\espejos` (o la carpeta indicada, con aviso si la ruta supera 40 caracteres) con permisos solo
     para la cuenta que corre el constructor y los administradores.
  3. Pide el token `kb_` de la cuenta de servicio `constructor-grafos` y el deploy token de GitLab con
     `Read-Host -AsSecureString`, y los guarda como variables de entorno de esa cuenta (`KB_URL`, `KB_TOKEN`,
     `KB_GITLAB_TOKEN`) o en el almacén de credenciales de Windows; nunca los muestra ni los escribe en archivos.
  4. Registra una tarea programada «al iniciar» (`schtasks /SC ONSTART`) que corre `node src\cli\kb.ts constructor`
     desde la carpeta de kb-mcp, con reinicio si termina, y su salida en `C:\kb-grafos\constructor.log` (rotado).
  5. Prueba de humo: `kb constructor --una-vez` contra el servidor; muestra repos vistos, construidos y errores.
- README: sección «Constructor de grafos» (requisitos, instalación, actualización de graphify, cómo ver el estado en el
  panel, cómo rotar las credenciales). El panel (SC-2026-006) muestra si el constructor late.

## Criterios de aceptación
1. `[mecanico]` `node --test test/texts.test.ts` sale 0 con la sección nueva del README y el script (imperativo formal,
   sin voseo).
2. `[mecanico]` `powershell -NoProfile -File herramientas\instalar-constructor.ps1 -Comprobar` sale 0 en esta PC y
   lista los requisitos encontrados sin pedir credenciales ni registrar nada.
3. `[manual]` instalación real en la máquina del servidor: tras reiniciarla, el panel muestra el latido del constructor
   en menos de `intervaloMinutos` y `constructor.log` no contiene ninguno de los dos tokens.
4. `[manual]` medir la primera construcción completa de front, financiero y CASAV desde cero en esa máquina
   (no se midió aquí: el intento en la carpeta temporal falló por la ruta larga).

## Alcance
- Script de instalación con modo `-Comprobar`, tarea programada, carpeta y permisos, guardado de las credenciales,
  sección del README.

## Fuera de alcance
- Las guías PDF (`docs/05-guias`): las actualiza la sesión que las mantiene.
- Linux: el servidor del equipo es Windows; el anexo Linux se escribe si se muda.
- Instalar la base misma o activar `auth.database`: prerrequisitos del programa, con su propia guía.
- Crear el deploy token en GitLab: lo hace una persona con rol Owner o Maintainer (análisis §5).

## Para revisar
1. ¿Tarea programada «al iniciar» (propuesta: sin dependencias nuevas) o servicio de Windows con NSSM (reinicio y
   registros más finos, pero es un binario más)?
2. ¿Con qué cuenta de Windows corre: una cuenta de servicio del dominio o la misma que corre la base?
3. ¿Credenciales en variables de entorno de esa cuenta o en el almacén de credenciales de Windows?
4. ¿Se habilitan las rutas largas de Windows en la máquina del servidor, o basta con una raíz corta para los espejos?
5. ¿Quién actualiza graphify cuando salga una versión nueva y cómo se prueba antes (el formato puede cambiar)?

## Trazas
- `base_conocimiento/analisis-grafos.md` §4.2, §5 y §10 (decisiones 2 y 4, aprobadas el 2026-11-19).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 (antes G5: tarea programada en esta PC).
- G4b `ff36a23` (aviso de grafo viejo si el constructor deja de enviar), SC-2026-004.

---
id: KB-DIS-000
tipo: documento
titulo: Diseño (Fase 2) — v2 sin GitLab
estado: propuesta
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# Diseño (Fase 2) — v2, sin GitLab

> **Cambio de dirección (2026-10-28)**: vault Obsidian **en un servidor interno**; los desarrolladores
> se conectan **solo por MCP**; el administrador cura el vault. **No se usa GitLab.** Desde el
> 2026-11-10 los contribuidores también cargan documentos en sus proyectos (ADR-019).

## 1. Documentos

| Documento | Contenido |
|---|---|
| [`arquitectura-despliegue.md`](arquitectura-despliegue.md) | escenario, componentes, servidor, concurrencia, clientes, respaldo |
| [`estructura-vault.md`](estructura-vault.md) | árbol, IDs, nombres de archivo, frontmatter, plantillas, Bases, reglas del validador |
| [`policy/frontmatter.schema.json`](../../policy/frontmatter.schema.json) | JSON Schema 2020-12 (lo usa el código de `kb-mcp`) |
| [`contratos-mcp.md`](contratos-mcp.md) | las 12 herramientas de `kb` por rol y las 5 de `kb-grafos`, errores, límites, algoritmo de escritura |
| [`seguridad.md`](seguridad.md) | modelo de confianza, roles, amenazas, secretos, auditoría |
| [`ciclo-del-conocimiento.md`](ciclo-del-conocimiento.md) | para la dirección: cómo entra una entrada, cómo se verifica, qué es una propuesta (diez líneas y un diagrama) |
| [`mapeo-engram.md`](mapeo-engram.md) | mapeo, normalización de proyectos, procedimiento y retiro |
| [`trazabilidad-criterios.md`](trazabilidad-criterios.md) | 14 criterios y §7 → diseño → evidencia |
| [`adr/`](adr/) | ADR-001 … ADR-026 (ADR-020: la evidencia de un cambio resuelto y la reverificación; ADR-021: el kit de Claude Code; ADR-022: un proyecto con varios repositorios y las familias de forks; ADR-023: cuentas con contraseña y segundo factor en MySQL, y OAuth para los agentes; ADR-024: el mapa de la base de datos de un proyecto; ADR-025: el grafo de código central, en el MCP `kb-grafos`, construido desde GitLab y administrado desde el panel; ADR-026: la compuerta del ciclo en GitLab, diseñada y sin activar) |
| [`../sql/`](../sql/) | `kb_usuarios-v2.sql`: la base de las cuentas en MySQL (ADR-023), que corre el DBA o el administrador |
| [`../04-panel-administracion.md`](../04-panel-administracion.md) | panel de administración: encendido, pantallas, API `/api/admin`, seguridad y prueba de humo |

## 2. Resumen

- **Servidor interno** con: el vault `BaseConocimiento/` (Markdown, formato Obsidian) + **git local**
  para el historial (sin remoto, invisible para los usuarios) + el servicio **`kb-mcp`** (Node 24,
  HTTPS, solo red interna/VPN) + Obsidian para el administrador.
- **Desarrolladores**: Claude Code → `kb-mcp` con un **token personal** que emite el administrador,
  y el kit `kb` (ADR-021): `/kb:contexto` al empezar una tarea, `/kb:cerrar` al terminarla, `/kb:doc`,
  `/kb:qa` para QA y `/kb:lider` para los líderes.
  Consultan lo que dejaron otros; sus aportes de bajo riesgo se publican al instante
  (`verificacion: pendiente`); lo sensible queda como **propuesta** hasta que un revisor la apruebe.
- **Roles**: lector, contribuidor, revisor y admin, por usuario y proyecto, en la configuración del servidor.
- **Administrador**: Obsidian y la CLI `kb` en el servidor y, si lo enciende, un panel web que solo
  responde en el propio servidor (ADR-015); un revisor entra al panel para aprobar y verificar
  (ADR-018).
- **Engram** se retira: conocimiento → vault vía MCP; memoria personal → memoria nativa de Claude Code.
- **Respaldo** diario fuera del servidor con `kb respaldo` (bundle del vault y del código, configuración y
  auditoría, cifrados) y simulacro mensual con `kb restaurar` (guía, Parte 8). Qué hacer si quien
  administra no está: [`06-relevo.md`](../06-relevo.md).

## 3. Decisiones

| # | Decisión | Estado |
|---|---|---|
| 1 | Vault en un servidor con Obsidian, sin GitLab | **resuelta** (ADR-001) |
| 2 | MCP central; devs solo vía MCP; curaduría solo del administrador; documentos también por contribuidores desde el 2026-11-10 | **resuelta** (ADR-002, ADR-013, ADR-019) |
| 3 | Servidor real (SO, host, DNS, certificado, puerto, ubicación de respaldo) | pendiente — no bloquea: se desarrolla en esta máquina |
| 4 | Tabla de normalización de proyectos de Engram (`mapeo-engram.md` §3) | pendiente — necesaria para la migración |
| 5 | Proyecto piloto | propuesto: `muranov2-erp` |
| 6 | Confirmar que este requerimiento reemplaza al spec previo ("no reemplazar Engram") | propuesto: sí (ADR-011) |
| 7 | Revisores (personas reales) | **resuelta** (2026-11-05): revisa el administrador; un segundo revisor entra al panel con su propio token cuando haga falta (ADR-018) |
| 8 | Kit de Claude Code: plugin `kb` sin la conexión al MCP, repartido como zip desde la PC del administrador hasta migrar a un servidor | **resuelta** (2026-11-11, ADR-021) |
| 9 | Fixes con evidencia: «resuelto» exige repositorio, rama y commits; `verificado` deja de ser un estado; lo verificado vuelve a la cola si cambia lo que afirma | **resuelta** (2026-11-11, ADR-020); rige en el servidor real desde el despliegue de la etapa 3 |
| 10 | Varios repositorios: un proyecto por producto (MV3 con un módulo por microservicio y el repositorio de cada uno), un repositorio de un solo proyecto, y los forks unidos por `familia` | **resuelta** (2026-11-11, ADR-022); familias y repositorios de los módulos de MV3 se cargan al desplegar la etapa 3 |
| 11 | Cuentas: usuario, contraseña y segundo factor en MySQL (`kb_usuarios`), OAuth 2.1 para Claude Code, cada token en un solo canal, recuperación por un enlace del administrador | **resuelta** (2026-11-12, ADR-023); se construye en la etapa 4 (U1 a U6); la base ya existe en el servidor de bases |
| 12 | Mapa de la base de datos: la estructura de una base de desarrollo (nunca sus datos) como una nota `tabla` por tabla, con un usuario de solo lectura, en dos pasos (`kb bd extraer` y `kb bd importar`) | **resuelta** (2026-11-17, ADR-024); hecha en la etapa 5 (B1 a B5); falta la importación real de MV3 con el usuario de solo lectura del DBA |

## 4. Avance (2026-11-09)

**Hecho en esta máquina, que hace de servidor**:
- Evidencia y reverificación (etapa 3, bloque F, 2026-11-12; ADR-020): un fix o una funcionalidad
  `resuelto` se registra con repositorio, rama y commits (si falta algo, `declarar_evidencia`);
  reabrir o descartar pide motivo; una entrada verificada vuelve a pendiente si cambia su cuerpo, su
  estado o su evidencia; el informe de salud y el panel muestran los resueltos sin evidencia, los
  resueltos sin verificar hace más de 14 días y los cambios estancados más de 90; en la ficha, cada
  commit enlaza a GitLab. En el servidor real rige desde el despliegue de la etapa, con el kit 0.6.0.
- Varios repositorios (etapa 3, R2 a R5, 2026-11-12; ADR-022): `get_project` por la URL de un
  repositorio trae sus módulos (`modulos_del_repositorio`) y, si otra ficha comparte la URL,
  `otros_proyectos`; un módulo declara su `repositorio` y su `rama_principal` (panel, CLI, API), el
  proyecto su `rama_principal`; el alta de un proyecto con la URL de otro se rechaza; buscar y listar
  por `familia` recorre todos los forks de un producto que el usuario ve.
- Panel (Fase K, 2026-11-09): «Nueva entrada» crea fix, funcionalidad, decisión, conocimiento,
  arquitectura, opción y opción nueva con el estado que declara la persona, y una entrada restringida
  se propone; «Proponer un cambio» renombra, mueve, archiva, elimina o reemplaza el contenido por
  propuesta, y un cambio sensible ofrece «Proponer este cambio» con lo que se quiso guardar; una
  propuesta de una persona queda con `origen: humano`. La auditoría se filtra por canal y por
  referencia (en todos los meses) y se exporta en JSONL; Inicio muestra los avisos del servidor, los
  tokens por vencer y los archivos sin confirmar, y se actualiza solo; una sesión que vence conserva
  lo escrito y vuelve a la misma página, y el panel avisa cuando vence el propio token. Pendientes de
  verificación cuenta solo lo verificable (sin usuarios, propuestas ni índices).
- Gobierno (Fase J, 2026-11-06): nombres de usuario reservados; una lista de proyectos vacía es
  ningún proyecto y cada código debe existir; el token vence a lo sumo en un año y cada respuesta MCP
  dice cuántos días le quedan (`expira_en_dias`, `aviso_token`); revisar y verificar son actos de una
  persona, nunca de un agente, y el revisor entra al panel con su token (ADR-018); el contenido
  sensible se crea por propuesta (`crear`) y se retira por propuesta (`archivar`: cambiar `estado`
  hacia o desde `archivado` u `obsoleto` es sensible); eliminar nombra las entradas que enlazan a esa
  y sugiere archivar; mover lleva el archivo (y el adjunto de un documento) al módulo de destino.
- Respaldo y restauración: `kb respaldo` (bundle, configuración y auditoría cifrados, con manifiesto) y
  `kb restaurar` (verifica cada archivo y compara la copia con el manifiesto); la restauración del panel
  recupera una entrada eliminada; tarea programada diaria y simulacro mensual (guía, Parte 8).
- `kb-mcp` v0.1.0: 12 herramientas del MCP `kb` por rol (un lector ve 8; contribuidor, revisor y
  administrador, 12; revisar y verificar son del panel, ADR-018, y auditar y restaurar también, SC-2026-041; `report_entry`, SC-2026-034) y 5 de lectura en el MCP `kb-grafos`
  (ADR-025); HTTP con token, límites por dirección IP y por usuario
  y `Host`/`Origin` verificados; stdio de desarrollo; auditoría encadenada con el mismo `request_id`
  que el commit; sondeo de ediciones manuales con período de calma.
- CLI `kb`: `init`, `proyecto crear`, `modulo crear`, `doc registrar|actualizar`,
  `usuarios crear|listar|revocar|renovar`, `reparar identidad`, `validar`, `serve`, `stdio`,
  `auditoria verificar`, `respaldo` y `restaurar`. Los que escriben en el vault corren como un
  administrador activo registrado (ADR-005); respaldar y restaurar solo leen y no lo exigen.
- La CLI, el MCP y el panel llaman a los mismos casos de uso (ADR-014).
- Panel de administración (ADR-015): apagado por defecto y, encendido, solo en `127.0.0.1:8788`.
  Inicio, Proyectos y Módulos, Documentos, Entradas, Propuestas, Verificación, Usuarios, Auditoría y
  Salud, con Preact y htm sin build ([`../04-panel-administracion.md`](../04-panel-administracion.md)).
- Calidad: `npm run check` = tipado estricto de `src/`, `test/`, `scripts/` y `web/`, Biome y las
  pruebas automáticas (dominio, servicio con git real, HTTP de punta a punta, la CLI como proceso y
  el panel: su API y los módulos de `web/`).
- Vault `BaseConocimiento/` con los proyectos ERP, ASM, FIDU, BVG y CASAV, sus índices, los
  módulos y documentos del ERP y lo que registran los compañeros desde el 2026-11-04; configuración
  del servidor en `kb-servidor/`.
- Documentos: `kb doc registrar` / `kb doc actualizar`, por proyecto o por módulo (ADR-010).

**Hoja de ruta (aprobada el 2026-10-29; inventario de lo que faltaba, el 2026-11-04)**: correcciones
(A), casos de uso compartidos (B), identidad de la CLI (C), calidad y documentación (D), el panel de
administración (F, ADR-015, con su prueba de humo en un vault de prueba), correcciones para los
desarrolladores (G, ADR-016 y ADR-017), robustez del servidor (H), respaldo (I), gobierno (J,
ADR-018) y el panel (K: nueva entrada y propuestas desde el panel, auditoría por referencia y
exportable), hechas. Sigue la migración y el retiro de Engram (L). En paralelo: despliegue.

**Decisión del usuario (2026-10-28)**: las fichas de módulos y opciones **no se generan desde el
código**; las crean los desarrolladores por MCP a medida que trabajan (base orgánica).

**Identidad del administrador (2026-10-30)**: hasta el commit `a238ac9`, la CLI firmaba todo como
`administrador`, un nombre que nunca fue un usuario registrado. Con la confirmación del usuario,
`kb reparar identidad --de administrador --a vastudillo` pasó esa autoría a `USR-vastudillo` en un
solo commit `kb(reparar)` y borró `_Usuarios/administrador/`. Las líneas de auditoría anteriores
conservan `user: administrador` y los commits viejos conservan el autor «Administrador KB»: la
cadena de auditoría y el historial no se reescriben.

**`MOD-COD` en la auditoría (2026-10-28)**: la línea de la edición manual del commit `85e1c5b` del
vault lista el ID `MOD-COD`, que no es una entrada: es el ID de ejemplo de la plantilla
`_Sistema/Plantillas/modulo.md`. La primera versión de la sincronización manual tomaba como entrada
cualquier `.md` modificado; desde el commit `60593d3` de `kb-mcp` ignora `_Sistema/`, igual que la
carga del vault. La línea se conserva.

**Pendiente**:
- Pruebas reales: desde el 2026-11-04 los compañeros registran módulos y fixes en ASM, FIDU y BVG
  contra esta máquina por HTTPS, con el nombre en su `hosts`, y un segundo revisor ya revisa en el
  panel. Falta que TI cree el registro DNS y autorice el puerto.
- `kb migrate engram`: migración de prueba con conciliación, desde el respaldo cifrado (Engram y
  `docs-knowledge`).
- Despliegue en el servidor real y retiro de Engram (Fase 5), con aprobación explícita.
- El panel se usa con el servidor real desde el 2026-11-04 (verificar y revisar); la prueba guiada de
  [`../04-panel-administracion.md`](../04-panel-administracion.md) §9.2 escribe en el vault real y se
  hace con la aprobación del administrador.

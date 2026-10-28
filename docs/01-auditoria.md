---
id: KB-DOC-001
tipo: documento
titulo: Auditoría técnica del entorno actual (Fase 1)
estado: borrador
origen: ia
verificacion: pendiente
fecha: 2026-10-28
fuentes: requerimiento.md
---

# Auditoría técnica del entorno actual (Fase 1)

> Documento generado por un asistente de IA (Claude Code) a partir de una inspección **de solo
> lectura**. Los hechos tienen evidencia (archivo, comando o conteo). Las inferencias están
> marcadas como tales y deben confirmarse. Ningún dato de origen fue modificado.

## 1. Alcance y método

- **Objetivo**: inventariar la configuración de Obsidian, Engram y Graphify en
  `C:\xampp\htdocs\muranov2_erp`, el uso real de Engram y las demás bases de conocimiento del
  equipo, como entrada para el diseño de la base de conocimiento central.
- **Método**: lectura de archivos, `git status/log/ls-files`, comandos de Engram de solo lectura
  (`stats`, `projects list`, `doctor`, `sync --status`, `context`) y apertura de la base SQLite en
  modo `mode=ro`.
- **Fuera de alcance**: el vault personal `C:\Users\vastudillo\Desktop\second brain` (no se inspeccionó por privacidad).

## 2. Hechos verificados

### 2.1 Entorno y herramientas

| Elemento | Hecho |
|---|---|
| Host Git | Todos los repos Murano usan `gitlab.viamatica.com` (p. ej. `murano1/murano-v2/erp/muranov2_erp.git`). Edición (CE/EE) y runners de CI: **no determinados**; ningún repo local tiene `.gitlab-ci.yml` |
| Toolchain | Node 24.18, npm 11.16, Python 3.14, uv 0.12.7, Go 1.26.5, Git 2.55 (`core.autocrlf=true`, credenciales con GCM), git-lfs 3.7.1, Docker 29.6, 7-Zip, gpg. No hay `sqlite3`, `gh`, `glab`, `pnpm` ni `composer` |
| Obsidian | 1.13.7, instalado por usuario. Tiene 8 vaults registrados y **ninguno usa plugins de la comunidad** (no hay Obsidian Git) |
| graphify | 0.9.57 (uv). Produce `graphify-out/` por repo, un MCP propio (`graphify-mcp`) y exportación a Obsidian |
| Claude Code | Plugins habilitados: engram 0.1.1, typescript-lsp, flightdeck. Servidores MCP: playwright, context7, sonarqube (docker) y engram (vía plugin). El sandbox no corre en Windows nativo |
| MCP propio | No existe código MCP desarrollado por el equipo |

### 2.2 `muranov2_erp`

- Rama actual `vastudillo`, último commit `8cf86b7a` ("chore: versiona stack de IA y grafo compartido", 2026-08-18).
- `Install-EngramObsidianGraphify.ps1` (versionado) es una plantilla genérica sin versiones fijadas:
  `winget` (Git, Go, uv, Claude Code), `go install …/engram@latest`, `uv tool install graphifyy`,
  `claude plugin install engram`, `.engram/config.json`, `winget install Obsidian`. **Sobrescribe
  `.obsidian/app.json` sin verificar** (L274-288) y escribe un bloque administrado en `CLAUDE.md` (L291-339).
- `.obsidian/` está ignorado (`.gitignore` L33) y solo contiene `app.json`. **El vault es la raíz
  completa del repo**, y los filtros de exclusión están pensados para .NET (no excluyen `murano*/`).
- `.engram/` solo tiene `config.json` (`{"project_name":"muranov2_erp"}`), sin chunks ni manifest.
- `graphify-out/` ocupa 676 MB; `graph.json` (113 MB) está versionado y modificado.
  Hay hooks de graphify instalados en `.git/hooks` (post-commit y post-checkout).
- `docs/knowledge/`: 18 archivos (3,2 MB), de los cuales **15 no están versionados**. Las 13 notas
  `.md` **no usan frontmatter, wikilinks ni tags**. Incluye la ficha de proyecto, `SETUP-IA`, el mapa
  SOAP, el manual de skills, el análisis de log de acceso, 1 bug (Redmine #25424) y `text-to-sql/`
  (5 diccionarios, `golden-queries.json` y un catálogo de esquema de 3,08 MB con 824 tablas).
- `CLAUDE.md` (16 KB, versionado): orden de consulta grafo → Engram → mapa SOAP (L174-182), y el
  flujo de bug exige una nota `docs/knowledge/bugs/BUG-<fecha>-<slug>.md` + `mem_save` (L244-248).
- `.mcp.json` (ignorado, sin historial) define `redmine` y `mysql` con **secretos en texto plano**.
- `spec.md — Knowledge Base Obsidian para Murano ERP v3.md` (sin versionar, 23,9 KB): define una
  KB para V3 y dice en L1261 **"No reemplazar Engram con Obsidian"** (Engram = memoria operativa,
  Graphify = grafo de código, Obsidian = KB humana).

### 2.3 Engram

**Instalación y datos**
- Datos en `C:\Users\vastudillo\.engram\`: `engram.db` (4,44 MB), **`engram.db-wal` (4,13 MB, activo)**,
  `engram.db-shm` y `protocol-mode.json` (`claude-code: slim`, `opencode: full`). No hay respaldos previos.
- Binarios: `go\bin\engram.exe` v1.20.0 (primero en PATH) y `AppData\Local\engram\bin\engram.exe`
  v1.19.0. Upstream: 3.6.0. `engram serve` está activo en 127.0.0.1:7437 (lo lanzan los hooks).

**Contenido** (snapshot del 2026-10-28)

| Tabla | Filas |
|---|---|
| observations | 370 (368 activas, 2 eliminadas lógicamente) |
| sessions | 134 |
| user_prompts | 29 (todos de OpenCode, 17-18/08) |
| memory_relations | 123 (64 not_conflict, 37 related, 1 compatible, 1 conflicts_with, 20 pendientes) |
| sync_mutations | 1.314 hacia `cloud`, ninguna confirmada (`doctor` reporta un bloqueo; cloud no está configurado) |

- Tipos: decision 98 · session_summary 82 · discovery 43 · bugfix 40 · manual 37 · architecture 22 ·
  project 17 · pattern 10 · config 9 · otros 11. Scope: 369 project / 1 personal.
- Período: 2026-07-14 → 2026-10-27. Contenido promedio: 2.377 caracteres (~875 KB en total).
- Calidad: 65 observaciones sin título; 107 `topic_key` (70 bajo `sdd/`); 18 revisadas; 266 en
  sesiones placeholder `manual-save-*`; `sessions.summary` nunca se llena.
- **24 proyectos**: pica 81, contenedor 68, muranov2_erp_asm 45, muranov2_erp 42, murano-v3 36,
  muranov2_erp_bvg 20, ambiente_v3 17, demo-ambiente-mv3 12, front 11, ambienteerpia 9,
  sandbox-gentle 7, muranov2_erp_casav 6, gobierno-ia 4, muranov1_erp_fidu 3; con 1 observación:
  seguridad, codigorecuperado, financiero, gateway, inventario, facturacionelectronica(1); y sin
  observaciones: facturacionelectronicapruebas, vastudillo, newambiente, base_conocimiento.

**Integración con Claude Code** (plugin `engram@engram` 0.1.1, compilado desde v1.19.0)
- MCP: `engram mcp --tools=agent` (18 herramientas).
- Hooks: `SessionStart` (startup/clear: lanza `serve`, crea la sesión e inyecta contexto;
  compact: re-inyecta y pide `mem_session_summary`), `UserPromptSubmit` (solo un aviso que apunta
  a un nombre de herramienta incorrecto), `SubagentStop` (captura pasiva, que nunca se dispara) y `Stop`.
- La skill `engram:memory` impone guardar de forma proactiva, usar `topic_key` y hacer
  `mem_session_summary` antes de cerrar; las instrucciones del MCP piden juzgar conflictos con `mem_judge`.

**Uso real** (175 transcripts, 28-09 → 28-10): `mem_save` 97, `mem_search` 52,
`mem_get_observation` 37, `mem_session_summary` 25, `mem_judge` 24, `mem_context` 14,
`mem_current_project` 5, `mem_update` 3. Las otras 10 herramientas no se usaron.

| Capacidad | ¿Se usa? | Volumen |
|---|---|---|
| Guardar + búsqueda de texto completo | Sí, es el núcleo | 368 obs |
| Inyección de contexto al iniciar | Sí (hook + 14 llamadas) | — |
| Resúmenes de sesión | Sí (25 llamadas) | 82 obs |
| `topic_key` / revisiones | Moderado | 107 claves, 18 revisadas |
| Juicio de conflictos | Sí (24 `mem_judge`) | 123 relaciones |
| Detección de proyecto | Sí (8 repos fijan `.engram/config.json`) | 24 proyectos |
| Captura de prompts | No en Claude Code (solo OpenCode, agosto) | 29 |
| Captura pasiva | No (nunca se dispara) | 0 |
| Sync por chunks git | Una vez (Contenedor, 2026-08-25) | 2 chunks |
| Sync cloud | No (pero la cola crece) | 1.314 sin confirmar |
| `obsidian-export` | Una vez (`muranov2_erp_asm/docs/knowledge/engram`, 2026-09-07) | 44 archivos |
| TUI / import / timeline | Sin evidencia de uso | — |

**Nota técnica**: `engram export` incluye sesiones, observaciones y prompts, pero **no las
relaciones**. La fuente completa para migrar es el snapshot SQLite.

### 2.4 Otras bases de conocimiento

| Fuente | Volumen | Características | Versionado |
|---|---|---|---|
| `Desktop\ambiente_v3\knowledge-base` | 128 notas, 787 wikilinks | estructura `00-INDEX`…`99-Metadata`; frontmatter uniforme (`type, name, status, source, tags`); vocabulario en `99-Metadata/Tags.md` | **no** (untracked, sin remoto) |
| `Desktop\AmbienteErpIA\hipocampo` | 17 notas | ADR `D-NNN`, specs `SC-AAAA-NNN` con campos de cumplimiento; plantillas y `METODOLOGIA.md` en `guarda\metodologia-specs` | git local sin remoto (5 commits) |
| `Desktop\MuranoV3\gobierno-ia` | 6 notas | mapas de API e interservicios, `reglas-flujo-ia.md` | git local sin remoto (3 commits) |
| `docs/knowledge` V2 | erp 18 · erp2 3 · asm 58 (46 vienen de `obsidian-export`) · bvg 2 · casav 1 · fidu 0 | fichas, mapas SOAP, bugs, diccionarios; ningún archivo idéntico entre repos | mezcla de versionado, sin versionar e ignorado |
| `muranov2_erp_bvg\bvg` (vault) | 27 archivos | manual de usuario y mapa SOAP (305 KB) | según el repo |
| `murano-pv-pica` (vault) | 44 archivos | manual de usuario, procesos, `GRAPH_REPORT` | según el repo |

`AmbienteErpIA\.claude\tooling\cablear-repos.mjs` escribe `.engram/config.json` (`murano-v3`) y la
integración de graphify en cada repo V3, y `sincronizar-a-repos` copia agentes y protocolos.
Fuera de alcance por no ser conocimiento Murano: `Panel-IA-Vault`, `superagentesv2`.

### 2.5 Contradicciones documentales detectadas

- `map_soap_bridge.py` está **versionado**, pero tres documentos dicen que está ignorado (ficha L142,
  `CLAUDE.md` L200-202, mapa SOAP L29/L221-224).
- Los hooks post-commit y post-checkout de graphify **están instalados**, pero `SETUP-IA` L36-42 y
  `.gitignore` L25 dicen que no deben instalarse (y el instalador lo recomienda en L371).
- La ficha del proyecto cita cifras del grafo anteriores al reporte vigente.

## 3. Inferencias (sin verificar)

1. Obsidian nunca abrió el vault de `muranov2_erp` (no hay `workspace.json`).
2. Casi todas las notas fueron escritas por agentes en sesiones; la procedencia solo aparece en la
   prosa, nunca en metadatos.
3. El MCP de Engram usa el binario 1.20.0 (por el orden del PATH). No se pudo listar los procesos para confirmarlo.
4. La detección de proyecto de Engram parte el conocimiento (`ambienteerpia` vs `murano-v3`).
5. Otros integrantes que hayan corrido el instalador tienen su propia `engram.db` local, no compartida.

## 4. Riesgos de pérdida de información

| Riesgo | Severidad | Estado |
|---|---|---|
| 15 archivos de `docs/knowledge` de `muranov2_erp` sin versionar | Alta | **Respaldado** (§5) |
| `ambiente_v3/knowledge-base` (128 notas) sin versionar ni remoto | Alta | **Respaldado** |
| hipocampo y gobierno-ia sin remoto | Media | **Respaldados** (copia + git bundle) |
| WAL de Engram sin checkpoint (copiar solo `.db` perdería datos) | Alta | Snapshot con la API de backup de SQLite |
| Volver a correr el instalador sobrescribe `.obsidian/app.json` y reinstala `engram@latest` | Media | Retirarlo en la Fase 5 |
| Actualizar Engram 1.20 → 3.6 antes de migrar (cambio de esquema) | Media | Congelar versión |
| Bases de Engram en otros equipos | Media | Herramienta de exportación por usuario (Fase 5) |

## 5. Respaldo realizado (Fase 1)

- **Ubicación**: `C:\Users\vastudillo\Respaldos\base_conocimiento\2026-10-28\` (fuera de todo repositorio).
- **Contenido** (`staging/`, 12 MB, 339 archivos):
  - `engram/engram-snapshot.db`: snapshot con la API de backup de SQLite desde una conexión
    `mode=ro`. `PRAGMA integrity_check = ok`. Archivo autocontenido (`journal_mode=DELETE`).
  - `engram/engram-export.json`: 134 sesiones, 370 observaciones y 29 prompts, generado desde una
    **copia restaurada**, no desde la base viva.
  - `fuentes/`: los `docs/knowledge` de V2, los vaults de bvg y pica, `ambiente_v3/knowledge-base`,
    hipocampo, `metodologia-specs`, gobierno-ia, el `spec.md` previo y 7 `CLAUDE.md` que referencian Engram.
  - `git-bundles/`: hipocampo y gobierno-ia (`git bundle verify` OK).
- **Exclusiones**: `.mcp.json`, `.env*`, claves y tokens, `workspace*.json`, `.git/`,
  `node_modules/` y `graphify-out/`. Dos notas de hipocampo excluidas por un falso positivo de la
  regla `*token*` (hablan de presupuesto de tokens del LLM) se revisaron y se reincorporaron.
- **Escaneo de secretos** (claves privadas, AWS, GitLab/GitHub/npm, JWT, URL con credenciales,
  asignaciones de password/key/token): **0 hallazgos con valor**. Hay menciones conceptuales
  (autenticación, nombres de columnas) que se volverán a revisar con un escáner más estricto antes de migrar.
- **Integridad**: `MANIFEST.sha256` con 339 entradas, dentro y fuera del staging; `sha256sum -c` OK.
- **Simulacro de restauración**: el snapshot, copiado a un `ENGRAM_DATA_DIR` temporal, reproduce
  exactamente `engram stats` (134 sesiones, 368 observaciones, 29 prompts) y los 24 proyectos con sus
  conteos. Al terminar, la copia temporal se eliminó.
- **Pendiente**: cifrar con 7-Zip AES-256 (contraseña custodiada por el responsable), verificar el
  archivo y eliminar el `staging/` en claro.

## 6. Hallazgos de seguridad fuera de alcance

Secretos en texto plano en `.mcp.json` de 8 repos, `~/.claude.json`, `AmbienteErpIA\.mcp.json`,
`ambiente_v3\.mcp.json` y `AmbienteErpIA\npm_token.txt`. No se copiaron a ningún respaldo.
**Recomendación**: moverlos a variables de entorno o al Administrador de credenciales de Windows y
rotarlos si alguna vez se compartieron.

## 7. Siguiente paso

Fase 2 (diseño) en `docs/02-diseno/`, que termina en una **compuerta de aprobación**.

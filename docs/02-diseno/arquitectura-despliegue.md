---
id: KB-DIS-005
tipo: documento
titulo: Arquitectura, sincronización, respaldo y despliegue (v2, sin GitLab)
estado: propuesta
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# Arquitectura, sincronización, respaldo y despliegue (v2, sin GitLab)

> **Cambio de dirección del 2026-10-28**: el vault Obsidian vive en un servidor y los
> desarrolladores se conectan solo por MCP. No se usa GitLab.

## 1. Escenario

- Los **desarrolladores** conectan su Claude Code al servidor `kb-mcp` con un token personal.
  Consultan lo que documentaron otros y registran lo que resuelven (fixes, decisiones, hallazgos).
  La base crece con cada aporte.
- El **administrador** es el único que trabaja directamente en el vault (Obsidian en el servidor):
  carga los documentos de cada proyecto en `doc/`, cura el contenido y revisa propuestas. Para
  usuarios, proyectos y documentos tiene también la CLI. Si enciende el panel de administración, que
  solo responde en el propio servidor (ADR-015), hace eso y además revisa propuestas, verifica
  entradas y consulta la auditoría y la salud desde el navegador.

## 2. Componentes

```text
 Claude Code de cada dev ──HTTPS + token──►  SERVIDOR INTERNO
                                            ┌─────────────────────────────────────────────┐
                                            │ kb-mcp (Node 24, servicio)                  │
                                            │  · autenticación por token, rol y proyectos │
                                            │  · índice en memoria + validación           │
                                            │  · escritura + commit en git local          │
                                            │  · auditoría encadenada                     │
                                            │  · panel de administración (opcional,       │
                                            │    solo en 127.0.0.1:8788)                  │
                                            │          │ lee / escribe                    │
                                            │          ▼                                  │
                                            │ BaseConocimiento/ (vault Obsidian)          │
                                            │  └─ .git  (historial local, sin remoto)     │
                                            │          ▲                                  │
                                            │ Obsidian y el navegador del panel (solo el  │
                                            │ administrador, por escritorio remoto)       │
                                            └──────────────┬──────────────────────────────┘
                                                           │ respaldo nocturno
                                                           ▼
                                            Ubicación de respaldo (otro servidor / NAS)
```

| Componente | Responsabilidad |
|---|---|
| **Vault `BaseConocimiento/`** | fuente de verdad en Markdown + adjuntos en `doc/`, organizada por proyecto |
| **git local** (dentro del vault) | historial de cada cambio: quién, cuándo, diff y restauración. Sin remoto; lo maneja `kb-mcp` y es invisible para los usuarios |
| **`kb-mcp`** | el **único canal** de los desarrolladores: identidad, permisos, validación, escritura, historial, auditoría |
| **Configuración de `kb-mcp`** (fuera del vault) | usuarios (tokens con hash, rol, proyectos), política y log de auditoría |
| **Obsidian en el servidor** | herramienta del administrador: navegar, curar, cargar documentos, revisar propuestas (vistas Bases) |
| **API de documentos** (ADR-019) | `POST /api/documents` en el puerto del MCP, con el token del desarrollador: sube un documento o una versión a sus proyectos desde su máquina (script `kb-subir.mjs`); mismas reglas, límites y auditoría (`client: api`) |
| **Panel de administración** (opcional, ADR-015) | pantalla web del administrador dentro de `kb-mcp`, solo en `127.0.0.1:8788`: usuarios y tokens, proyectos y módulos, documentos, entradas, propuestas, verificación, auditoría y salud, con los mismos casos de uso que la CLI y el MCP (`docs/04-panel-administracion.md`) |
| **Supervisor** (SC-2026-023) | `kb supervisor`, lo que arranca la tarea «KB supervisor» con la máquina, sin sesión abierta, con la cuenta local `kb-servicio` (`scripts\instalar-servidor.ps1`): arranca `kb serve` como hijo, le pasa los secretos por el canal del proceso, lo vuelve a arrancar si se cae (1, 2, 4… minutos, hasta 30), lo reinicia cuando el panel lo pide y vuelve a la última configuración (o a los secretos) con que arrancó si una nueva no lo deja arrancar en 90 s. No abre puertos; su registro, en `servidor.log` |
| **Respaldo** | `git bundle` del vault + configuración + auditoría, hacia otra ubicación |
| **MCP `kb-grafos`** (ADR-025) | un segundo servidor MCP en el mismo proceso y puerto (`/grafos/mcp`), con las consultas al grafo de código de cada proyecto (`graph_list`, `graph_query`, `graph_explain`, `graph_path`, `graph_summary`); mismo token, roles, acceso por proyecto y auditoría que `kb`, y opcional para cada desarrollador. Los grafos viven en `<configDir>/grafos`, fuera del vault |
| **Constructor de grafos** (ADR-025) | `kb constructor`, un proceso aparte en la misma máquina (tarea programada «KB constructor», cuenta local `kb-constructor`): pregunta a GitLab por la cabeza de cada rama, mantiene espejos de los repositorios en `C:\kb-grafos\espejos`, construye con graphify, arma los contratos entre repositorios y sube todo por `/api/graphs` con la cuenta de servicio `constructor-grafos`; se administra y se controla desde el panel |

```text
                 GitLab (solo lectura, deploy token)
                        │  git ls-remote cada 5 min · fetch --depth 1
                        ▼
 ┌──────────────── la misma máquina ─────────────────────────────────────────┐
 │ CONSTRUCTOR (kb-constructor)              kb-mcp                          │
 │  · espejos C:\kb-grafos\espejos            · /mcp          → MCP kb       │
 │  · graphify (solo AST)       ── sube ──►   · /grafos/mcp   → MCP kb-grafos│
 │  · contratos por reglas                    · /api/graphs   (constructor)  │
 │  · latido y trabajos         ◄─ plan ──    · panel: Grafos y Contratos    │
 └───────────────────────────────────────────────────────────────────────────┘
```

## 3. Servidor

- VM interna (Windows Server si el administrador usa Obsidian ahí por escritorio remoto; Linux
  también sirve con escritorio). Requiere **Node 24** y **git**.
- `kb-mcp` corre como **servicio** del sistema y escucha HTTPS (certificado interno), **accesible
  solo desde la red interna o VPN**. Abrir el puerto requiere autorización.
- Los desarrolladores **no tienen acceso al sistema de archivos del servidor**. Solo el
  administrador accede (escritorio remoto).
- Endpoints: `/mcp` (Streamable HTTP con token) y `/healthz` (sin datos del vault: `ok`, la hora de la
  última sincronización, y `problemas` y `avisos` como códigos estables —`vault_bloqueado`,
  `sincronizacion_fallida`, `auditoria_rota`, `usuarios_ilegibles`, `base_de_cuentas`; `auditoria_lineas_ilegibles`,
  `usuarios_registros_ilegibles`, `git_sin_respuesta`—; responde 503 mientras haya un problema, y una hora de sincronización
  vieja delata un sondeo detenido o en espera tras fallos). Con el panel
  encendido, además, `/admin/` (sus páginas) y `/api/admin/` (su API), en un segundo listener en
  `127.0.0.1:8788`: por el puerto del MCP responden 404, así que abrir el puerto del MCP a la red no
  expone el panel.
- Grafos de código (ADR-025): `/grafos/mcp` (el MCP `kb-grafos`, con el mismo token) y `/api/graphs`,
  por donde el constructor sube los grafos, pide su plan (`/api/graphs/plan`) e informa su estado
  (`/api/graphs/status`). `/healthz` avisa `grafos_desactualizados` si un grafo no se envía en 7 días.
- El constructor corre en la misma máquina con su propia cuenta y sus requisitos: git y Node para
  todos los usuarios, graphify fijado en una versión (lo instala `scripts\instalar-constructor.ps1`
  en `C:\kb-grafos\graphify`), al menos 20 GB para los espejos y salida a GitLab.

## 4. Escritura y concurrencia

- `kb-mcp` es el **único escritor** de los agentes y serializa sus escrituras con un mutex; las del
  panel pasan por el mismo mutex, porque corre en el mismo proceso. La CLI del administrador escribe
  desde otro proceso, con los mismos casos de uso (ADR-014).
- **Concurrencia optimista**: cada lectura devuelve `version` (hash del contenido). Toda
  actualización exige `expected_version`; si el archivo cambió (otro desarrollador o el
  administrador) → `VERSION_CONFLICT` con la versión actual. Nunca hay sobrescritura silenciosa.
- Cada escritura: validación → escaneo de secretos → escritura atómica (temporal + renombrado) →
  **commit** con autor = usuario verificado (ADR-005) → auditoría (solo después del commit).
- **Ediciones del administrador en Obsidian**: el sondeo las detecta (cada `watchIntervalSeconds`,
  10 s), espera a que pasen `quietSeconds` (20 s) sin cambios y hace commit con el autor de
  `manualAuthor`; la auditoría las registra como `user: servidor`. Así nada queda fuera del historial.
- Si el administrador y un agente tocan la misma nota a la vez, ambas versiones quedan en el
  historial y se puede restaurar cualquiera (riesgo bajo: el administrador edita poco y a mano).

## 5. Clientes (desarrolladores)

1. El administrador crea el usuario en el servidor (`kb usuarios crear …` o el panel); el token se muestra **una sola vez**.
2. El desarrollador guarda el token en una variable de entorno de usuario o en el Administrador de credenciales de Windows.
3. Registra el servidor en Claude Code (scope de usuario), con transporte HTTP y cabecera
   `Authorization: Bearer <token>`. No instala nada más.
4. Permisos `ask` para `create_entry`, `update_entry` y `propose_change`.
5. Regla en los `CLAUDE.md` de los repos (reemplaza las de Engram): consultar la KB antes de
   investigar y registrar lo resuelto al cerrar cada tarea.
6. Opcional: registrar también `kb-grafos` (`<servidor>/grafos/mcp`, la misma cabecera). El
   instalador del kit lo pregunta y el mv3-kit lo registra solo; `/kb:contexto` lo consulta antes
   que el grafo local y que Grep.

OpenCode, si sigue en uso, se conecta igual.

## 6. Respaldo y recuperación

| Qué | Cómo | Frecuencia |
|---|---|---|
| Vault + historial | `kb respaldo <carpeta>`: `git bundle create --all` del vault, con su sha256 en `manifiesto.json` | diaria (tarea programada «KB respaldo», 13:00) |
| Código del servidor (SC-2026-037) | `codigo.bundle`: `git bundle create --all` de la carpeta de `kb-mcp` desde la que corre `kb respaldo` (o la de `--fuentes`, la de desarrollo, con todas sus ramas); el manifiesto anota su commit y cuántos archivos tenía sin confirmar (`codigo`). El código no tiene remoto: esta es su copia fuera del servidor, y viaja solo cifrado (sin `KB_RESPALDO_CLAVE` el respaldo se hace sin él y el manifiesto lo dice en `problemas`). `kb restaurar … --fuentes <nueva>` lo clona con todas sus ramas y compara el commit | diaria, en el mismo respaldo |
| Configuración de `kb-mcp` (`kb.config.json`, `usuarios.json`, `grafos/config.json`) | en el mismo respaldo; `tls/` no viaja (la clave privada se queda en el servidor), ni los grafos, que el constructor vuelve a hacer | diaria |
| Auditoría | copia de los JSONL; la cadena se verifica sobre la copia y su cabeza queda en el manifiesto | diaria |
| Cifrado | cada archivo como `<nombre>.enc`: `KBR1` · sal (16) · iv (12) · AES-256-GCM · etiqueta (16); clave scrypt(`KB_RESPALDO_CLAVE`, sal, N=2^15); una sal por respaldo, un iv por archivo. El manifiesto va en claro (conteos, hashes, rutas). La copia en claro se arma en una carpeta temporal: al destino, que puede estar sincronizado, nunca llega nada sin cifrar. Al lado va, en claro y sin secretos, `descifrar.mjs` (`scripts/descifrar-respaldo.mjs`): abre un `.enc` con Node y nada más, porque el código viaja cifrado y sin él no habría con qué abrirlo ([`06-relevo.md`](../06-relevo.md) §4) | siempre que la variable exista |
| Simulacro | `kb restaurar <respaldo> --vault <nueva> --config <nueva>`: sha256 de cada archivo contra el manifiesto, clon del bundle sin remoto, comparación de commit, commits, entradas por tipo y auditoría (registros y cabeza); después `kb validar` y `kb serve` sobre la copia en otro puerto | mensual y antes del retiro de Engram |
| Entrada eliminada | en el panel, Entradas → Eliminadas (`POST /api/admin/entries/:id/restore` sin `expected_version`): vuelve del historial a su ruta original, con su adjunto | cuando haga falta |

El servidor es un punto único: **el respaldo fuera del servidor es obligatorio**. Destino de prueba:
la carpeta `OneDrive\Respaldos-KB` del administrador; en el servidor real, la ubicación que defina TI
(decisión 3 del [`README`](README.md)). La clave de cifrado vive en el gestor de contraseñas del
administrador y en la variable de entorno de su cuenta: sin ella el respaldo no se abre. Pasos:
[`../03-guia-instalacion-y-pruebas.md`](../03-guia-instalacion-y-pruebas.md), Parte 8.

## 7. Disponibilidad y mantenimiento

- Si `kb-mcp` cae, los agentes no acceden a la KB; el vault sigue intacto. El servicio se reinicia
  solo y reconstruye su índice desde los archivos.
- Si el constructor de grafos cae, la base sigue igual: los grafos quedan en su último commit, el
  panel muestra «sin latido» pasada una hora y a los 7 días salta el aviso de grafo viejo. La tarea
  lo reinicia hasta 5 veces; su registro está en `C:\kb-grafos\constructor.log`.
- Actualizaciones de `kb-mcp`: versión fijada, `npm ci` con lockfile y reinicio del servicio.
- Cambios de esquema: `version_esquema` en `_Sistema/Configuracion/kb.yaml` + `kb migrate schema`.
- Rotación de tokens: expiración por usuario y revocación inmediata (`kb usuarios revocar` o el panel).
- Engram queda **congelado** (sin actualizar) hasta su retiro.

## 8. Desarrollo local

Durante las Fases 3–4, esta máquina actúa como servidor: el vault en
`C:\Users\vastudillo\Desktop\base_conocimiento\BaseConocimiento\` y `kb-mcp` escuchando en
`127.0.0.1` (o por stdio); el panel, si se enciende, en `http://127.0.0.1:8788/admin/` (guía de
instalación, Parte 7). El despliegue en el servidor real es la Fase 5.

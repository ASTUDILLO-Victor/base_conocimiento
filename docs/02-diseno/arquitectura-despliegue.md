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
| **Panel de administración** (opcional, ADR-015) | pantalla web del administrador dentro de `kb-mcp`, solo en `127.0.0.1:8788`: usuarios y tokens, proyectos y módulos, documentos, entradas, propuestas, verificación, auditoría y salud, con los mismos casos de uso que la CLI y el MCP (`docs/04-panel-administracion.md`) |
| **Respaldo** | `git bundle` del vault + configuración + auditoría, hacia otra ubicación |

## 3. Servidor

- VM interna (Windows Server si el administrador usa Obsidian ahí por escritorio remoto; Linux
  también sirve con escritorio). Requiere **Node 24** y **git**.
- `kb-mcp` corre como **servicio** del sistema y escucha HTTPS (certificado interno), **accesible
  solo desde la red interna o VPN**. Abrir el puerto requiere autorización.
- Los desarrolladores **no tienen acceso al sistema de archivos del servidor**. Solo el
  administrador accede (escritorio remoto).
- Endpoints: `/mcp` (Streamable HTTP con token) y `/healthz` (sin datos del vault: `ok`, la hora de la
  última sincronización, y `problemas` y `avisos` como códigos estables —`vault_bloqueado`,
  `sincronizacion_fallida`, `auditoria_rota`, `usuarios_ilegibles`; `auditoria_lineas_ilegibles`,
  `usuarios_registros_ilegibles`—; responde 503 mientras haya un problema, y una hora de sincronización
  vieja delata un sondeo detenido o en espera tras fallos). Con el panel
  encendido, además, `/admin/` (sus páginas) y `/api/admin/` (su API), en un segundo listener en
  `127.0.0.1:8788`: por el puerto del MCP responden 404, así que abrir el puerto del MCP a la red no
  expone el panel.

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
4. Permisos `ask` para `create_entry`, `update_entry`, `propose_change`, `review_proposal` y `restore_version`.
5. Regla en los `CLAUDE.md` de los repos (reemplaza las de Engram): consultar la KB antes de
   investigar y registrar lo resuelto al cerrar cada tarea.

OpenCode, si sigue en uso, se conecta igual.

## 6. Respaldo y recuperación

| Qué | Cómo | Frecuencia |
|---|---|---|
| Vault + historial | `git bundle create --all` + sha256 hacia la ubicación de respaldo | nocturna (tarea programada) |
| Configuración de `kb-mcp` (usuarios, política) | copia cifrada | nocturna |
| Auditoría | copia del JSONL + cabeza de la cadena de hash | nocturna |
| Simulacro | restaurar el bundle en una carpeta limpia, `kb validar`, comparar conteos y levantar `kb-mcp` sobre la copia | mensual y antes del retiro de Engram |

El servidor es un punto único: **el respaldo fuera del servidor es obligatorio**.

## 7. Disponibilidad y mantenimiento

- Si `kb-mcp` cae, los agentes no acceden a la KB; el vault sigue intacto. El servicio se reinicia
  solo y reconstruye su índice desde los archivos.
- Actualizaciones de `kb-mcp`: versión fijada, `npm ci` con lockfile y reinicio del servicio.
- Cambios de esquema: `version_esquema` en `_Sistema/Configuracion/kb.yaml` + `kb migrate schema`.
- Rotación de tokens: expiración por usuario y revocación inmediata (`kb usuarios revocar` o el panel).
- Engram queda **congelado** (sin actualizar) hasta su retiro.

## 8. Desarrollo local

Durante las Fases 3–4, esta máquina actúa como servidor: el vault en
`C:\Users\vastudillo\Desktop\base_conocimiento\BaseConocimiento\` y `kb-mcp` escuchando en
`127.0.0.1` (o por stdio); el panel, si se enciende, en `http://127.0.0.1:8788/admin/` (guía de
instalación, Parte 7). El despliegue en el servidor real es la Fase 5.

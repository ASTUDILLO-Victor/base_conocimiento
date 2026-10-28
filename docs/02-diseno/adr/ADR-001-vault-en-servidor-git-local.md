---
id: ADR-001
tipo: decision
titulo: Vault Obsidian en un servidor interno con historial git local
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-10-28
fecha_decision: 2026-10-28
---

# ADR-001 — Vault Obsidian en un servidor interno con historial git local

> Decisión del usuario (2026-10-28): "con Obsidian en el servidor, sin GitLab". Reemplaza la
> propuesta anterior de alojar el vault en `gitlab.viamatica.com`.

## Contexto
Hoy el conocimiento está repartido en unos 6 lugares, varios sin versionar. Los interesados piden
**un vault Obsidian en un servidor** al que los desarrolladores se conecten vía MCP. El requerimiento
exige además historial, restauración, auditoría y control de concurrencia, y prohíbe asumir que una
carpeta compartida es segura.

## Decisión
- El vault `BaseConocimiento/` vive en una **carpeta del servidor interno**.
- El historial se lleva con un **repositorio git local** dentro del vault, **sin remoto**. Lo maneja
  `kb-mcp` (un commit por cambio) y es invisible para los usuarios.
- **No se comparte la carpeta** con los desarrolladores: su único acceso es el MCP (ADR-012).

## Consecuencias
- (+) Historial, diff, autoría y restauración sin construir un versionador propio ni sumar servicios.
- (+) Un solo escritor para los agentes (`kb-mcp`): sin conflictos de sincronización entre clientes.
- (−) El servidor es un punto único: el respaldo fuera del servidor es obligatorio.
- (−) Quien quiera navegar el vault en Obsidian debe hacerlo en el servidor (hoy, solo el administrador).

## Evidencia
Decisión del usuario; `01-auditoria.md` §2.4 (bases sin versionar); git 2.55 disponible.

## Alternativas
- **GitLab como servidor del vault**: descartado por decisión del usuario.
- **Carpeta compartida (SMB) editada por todos**: sin concurrencia ni auditoría. Descartada.
- **Versionado propio (copias en `.versions/`)**: reinventa git con menos garantías. Descartado.
- **Base de datos como almacenamiento**: pierde el formato Obsidian pedido. Descartada.

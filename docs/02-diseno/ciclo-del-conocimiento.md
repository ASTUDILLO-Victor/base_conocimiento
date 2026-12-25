---
id: DOC-KB-CICLO
tipo: documento
titulo: El ciclo del conocimiento — cómo entra, cómo se verifica y qué es una propuesta
fecha: 2026-11-10
---

# El ciclo del conocimiento: cómo entra, cómo se verifica y qué es una propuesta

Explicación corta para la dirección y los líderes. El detalle técnico está en
[`contratos-mcp.md`](contratos-mcp.md) (herramientas), [`seguridad.md`](seguridad.md) §2 (roles) y
ADR-007, ADR-017, ADR-018, ADR-019 y ADR-020.

## En diez líneas

1. El desarrollador cierra una tarea y su agente la registra en la base al instante (fix,
   funcionalidad, decisión o hallazgo), diciendo el estado real: reportado, en análisis, resuelto o
   descartado.
2. Para decir «resuelto» debe dar evidencia: repositorio, rama y commits; el agente comprueba antes,
   en la máquina del desarrollador, que el commit ya está en la rama remota (ADR-020; rige desde el
   despliegue de la etapa 3 del plan, con el kit 0.6.0; hasta entonces el servidor acepta «resuelto»
   con solo declararlo).
3. Nada espera aprobación para publicarse: toda entrada de la cola nace con «verificación:
   pendiente» y es visible desde ya. La base no se frena. Usuarios, índices, propuestas y tablas
   nacen «no verificable»: nadie los verifica (SC-2026-018).
4. La cola «Verificación» del panel muestra lo pendiente en dos clases (SC-2026-018). El
   **conocimiento** (fix, funcionalidad, decisión, conocimiento, opción nueva, arquitectura) va de
   la más antigua a la más nueva: QA o el líder abre la entrada, mira la evidencia (enlace al commit
   en GitLab) y, en su página, la marca «verificada», «devuelta al autor» o «no verificable», siempre
   con una nota de lo que comprobó (SC-2026-019). Quien la escribió o la editó por última vez no la
   verifica: puede devolverla, y la verifica otro. Lo devuelto le aparece primero a su autor en
   `/kb:contexto`, con el motivo, y vuelve a la cola cuando lo corrige. El **catálogo** (proyectos,
   módulos, opciones y documentos), que suele cargarse en tandas, se acepta por grupo (proyecto,
   módulo, autor y día) después de abrir una muestra que elige el servidor, en un solo commit. Lo
   hace una persona, nunca un agente.
5. Si después alguien edita el contenido, cambia el estado o la evidencia, la entrada vuelve a
   «pendiente» y reaparece en la cola (ADR-020). Reabrir o descartar un cambio pide un motivo, que
   queda en el historial. El conocimiento, las decisiones y la arquitectura verificados se **revisan de
   nuevo** a los 180 días de su verificación (SC-2026-035): aparecen en «Para revisar de nuevo», y quien
   revisa la verifica otra vez con su nota si sigue vigente (la fecha corre otros 180 días), la devuelve
   o propone retirarla. Un fix o una funcionalidad no vencen: son historia. La fecha se calcula, no se
   guarda en la nota.
6. Las propuestas son otra cosa y son pocas: solo para cambios sensibles (borrar, archivar,
   retirar o reactivar, reescribir, renombrar, mover, o contenido restringido o de cumplimiento). Un
   revisor distinto del autor las aprueba o rechaza en el panel, y **aprobarla aplica el cambio** sobre
   la versión de ese momento (SC-2026-022): nada queda para hacer a mano en Obsidian. Verificar la
   entrada mientras tanto no invalida la propuesta; si cambió su contenido, quien revisa o su autor la
   actualiza en lugar de rechazarla. Lo equivocado se **retira** (queda obsoleto, sale de lo que leen los
   agentes y, si otra entrada lo reemplaza, quien lo pide por su ID lee cuál), con una propuesta.
7. El panel avisa de «resueltos sin evidencia», «resueltos sin verificar hace más de 14 días» y
   «cambios estancados» (reportados o en análisis sin actualizar en más de 90 días; ADR-020). Nada
   se archiva solo: una persona decide. Para no registrar dos veces lo mismo, crear un fix o una
   funcionalidad compara, además del título, el número de su incidencia y sus commits con los de su
   proyecto y los de sus proyectos hermanos (la familia, ADR-022); para crearla igual hay que decir con
   cuál se relaciona o por qué es distinta. Salud lista las «Entradas que se parecen» que ninguna nombra
   a la otra, con «Relacionarlas» o retirar una a favor de la otra (SC-2026-035).
8. Lo no verificado no desaparece, pero cada respuesta al agente lo marca: cada entrada trae su
   confianza (verificada, sin verificar, devuelta, catálogo o referencia), la búsqueda sube lo
   verificado y baja lo demás, y avisa cuántos resultados no están verificados. El kit toma lo sin
   verificar como hipótesis que se comprueba en el código, nunca como restricción (SC-2026-021): el
   desarrollador sabe cuánto confiar.
9. Un fix sin commit no puede figurar como resuelto: el servidor lo rechaza y pide «en análisis»
   (ADR-020).
10. Resultado: la base crece con cada tarea y el contenido de baja calidad se detecta por cola, no
    por censura previa. Los documentos (PDF, Word, Excel) los sube cualquier contribuidor en sus
    proyectos (ADR-019); también nacen pendientes de verificación.

## El ciclo en un diagrama

Dos carriles: lo que declara el desarrollador (con su agente, por MCP) y lo que decide una persona
en el panel. Las propuestas, aparte, solo para cambios sensibles.

```mermaid
flowchart LR
  subgraph dev["Desarrollador y su agente (MCP)"]
    R[reportado] --> A[en-analisis]
    A -->|commits + repositorio + rama| S[resuelto]
    R -->|con evidencia| S
    A --> D[descartado]
    S -->|reabrir, con motivo| A
  end
  subgraph qa["QA o líder (panel, en persona)"]
    P["verificación: pendiente"] --> V[verificado]
    P --> N[no-verificable]
  end
  S -. toda entrada nace pendiente .-> P
  V -->|edición del cuerpo, del estado o de la evidencia| P
  subgraph prop["Propuesta (solo cambios sensibles)"]
    PP[pendiente] --> AP[aprobada]
    PP --> RJ[rechazada]
  end
```

## El ciclo con compuerta (SC-2026-045)

Un cambio en código no termina al registrarlo resuelto: termina cuando QA lo verificó y sus commits llegaron a la rama
principal.

```
registra «resuelto» → commits en su rama (comprobado) → QA prueba → veredicto en el panel
        ↑                                                              │
        └── «devuelta»: corrige y vuelve a subir ──────────────────────┤
                                                                       ▼
                                  «verificada» → integra a la rama principal → comprobado: «integrada»
```

- **La evidencia** (SC-2026-020): el servidor pregunta al constructor si los commits declarados están en la rama de
  trabajo. Si no están, no se verifica: se devuelve.
- **La integración**: verificado, el servidor pregunta si esos commits llegaron a la rama principal del módulo (o, si
  el módulo no la dice, del proyecto). Los reconoce también si llegaron como otro commit, por cherry-pick o rebase: por
  quién lo escribió, cuándo y su asunto, o por la línea «cherry picked from commit». Un squash que reescribe el asunto
  no se reconoce. Resultado: `integrada`, `pendiente` (con los commits que faltan), `sin-rama-principal` o
  `sin-acceso`; lo que no está integrado se vuelve a preguntar cada hora. Es un dato aparte, como la evidencia: no
  escribe en la nota ni cambia el veredicto.
- **«Mi trabajo»**: de cada persona, lo que QA le devolvió, lo resuelto sin sus commits en la rama, lo verificado hace
  más de los días de gracia (2 por omisión) que no llegó a la rama principal, y lo que espera a QA. Un cambio es de
  quien lo registró.
- **Frenado**: una persona está frenada si tiene algo en las tres primeras listas, o más cambios esperando a QA que el
  tope (3 por omisión; con 0, uno solo frena). El servidor lo dice con `get_my_work` y en `get_project.mi_trabajo`;
  **no rechaza** un registro por eso: el que frena es el agente (SC-2026-046), porque negar el registro haría que el
  trabajo se dejara de anotar.
- **La trazabilidad**: cada entrada tiene su línea de tiempo en el panel (registro, estados, commits, evidencia,
  veredictos, correcciones e integración; en una propuesta, quién propuso, quién decidió y el commit que la aplicó).
  «Seguimiento» muestra una fila por persona, y Inicio cuántas están frenadas y cuánto verificado sigue sin integrar.
- **La compuerta en GitLab** (bloquear el merge hasta el «verificado») está diseñada y sin activar: ADR-026.

## Quién hace qué

| Quién | Hace | Dónde |
|---|---|---|
| Desarrollador (contribuidor) | registra lo resuelto con su estado y evidencia; sube documentos; propone lo sensible | Claude Code (MCP `kb`, `/kb-doc`) |
| QA o líder (revisor) | verifica entradas; aprueba o rechaza propuestas de otros | panel, en persona |
| Administrador | proyectos, usuarios, curaduría del vault, descarga de originales | CLI, panel, Obsidian |

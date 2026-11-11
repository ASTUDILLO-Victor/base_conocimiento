---
id: ADR-021
tipo: decision
titulo: El kit de Claude Code es un plugin, sin la conexión al MCP, repartido desde la PC del administrador
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-11
fecha_decision: 2026-11-11
---

# ADR-021 — El kit de Claude Code es un plugin, sin la conexión al MCP, repartido desde la PC del administrador

> Aprobada por el usuario el 2026-11-11 con el plan detallado de la etapa 2 (bloque K) del plan de
> los pedidos de los jefes. La distribución desde esta PC la decidió el mismo día.

## Contexto
Las reglas del `CLAUDE.md` (ADR-013, ADR-016) dicen qué hacer con la base, pero cada desarrollador las
aplicaba a su manera: unos registraban al cerrar, otros no; nadie armaba el contexto de una tarea con
la base antes de empezar; QA y los líderes no tenían una vista propia. Los jefes pidieron un
«orquestador» para todos (desarrollo, QA y líderes) y un «Context Pack» por tarea. El equipo de Murano
V3 ya tiene su ecosistema de agentes (`mv3-orquestador` y los demás) y no debe tener dos
orquestadores.

## Decisión
1. **Un plugin de Claude Code, `kb`**, en el marketplace `viamatica-kb` (`kit/` del repositorio de
   `kb-mcp`, con las pruebas que comprueban que habla el vocabulario del servidor). Sus skills se
   invocan con prefijo: `/kb:contexto`, `/kb:cerrar`, `/kb:doc`, `/kb:qa` y `/kb:lider`; trae el
   agente `kb:orquestador` para los proyectos sin orquestador propio y un recordatorio al abrir Claude
   Code (hook `SessionStart`, sin red).
2. **La conexión al MCP queda fuera del plugin**: sigue siendo el servidor `kb` de usuario
   (`claude mcp add --scope user`). Si el plugin la declarara, quien ya la tiene vería dos servidores
   con las mismas herramientas (`kb` y `plugin:kb:kb`), los agentes de V3 no podrían nombrar sus
   herramientas de una sola forma (`mcp__kb__*`) y la etapa 4 (OAuth) tendría que cambiar el plugin.
3. **Cada respuesta del MCP dice el `rol`** del usuario: las skills se adaptan (QA y líderes solo
   leen; verificar y aprobar siguen siendo de una persona en el panel, ADR-018).
4. **`/kb:cerrar` propone el estado según git** (commit en la rama y probado → `resuelto`; sin commit
   o sin probar → `en-analisis`), lo confirma con el usuario antes de escribir y nunca declara
   `verificado`. Es el único escritor de la sesión.
5. **Distribución desde la PC del administrador** mientras la base corra ahí: un zip de `kit/` que
   cada compañero extrae en `C:\kb-kit` y agrega como marketplace de carpeta con `instalar.cmd`,
   que también guarda `KB_URL` y `KB_TOKEN` como variables de usuario y agrega el MCP si falta. Con la
   migración a un servidor, el kit pasa a un repositorio de GitLab y el marketplace a su URL.
6. **En Murano V3 no hay un segundo orquestador** (mv3-kit 3.3.0, etapa 2, paso K8): `mv3-orquestador`
   consulta la kb al abrir (sus antecedentes van con su ID al «Diagnóstico previo» del plan) y registra
   al cerrar con las mismas reglas que `/kb:cerrar` (estado según git, el sí del usuario, nunca
   `verificado`). Usa las herramientas MCP directamente y no las skills, porque sus reglas le prohíben
   invocar skills y leer código. Reemplaza el `mem_save` de Engram y sigue siendo el único que escribe.

## Consecuencias
- (+) La base entra en el día a día: contexto al empezar, registro al terminar, con el mismo criterio
  de estado para todos.
- (+) Las skills no se separan del servidor: `test/kit.test.ts` falla si nombran una herramienta, un
  campo, un código de error o una sugerencia que no existe, o una sección distinta de las plantillas.
- (−) Las skills llevan prefijo (`/kb:contexto`, no `/kb-contexto`): es como Claude Code nombra las
  skills de un plugin.
- (−) Con el marketplace de carpeta, Claude Code lee el kit desde la carpeta descomprimida: si el
  compañero la borra, el plugin deja de cargar. Una versión nueva es un zip nuevo en la misma carpeta
  y `instalar.cmd` otra vez.
- (−) El plugin agrega unos 1 000 tokens fijos por sesión (descripciones de las skills y el
  recordatorio), según `claude plugin details`.

## Alternativas
- **Copiar las skills a `~/.claude/skills/` de cada uno** (como el `/kb-doc` de la etapa 1): sin
  versión ni actualización, y cada skill se instala a mano. Descartada.
- **El MCP dentro del plugin**: herramientas duplicadas para quien ya está conectado (punto 2).
  Descartada.
- **Un repositorio de GitLab desde ya**: el usuario decidió que todo salga de su PC hasta migrar a un
  servidor. Queda para la migración.

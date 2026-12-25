---
id: SC-2026-061-ruta-de-induccion
tipo: cambio
clase: funcion
estado: lista
nivel: bajo
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-24
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 10
depende_de: [SC-2026-053]
repos: [kb-mcp]
modulos:
  - kb-mcp/policy/frontmatter.schema.json, src/knowledge/   # la ficha del proyecto lleva su ruta
  - kb-mcp/src/service/projects.ts, indicators.ts           # devolverla, y la sugerencia
  - kb-mcp/src/mcp/tools.ts                                 # get_project la devuelve primero
  - kb-mcp/web/pages/ (Proyecto, Mi cuenta)                 # «Para empezar»
  - kb-mcp/kit/plugins/kb/skills/contexto/SKILL.md          # mostrarla a quien llega al proyecto
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-061 — La ruta de inducción de cada proyecto

## Problema
Quien llega a un proyecto no sabe qué leer primero: la base le da todo junto, ordenado por fecha o por búsqueda. Lo
que conviene leer al entrar (las decisiones vigentes, la arquitectura, lo más consultado) lo sabe el equipo, pero no
queda escrito en ningún lado.

## Evidencia
- `src/mcp/tools.ts:101-104`: `get_project` devuelve la ficha, los módulos, los cambios recientes, las decisiones
  vigentes y los documentos, sin un orden de lectura.
- `policy/frontmatter.schema.json:62-73`: la ficha del proyecto no tiene ningún campo para una lista de lectura.
- `src/service/indicators.ts:222-226`: «más leídas» existe, pero para toda la base, no por proyecto.
- `src/usage/usage.ts:59`: las lecturas se cuentan por entrada, no por persona. No se puede saber quién leyó qué.
- `specs/SC-2026-033-kit-y-alta-del-desarrollador.md:32`: el alta del desarrollador cubre el kit, no qué leer.

## Comportamiento esperado
- **La ruta.** La ficha de cada proyecto lleva una lista ordenada de hasta 15 entradas o documentos (`ruta_induccion`).
  Cada elemento puede llevar una línea de por qué se lee. La cambian un administrador o un revisor del proyecto, desde
  la ficha, sin propuesta, como cualquier campo de la ficha.
- **La sugerencia.** «Sugerir una ruta» arma una propuesta de lista que la persona edita antes de guardar:
  - la arquitectura;
  - las decisiones vigentes;
  - las entradas verificadas más leídas del proyecto;
  - los documentos de clase «manual», cuando exista la clase de la SC-2026-049.

  Nunca se guarda sola.
- **Dónde se ve.**
  - En la página del proyecto, una sección «Para empezar».
  - En Mi cuenta, para los proyectos de la persona (lectores y contribuidores, con la SC-2026-053).
  - Por MCP, al principio de `get_project`. La skill `/kb:contexto` la muestra cuando la persona trabaja por primera vez
    en ese proyecto en esa máquina (el kit lo anota localmente).
- **Elementos que cambian.** Un elemento retirado, archivado o eliminado se marca en la ruta («ya no vigente: ver X» si
  tiene reemplazo) y aparece en Salud para que alguien lo cambie.

## Contrato
```yaml
- Ficha del proyecto: ruta_induccion: [{ entrada: "[[ID]]", por_que?: texto (≤ 160) }]   # hasta 15, en orden
- GET /api/admin/projects/:code:          + ruta_induccion (con título, tipo y estado de cada elemento)
- GET /api/admin/projects/:code/ruta/sugerencia   → la lista sugerida, sin guardar
- PATCH de la ficha (como hoy):            acepta ruta_induccion; rechaza IDs que no existen o de otro proyecto
- MCP get_project:                         + ruta_induccion, primero en la respuesta
- Salud: comprobación nueva ruta_con_elementos_no_vigentes
```

## Criterios de aceptación
1. `[mecanico]` la ficha acepta hasta 15 elementos en orden, y rechaza un ID inexistente, uno de otro proyecto y más de
   15, con su motivo.
2. `[mecanico]` la sugerencia trae arquitectura, decisiones vigentes y las más leídas del proyecto, y no escribe nada.
3. `[mecanico]` `get_project` devuelve la ruta primero, con el título y el estado de cada elemento.
4. `[mecanico]` retirar una entrada de la ruta la marca «ya no vigente» y la hace aparecer en Salud.
5. `[mecanico]` un lector ve la ruta de sus proyectos en Mi cuenta, y solo la de esos.
6. `[manual]` en el servidor real: armar la ruta de un proyecto con la sugerencia y verla desde Claude Code con
   `/kb:contexto` en una máquina nueva.

## Alcance
- La ficha y su esquema, la API, `get_project`, la página del proyecto, Mi cuenta, Salud, la skill `/kb:contexto` (kit)
  y `docs/04`.

## Fuera de alcance
- Llevar la cuenta de qué leyó cada persona: ver «Para revisar» 1.
- Rutas por rol o por persona: una por proyecto.
- Una ruta general de la base, fuera de los proyectos.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. ¿Se marca lo que cada persona ya leyó? **Recomendación**: no. Hoy las lecturas se cuentan por entrada, no por
   persona (SC-2026-034), y guardar quién leyó qué es un dato personal nuevo para poco beneficio. La skill solo
   recuerda, en la máquina de la persona, que ya le mostró la ruta.
2. ¿Quién la cambia? **Recomendación**: un administrador o un revisor del proyecto, sin propuesta. Es un orden de
   lectura, no conocimiento; cambiarlo no altera ninguna entrada.
3. ¿Hasta cuántos elementos? **Recomendación**: 15. Más que eso deja de ser «lo primero».

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), función nueva «Ruta de inducción», página 3.
  Relacionadas: SC-2026-033 (kit y alta), SC-2026-034 (lecturas), SC-2026-053 (consulta para lectores).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.

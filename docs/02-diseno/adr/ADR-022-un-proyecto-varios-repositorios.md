---
id: ADR-022
tipo: decision
titulo: Un proyecto, varios repositorios; los forks de un producto, una familia
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-12
fecha_decision: 2026-11-11
---

# ADR-022 — Un proyecto, varios repositorios; los forks de un producto, una familia

> Aprobada por el usuario el 2026-11-11 con el plan detallado de la etapa 3 (pasos R2 a R5) del plan
> de los pedidos de los jefes. Hecha en `kb-mcp` en `61c6263` (R2), `56e6da9` (R3) y `09c947f` (R4).

## Contexto
`estructura-vault.md` decía «cada repo de código es un proyecto». Eso sirve para Murano V2, donde
cada cliente tiene su fork del ERP (ERP, ASM, BVG, CASAV, FIDU), pero no para Murano V3: un producto
de once repositorios (gateway, seguridad, financiero, inventario, ventas, nómina, paciente, archivo,
notificación, front y environments) que el equipo ve como uno solo. Once proyectos V3 separarían lo
que se busca junto; uno solo, sin más, no diría desde qué repositorio se trabaja ni en cuál vive el
código de cada módulo. Y en V2 faltaba buscar a la vez en todos los forks de un mismo producto.

## Decisión
1. **Un proyecto es un producto con uno o más repositorios.** Murano V3 es `PRY-MV3`, con las once
   URLs en `repositorios` y un módulo por microservicio (`MOD-MV3-FIN`, `MOD-MV3-VTS`…).
2. **Un repositorio es de un solo proyecto.** `createProject` rechaza una URL que ya declara otra
   ficha, en cualquier forma que git la escriba (`INVALID_ARGUMENT` en `repositorios`, sin nombrar un
   proyecto que el administrador no ve). Por la URL un agente encuentra su proyecto (ADR-016), y esa
   respuesta tiene que ser una.
3. **El módulo dice dónde vive su código**: `repositorio` (uno de los del proyecto, sin credenciales)
   y `rama_principal`; el proyecto, su `rama_principal`. Se declaran en el alta (panel, CLI
   `--repositorio --rama`, API) o con `set_field`. El remoto en que trabaja un agente al crear un
   módulo se comprueba, pero no se guarda: no dice dónde vive el código del módulo.
4. **`get_project` por URL** devuelve, además de la ficha, `modulos_del_repositorio` (los módulos
   cuyo `repositorio` es esa URL) y `otros_proyectos` (otros dueños visibles, si una ficha editada a
   mano comparte la URL); sus listas dejan fuera lo archivado y cada módulo trae su repositorio y su
   rama. Con eso el agente sabe en qué módulo trabaja sin una línea por repositorio en el `CLAUDE.md`.
5. **Los forks de un producto son proyectos distintos unidos por `familia`** (`murano-v2` para ERP,
   ASM, BVG y CASAV; `murano-v1` para FIDU; `murano-v3` para MV3). `search_knowledge` y
   `list_entries` aceptan `familia` y recorren todos los proyectos de esa familia que el usuario ve;
   `project` y `familia` juntos son un error, y una familia sin proyectos visibles, `NOT_FOUND`. El
   panel ofrece el selector «Familia» en Entradas.

## Consecuencias
- (+) Un desarrollador de V3 en `financiero.git` llega a `PRY-MV3` y a `MOD-MV3-FIN` sin elegir entre
  once proyectos; lo que se aprende en un fork de V2 se encuentra desde los otros.
- (+) La regla «un repositorio, un proyecto» deja una sola respuesta para cada URL.
- (−) La familia y el repositorio de cada módulo los carga el administrador: al cerrar la etapa, las
  familias de los proyectos V2 y V1 y el repositorio y la rama de los once módulos de MV3, por MCP
  con su aprobación.
- (−) Editar a mano la ficha (o con `set_field repositorios`) todavía puede compartir una URL; si
  pasa, `get_project` lo dice en `otros_proyectos`.
- Reescribe la consecuencia de ADR-016 sobre un repositorio compartido por dos proyectos, que lo
  anota.

## Alternativas
- **Un proyecto por repositorio también en V3**, unidos por `familia`: once fichas, once índices y
  once listas para un solo producto; el conocimiento transversal (el token de seguridad que valida
  cada servicio) no tendría un lugar natural. Descartada.
- **Una línea por repositorio en el `CLAUDE.md`** («este repo es MOD-MV3-FIN»): frágil y repetida en
  once repositorios; el dato vive mejor en la ficha del módulo. Descartada.
- **Proyectos padre e hijo** en lugar de familias: más estructura de la que hace falta para buscar
  juntos los forks. Descartada.

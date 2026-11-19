---
id: SC-2026-004-constructor-de-grafos
tipo: cambio
clase: funcion
estado: borrador
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-19
programa: Etapa 6 replanteada — grafos de código
paso: R4
horas: 14
depende_de: [SC-2026-002, SC-2026-003]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/builder/           # el constructor (comando `kb constructor`)
  - kb-mcp/src/cli/kb.ts
  - kb-mcp/src/http/graphs/router.ts
  - kb-mcp/src/service/graphs.ts
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # cuenta de servicio nueva y dos rutas autenticadas
  toca_multitenencia: false
requiere_aprobacion_humana: true  # guarda una credencial de lectura de todos los repositorios
---

# SC-2026-004 — `kb constructor`: construir los grafos desde GitLab, aparte del servidor

## Problema
Hoy cada grafo lo construye una persona con graphify en su PC y los contratos salen de un script local. Nada vigila
GitLab: el grafo central (G1–G4) existe, pero nadie lo alimenta. Hace falta un proceso que, sin tocar los repositorios
de nadie ni frenar la base, mantenga los grafos de la rama principal y la capa de contratos al día y diga cómo le va.

## Evidencia (verificada contra el código el 2026-11-19)
- `src/http/app.ts:105` monta `/api/graphs`; `src/http/graphs/router.ts:107-124` tiene `GET`, `POST` y `DELETE`.
- `src/service/graphs.ts:75-76`: suben el admin y las cuentas de servicio ≥ contribuidor; `:116` `uploadGraph`;
  `:135` el mismo archivo otra vez solo confirma (`comprobado_en`, G4b `ff36a23`); `:151-154` el commit del grafo manda.
- `src/graph/store.ts:145` `confirm`; `src/service/health.ts:142-201` avisa `grafos_desactualizados` a los
  `graphs.staleAfterDays`; `src/http/lifecycle.ts:28,65` el servidor relee los manifiestos cada minuto.
- `scripts/kb-grafo.mjs:7-35` ya sube por HTTP con `KB_URL`/`KB_TOKEN`, `--commit`, `--fecha-commit`, `--graphify`.
- `src/cli/kb.ts:396-425`: `kb grafo subir|listar|borrar` (en el mismo proceso, sin token).
- `src/service/users.ts:210-212`: una cuenta de servicio exige `auth.database`; `kb-servidor/kb.config.json` no la
  tiene hoy (prerrequisito del programa, `specs/INDICE.md`).
- `AmbienteErpIA/guarda/perfiles/graphifyignore-{node-ts,node-ts-vendor,angular,gateway}.txt` y `git-info-exclude.txt`:
  los perfiles de exclusión que hoy instala `cablear-repos.mjs`.
- Medido el 2026-11-19 desde esta PC: `git ls-remote` a gateway, financiero, front y environments, ~5 s cada uno.

## Comportamiento esperado
- `kb constructor [--una-vez]` corre en su propio proceso, junto al servidor. Ciclo cada `constructor.intervaloMinutos`
  (5, de `config.json`, SC-2026-002):
  1. `GET /api/graphs/plan`: repos activos por proyecto con su rama efectiva (la configurada o la `rama_principal`
     del módulo), perfil, reglas de contratos, pedidos de «reconstruir ahora» y marcas de webhook (SC-2026-005).
  2. `git ls-remote` de cada rama, hasta `constructor.paralelo` (4) a la vez. Sin cambio de commit y sin pedido: reenvía
     el `graph.json` actual (el servidor solo anota `comprobado_en`).
  3. Con cambio: `git fetch` en su espejo (`C:\kb-grafos\espejos\<PRY>\<repo>`, configurable), deja el árbol en el
     commit, escribe el `.graphifyignore` del perfil y lo excluye por `.git/info/exclude`, corre graphify solo AST
     (`graphify update` incremental; la primera vez `extract --code-only` + `cluster-only`).
  4. Proyecto multi-repo con algún repo o fuente cambiada: `extractSources` + `buildContracts` (SC-2026-003) y la capa
     sube como `_contratos`.
  5. Sube por `POST /api/graphs` con `commit`, `fecha_commit` (`git log -1 --format=%cI`) y `graphify` (versión).
  6. `POST /api/graphs/status`: latido, versión de graphify, y por trabajo repo, rama, commit, inicio, duración,
     resultado (`construido` | `sin_cambios` | `error`) y error; por proyecto multi-repo, el informe de contratos y las
     fuentes extraídas (solo nombres, archivos y líneas: con ellas el panel recalcula la vista previa). El servidor
     guarda los últimos `constructor.registros` (50) en `<configDir>/grafos/estado.json`.
- «Reconstruir ahora» del panel: `POST /api/admin/graphs/rebuild` deja un pedido en `estado.json` que el plan entrega
  en el ciclo siguiente.
- Entra con la cuenta de servicio `constructor-grafos` (contribuidor, `service`, proyectos con grafos): **nunca escribe
  la auditoría** (la escribe el servidor al recibir cada subida) ni lee el vault.
- La credencial de GitLab (deploy token `read_repository`) vive en variables de entorno o en el almacén de credenciales
  de Windows de la cuenta que lo corre; nunca en el panel, en `config.json` ni en los registros.
- Un repo que falla no frena a los demás; tras fallos seguidos espera más (1, 2, 4… ciclos, tope 12). Un solo
  constructor a la vez (archivo de bloqueo en la carpeta de espejos).

## Criterios de aceptación
1. `[mecanico]` `node --test test/builder.test.ts` sale 0, con un repositorio git local como «GitLab», un graphify de
   prueba (`KB_GRAPHIFY` apunta a un script que escribe un `graph.json`) y un servidor de prueba: primera vuelta sube,
   segunda sin commits nuevos solo confirma, un commit nuevo sube la versión nueva, un repo roto queda en `error` y los
   otros suben.
2. `[mecanico]` la misma prueba: la capa `_contratos` sube solo cuando cambia un repo o una fuente del proyecto.
3. `[mecanico]` la misma prueba: ni la credencial de GitLab ni un valor de `.env` aparecen en los registros ni en
   `/api/graphs/status`.
4. `[mecanico]` `npm run check` sale 0.
5. `[manual]` `kb constructor --una-vez` contra un servidor de prueba con gateway y archivo: los dos grafos suben y el
   estado muestra la duración de cada uno.

## Alcance
- `src/builder/` (ciclo, espejos, sondeo, graphify, contratos, subida, estado), comando `kb constructor`,
  `GET /api/graphs/plan` y `POST /api/graphs/status` (solo cuentas de servicio y admin), `POST /api/admin/graphs/rebuild`,
  estado en
  `<configDir>/grafos/estado.json`.

## Fuera de alcance
- Pantallas del panel (SC-2026-006); webhooks (SC-2026-005); instalación como servicio (SC-2026-007).
- GitLab CI y espejos por push de GitLab (descartados en el análisis, §5).
- Ramas de producción además de la principal: el almacén ya admite varias ramas; se agrega cuando se pida.

## Contrato
```yaml
- GET /api/graphs/plan       # cuenta de servicio o admin
  respuesta: { ok, data: { intervaloMinutos, paralelo, proyectos: [{ proyecto, repos: [{ url, repo, rama, perfil, excluir[],
               pedido?: reconstruir|webhook }], contratos?: <reglas> }] } }
- POST /api/graphs/status    # cuenta de servicio
  cuerpo: { graphify, trabajos: [{ proyecto, repo, rama, commit?, inicio, duracion_ms, resultado, error? }],
          contratos?: [{ proyecto, informe, fuentes }] }   # fuentes: nombres, archivos y líneas; nunca valores
  respuesta: { ok, data: { recibido: true } }
  errores: [401 sin token, 403 no es cuenta de servicio ni admin, 400 forma inválida]
- POST /api/admin/graphs/rebuild   # panel, solo admin
  cuerpo: { project, repositorio? }   # sin repositorio: todos los del proyecto
  respuesta: { ok, data: { pedido: true } }
```

## Para revisar
1. Mientras el servidor real no tenga `auth.database`, ¿el constructor sube con el token `kb_` de un admin (propuesta:
   no) o se espera a activar las cuentas en MySQL?
2. ¿5 minutos de sondeo está bien, o se prefiere menos tráfico (15) hasta tener webhooks?
3. ¿Una cuenta de servicio para todos los proyectos o una por proyecto (`grafos-mv3`, `grafos-v2`)?
4. ¿Cuánto espacio en disco se reserva para los espejos (V2 trae librerías de terceros) y dónde?
5. ¿Construir de cero cada tanto (por ejemplo semanal) para limpiar lo que `graphify update` arrastre?

## Trazas
- `base_conocimiento/analisis-grafos.md` §4.2 y §5 (decisiones 2, 3 y 4, aprobadas el 2026-11-19).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 (G5 en pausa, reemplazado por este paso).
- G2 `678aaa5` (API de subida), G4b `ff36a23` (`comprobado_en`, aviso de grafo viejo), SC-2026-002, SC-2026-003.

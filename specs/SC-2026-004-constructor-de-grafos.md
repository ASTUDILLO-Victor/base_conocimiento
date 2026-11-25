---
id: SC-2026-004-constructor-de-grafos
tipo: cambio
clase: funcion
estado: verificada
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-25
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

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- `src/http/app.ts:105` monta `/api/graphs`; `src/http/graphs/router.ts:107-124` tiene `GET`, `POST` y `DELETE`.
- `src/service/graphs.ts:75-76`: suben el admin y las cuentas de servicio ≥ contribuidor; `:116` `uploadGraph`;
  `:135` el mismo archivo otra vez solo confirma (`comprobado_en`, G4b `ff36a23`); `:151-154` el commit del grafo manda.
- `src/graph/store.ts:145` `confirm`; `src/service/health.ts:142-201` avisa `grafos_desactualizados` a los
  `graphs.staleAfterDays`; `src/http/lifecycle.ts:28,65` el servidor relee los manifiestos cada minuto.
- `scripts/kb-grafo.mjs:7-35` ya sube por HTTP con `KB_URL`/`KB_TOKEN`, `--commit`, `--fecha-commit`, `--graphify`.
- `src/cli/kb.ts:401-437`: `kb grafo subir|listar|borrar` (en el mismo proceso, sin token).
- `src/service/users.ts:210-212`: una cuenta de servicio exige `auth.database`; `kb-servidor/kb.config.json` la tiene
  desde el 2026-11-19 (9 usuarios migrados), así que la cuenta `constructor-grafos` ya se puede crear.
- `AmbienteErpIA/guarda/perfiles/graphifyignore-{node-ts,node-ts-vendor,angular,gateway}.txt` y `git-info-exclude.txt`:
  los perfiles de exclusión que hoy instala `cablear-repos.mjs`.
- Medido el 2026-11-19 desde esta PC: `git ls-remote` a gateway, financiero, front y environments, ~5 s cada uno.
- Medido el 2026-11-23: el `.git` de las copias de MV3 en AmbienteErpIA suma ~510 MB (`archivo` 434 MB, `front`
  48 MB, el resto < 12 MB cada uno); con los archivos desplegados, MV3 ≈ 1–1,5 GB. V2 no se midió; sus grafos de
  78–180 MB apuntan a varios GB.

## Comportamiento esperado
- `kb constructor [--una-vez]` corre en su propio proceso, junto al servidor. Pide el plan **cada minuto** (consulta
  local, sin costo) y sondea GitLab cada `constructor.intervaloMinutos` (5, de `config.json`, SC-2026-002); un pedido
  del panel o de un webhook se atiende en la consulta siguiente, en menos de un minuto, sin esperar el sondeo. Cada
  vuelta:
  1. `GET /api/graphs/plan`: repos activos por proyecto con su rama efectiva (la configurada o la `rama_principal`
     del módulo), perfil, reglas de contratos, pedidos de «reconstruir ahora» y marcas de webhook (SC-2026-005).
     También los repos que las reglas de contratos nombran como fuente sin graficarlos (`environments`, con los `.env`):
     se espejan y se sondean igual, con `solo_fuente: true`, y nunca se corre graphify sobre ellos.
  2. `git ls-remote` de cada rama, hasta `constructor.paralelo` (4) a la vez. Sin cambio de commit y sin pedido: reenvía
     el `graph.json` actual (el servidor solo anota `comprobado_en`).
  3. Con cambio: `git fetch` en su espejo (`C:\kb-grafos\espejos\<PRY>\<repo>`, configurable), deja el árbol en el
     commit, escribe el `.graphifyignore` del perfil y lo excluye por `.git/info/exclude`, corre graphify solo AST
     (`graphify update` incremental; la primera vez `extract --code-only` + `cluster-only`).
  4. Proyecto multi-repo con algún repo cambiado, sea grafo o solo fuente (un commit en `environments` alcanza):
     `extractSources` + `buildContracts` (SC-2026-003) y la capa sube como `_contratos`, aunque ningún grafo cambie.
  5. Sube por `POST /api/graphs` con `commit`, `fecha_commit` (`git log -1 --format=%cI`) y `graphify` (versión).
  6. `POST /api/graphs/status`: latido, versión de graphify, y por trabajo repo, rama, commit, inicio, duración,
     resultado (`construido` | `sin_cambios` | `error`) y error; por proyecto multi-repo, el informe de contratos y las
     fuentes extraídas (solo nombres, archivos y líneas: con ellas el panel recalcula la vista previa); además, cuánto
     ocupan los espejos y cuánto disco libre queda en su unidad. El servidor guarda los últimos `constructor.registros`
     (50) en `<configDir>/grafos/estado.json`.
- Reconstrucción de cero (`extract --code-only` + `cluster-only`, sin `update`): de cada repo cuya última construcción
  completa tenga más de `constructor.reconstruirCadaDias` (7), en el primer ciclo después de
  `constructor.horaReconstruccion` (2, hora local), y de todos cuando cambia la versión de graphify. Ambos campos se
  suman al bloque `constructor` de `config.json` (SC-2026-002).
- Espejos por omisión en `C:\kb-grafos\espejos` (ruta corta: graphify falla con más de 260 caracteres), con 20 GB
  reservados (SC-2026-007).
- «Reconstruir ahora» del panel: `POST /api/admin/graphs/rebuild` deja un pedido en `estado.json` que el plan entrega
  en la consulta siguiente (menos de un minuto).
- Entra con **una sola** cuenta de servicio, `constructor-grafos` (contribuidor, `service`, proyectos con grafos), nunca
  con el token de una persona: **nunca escribe la auditoría** (la escribe el servidor al recibir cada subida) ni lee
  el vault.
- La credencial de GitLab (deploy token `read_repository`) vive en variables de entorno o en el almacén de credenciales
  de Windows de la cuenta que lo corre; nunca en el panel, en `config.json` ni en los registros.
- Un repo que falla no frena a los demás; tras fallos seguidos espera más (1, 2, 4… ciclos, tope 12). Un solo
  constructor a la vez (archivo de bloqueo en la carpeta de espejos).

## Criterios de aceptación
1. `[mecanico]` `node --test test/builder.test.ts` sale 0, con un repositorio git local como «GitLab», un graphify de
   prueba (`KB_GRAPHIFY` apunta a un script que escribe un `graph.json`) y un servidor de prueba: primera vuelta sube,
   segunda sin commits nuevos solo confirma, un commit nuevo sube la versión nueva, un repo roto queda en `error` y los
   otros suben.
2. `[mecanico]` la misma prueba: la capa `_contratos` sube solo cuando cambia un repo o una fuente del proyecto; un
   commit en un repo `solo_fuente` la regenera sin correr graphify sobre él ni subir un grafo suyo.
3. `[mecanico]` la misma prueba: ni la credencial de GitLab ni un valor de `.env` aparecen en los registros ni en
   `/api/graphs/status`.
4. `[mecanico]` la misma prueba: con otra versión de graphify, o pasados `reconstruirCadaDias` y la hora fijada, el
   repo se construye de cero (no con `update`); el estado informa el tamaño de los espejos y el disco libre.
5. `[mecanico]` `npm run check` sale 0.
6. `[manual]` `kb constructor --una-vez` contra un servidor de prueba con gateway y archivo: los dos grafos suben y el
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
  respuesta: { ok, data: { intervaloMinutos, paralelo, reconstruirCadaDias, horaReconstruccion,
               proyectos: [{ proyecto, repos: [{ url, repo, rama, perfil, excluir[], solo_fuente?,
               pedido?: reconstruir|webhook }], contratos?: <reglas> }] } }
- POST /api/graphs/status    # cuenta de servicio
  cuerpo: { graphify, espejos_bytes, disco_libre_bytes,
          trabajos: [{ proyecto, repo, rama, commit?, inicio, duracion_ms, resultado, de_cero,
                       origen: sondeo|panel|webhook, error? }],
          contratos?: [{ proyecto, informe, fuentes }] }   # fuentes: nombres, archivos y líneas; nunca valores
  respuesta: { ok, data: { recibido: true } }
  errores: [401 sin token, 403 no es cuenta de servicio ni admin, 400 forma inválida]
- POST /api/admin/graphs/rebuild   # panel, solo admin
  cuerpo: { project, repositorio? }   # sin repositorio: todos los del proyecto
  respuesta: { ok, data: { pedido: true } }
```

## Para revisar (contestado el 2026-11-23)
1. ¿Con qué cuenta sube? **Con la cuenta de servicio, nunca con el token de un admin**; las cuentas en MySQL ya están
   activas en el servidor real (19/11).
2. ¿Sondeo cada 5 o 15 minutos? **5, editable en el panel**: ~17 repos × ~5 s de a 4 son ~20 s por ciclo, y
   `ls-remote` solo trae punteros de ramas.
3. ¿Una cuenta o una por proyecto? **Una, `constructor-grafos`**: un solo proceso guarda todas las credenciales, partir
   la cuenta no aísla nada.
4. ¿Disco? **20 GB en `C:\kb-grafos\espejos`**, y el estado informa cuánto ocupan los espejos y el disco libre.
5. ¿Reconstruir de cero? **Sí: semanal de madrugada y siempre que cambie la versión de graphify.**

## Trazas
- `base_conocimiento/analisis-grafos.md` §4.2 y §5 (decisiones 2, 3 y 4, aprobadas el 2026-11-19).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 (G5 en pausa, reemplazado por este paso).
- G2 `678aaa5` (API de subida), G4b `ff36a23` (`comprobado_en`, aviso de grafo viejo), SC-2026-002, SC-2026-003.
- Implementación en dos pasos (2026-11-24). **SC-004a, el servidor**: `src/service/graph-builder.ts` (`graphPlan`,
  `reportBuilderStatus`, `requestRebuild`), `src/graph/builder-state.ts` (`estado.json` con zod estricto: un nombre de
  variable con `=` es 400, nada de un `.env` entra al estado) y `src/graph/json-file.ts` (la escritura atómica con cola
  que ya tenía `config.json`, ahora compartida); rutas `GET /api/graphs/plan`, `POST /api/graphs/status` y
  `POST /api/admin/graphs/rebuild` (201); docs en `contratos-mcp.md` §2 y `docs/04` §5. Precisiones: el plan suma
  `rama_contratos` por proyecto (la `rama_principal` del proyecto, que es la que eligen las consultas para la capa);
  `rama: null` cuando no hay rama configurada ni principal (el constructor usa la rama por omisión del repositorio);
  un pedido del panel reconstruye **de cero**; `POST /api/graphs/status` es telemetría de cada ciclo y, como una
  sonda, solo un rechazo va a la auditoría. **SC-004b, el constructor**: un grafo sin cambios se reenvía **una vez
  por día** y no en cada sondeo, porque cada subida queda en la auditoría (11 repositorios cada 5 minutos serían
  ~3000 líneas por día) y el aviso de grafo viejo es a los 7 días.
- **SC-004b** (2026-11-24): `src/builder/` (`builder.ts` el ciclo, `git.ts` los espejos con `fetch --depth 1` —graphify
  solo necesita el árbol: `archivo` no trae sus 434 MB de historia—, `graphify.ts`, `server.ts` el cliente HTTP,
  `state.ts` el estado local `constructor.json` y el bloqueo `.constructor.lock`, `run.ts` procesos con tiempo
  límite y mensajes sin secretos) y `kb constructor [--una-vez] [--servidor] [--espejos]`. La credencial de GitLab
  llega a git por un helper de una línea que solo nombra las variables `KB_GITLAB_TOKEN`/`KB_GITLAB_USUARIO`; sin
  ellas, el administrador de credenciales de la cuenta. Criterios 1–4: `test/builder.test.ts` 7/7 (git local como
  GitLab con `url.insteadOf`, graphify falso `test/fixtures/graphify-falso.mjs`). **Criterio 6** (2026-11-24): un
  ciclo del constructor real (git contra GitLab con las credenciales guardadas del usuario, graphify 0.9.57) contra
  un servidor de prueba con gateway y archivo: `gateway (master) dbb6a25a9e construido de cero en 115,7 s`,
  `archivo (development) c7c9f87a2b construido de cero en 128,9 s`, la capa `_contratos` con 10 aristas y 0 anclas
  faltantes, y el estado con espejos 193,1 MB y disco libre 634,4 GB.
- Criterio 5 (2026-11-25): `npm run check` 511/511. Mutaciones 22/22 en SC-004a (`herramientas/mutaciones-sc004a.json`)
  y 14/14 en SC-004b (`herramientas/mutaciones-sc004b.json`).

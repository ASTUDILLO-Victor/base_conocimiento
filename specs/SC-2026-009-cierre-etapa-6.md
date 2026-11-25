---
id: SC-2026-009-cierre-etapa-6
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo                 # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-25
programa: Etapa 6 replanteada — grafos de código
paso: R9
horas: 6
depende_de: [SC-2026-001, SC-2026-002, SC-2026-003, SC-2026-004, SC-2026-005, SC-2026-006, SC-2026-007, SC-2026-008]
repos: [kb-mcp]
modulos:
  - kb-mcp/docs/02-diseno/adr/ADR-025-grafo-central.md   # nuevo
  - kb-mcp/docs/02-diseno/seguridad.md
  - kb-mcp/docs/02-diseno/arquitectura-despliegue.md
  - kb-mcp/docs/02-diseno/contratos-mcp.md
  - kb-mcp/docs/02-diseno/README.md
  - kb-mcp/docs/02-diseno/trazabilidad-criterios.md
  - kb-mcp/README.md
  - kb-mcp/specs/INDICE.md
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true                # documenta la cuenta de servicio del constructor (se crea en SC-2026-007) y sus amenazas
  toca_multitenencia: false
requiere_aprobacion_humana: true  # operaciones en el servidor real; el reinicio lo hace el usuario
---

# SC-2026-009 — Cierre de la Etapa 6: decisiones, seguridad, documentación y grafos reales en el servidor

## Problema
El código del grafo menciona un ADR-025 que todavía no existe, la documentación cuenta herramientas que ya no son esas,
y los grafos nunca se construyeron en el servidor real. Sin este cierre la etapa queda funcionando solo en pruebas.

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- `docs/02-diseno/adr/`: el último es `ADR-024-mapa-de-la-base-de-datos.md`; `contratos-mcp.md:80` ya cita «(ADR-025)».
- `docs/02-diseno/seguridad.md:44`: §3 Amenazas, sin las del grafo.
- `docs/02-diseno/contratos-mcp.md:80` (API de grafos) y `:110` (`graph_query` dentro de §3, la lectura del MCP `kb`;
  pasa a una sección del MCP `kb-grafos`).
- Conteos viejos: `docs/02-diseno/README.md:24` y `:101` («12 herramientas»), `trazabilidad-criterios.md:24`
  («7 herramientas de lectura»).
- `README.md:250` «Base de conocimiento (MCP `kb`)», `:367` (fila de `kb grafo subir`), `:464` «Grafos de código».
- `docs/02-diseno/arquitectura-despliegue.md`: no menciona grafos ni el constructor (búsqueda sin coincidencias).
- Servidor real: `C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor\kb.config.json` con `auth.database` desde
  el 2026-11-19: la cuenta de servicio del constructor ya se puede crear (se crea en SC-2026-007).
- `AmbienteErpIA/graphify-cross/` (2026-11-23): 230 MB (`merged-graph.json`, `merged+contracts.json`,
  `contracts-graph.json`, `cache`).
- Medidas de G4c (plan): unión de MV3 0,47 s y +30 MB; CASAV 172 MB → 28,7 MB en 4,5 s; peor consulta 1,04 s.

## Comportamiento esperado
1. **ADR-025 «Grafo de código central»**, con la historia completa: lo hecho en G1–G4 (almacén, subida, consultas,
   unión, aviso de grafo viejo) y las medidas de G4c; el replanteo del 2026-11-19 y por qué (G5–G9 reemplazados); las 9
   decisiones del análisis (MCP aparte en el mismo servidor, constructor como proceso aparte, sondeo con
   `git ls-remote` y webhooks opcionales, credencial de solo lectura, contratos por reglas, `get_project` con solo un
   contador de grafos, permisos, V2, graphify local opcional); lo resuelto al revisar las specs el 2026-11-23; y lo
   descartado (GitLab CI, segundo proceso para consultas, `generar_contratos.py`).
2. **`seguridad.md`** suma amenazas: grafo falso (solo admin o cuenta de servicio suben), grafo gigante
   (`maxGraphBytes`, hilo aparte), exposición de la estructura del código (solo quien lee el proyecto), credencial de
   GitLab en la máquina del constructor (solo lectura, en variables de la cuenta local `kb-constructor`, distinta de la
   del servidor; nunca en el panel ni el vault), espejos con los `.env` de `environments` (de ellos solo salen nombres
   de variables, nunca valores; carpeta solo para `kb-constructor` y administradores), webhook falsificado (un solo
   secreto; solo pide «revisar ya» y el constructor toma la cabeza de la rama desde GitLab), cuenta de servicio
   `constructor-grafos` (rol ≤ contribuidor, revocable, auditada).
3. **Documentación al día**: `arquitectura-despliegue.md` con el constructor y `/grafos/mcp`; `contratos-mcp.md` con
   la sección del MCP `kb-grafos`; README; conteos de herramientas corregidos; `specs/INDICE.md` con cada spec cerrada.
4. **Servidor real**: el constructor instalado (SC-2026-007, con la cuenta `constructor-grafos` creada allí) construye
   y sube MV3 (10 repos + `_contratos`), que es lo obligatorio para cerrar. Después V2 (6 repos), empezando por CASAV
   para armar el perfil `php` (`src/graph/perfiles/php.txt`, SC-2026-002); un repo de V2 que pida más trabajo queda
   anotado en `mejoras-pendientes.md` y no frena el cierre. `kb-grafos` conectado desde el Claude Code del
   administrador; el usuario reinicia el servidor.
5. **Retiro de lo local**: con el `_contratos` del servidor real igual al de `generar_contratos.py` y el mv3-kit 3.4.0
   instalado, se borran `generar_contratos.py` y `construir-grafo-cross.ps1` del mv3-kit y la carpeta
   `AmbienteErpIA/graphify-cross/`, con un zip de respaldo en el Escritorio.
6. **Manuales de Claude Docs** (admin y compañeros): cómo agregar `kb-grafos`, qué preguntarle, dónde se administra.
   **Resumen para los jefes**: una página en Claude Docs (exportable a PDF) con qué es el grafo central, qué le da a cada
   desarrollador, cómo se administra desde el panel y los números reales (repos, tiempos, tamaños), con un diagrama en
   el estilo de Viamatica. Nota para la sesión de las guías PDF con lo que cambia para ellas. Memoria y
   `mejoras-pendientes.md` al día. Nada se sube a GitLab (el remoto se quitó el 2026-11-19).

## Criterios de aceptación
1. `[mecanico]` `npm run check` sale 0 (incluye la regla de textos sin voseo y el bloque `RULES` del README).
2. `[mecanico]` `node src/cli/kb.ts validar --config <kb-servidor>` sale 0 y `node src/cli/kb.ts auditoria verificar --config <kb-servidor>` sale 0.
3. `[mecanico]` `node src/cli/kb.ts grafo listar --proyecto MV3 --config <kb-servidor>` lista los 10 repositorios y
   `_contratos` con su commit, y `GET /healthz` no trae `grafos_desactualizados`.
4. `[mecanico]` `rg -n "12 herramientas|7 herramientas de lectura" docs` sale 1 (sin coincidencias); `git remote -v` no
   muestra nada.
5. `[manual]` Desde Claude Code del administrador, `graph_path` sin `repositorio`, de un componente del front a un
   repositorio de financiero, cruza por `_contratos`.
6. `[manual]` El usuario revisa el ADR-025, la sección nueva de `seguridad.md` y el resumen para los jefes antes del commit.

## Alcance
- ADR-025, `seguridad.md`, `arquitectura-despliegue.md`, `contratos-mcp.md`, READMEs, trazabilidad, índice de specs,
  perfil `php`, manuales y resumen para los jefes, construir y subir los grafos reales, retiro de lo local con respaldo,
  verificación del servidor real, memoria.

## Fuera de alcance
- GitLab CI (G9 del plan anterior): sigue opcional, sin runner.
- Activar OAuth en el servidor real: solo se exige `auth.database` (para la cuenta de servicio).
- Guías PDF de `docs/05-guias`: las mantiene otra sesión; aquí solo se le deja la nota de qué cambia.
- Push a GitLab y reparto del kit a los compañeros.
- Crear la cuenta `constructor-grafos`: SC-2026-007.

## Para revisar (contestado el 2026-11-23)
1. ¿El ADR-025 cuenta G1–G4 o solo el replanteo? **Todo**: el código y `contratos-mcp.md` ya lo citan para G1–G4; un
   solo registro con la historia completa.
2. ¿V2 en este cierre? **Sí, CASAV primero** (de ahí sale el perfil `php`); solo MV3 es obligatorio para cerrar.
3. ¿Cuándo se crea `constructor-grafos`? **En SC-2026-007**, al instalar de verdad: el script pide su token.
4. ¿Guías PDF? **Las mantiene su sesión**; el cierre le deja una nota con lo que cambia.
5. ¿Se borra `graphify-cross/`? **Sí, al cerrar, con zip de respaldo**, cuando `_contratos` coincida y esté el mv3-kit 3.4.0.
6. ¿Resumen para los jefes? **Sí: una página en Claude Docs**, exportable a PDF, con diagrama en el estilo de Viamatica.

## Trazas
- `C:\Users\vastudillo\Desktop\base_conocimiento\analisis-grafos.md` (todas las secciones; riesgos en §10).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6, «Replanteo» y medidas de G4c.
- Hecho antes: G1 `c439cb1`, G2 `678aaa5`, G3 `a29c1b3`, G4a `25f4352`, G4b `ff36a23`.
- ADR-023 (cuentas de servicio, `auth.database`); manuales de Claude Docs: admin `21882ee0-6aac-4618-b727-473aafa5170c`,
  compañeros `c950d4cf-da6f-4c5c-8252-6c8079c904ae`.
- Specs relacionadas: SC-2026-001 a SC-2026-008.
- **SC-009a, la documentación** (2026-11-25): `docs/02-diseno/adr/ADR-025-grafo-central.md` (nuevo, con G1–G4, las
  medidas de G4c, el replanteo, las 9 decisiones, lo resuelto el 23/11 y al implementar, consecuencias y alternativas);
  `seguridad.md` §3 con las amenazas G1–G8 (grafo falso, grafo gigante, exposición de la estructura, credencial de
  GitLab, valores de los `.env` de los espejos, webhook falsificado, cuenta `constructor-grafos`, consultas que frenan
  la base) y §4 con las credenciales del constructor; `arquitectura-despliegue.md` con `kb-grafos`, el constructor
  (tabla y diagrama), sus rutas, el cliente opcional y qué pasa si cae; `docs/02-diseno/README.md` y
  `trazabilidad-criterios.md` con los conteos al día (`kb`: 13 herramientas, 7 de un lector, 11 de contribuidor y
  revisor; `kb-grafos`: 5); README con el constructor como forma normal de subir. `contratos-mcp.md` ya tenía la
  sección de `kb-grafos` (§3.1) desde SC-2026-001. **Criterio 4**: `git remote -v` sale vacío; la búsqueda de los
  conteos viejos todavía encuentra `docs/05-guias/` (de la otra sesión: va en su nota) y `ADR-018` (histórico: el
  conteo de ese momento, no se reescribe).
- **Nota para la sesión de las guías PDF** (`docs/05-guias`): el MCP `kb` tiene 13 herramientas (un lector 7,
  contribuidor y revisor 11, administrador 13) y hay un segundo MCP, `kb-grafos` (5 de lectura, en `/grafos/mcp`,
  opcional); `prueba-humo.ts` cuenta las de `kb`; la Guía 1 suma la tarea «KB constructor»
  (`scripts\instalar-constructor.ps1`, git para todos los usuarios, `C:\kb-grafos`, deploy token) y la Guía 2 las
  pantallas Sistema → Grafos y Proyecto → Grafos y Contratos, y `/kb:contexto` con el grafo (kit 0.9.0).


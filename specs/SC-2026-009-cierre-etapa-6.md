---
id: SC-2026-009-cierre-etapa-6
tipo: cambio
clase: funcion
estado: borrador
nivel: medio
autor: vastudillo                 # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-19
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
  toca_auth: true                # crea en el servidor real la cuenta de servicio del constructor
  toca_multitenencia: false
requiere_aprobacion_humana: true  # operaciones en el servidor real; el reinicio lo hace el usuario
---

# SC-2026-009 — Cierre de la Etapa 6: decisiones, seguridad, documentación y grafos reales en el servidor

## Problema
El código del grafo menciona un ADR-025 que todavía no existe, la documentación cuenta herramientas que ya no son esas,
y los grafos nunca se construyeron en el servidor real. Sin este cierre la etapa queda funcionando solo en pruebas.

## Evidencia (verificada contra el código el 2026-11-19)
- `docs/02-diseno/adr/`: el último es `ADR-024-mapa-de-la-base-de-datos.md`; `contratos-mcp.md:80` ya cita «(ADR-025)».
- `docs/02-diseno/seguridad.md:44`: §3 Amenazas, sin las del grafo.
- `docs/02-diseno/contratos-mcp.md:80` (API de grafos) y `:110` (`graph_query` dentro de §3, la lectura del MCP `kb`;
  pasa a una sección del MCP `kb-grafos`).
- Conteos viejos: `docs/02-diseno/README.md:24` y `:101` («12 herramientas»), `trazabilidad-criterios.md:24`
  («7 herramientas de lectura»).
- `README.md:250` «Base de conocimiento (MCP `kb`)», `:367` (fila de `kb grafo subir`), `:459` «Grafos de código».
- `docs/02-diseno/arquitectura-despliegue.md`: no menciona grafos ni el constructor (búsqueda sin coincidencias).
- Servidor real: `C:\Users\vastudillo\Desktop\base_conocimiento\kb-servidor\kb.config.json` sin `auth.database`
  (verificado 2026-11-19): la cuenta de servicio del constructor no se puede crear hasta activarla.
- Medidas de G4c (plan): unión de MV3 0,47 s y +30 MB; CASAV 172 MB → 28,7 MB en 4,5 s; peor consulta 1,04 s.

## Comportamiento esperado
1. **ADR-025 «Grafo de código central»**: las 9 decisiones del análisis (MCP aparte en el mismo servidor, constructor
   como proceso aparte, sondeo con `git ls-remote` y webhooks opcionales, credencial de solo lectura, contratos por
   reglas, `get_project` sin grafos, permisos, V2, graphify local opcional), lo ya hecho en G1–G4, las medidas de G4c y
   lo descartado (GitLab CI, segundo proceso para consultas, `generar_contratos.py`).
2. **`seguridad.md`** suma amenazas: grafo falso (solo admin o cuenta de servicio suben), grafo gigante
   (`maxGraphBytes`, hilo aparte), exposición de la estructura del código (solo quien lee el proyecto), credencial de
   GitLab en la máquina del constructor (solo lectura, nunca en el panel ni el vault), webhook falsificado (secreto,
   solo marca para construir), lectura de `.env` limitada a nombres de variables (nunca valores), cuenta de servicio del
   constructor (rol ≤ contribuidor, revocable, auditada).
3. **Documentación al día**: `arquitectura-despliegue.md` con el constructor y `/grafos/mcp`; `contratos-mcp.md` con
   la sección del MCP `kb-grafos`; README; conteos de herramientas corregidos; `specs/INDICE.md` con cada spec cerrada.
4. **Servidor real**: con `auth.database` activa, cuenta de servicio del constructor creada; el constructor instalado
   (SC-2026-007) construye y sube MV3 (10 repos + `_contratos`) y V2 (6 repos) con sus perfiles; `kb-grafos`
   conectado desde el Claude Code del administrador; el usuario reinicia el servidor.
5. **Manuales de Claude Docs** (admin y compañeros): cómo agregar `kb-grafos`, qué preguntarle, dónde se administra.
   Memoria y `mejoras-pendientes.md` al día. Nada se sube a GitLab (el remoto se quitó el 2026-11-19).

## Criterios de aceptación
1. `[mecanico]` `npm run check` sale 0 (incluye la regla de textos sin voseo y el bloque `RULES` del README).
2. `[mecanico]` `node src/cli/kb.ts validar --config <kb-servidor>` sale 0 y `node src/cli/kb.ts auditoria verificar --config <kb-servidor>` sale 0.
3. `[mecanico]` `node src/cli/kb.ts grafo listar --proyecto MV3 --config <kb-servidor>` lista los 10 repositorios y
   `_contratos` con su commit, y `GET /healthz` no trae `grafos_desactualizados`.
4. `[mecanico]` `rg -n "12 herramientas|7 herramientas de lectura" docs` sale 1 (sin coincidencias); `git remote -v` no
   muestra nada.
5. `[manual]` Desde Claude Code del administrador, `graph_path` sin `repositorio`, de un componente del front a un
   repositorio de financiero, cruza por `_contratos`.
6. `[manual]` El usuario revisa el ADR-025 y la sección nueva de `seguridad.md` antes del commit.

## Alcance
- ADR-025, `seguridad.md`, `arquitectura-despliegue.md`, `contratos-mcp.md`, READMEs, trazabilidad, índice de specs,
  manuales, construir y subir los grafos reales, verificación del servidor real, memoria.

## Fuera de alcance
- GitLab CI (G9 del plan anterior): sigue opcional, sin runner.
- Activar OAuth en el servidor real: solo se exige `auth.database` (para la cuenta de servicio).
- Guías PDF de `docs/05-guias`: las mantiene otra sesión; aquí solo se anota qué cambia para ellas.
- Push a GitLab y reparto del kit a los compañeros.

## Para revisar
1. ¿El ADR-025 cuenta también lo hecho en G1–G4 (almacén, subida, consultas, unión) o solo el replanteo?
2. ¿V2 se construye en este cierre o después de ajustar sus perfiles de exclusión (CASAV pesa 180 MB)?
3. ¿La cuenta de servicio del constructor se crea en este cierre o ya en SC-2026-004?
4. ¿Las guías PDF se actualizan en este cierre o quedan para la sesión que las mantiene?
5. ¿Se borra `graphify-cross/` de AmbienteErpIA al cerrar, o queda como respaldo?
6. ¿Hace falta un resumen para los jefes (como el del ciclo del conocimiento) y en qué formato?

## Trazas
- `C:\Users\vastudillo\Desktop\base_conocimiento\analisis-grafos.md` (todas las secciones; riesgos en §10).
- Plan: `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6, «Replanteo» y medidas de G4c.
- Hecho antes: G1 `c439cb1`, G2 `678aaa5`, G3 `a29c1b3`, G4a `25f4352`, G4b `ff36a23`.
- ADR-023 (cuentas de servicio, `auth.database`); manuales de Claude Docs: admin `21882ee0-6aac-4618-b727-473aafa5170c`,
  compañeros `c950d4cf-da6f-4c5c-8252-6c8079c904ae`.
- Specs relacionadas: SC-2026-001 a SC-2026-008.

---
id: SC-2026-046-kit-0-12-agentes-de-desarrollo-y-qa
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-21
actualizada: 2026-12-25
programa: Etapa 8 — pedido del 21/12
paso: —
horas: 12
depende_de: [SC-2026-045, SC-2026-033]
repos: [kb-mcp]
modulos:
  - kb-mcp/kit/plugins/kb/agents/desarrollador.md (antes orquestador.md), qa.md (nuevo)
  - kb-mcp/kit/plugins/kb/hooks/hooks.json, recordatorio.mjs
  - kb-mcp/kit/plugins/kb/skills/contexto/SKILL.md, cerrar/SKILL.md, qa/SKILL.md, lider/SKILL.md
  - kb-mcp/kit/plugins/kb/.claude-plugin/plugin.json, kit/CLAUDE-bloque.md, kit/instalar.ps1
  - kb-mcp/src/service/kit.ts                  # la versión del kit
  - kb-mcp/docs/05-guias/02-configuracion-y-uso.md (y su PDF)
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-046 — Kit 0.12.0: los agentes de desarrollo y de QA, y el freno

## Problema
Se pidió crear los agentes para desarrolladores y QA, y que el agente no deje seguir a quien tiene trabajo sin verificar.
El kit 0.11.0 tiene un agente de desarrollo que propone corregir lo devuelto pero no frena, y para QA solo una skill que
lista la cola. El kit 0.11.0 todavía no se repartió.

## Evidencia (verificada sobre `main` = `e3398b3`, en `kit/plugins/kb/`)
- `agents/orquestador.md:13-14`: «Si el informe empieza con "Devuelto a usted", dígaselo al usuario y **proponga**
  corregir eso primero». No hay nada sobre lo que espera a QA ni sobre integrar.
- `skills/qa/SKILL.md:8-10,39-42`: arma la cola y termina diciendo dónde se da el veredicto; no acompaña la prueba.
- `skills/cerrar/SKILL.md:50-52`: si un commit no está en la rama principal, lo avisa al registrar y nada más.
- `hooks/hooks.json`: un solo gancho, al abrir la sesión, que escribe un recordatorio fijo (`recordatorio.mjs`), sin
  consultar al servidor.
- Documentación de Claude Code consultada el 2026-12-21: un gancho puede correr al abrir la sesión y antes de cada
  pedido, y puede llamar a una herramienta de un servidor MCP ya conectado; quien usa el kit puede deshabilitarlo, salvo
  que un administrador lo fije con la política gestionada del equipo
  (`C:\Program Files\ClaudeCode\managed-settings.json`). Los campos exactos del gancho que llama a una herramienta MCP
  no se llegaron a leer: se confirman al implementar.

## Comportamiento esperado
- **`kb:desarrollador`** (el orquestador de hoy, con otro nombre y con el freno):
  1. Al empezar, pide «mi trabajo» al servidor (SC-2026-045).
  2. **Si está frenado, no empieza la tarea nueva.** Dice por qué, con cada entrada y lo que hay que hacer con ella, y
     ofrece hacerlo: corregir lo devuelto y volver a subir, completar la evidencia, o integrar lo verificado.
  3. Trabajar en lo que lo frena siempre está permitido.
  4. Si no está frenado: contexto, plan corto, cambio, prueba y registro, como hoy.
  5. Después de un «verificado»: acompaña la integración a la rama principal y confirma con el servidor que quedó
     integrada.
- **`kb:qa`** (nuevo), para quien verifica:
  1. Toma la cola, del cambio que más espera al más nuevo.
  2. De cada cambio dice qué se cambió, en qué repositorio, rama y commits, y cómo probarlo, con los pasos de la entrada.
  3. Revisa que la evidencia esté comprobada; si no, lo dice antes de que se pierda tiempo probando.
  4. Ayuda a redactar la nota del veredicto con lo que la persona comprobó.
  5. **No da el veredicto**: termina diciendo dónde darlo en el panel (Revisión → Verificación, y el ID). Si la persona
     devuelve, recuerda que el motivo es lo primero que verá el desarrollador.
- **El gancho.** Al abrir la sesión y antes de cada pedido, el kit consulta «mi trabajo» y le pone delante al agente el
  estado: frenado o no, y por qué. Así el freno no depende de que la persona use un agente en particular. Si el servidor
  no responde, no frena: lo dice y deja trabajar.
- **`/kb:contexto`** empieza por «Frenado» cuando corresponde, antes que por la tarea. **`/kb:cerrar`**, después de
  registrar, dice cuántos cambios propios esperan a QA y cuántos faltan para el tope.
- **`/kb:lider`** dice que el detalle por persona está en Seguimiento, en el panel.
- El nombre `orquestador` sigue funcionando en esta versión y avisa que pasó a llamarse `desarrollador`.
- El kit pasa a **0.12.0**; quien tiene una versión anterior recibe el aviso de siempre.

**Lo que el kit no puede hacer**, y la guía lo dice: impedir que una persona escriba código sin el agente, o con el kit
deshabilitado. Eso lo cierra el bloqueo en GitLab (diseñado en SC-2026-045, sin activar) o la política gestionada de
Claude Code instalada por un administrador en cada equipo.

## Contrato
```yaml
- kit/plugins/kb/agents/: desarrollador.md, qa.md, orquestador.md (alias, una versión)
- kit/plugins/kb/hooks/hooks.json: SessionStart y UserPromptSubmit consultan get_my_work
- plugin.json y src/service/kit.ts: versión 0.12.0
- Usa de SC-2026-045: get_my_work y mi_trabajo en get_project. Sin cambios en el servidor.
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/kit.test.ts` sale 0: el kit trae los dos agentes y el alias; `hooks.json` es válido y
   sus dos ganchos consultan `get_my_work`; la versión es 0.12.0 en `plugin.json` y en el servidor; ningún texto del kit
   nombra `restore_version` ni `audit_vault` (salen del MCP con SC-2026-041).
2. `[mecanico]` `node --test test/texts.test.ts` sale 0: los textos de los agentes dicen el freno, las tres cosas que
   siempre se pueden hacer estando frenado y que el veredicto se da en el panel; la guía 2 describe los dos agentes y lo
   que el kit no puede impedir.
3. `[mecanico]` `npm run check` sale 0.
4. `[manual]` en la PC de un desarrollador con algo devuelto: al pedir una tarea nueva, el agente no la empieza, dice por
   qué y ofrece corregir lo devuelto; al corregirlo y volver a subir, deja de estar frenado.
5. `[manual]` en la PC de QA: `kb:qa` recorre dos cambios reales, y los dos veredictos quedan dados en el panel.
6. `[manual]` con el servidor apagado, el kit lo dice y no frena.

## Alcance
- El kit, la versión que anuncia el servidor y la guía 2 con su PDF.

## Fuera de alcance
- `mv3-orquestador`, el agente propio de Murano V3: vive en ese repositorio. Se le pasa el mismo texto del freno cuando
  esta spec esté verificada.
- La política gestionada de Claude Code en cada equipo: es instalación, no kit.
- Frenar `git commit` o `git push`: un gancho no distingue un commit que corrige lo devuelto de uno de una tarea nueva.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **El nombre**: ¿`desarrollador` en lugar de `orquestador`? **Recomendación**: sí; dice para quién es, igual que `qa`.
2. **Antes de cada pedido**: consultar «mi trabajo» en cada pedido suma una llamada corta al servidor.
   **Recomendación**: sí; el servidor la responde de memoria.
3. **Repartir primero el 0.11.0**: **Recomendación**: sí, ya; sirve hoy para registrar y verificar, y el 0.12.0 llega
   después como una actualización.

## Trazas
- 2026-12-21: borrador. Decisión 4 del usuario ese día (tope en 3). Origen: la sección 5.7 de
  `analisis-pedido-2026-12-21.md`.
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: **implementada** en `etapa-7` (sesión autónoma); faltan los criterios 4, 5 y 6 manuales.
  - **`kb:desarrollador`** (recomendación 1): el orquestador con otro nombre y con el freno. Antes de empezar consulta
    `get_my_work`; frenado, no empieza la tarea nueva, dice por qué con cada entrada y ofrece las tres cosas que siempre
    se pueden hacer (corregir lo devuelto, completar la evidencia, integrar lo verificado); sin respuesta del servidor,
    lo dice y no frena. Después del veredicto acompaña la integración y la confirma con `integracion` de la entrada.
    `kb:orquestador` queda como alias por esta versión: avisa el nombre nuevo y trae el mismo texto (una prueba lo
    compara).
  - **`kb:qa`** (nuevo): toma la cola, dice de cada cambio qué cambió, dónde y cómo probarlo, avisa antes de probar si
    sus commits no están en su rama, ayuda con la nota y no da el veredicto: dice dónde darlo en el panel.
  - **Los ganchos** (`hooks/hooks.json`). La documentación de Claude Code (consultada el 2026-12-25) confirma el gancho
    `mcp_tool` (`server`, `tool`, `input`, `onFailure`) y que **no corre en el `SessionStart` del arranque**, porque el
    MCP todavía no conectó. Por eso: al arrancar, el recordatorio (`recordatorio.mjs`) pide consultar `get_my_work`;
    al retomar, limpiar o compactar, y antes de cada pedido (`UserPromptSubmit`, recomendación 2), el gancho llama a
    `get_my_work` del MCP `kb` con `onFailure: continue`: si el servidor no responde, no frena.
  - **Las skills**: `/kb:contexto` lee `mi_trabajo` de `get_project` y empieza por «Frenado»; `/kb:cerrar` dice cuántos
    cambios propios esperan a QA y cuántos faltan para el tope; `/kb:lider` remite a Seguimiento; `/kb:qa` pone primero lo
    que tiene los commits fuera de su rama y remite al agente `kb:qa`.
  - **Versión 0.12.0** (`plugin.json`; el servidor la lee de ahí), el bloque para el `CLAUDE.md`, el README y la Guía 2
    con su PDF (los dos agentes, el freno y lo que el kit no puede impedir: escribir código sin el agente o con el kit
    deshabilitado, que cierran el bloqueo en GitLab del ADR-026 o la política gestionada de Claude Code).
  - **Recomendación 3** (repartir primero el 0.11): queda para el administrador, que reparte el kit.
  - **Pruebas**: `kit.test.ts` (criterio 1: los dos agentes y el alias, los ganchos que consultan `get_my_work` y no
    frenan si falla, la versión en el kit y en el servidor, y que ningún texto del kit nombra `restore_version` ni
    `audit_vault`) y `texts.test.ts` (criterio 2); se ajustó la prueba del gancho de inicio.
  - **Mutaciones**: 13/13 detectadas (`herramientas/mutaciones-sc046.json`): los ganchos (la herramienta, no frenar
    si falla, el tipo), la versión, el freno y las tres salidas del desarrollador, el veredicto que no da `kb:qa`, el
    alias, el recordatorio y la guía.

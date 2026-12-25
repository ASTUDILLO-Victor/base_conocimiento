---
id: SC-2026-060-borradores-desde-gitlab
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-24
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 24
depende_de: [SC-2026-045, SC-2026-051]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/builder/ (git.ts, ipc.ts, preview.ts)   # una pregunta nueva: las integraciones de la rama principal
  - kb-mcp/src/service/ (un servicio de borradores)     # quién, qué módulo, si ya hay entrada; crea el borrador
  - kb-mcp/src/http/lifecycle.ts                        # la vuelta periódica, como la de la evidencia
  - kb-mcp/web/ (Inicio, Mi cuenta, Salud)               # «Borradores para completar»
  - kb-mcp/kit/plugins/kb/skills/cerrar/SKILL.md         # completar un borrador en vez de crear otra entrada
cumplimiento:
  datos_personales: false       # usa el correo de la cuenta, que ya existe, solo para reconocer al autor
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-060 — Borradores de entradas a partir de lo que se integra en GitLab

## Problema
Una corrección o una funcionalidad llega a la base solo si su autor la registra con `/kb:cerrar`. Lo que se integra a la
rama principal sin registrarse no deja rastro, y quien registra copia a mano la rama y los commits que git ya sabe. La
auditoría pide que la entrada nazca de la integración, y que la persona solo escriba la causa.

## Evidencia
- `specs/SC-2026-005-webhooks-gitlab.md:5`: los webhooks de GitLab se abandonaron el 2026-11-30 (dependen dos veces de
  TI). El constructor solo usa `ls-remote` y `fetch` (`src/builder/git.ts:135,202,208`).
- `src/builder/git.ts:270-276`: ya trae la historia de una rama sin archivos (`--filter=tree:0`) para la evidencia.
- `src/service/evidence-check.ts:13,51-66`: el servidor no pregunta a GitLab, sino al constructor (`tipo: 'commits'`,
  `src/builder/ipc.ts:46,58`). Hoy la rama y los commits los junta el desarrollador en su máquina
  (`kit/plugins/kb/skills/cerrar/SKILL.md:17-22`).
- `policy/frontmatter.schema.json:23,142`: una nota puede estar en `borrador`; un fix exige `estado_cambio`, `afecta` y
  `responsable`.
- `policy/frontmatter.schema.json:69-70`: la ficha del proyecto tiene sus repositorios y su `rama_principal`.
- `src/access/users.ts:11`: cada cuenta tiene su correo, con el que se reconoce al autor de un commit.
- Borrador `SC-2026-045` (líneas 69-73): comprueba si lo verificado llegó a la rama principal; no crea entradas.

## Comportamiento esperado
- **La vuelta.** Cada hora, si el constructor está encendido, el servidor le pregunta por las integraciones nuevas en la
  `rama_principal` de cada repositorio de cada proyecto, desde la última que vio. Las integraciones son los commits de
  merge, con su rama de origen, sus commits, su autor y los archivos tocados. No hay webhooks.
- **Qué se descarta.** Una integración cuyos commits ya declara alguna entrada (evidencia de la SC-2026-020) no genera
  nada. Tampoco la de una rama que no es de cambio: ver «Para revisar» 2.
- **El borrador.** Por cada integración nueva, una entrada `fix` o `funcionalidad` (según el prefijo de la rama) con
  `estado: borrador`, `estado_cambio: en-analisis` (nunca resuelta), el repositorio, la rama y los commits ya cargados,
  `afecta` (los módulos cuyas `rutas_codigo` tocan los archivos), `responsable` (la persona cuyo correo es el del
  autor), el título del merge y las secciones de la plantilla, con «Causa raíz» y «Solución aplicada» pendientes. Un
  borrador no aparece en las búsquedas de los agentes ni en las colas de verificación.
- **Sin dueño.** Si el correo del autor no coincide con ninguna cuenta, no se crea la entrada: la integración aparece en
  Salud como «integraciones sin entrada», para que un administrador la asigne o la descarte.
- **Completar.** La persona ve sus borradores en Inicio y en Mi cuenta («Borradores para completar») y recibe un aviso
  (SC-2026-051). `/kb:cerrar` busca primero un borrador con esos commits y lo completa en vez de crear otra entrada. Al
  completarlo, la entrada sigue el ciclo de siempre: resuelta, verificación.
- **Sin GitLab.** Si el constructor no alcanza GitLab (por ejemplo, la PC del servidor fuera de la oficina), la vuelta lo
  anota en Salud y sigue desde donde quedó la próxima vez.

## Contrato
```yaml
- Constructor, pregunta nueva: { tipo: 'integraciones', url, rama, desde?: sha }
    → [{ merge, rama_origen, commits: [sha], autor_correo, titulo, archivos: [ruta], fecha }]
- Estado: <configDir>/integraciones.json      # por repositorio, el último merge visto
- Entrada creada: estado: borrador, estado_cambio: en-analisis, origen: integracion, + repositorio, rama, commits
- GET /api/admin/me/borradores                 # los de la persona; GET /api/admin/entries?origen=integracion
- Salud: comprobación nueva integraciones_sin_entrada (asignar a una persona | descartar)
- MCP: get_project y list_entries muestran los borradores solo a su responsable y a los revisores
```

## Criterios de aceptación
1. `[mecanico]` con un repositorio de prueba con dos merges en `main`, la vuelta crea dos borradores, con su rama, sus
   commits y su responsable. Una segunda vuelta no crea ninguno más.
2. `[mecanico]` un merge cuyos commits ya declara una entrada no genera borrador.
3. `[mecanico]` un autor sin cuenta no genera entrada: aparece en Salud y se asigna o se descarta desde ahí.
4. `[mecanico]` un borrador nunca nace resuelto, no sale en `search_knowledge` ni en las colas de verificación, y sí
   en Mi cuenta de su responsable.
5. `[mecanico]` sin el constructor, o sin acceso a GitLab, la vuelta no falla: lo deja en Salud y retoma después.
6. `[manual]` en el servidor real, con un repositorio de un proyecto: integrar una rama de prueba, ver el borrador, y
   completarlo con `/kb:cerrar`.

## Alcance
- La pregunta nueva del constructor, la vuelta, el servicio que crea los borradores, Salud, Inicio, Mi cuenta, el
  cambio en la skill `/kb:cerrar` (kit) y `docs/04`.

## Fuera de alcance
- Webhooks de GitLab: siguen abandonados (SC-2026-005).
- Escribir la causa o la solución con un modelo: la escribe la persona.
- Integraciones anteriores a la puesta en marcha: se empieza desde el último merge de ese día.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Se aparta de la SC-2026-005 (abandonada) y completa el borrador SC-2026-045.** No usa webhooks, sino la vuelta del
   constructor, igual que la evidencia. La 045 comprueba que lo ya registrado llegó a la rama principal; esta registra
   lo que llegó sin entrada. **Recomendación**: hacerla después de la 045, que deja lista la consulta de la historia.
2. ¿Qué integración genera un borrador? **Recomendación**: un merge cuya rama empieza con `fix/`, `bugfix/`, `hotfix/` o
   `feature/` (prefijos configurables); el resto, nada. Así no nace una entrada por cada merge de mantenimiento.
3. ¿Se crea como borrador o como resuelta? **Recomendación**: siempre borrador, en análisis. «Resuelta» sin la causa
   escrita por una persona sería conocimiento vacío que igual pasaría a verificación.
## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), función nueva «Borradores automáticos», página 3.
  Relacionadas: SC-2026-005 (webhooks, abandonada), SC-2026-020 (evidencia), SC-2026-045 (integración comprobada),
  SC-2026-051 (avisos).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.

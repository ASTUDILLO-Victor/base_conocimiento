---
id: SC-2026-020-commits-comprobados-en-el-espejo
tipo: cambio
clase: funcion
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-03
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E6
horas: 12
depende_de: [SC-2026-019]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/builder/ipc.ts              # pregunta «¿estos commits están en la rama?»
  - kb-mcp/src/builder/git.ts              # la historia de commits, sin archivos (precisión A)
  - kb-mcp/src/service/evidence-check.ts   # nuevo: caché de comprobaciones
  - kb-mcp/src/service/health.ts           # «resueltos con commits que no están en la rama»
  - kb-mcp/src/service/indicators.ts       # «resueltos con evidencia comprobada» (precisión B)
  - kb-mcp/web/pages/EntryDetailPage.js
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true  # cambia ADR-020: el servidor pasa a consultar los repositorios
---

# SC-2026-020 — El servidor comprueba en el espejo de GitLab los commits que declara una entrada

## Problema
Una entrada «resuelta» dice en qué commits quedó el arreglo, pero el servidor solo comprueba que el campo exista. Que
el commit esté en la rama lo afirma el agente que escribe la ficha. El revisor no tiene a mano nada que lo confirme,
y el constructor de grafos ya tiene un espejo de cada repositorio con el que se podría comprobar.

## Evidencia (verificada contra el código y el vault el 2026-11-27; citas revisadas el 2026-12-03 sobre `2aab713`)
- `docs/02-diseno/adr/ADR-020-evidencia-y-reverificacion.md:42`: «El servidor guarda lo declarado y no consulta
  GitLab».
- `src/knowledge/evidence.ts:25-30`: un `resuelto` se acepta si trae los tres campos (repositorio, rama, commits).
- Vault: de 22 entradas resueltas, 21 traen commits; 14 traen repositorio, rama y commits; `commits_en_rama: true`
  aparece en 13 y lo escribe el propio agente. De 12 fixes verificados, 7 no tienen rama ni repositorio. Una
  resuelta sin commits (`FIX-ASM-20261104-2619`) figura verificada.
- `src/builder/git.ts:209-225`: el constructor mantiene un espejo por repositorio activo, pero lo actualiza con
  `fetch --depth 1`: tiene solo el último commit de la rama, sin la historia (2026-12-03; de ahí la precisión A).
- `src/builder/ipc.ts:42-44` y `src/builder/managed.ts:56-57`: el servidor ya le hace preguntas al constructor
  gestionado («probar», «ramas», «vista_previa», SC-2026-014) y recibe la respuesta por el mismo canal.

## Comportamiento esperado
- Para cada entrada con `repositorio`, `rama` y `commits`, el servidor pregunta al constructor gestionado si cada
  commit es ancestro de la rama en el espejo. El resultado es uno de: **comprobada** (todos están), **no
  encontrada** (falta alguno, se dice cuál), **sin acceso** (el repositorio no tiene espejo, el constructor está
  detenido o GitLab no respondió).
- El resultado es un dato derivado: se guarda en `<configDir>/evidencia.json` (por ID de entrada y lista de commits),
  no en la nota. No genera commits en el vault ni devuelve la entrada a la cola.
- Se comprueba al crear o cambiar la evidencia, una vez al día para lo «no encontrada» o «sin acceso», y a pedido
  desde la página de la entrada («Comprobar ahora»).
- Se muestra en la página de la entrada, en la fila de la cola (SC-2026-018) y en los resúmenes que reciben los
  agentes (`evidencia`). Salud suma «Resueltos con commits que no están en la rama».
- Una entrada resuelta con evidencia «no encontrada» no admite el veredicto «verificada»: 409
  `EVIDENCE_NOT_FOUND`, con la sugerencia de devolverla.
- Un repositorio sin espejo se dice con su nombre y un enlace a Proyecto → Grafos para activarlo.

## Contrato
```yaml
- IPC servidor → hijo (pregunta, como «probar» y «ramas»): { tipo: commits, url, rama, commits: string[] }
  IPC hijo → servidor: { estan: string[], faltan: string[] } | error
- GET  /api/admin/entries/:id/evidence     # revisor
  respuesta: { estado: comprobada|no-encontrada|sin-acceso, faltan?: string[], motivo?, comprobada_en }
- POST /api/admin/entries/:id/evidence/check   # revisor
- MCP: los resúmenes de `search_knowledge`, `list_entries` y `get_entry` suman `evidencia` cuando la entrada declara
  commits
- Indicadores (SC-2026-034): `actual.confianza.resueltos_con_evidencia_comprobada` deja de ser «sin dato»
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/evidence-check.test.ts` sale 0 con un repositorio local de prueba como espejo: un
   commit que está en la rama da «comprobada»; uno de otra rama, «no encontrada» con su hash en `faltan`; un
   repositorio sin espejo, «sin acceso».
2. `[mecanico]` la misma prueba: comprobar no crea commits en el vault ni cambia `verificacion`.
3. `[mecanico]` `node --test test/entries.test.ts` sale 0: «verificada» sobre un resuelto con evidencia «no
   encontrada» responde 409 `EVIDENCE_NOT_FOUND`.
4. `[manual]` en el servidor real: los fixes resueltos de ERP, ASM, BVG y MV3 muestran su estado; se anota en las
   Trazas cuántos quedaron en cada uno.
5. `[mecanico]` `npm run check` sale 0.
6. `[mecanico]` (precisión A) la prueba del criterio 1 usa un espejo con `--depth 1`, como el del constructor, y un
   commit viejo de la rama da «comprobada»: la respuesta sale de la historia, no del espejo.
7. `[mecanico]` (precisión B) `node --test test/indicators.test.ts` sale 0: el indicador cuenta los resueltos
   «comprobada».

## Alcance
- Mensaje por el canal, caché, comprobación diaria, panel, resúmenes, Salud, ADR-020 anotado, `contratos-mcp.md`.
- La historia de commits sin archivos (precisión A) y el indicador de SC-2026-034 (precisión B).

## Fuera de alcance
- Comprobar que el commit arregla lo que la ficha dice: eso es del revisor.
- Repositorios que el constructor no espeja (los que no tienen grafo activo): quedan «sin acceso».
- El modo aparte del constructor (SC-2026-007): solo el gestionado responde.

## Para revisar
Firmada el 2026-12-03 («si, firmo 020 con esas precisiones»): se implementa con las recomendaciones de abajo y dos
precisiones de la firma:

- **A.** El espejo del constructor no sirve para responder: tiene un solo commit (`fetch --depth 1`). El constructor
  guarda aparte, por repositorio, solo la historia de commits, sin archivos (`git fetch --filter=tree:0`), y responde
  con `merge-base --is-ancestor` sobre ella. Ocupa poco aun en ERP. Antes de decir «no encontrada», la actualiza
  (recomendación 2).
- **B.** La 020 llena el indicador «resueltos con evidencia comprobada» de SC-2026-034, que hasta ahora dice «sin
  dato».

1. **Cambia ADR-020.** La decisión original fue no consultar GitLab desde el servidor. Aquí no se consulta GitLab: se
   lee el espejo que el constructor ya mantiene. **Recomendación**: aceptarlo.
2. ERP y BVG están «solo a pedido»: su espejo puede estar atrasado. **Recomendación**: antes de responder «no
   encontrada», el constructor hace `fetch` de ese repositorio (es liviano; no construye el grafo).
3. ¿Bloquear el veredicto o solo avisar? **Recomendación**: bloquear; si el revisor sabe que está bien, lo corrige el
   autor (rama equivocada) y se comprueba de nuevo.

## Trazas
- Revisión crítica del 2026-11-27 (frente de curación, hallazgo 4).
- ADR-020, SC-2026-010 (canal entre el servidor y el constructor), SC-2026-013 (cola por repositorio).
- Implementación (2026-12-03, en `kb-mcp-e7`, rama `etapa-7`):
  - Constructor: `historyDir` y `commitsOnBranch` (`src/builder/git.ts`); la pregunta `commits` (`ipc.ts`,
    `preview.ts`).
  - `src/knowledge/evidence-cache.ts` (`evidencia.json`, `sameEvidence`) y `src/service/evidence-check.ts`
    (`declaredEvidence`, `evidenceOf`, `checkEvidence`, `checkEntryEvidence`, `entryEvidence`, `recheckEvidence` y
    `assertEvidenceFound`).
  - Servicio: el bloqueo del veredicto en `updateEntry`; `evidencia` en `search_knowledge`, `list_entries`,
    `get_entry` y la fila de la cola; `resueltos_fuera_de_rama` en `/status`; el indicador de SC-2026-034.
  - Servidor: la revisión cada hora en `src/http/lifecycle.ts`; las rutas `/entries/:id/evidence` y
    `/entries/:id/evidence/check`.
  - Panel: `EvidenceBox` y `evidenceBadge`. Documentación: ADR-020 anotada, `contratos-mcp.md`, `docs/04` y la
    guía 2 con su PDF.
  - Pruebas: `test/evidence-check.test.ts` (criterios 1, 2, 3, 6 y 7), `test/indicators.test.ts` y
    `test/web.test.ts`.
- Precisiones:
  1. La historia va en `<espejos>/_historia/<huella de la dirección>.git`: un repositorio sin árbol de trabajo, con
     solo los commits de las ramas preguntadas. Se pregunta con `rev-parse --verify` y `for-each-ref --contains`, y
     no con `merge-base --is-ancestor`, porque quien ejecuta git en el constructor no da el código de salida. Con
     `GIT_NO_LAZY_FETCH=1`, un commit que la historia no tiene no se va a buscar a GitLab.
  2. Una rama que no existe en GitLab da «no encontrada», con todos sus commits en `faltan` y el motivo: la rama
     está mal, no falta acceso.
  3. Solo «no encontrada» bloquea el veredicto. «Sin acceso» no: lo decide el revisor.
  4. Después de crear o cambiar una entrada, la comprobación se lanza sin esperar, solo con el constructor
     encendido, y cuenta como trabajo en curso: `idle()` la espera. Con el constructor apagado, la hace la revisión
     de cada hora cuando vuelve.
  5. La revisión de cada hora comprueba lo que nunca se comprobó, lo que cambió de commits y lo que lleva un día
     «no encontrado» o «sin acceso».
  6. `ServiceDeps.askBuilder` deja a una prueba responder con el código del constructor en el mismo proceso.
  7. El criterio 3 se prueba en `test/evidence-check.test.ts`, que tiene el espejo, y no en `test/entries.test.ts`.
  8. La sugerencia `devolver` tiene su pista en el MCP, para el autor: corregir rama o commits con `update_entry`.
  9. En Salud, el número está en `/status` (`resueltos_fuera_de_rama`), no en el informe de `kb validar`.
- Verificación mecánica (2026-12-03):
  - Mutaciones 14/14 (`herramientas/mutaciones-sc020.json`). Tres se repitieron con el archivo de pruebas entero,
    porque la prueba de «al pasar un día» usa las entradas que crean las anteriores: sola, su base falla.
  - Batería sobre `5238d9e`: 644/644 en 68 minutos, con tipos y lint en 0.
  - Se cumplen los criterios 1, 2, 3, 5, 6 y 7. El 4 es manual, en el servidor real con este código en marcha.
- Llegó a `main` el 2026-12-15 (`7d98737`) sin esperar a SC-2026-017: ese día el usuario decidió que la base vive solo
  en esta máquina.
- Criterio 4, en el servidor real reiniciado sobre `ffec09a` (2026-12-17), con `list_entries` (fix y funcionalidad
  en estado resuelto) por MCP con la cuenta del administrador:
  | Proyecto | Resueltos | Comprobada | No encontrada | Sin acceso | Sin evidencia declarada |
  | --- | --- | --- | --- | --- | --- |
  | ERP | 14 | 12 | 0 | 0 | 2 |
  | ASM | 6 | 4 | 0 | 0 | 2 |
  | BVG | 6 | 3 | 0 | 0 | 3 |
  | MV3 | 1 | 1 | 0 | 0 | 0 |

  Los 7 sin evidencia declarada no tienen `repositorio` y `rama` (por ejemplo FIX-ERP-20261110-91EG, que tiene
  commits pero se registró antes de que se pidieran): no hay qué comprobar, y por eso el resumen no trae
  `evidencia` (`evidenceOf` devuelve `sin-comprobar` solo cuando la entrada sí los declara). Fuera de los cuatro:
  FIDU 5 (4 comprobadas, 1 sin declarar) y CASAV 4 (4 comprobadas).

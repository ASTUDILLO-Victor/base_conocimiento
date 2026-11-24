---
id: SC-2026-002-config-grafos-administrable
tipo: cambio
clase: funcion
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-24
programa: Etapa 6 replanteada — grafos de código
paso: R2
horas: 8
depende_de: [SC-2026-001]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/graph/config.ts          # nuevo
  - kb-mcp/src/graph/perfiles/          # nuevo
  - kb-mcp/src/service/graph-config.ts  # nuevo
  - kb-mcp/src/http/admin/router.ts
  - kb-mcp/src/backup/respaldo.ts
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false           # rutas nuevas detrás de la cadena del panel existente: lee revisor, escribe admin
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-002 — La configuración de los grafos se guarda y se edita por API, auditada

## Problema
Qué repositorios se grafican, en qué rama, con qué exclusiones y con qué reglas de contratos vive hoy en scripts y
archivos sueltos de AmbienteErpIA (perfiles `.graphifyignore`, listas fijas de `generar_contratos.py`). Para que todo
se administre desde el panel (decisión 2), esa configuración tiene que vivir en el servidor, validada y auditada.

## Evidencia (verificada contra el código el 2026-11-19 y de nuevo el 2026-11-23)
- `src/config.ts:55-61`, `:94`, `:156-163` — la sección `graphs` de `kb.config.json` solo tiene límites del almacén;
  nada por proyecto ni por repositorio.
- `src/graph/store.ts:38` — `GRAPHS_DIR = 'grafos'`, la carpeta del almacén en `<configDir>`; `:81` `writeManifest`
  ya escribe con temporal + renombre.
- `src/service/graph-queries.ts:78` — `mainBranchOf`: la rama por omisión sale del módulo o del proyecto.
- `src/service/repositories.ts:9` (`normalizeRepoUrl`) y `:50` (`assertRepositoryOf`) — cómo se comprueba que un
  repositorio es de la ficha.
- `src/http/admin/router.ts:46`, `:66` — cadena del panel (sesión, `requirePanelAccess`, contexto `panel`).
- `src/backup/respaldo.ts:20` — `CONFIG_FILES = ['kb.config.json', 'usuarios.json', KEY_FILE]`: el respaldo no conoce
  ninguna configuración de grafos.
- `AmbienteErpIA/guarda/perfiles/graphifyignore-{node-ts,node-ts-vendor,angular,gateway}.txt` — los perfiles que hoy
  instala `cablear-repos.mjs` (no hay perfil para PHP).

## Comportamiento esperado
- Archivo `<configDir>/grafos/config.json`, versión 1, validado con zod estricto al leer y al escribir; si falta,
  la configuración por omisión (ningún repositorio activo).
- Escritura atómica (temporal + renombre); cada cambio queda en la auditoría como `configurar_grafos`, con el proyecto
  en `ids` y qué cambió en `counts`/detalle.
- Solo un repositorio de la ficha del proyecto se puede configurar; quitar un repositorio de la ficha deja su
  configuración marcada como huérfana (se informa, no se borra sola).
- Un repositorio de la ficha sin configuración queda **inactivo**: no se grafica hasta que el administrador lo active.
  La lectura le sugiere un perfil deducido del contenido del repositorio (`perfil_sugerido`), para activarlo con un clic.
- Los perfiles predefinidos viven en `src/graph/perfiles/<perfil>.txt` (copia de los cuatro de AmbienteErpIA);
  `personalizado` usa solo `excluir`. El perfil `php` para V2 se arma en SC-2026-009, al construir CASAV con datos reales.
- Lee la configuración un revisor o más; la escribe solo el administrador.
- `kb respaldo` incluye `grafos/config.json`; `kb restaurar` lo devuelve. Los grafos no viajan.
- El constructor (SC-2026-004) lee esta configuración por la API; el panel (SC-2026-006) la edita.

## Contrato
```jsonc
// <configDir>/grafos/config.json
{
  "version": 1,
  "constructor": { "intervaloMinutos": 5, "paralelo": 4, "registros": 50,
                   "reconstruirCadaDias": 7, "horaReconstruccion": 2 },   // reconstrucción de cero (SC-2026-004)
  "proyectos": {
    "MV3": {
      "repos": {
        "https://gitlab.viamatica.com/murano1/muranov3-ia/backend/financiero.git": {
          "activo": true,
          "rama": "development",          // opcional: si falta, rama_principal del módulo o del proyecto
          "perfil": "node-ts",            // node-ts | node-ts-vendor | angular | gateway | personalizado
          "excluir": ["src/legacy/"]      // opcional: se suma al perfil
        }
      },
      "contratos": { }                    // opcional: bloque validado con el esquema de SC-2026-003
    }
  }
}
```

| Ruta (listener del panel) | Rol | Cuerpo | Respuesta (`data`) |
|---|---|---|---|
| `GET /api/admin/graphs/config` | revisor o más | — | la configuración completa, con `rama_efectiva` por repositorio, los repositorios de la ficha sin configurar (inactivos, con `perfil_sugerido`) y `huerfanos[]` |
| `PUT /api/admin/graphs/config/proyectos/:code` | admin | `{ repos, contratos? }` del proyecto | la configuración del proyecto guardada |
| `PUT /api/admin/graphs/config/constructor` | admin | `{ intervaloMinutos?, paralelo?, registros?, reconstruirCadaDias?, horaReconstruccion? }` | el bloque guardado |

Errores: `INVALID_ARGUMENT` (con `details.problemas` campo por campo), `WRONG_PROJECT` o `NOT_FOUND` para un
repositorio que no es de la ficha, `FORBIDDEN` para quien no alcanza el rol de la ruta, `NOT_FOUND` para un proyecto
que no existe.

## Criterios de aceptación
1. `[mecanico]` `node --test test/graph-config.test.ts` sale 0: esquema (claves desconocidas rechazadas), escritura
   atómica, repositorio ajeno rechazado, rama efectiva, repositorio sin configurar inactivo con `perfil_sugerido`,
   huérfanos, línea `configurar_grafos` en la auditoría.
2. `[mecanico]` `node --test test/backup.test.ts` sale 0 con `grafos/config.json` dentro del respaldo y de vuelta al restaurar.
3. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: un revisor lee la configuración (200) y recibe 403 al
   escribirla; un admin la escribe.
4. `[mecanico]` `npm run check` sale 0.

## Alcance
- Esquema, archivo, perfiles predefinidos, servicio, rutas del panel, auditoría, respaldo, `contratos-mcp.md`/`docs/04`.

## Fuera de alcance
- Las reglas de contratos en sí (su esquema lo define SC-2026-003).
- Las pantallas que editan esta configuración (SC-2026-006).
- Editar la configuración desde la CLI (`kb grafo configurar`): se agrega solo si hace falta sin panel.
- Perfil `php` (SC-2026-009) y grafos lógicos por subcarpeta (`separar`): entran si V2 los pide; un campo opcional
  nuevo no rompe la versión 1.

## Para revisar (contestado el 2026-11-23)
1. ¿Archivo aparte o campos de las fichas MOD? **Archivo aparte**: es operación, no conocimiento; en las fichas cada
   cambio de rama o perfil las devolvería a pendiente de verificar (ADR-020). Auditoría y respaldo dan el historial.
2. ¿Repositorio nuevo activo con perfil deducido? **No: inactivo**, con el perfil deducido sugerido para activarlo con
   un clic. Cada grafo cuesta tiempo y disco, y un perfil mal deducido puede graficar lo que no corresponde.
3. ¿Perfil `php` desde el principio? **No**: se arma en SC-2026-009 con CASAV real; mientras, `personalizado` + `excluir`.
4. ¿`separar` ya? **No**, sale del contrato: nada lo pide (CASAV cargó en 4,5 s sin partir).
5. ¿El revisor ve la configuración y el estado? **Sí, solo lectura**; escribe solo el administrador. No hay secretos
   en el archivo (la credencial de GitLab no va ahí).

## Trazas
- `base_conocimiento/analisis-grafos.md` §4.3, §6 y §9 (decisiones 2, 7, 8).
- Plan `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 (replanteo del 2026-11-19).
- Base reutilizada: `c439cb1` (G1, almacén), `678aaa5` (G2, subida), `ff36a23` (G4b, configuración `graphs`).
- Implementación (2026-11-24): `src/graph/config.ts` (esquema, archivo, perfiles, sugerencia),
  `src/service/graph-config.ts`, rutas en `src/http/admin/router.ts`, respaldo y restauración. Dos precisiones
  al implementar: (1) `perfil_sugerido` sale del **nombre** del repositorio, con la misma regla de
  `cablear-repos.mjs` (`gateway`, `front` → `angular`, `archivo` → `node-ts-vendor`; además `environments` y los
  proyectos PHP → `personalizado`), porque el servidor no ve el código hasta que el constructor lo espeja
  (SC-2026-004 puede afinarlo con el contenido); (2) `contratos` acepta solo `{}` hasta que SC-2026-003 defina
  su esquema: nada sin validar entra al archivo.
- Verificación (2026-11-24): criterios 1–3 en verde (graph-config 9/9, backup 8/8, admin-api 14/14); criterio 4:
  batería completa 492/494, con las 2 caídas de MySQL por la red (la CLI de open-users a los 300 s y el cierre de
  la conexión del candado en restaurar) en verde al repetirlas solas (14/14); mutaciones 30/30
  (`herramientas/mutaciones-sc002.json`).

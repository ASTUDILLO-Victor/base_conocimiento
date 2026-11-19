---
id: SC-2026-002-config-grafos-administrable
tipo: cambio
clase: funcion
estado: borrador
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-19
actualizada: 2026-11-19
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
  toca_auth: false           # rutas nuevas detrás de la cadena del panel existente, solo admin
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-002 — La configuración de los grafos se guarda y se edita por API, auditada

## Problema
Qué repositorios se grafican, en qué rama, con qué exclusiones y con qué reglas de contratos vive hoy en scripts y
archivos sueltos de AmbienteErpIA (perfiles `.graphifyignore`, listas fijas de `generar_contratos.py`). Para que todo
se administre desde el panel (decisión 2), esa configuración tiene que vivir en el servidor, validada y auditada.

## Evidencia (verificada contra el código el 2026-11-19)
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
- Los perfiles predefinidos viven en `src/graph/perfiles/<perfil>.txt` (copia de los de AmbienteErpIA más uno nuevo
  `php` para V2); `personalizado` usa solo `excluir`.
- `kb respaldo` incluye `grafos/config.json`; `kb restaurar` lo devuelve. Los grafos no viajan.
- El constructor (SC-2026-004) lee esta configuración por la API; el panel (SC-2026-006) la edita.

## Contrato
```jsonc
// <configDir>/grafos/config.json
{
  "version": 1,
  "constructor": { "intervaloMinutos": 5, "paralelo": 4, "registros": 50 },
  "proyectos": {
    "MV3": {
      "repos": {
        "https://gitlab.viamatica.com/murano1/muranov3-ia/backend/financiero.git": {
          "activo": true,
          "rama": "development",          // opcional: si falta, rama_principal del módulo o del proyecto
          "perfil": "node-ts",            // node-ts | node-ts-vendor | angular | gateway | php | personalizado
          "excluir": ["src/legacy/"],     // opcional: se suma al perfil
          "separar": []                   // opcional: subcarpetas que se grafican como grafos lógicos (monorepo)
        }
      },
      "contratos": { }                    // opcional: bloque validado con el esquema de SC-2026-003
    }
  }
}
```

| Ruta (listener del panel, solo admin) | Cuerpo | Respuesta (`data`) |
|---|---|---|
| `GET /api/admin/graphs/config` | — | la configuración completa, con `rama_efectiva` calculada por repositorio y `huerfanos[]` |
| `PUT /api/admin/graphs/config/proyectos/:code` | `{ repos, contratos? }` del proyecto | la configuración del proyecto guardada |
| `PUT /api/admin/graphs/config/constructor` | `{ intervaloMinutos?, paralelo?, registros? }` | el bloque guardado |

Errores: `INVALID_ARGUMENT` (con `details.problemas` campo por campo), `WRONG_PROJECT` o `NOT_FOUND` para un
repositorio que no es de la ficha, `FORBIDDEN` para quien no es admin, `NOT_FOUND` para un proyecto que no existe.

## Criterios de aceptación
1. `[mecanico]` `node --test test/graph-config.test.ts` sale 0: esquema (claves desconocidas rechazadas), escritura
   atómica, repositorio ajeno rechazado, rama efectiva, huérfanos, línea `configurar_grafos` en la auditoría.
2. `[mecanico]` `node --test test/backup.test.ts` sale 0 con `grafos/config.json` dentro del respaldo y de vuelta al restaurar.
3. `[mecanico]` `node --test test/admin-api.test.ts` sale 0 (rutas nuevas solo admin; un revisor recibe 403).
4. `[mecanico]` `npm run check` sale 0.

## Alcance
- Esquema, archivo, perfiles predefinidos, servicio, rutas del panel, auditoría, respaldo, `contratos-mcp.md`/`docs/04`.

## Fuera de alcance
- Las reglas de contratos en sí (su esquema lo define SC-2026-003).
- Las pantallas que editan esta configuración (SC-2026-006).
- Editar la configuración desde la CLI (`kb grafo configurar`): se agrega solo si hace falta sin panel.

## Para revisar
1. ¿La configuración va en `grafos/config.json` (fuera del vault, como los grafos) o como campos de las fichas MOD
   en el vault (versionado con git, visible en Obsidian, pero mezcla operación con conocimiento)?
2. ¿Un repositorio nuevo en la ficha queda activo por omisión con un perfil deducido (Node → `node-ts`, Angular →
   `angular`), o siempre inactivo hasta que el administrador lo active?
3. ¿Hace falta un perfil `php` para V2 desde el principio, o se ajusta al probar CASAV (180 MB)?
4. `separar` (grafos lógicos por subcarpeta) ¿entra ya o espera a ver si V2 lo necesita?
5. ¿Un revisor debería poder ver (solo leer) la configuración y el estado, o todo es solo del administrador?

## Trazas
- `base_conocimiento/analisis-grafos.md` §4.3, §6 y §9 (decisiones 2, 7, 8).
- Plan `~/.claude/plans/mis-jefes-me-pidieron-buzzing-dongarra.md`, Etapa 6 (replanteo del 2026-11-19).
- Base reutilizada: `c439cb1` (G1, almacén), `678aaa5` (G2, subida), `ff36a23` (G4b, configuración `graphs`).

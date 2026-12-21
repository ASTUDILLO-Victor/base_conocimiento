---
id: KB-DIS-001
tipo: documento
titulo: Estructura del vault, nombres, IDs y metadatos
estado: propuesta
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# Estructura del vault, nombres, IDs y metadatos

## 1. Ubicación

- El vault **`BaseConocimiento/`** es una carpeta del **servidor interno** con un git local (sin
  remoto) que lleva el historial; ver ADR-001.
- Los desarrolladores acceden solo vía MCP; el administrador trabaja con Obsidian en el servidor.
- La *política* (esquemas, reglas del validador, patrones de secretos) vive con el código de
  `kb-mcp`, no en el vault. Los usuarios y tokens, en la configuración del servidor.

## 2. Árbol

```text
BaseConocimiento/
├── README.md                      ← propósito, cómo contribuir, enlaces a políticas
├── INDEX.md                       ← mapa de proyectos (vista Bases)
├── .gitattributes                 ← * text=auto eol=lf
├── .gitignore                     ← .obsidian/* salvo la allowlist (§8)
├── _Propuestas/                   ← PRP-… (cambios sensibles pendientes de revisión)
├── _Sistema/                      ← solo el administrador; el MCP nunca escribe aquí
│   ├── Plantillas/                ← una plantilla por tipo (§6)
│   ├── Politicas/                 ← contribución, seguridad, confidencialidad y nomenclatura (las dos últimas en borrador)
│   └── Configuracion/             ← kb.yaml (version_esquema y vocabularios.tags, en borrador; los proyectos viven en sus fichas PRY)
├── _Usuarios/
│   └── <usuario>/
│       ├── USR-<usuario>.md       ← perfil (solo usuarios reales confirmados)
│       └── Contribuciones.md      ← vista Bases (informativa; la fuente de verdad es el historial)
└── Proyectos/
    └── <proyecto-slug>/           ← p. ej. muranov2-erp
        ├── PRY-<COD>.md           ← ficha del proyecto
        ├── IDX-<COD>.md           ← índice del proyecto (vistas Bases)
        ├── Arquitectura/
        │   ├── ARQ-<COD>-<SLUG>.md
        │   └── Decisiones/        ← DEC-… (formato ADR)
        ├── Conocimiento/          ← CON-… (patrones, convenciones, hallazgos, guías)
        ├── Modulos/
        │   └── <modulo-slug>/
        │       ├── MOD-<COD>-<MOD>.md
        │       ├── Opciones/      ← OPC-<COD>-<MOD>-<SLUG>.md
        │       └── doc/           ← documentos del módulo + DOC-… (ver ADR-010)
        ├── Cambios/
        │   ├── Fixes/             ← FIX-…
        │   ├── FuncionalidadesNuevas/ ← FUN-…
        │   └── OpcionesNuevas/    ← ONV-…
        ├── BaseDatos/             ← mapa de la base de datos (ADR-024), lo escribe kb bd importar
        │   ├── <prefijo>/         ← TBL-<COD>-<NOMBRE>.md, una por tabla o vista (con_/, cxc/…)
        │   └── _otras/            ← las tablas sin prefijo
        └── doc/                   ← archivos originales + DOC-… (metadatos de cada archivo)
```

**Diferencias con la propuesta inicial y por qué**

| Cambio | Motivo |
|---|---|
| Sin `Modulos/*/Historial/` | El historial sale de Git (`get_change_history`) y de los cambios que enlazan el módulo en `afecta:`. Una carpeta de historial duplicaría información |
| Sin `Proyectos/*/Usuarios/` | La autoría verdadera está en el historial (commits con el usuario verificado, ADR-005); el equipo se declara en la ficha (`responsables`). Evita duplicar documentos por usuario |
| `_Propuestas/` | Cola visible en Obsidian de los cambios sensibles pendientes de revisión |
| `Arquitectura/Decisiones/` y `Conocimiento/` | Hacen falta para recibir lo que hoy guarda Engram (decisiones, patrones, hallazgos) |
| `BaseDatos/<prefijo>/` | Cientos de tablas en una carpeta serían ilegibles en Obsidian; el prefijo del nombre agrupa las de un mismo módulo (ADR-024) |
| Archivos nombrados por ID | `Proyecto.md` o `Modulo.md` repetidos en cada carpeta generan enlaces ambiguos en Obsidian. El ID es único y estable |

## 3. Proyectos y códigos

- `proyecto-slug`: kebab-case del nombre del repo (`muranov2_erp` → `muranov2-erp`): minúsculas sin
  tilde, números y guiones, hasta 60 caracteres; si no se indica, sale del nombre del proyecto,
  recortada a 50 caracteres.
  **Cada proyecto tiene su propia carpeta**: crear un proyecto con la carpeta de otro falla
  (`POSSIBLE_DUPLICATE` sobre `slug`), porque mezclaría sus notas, sus vistas y su historial.
- Nombre del proyecto: hasta 113 caracteres, porque el índice se titula «Índice <nombre>» y un título
  tiene hasta 120.
- `COD`: 2–8 caracteres `[A-Z0-9]`, único en el vault, definido en la ficha (`codigo`). Hoy: `ERP`
  (muranov2_erp), `ASM`, `BVG`, `CASAV`, `FIDU` y `MV3` (Murano V3).
- **Un proyecto es un producto con uno o más repositorios** (ADR-022). La ficha los declara en
  `repositorios: [url]`, y por el `git remote` de un directorio un agente encuentra su proyecto
  (`get_project`). **Un repositorio es de un solo proyecto**: el alta de un proyecto con la URL de otro
  se rechaza.
- **Microservicios** (Murano V3): un proyecto con un módulo por servicio; cada módulo declara el
  repositorio de su código (`repositorio`, uno de los del proyecto) y su `rama_principal`, y
  `get_project` por la URL de un repositorio devuelve sus módulos (`modulos_del_repositorio`).
- **Forks por cliente** (Murano V2): un proyecto por fork, unidos por `familia` (`murano-v2` para ERP,
  ASM, BVG y CASAV; `murano-v1` para FIDU; `murano-v3` para MV3). `search_knowledge` y `list_entries`
  con `familia` recorren todos los proyectos de la familia que el usuario ve.

## 4. IDs y nombres de archivo

| Tipo | Formato del ID | Archivo |
|---|---|---|
| proyecto | `PRY-<COD>` | `PRY-ERP.md` |
| indice | `IDX-<COD>` | `IDX-ERP.md` |
| modulo | `MOD-<COD>-<MOD>` (`MOD` = código del módulo, p. ej. el prefijo de clases `Afi`) | `MOD-ERP-AFI.md` |
| opcion | `OPC-<COD>-<MOD>-<SLUG>` | `OPC-ERP-AFI-DEPRECIACION.md` |
| arquitectura | `ARQ-<COD>-<SLUG>` | `ARQ-ERP-VISION-GENERAL.md` |
| usuario | `USR-<usuario>` | `USR-vastudillo.md` |
| tabla | `TBL-<COD>-<NOMBRE>` (el nombre de la tabla en mayúsculas ASCII; cualquier otro carácter, `_`; hasta 64) | `TBL-MV3-CON_ASIENTOS.md` |
| fix, funcionalidad, opcion-nueva, decision, conocimiento, documento | `<FIX\|FUN\|ONV\|DEC\|CON\|DOC>-<COD>-<AAAAMMDD>-<XXXX>` | `FIX-ERP-20261028-7K3Q nota-credito-duplicada.md` |

- `XXXX` = 4 caracteres `[0-9A-Z]`: aleatorio cuando crea el servidor (MCP o CLI), y `HHmm` cuando una
  persona usa la plantilla de Obsidian (`{{time:HHmm}}`). Ningún escritor necesita coordinarse con otro.
- Los registros migrados usan un sufijo **determinista** (hash de máquina de origen + id de Engram),
  así que repetir la migración produce los mismos IDs.
- Las entidades (proyecto, módulo, opción) tienen ID semántico: dos personas que crean "la misma
  opción" chocan a propósito, porque es un duplicado real.
- **El ID es inmutable.** El nombre de archivo se fija al crear (`<ID>` o `<ID> <slug>`), y si cambia
  el título **no se renombra**: el título vive en `titulo` y `aliases`. Mover una opción o un documento
  a otro módulo (propuesta `mover`) cambia su carpeta, nunca su nombre ni su ID: los enlaces resuelven
  por nombre y las vistas Bases del módulo nuevo filtran por carpeta. El ID de una opción sigue
  nombrando el módulo en que nació (`OPC-<PRY>-<MOD>-…`); es un dato histórico.
- Enlaces: `[[<archivo>|Título legible]]`. El autocompletado de Obsidian busca por `aliases`.

## 5. Metadatos (frontmatter YAML)

Los esquemas formales están en `policy/frontmatter.schema.json`, en el repositorio de `kb-mcp`. Las fechas van en ISO `AAAA-MM-DD`
y los enlaces en frontmatter son strings `"[[…]]"` (Obsidian los reconoce como enlaces).

**Campos comunes (todos los tipos)**

| Campo | Obligatorio | Valores / notas |
|---|---|---|
| `id` | sí | §4 |
| `tipo` | sí | proyecto, indice, modulo, opcion, arquitectura, decision, conocimiento, fix, funcionalidad, opcion-nueva, documento, usuario, propuesta, tabla |
| `titulo` | sí | ≤ 120 caracteres |
| `aliases` | sí | incluye el título |
| `proyecto` | sí (salvo usuario) | enlace a la ficha |
| `estado` | sí | `borrador`, `vigente`, `obsoleto`, `archivado` (los cambios tienen su propio ciclo, ver abajo). `archivado` es un retiro reversible: se llega por la propuesta `archivar`, la entrada sale de las lecturas por omisión y sigue en el vault; restaurarla desde el panel la trae de vuelta. Entrar o salir de `archivado` u `obsoleto` es un cambio sensible |
| `origen` | sí | `humano`, `ia`, `codigo`, `migracion-engram`, `migracion-docs` |
| `verificacion` | sí | `pendiente`, `verificado`, `no-verificable` |
| `verificado_por`, `fecha_verificacion` | si `verificado` | enlace `USR-…` (persona, nunca IA) y fecha; los escribe el servidor |
| `confidencialidad` | sí | `interna` en este repo (`restringida` solo en el repo restringido) |
| `creado`, `actualizado` | sí | fechas |
| `creado_por`, `actualizado_por` | sí | enlace `USR-…` o `desconocido`; lo completa el servidor con el usuario verificado (token por MCP, administrador registrado en la CLI; ADR-005). La fuente de verdad es el historial |
| `relacionados`, `reemplaza` | no | listas de enlaces |
| `reemplazada_por` | no | en una entrada retirada (`obsoleto`): el enlace a la que la reemplaza, que la nombra en `reemplaza`; lo escribe la aprobación de `retirar` y lo quita la de `reactivar` (SC-2026-022) |
| `tablas` | no | enlaces a las tablas del mapa de la base de datos del mismo proyecto (`TBL-…`); solo en módulo, opción, fix, funcionalidad, opción nueva y conocimiento (ADR-024) |
| `fuentes` | no (recomendado) | evidencia: `repo:<repo>@<commit>:<ruta>#L10-L40`, `redmine:#25424`, `engram:<id>`, `doc:<DOC-id>` |
| `tags` | no | vocabulario controlado en `_Sistema/Configuracion/kb.yaml` |

**Campos por tipo** (los textos largos van en secciones del cuerpo, no en el frontmatter)

| Tipo | Frontmatter adicional | Secciones del cuerpo |
|---|---|---|
| proyecto | `codigo`, `familia`, `descripcion`, `tecnologias[]`, `repositorios[]`, `rama_principal`, `estado_proyecto` (activo, mantenimiento, retirado), `responsables[]` | Objetivo · Arquitectura general · Módulos (vista Bases) · Documentación · Cambios recientes (vista Bases) |
| modulo | `codigo_modulo`, `rutas_codigo[]`, `repositorio` (uno de los del proyecto), `rama_principal`, `responsables[]` | Descripción · Opciones (vista Bases) · Cambios que lo afectan (vista Bases) |
| opcion | `modulo`, `artefactos[]` (archivos, controladores, servicios, tablas), `dependencias[]`, `integraciones[]`, `roles[]`, `responsables[]` | Descripción funcional · Objetivo · Comportamiento esperado · Reglas de negocio · Procesos relacionados · Errores conocidos y soluciones (enlaces a FIX) |
| arquitectura | `afecta[]` | libre |
| decision | `estado_decision` (propuesta, aceptada, reemplazada, rechazada), `ambito`, `decisores[]` | Contexto · Decisión · Consecuencias · Evidencia · Alternativas |
| conocimiento | `subtipo` (patron, convencion, hallazgo, configuracion, guia, referencia), `afecta[]` | libre |
| fix | `estado_cambio` (reportado, en-analisis, resuelto, descartado; verificado no es un estado, es `verificacion`), `severidad`, `afecta[]`, `incidencia`, `responsable` + evidencia (`repositorio`, `rama`, `commits[]`, `commits_en_rama`, `fecha_resolucion`) + cumplimiento | Problema · Síntomas y reproducción · Causa raíz · Solución aplicada · Archivos afectados · Pruebas · Lecciones |
| funcionalidad | `estado_cambio`, `afecta[]`, `responsable`, `referencias[]` + evidencia + cumplimiento | Necesidad · Descripción funcional · Diseño e implementación · Reglas de negocio · Pruebas y validaciones |
| opcion-nueva | `opcion` (enlace a OPC), `modulo`, `roles[]`, `responsable`, `fecha_creacion` + cumplimiento | Propósito · Dependencias · Archivos relacionados (el comportamiento vive en la ficha OPC) |
| documento | `archivo` (ruta relativa en `doc/`), `formato`, `version`, `sha256`, `tamano_bytes`, `fecha_documento`, `afecta[]` | Resumen · Notas de versión |
| usuario | `usuario` (el mismo de `usuarios.json`), `nombre`, `rol`; los proyectos permitidos viven solo en `usuarios.json` | — |
| tabla | lo escribe `kb bd importar` (ADR-024): `nombre`, `esquema`, `clase` (tabla, vista), `motor`, `prefijo`, `comentario`, `columnas[]` (nombres), `claves_primarias[]`, `claves_foraneas[]` (enlaces a las tablas del mapa), `generado_en` (la extracción que cambió la nota); `origen: codigo`, `verificacion: no-verificable` | Descripción · Columnas · Índices · Relaciones · Notas. Columnas, Índices y Relaciones las reescribe cada importación; Descripción y Notas las escriben personas y agentes, y se conservan |
| propuesta | `estado_propuesta` (pendiente, aprobada, rechazada), `entrada`, `tipo_cambio` (crear, eliminar, archivar, reemplazar_cuerpo, renombrar, mover, cambiar_campos, retirar, reactivar, marcar_restringida; `otro`, solo en las de antes de SC-2026-022), `version_base`, `huella_base` (la entrada sin los campos de verificación ni los de la última edición: si solo cambiaron esos, la propuesta se aplica igual), `solicitante`, `revisado_por`, `fecha_revision`; en `crear`: `tipo_entrada`, `origen_propuesto`, `titulo_propuesto`, y `entrada` recién al aprobarla; en `retirar`: `reemplazo` (el ID de la que la reemplaza); en `marcar_restringida`: `confidencialidad_propuesta` y, si cambian, `cumplimiento_propuesto` | Motivo · Cambio propuesto (en `crear`, la entrada como JSON en un bloque ````json`; en `cambiar_campos`, los cambios en una lista y como JSON en ese bloque) · Resolución |

**Cumplimiento** (reutilizado de las specs de hipocampo): `datos_personales`, `datos_pago`,
`toca_autenticacion`, `toca_multitenencia` (booleanos). Si alguno es `true`, el cambio es
**sensible** y el MCP lo convierte en propuesta para revisión.

**Migrados de Engram**: `engram_id`, `engram_sync_id`, `engram_tipo`, `engram_clave_tema`,
`engram_creado`, `engram_revisiones`, `engram_maquina`, `titulo_generado`.

**Mapa de la base de datos** (ADR-024): `kb bd extraer` lee la estructura de una base de desarrollo
(nunca filas ni valores por omisión) a un JSON, y `kb bd importar` lo convierte en una nota `tabla`
por tabla o vista, en un commit. Una nota sin cambios no se reescribe; una tabla que ya no está
queda `obsoleto`, nunca se borra. Un proyecto tiene un solo esquema de referencia, el de sus tablas
vigentes (`--reemplazar-esquema` lo pasa a una copia más nueva de la misma base), y `get_project`
informa su `mapa_bd`.

**Sin duplicación**: un registro de cambio (FIX, FUN, ONV) describe el *evento* y enlaza en `afecta`
a las fichas vivas (MOD, OPC). La ficha es la única que describe el comportamiento; sus vistas Bases
listan los cambios que la afectan.

## 6. Plantillas (`_Sistema/Plantillas/`)

Una por tipo, para el plugin core *Plantillas* (sin Templater, porque ejecuta JS). Variables:
`{{date:YYYY-MM-DD}}`, `{{date:YYYYMMDD}}`, `{{time:HHmm}}`, `{{title}}`. Se reutiliza el formato ADR
y de specs de hipocampo (`guarda/metodologia-specs`) y el formato de bug del paso 11 de los
`CLAUDE.md` de V2, alineado con 3.3-A. Quien no usa el MCP crea la nota con la plantilla en Obsidian
(el sondeo la confirma) o, para proyectos, módulos y documentos, con la CLI (`kb proyecto crear`,
`kb modulo crear`, `kb doc registrar`), que asigna el ID y la ruta.

## 7. Índices dinámicos (Bases, Obsidian ≥ 1.9; instalado 1.13.7)

`IDX-<COD>.md` embebe vistas ```` ```base ```` en lugar de listas mantenidas a mano. Ejemplo:

```base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp/Cambios")
views:
  - type: table
    name: Cambios del proyecto
    order:
      - file.name
      - tipo
      - estado_cambio
      - actualizado
```

Vistas previstas: módulos y opciones por proyecto, cambios por tipo y estado, decisiones vigentes,
documentos, notas `origen: ia` con `verificacion: pendiente` (cola de revisión) y contribuciones por
usuario. El MCP calcula los mismos índices en memoria; **no se generan archivos de índice**.

## 8. Configuración de Obsidian

- Obsidian se usa solo en el servidor (administrador), con los plugins core Propiedades, Plantillas
  y Bases y **sin plugins de la comunidad**.
- En el git local se versionan **solo** `.obsidian/app.json`, `core-plugins.json`, `templates.json`
  y `types.json`; el resto de `.obsidian/` (workspace, caché) está en `.gitignore`.

## 9. Qué revisa `kb validar` (y Salud)

Sale con código 1 si encuentra algo de los puntos 1 a 5:

1. **Metadatos**: frontmatter válido según el esquema del `tipo`; ID con el formato correcto, con el
   prefijo de su tipo y **único** en el vault; el nombre del archivo empieza con el ID. Una nota
   `verificado` exige `verificado_por` y `fecha_verificacion`.
2. **Contenido**: sin marcadores de conflicto (`<<<<<<<`, `>>>>>>>`), cuerpo de hasta
   `limits.maxBodyBytes` (200 KB por defecto) y sin secretos (los mismos patrones que el MCP).
   Avisa también de notas con el mismo contenido.
3. **Enlaces**: los del frontmatter y los del cuerpo resuelven.
4. **Documentos**: cada archivo de `doc/` tiene su ficha DOC, cada ficha tiene su archivo y el archivo
   conserva el sha256 registrado.
5. **Carga**: notas que no se pudieron leer (sin frontmatter, YAML inválido, tipo desconocido).

Además informa cuántas notas esperan verificación y qué propuestas siguen pendientes, y lista tres
colas de cambios (fix y funcionalidad vigentes; ADR-020): **resueltos sin evidencia** (resueltos sin
ningún commit; los resueltos antes de la regla tienen commits y no entran), **resueltos sin
verificar** hace más de 14 días (desde `fecha_resolucion`, o desde `actualizado` si no la tienen) y
**cambios estancados** (reportados o en análisis sin actualizar en más de 90 días). Son trabajo
pendiente, nunca un problema: no cambian el código de salida, y nada cambia de estado solo.

Las **rutas** no las revisa `kb validar`: la guarda de rutas las comprueba en cada escritura (sin
nombres reservados de Windows como CON, PRN, AUX, NUL, COM1–9 y LPT1–9, aunque lleven extensión; sin
`<>:"|?*` ni caracteres de control; sin punto o espacio final; hasta 180 caracteres). Los binarios se
comprueban al registrarlos: hasta `limits.maxDocumentBytes` (50 MB por defecto), formato permitido y
sin macros.

Todavía no se revisa que la carpeta corresponda al `tipo` y al `proyecto`, ni que haya archivos cuyo
nombre solo difiera en mayúsculas.

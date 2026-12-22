# Índice de specs — kb-mcp

> Actualizado: 2026-11-30 (SC-2026-001 a 004, 006, 010 y 011 verificadas; 005 y 007 abandonadas; 008, 009 y 012 a
> 014 en implementación; Etapa 7: 038 verificada y 037 en implementación). Formato: el de la metodología SDD-MV3 (`AmbienteErpIA/guarda/metodologia-specs`),
> adaptado a kb-mcp (ver «Formato» abajo). Un agente redacta; una persona revisa, corrige y firma pasando la
> spec de `borrador` a `lista`. Tras `cerrada` no se edita: git es el historial.

## Programa: Etapa 6 replanteada — grafos de código (aprobado el 2026-11-19)

Origen: `C:\Users\vastudillo\Desktop\base_conocimiento\analisis-grafos.md` (las 9 decisiones, aprobadas el
2026-11-19). Ya hecho y reutilizado: almacén y formato compacto (`c439cb1`), subida (`678aaa5`), consultas
(`a29c1b3`), unión multi-repo (`25f4352`), aviso de grafo viejo y prueba de carga (`ff36a23`).

| ID | Paso | Estado | Horas | Depende de | Qué |
|---|---|---|---|---|---|
| [SC-2026-001](SC-2026-001-mcp-grafos-aparte.md) | R1 | verificada | 5 | — | Las herramientas del grafo salen del MCP `kb` a un MCP aparte, `kb-grafos`, en `/grafos/mcp` del mismo servidor |
| [SC-2026-002](SC-2026-002-config-grafos-administrable.md) | R2 | verificada | 8 | 001 | Configuración de los grafos (repositorios, ramas, perfiles, reglas de contratos) guardada y editable por API, auditada y en el respaldo |
| [SC-2026-003](SC-2026-003-contratos-por-reglas.md) | R3 | verificada | 12 | 002 | Generador de contratos entre repositorios por reglas editables, en TypeScript; reemplaza `generar_contratos.py` |
| [SC-2026-004](SC-2026-004-constructor-de-grafos.md) | R4 | verificada | 14 | 002, 003 | `kb constructor`: proceso aparte que vigila GitLab, construye con graphify, genera contratos, sube por la API y reporta su estado |
| [SC-2026-005](SC-2026-005-webhooks-gitlab.md) | R5 | abandonada (2026-11-30, SC-2026-037: adelanta a lo sumo 5 minutos y depende dos veces de TI) | 3 | 004 | Receptor opcional de webhooks de push de GitLab que adelanta la construcción; desde el 2026-11-25 también genera su secreto en el panel |
| [SC-2026-006](SC-2026-006-panel-de-grafos.md) | R6 | verificada | 16 | 002, 004 | Panel: Proyecto → Grafos, Proyecto → Contratos (con vista previa), Sistema → Grafos (`/grafos`, el revisor lee), ficha y avisos en Inicio |
| [SC-2026-007](SC-2026-007-instalacion-del-constructor.md) | R7 | abandonada (2026-11-30, SC-2026-037: la reemplazan 010 y, para el servidor como servicio, SC-2026-023) | 4 | 004 | Instalación del constructor en el servidor como servicio, requisitos y guía |
| [SC-2026-008](SC-2026-008-integracion-kit-y-mv3.md) | R8 | en-implementacion (008a hecha; 008b la hace el programa hipocampo) | 8 | 001 (coordinar con `hipocampo` SC-2026-003a–c) | Kit `kb` y mv3-kit consultan `kb-grafos`; graphify local pasa a opcional |
| [SC-2026-009](SC-2026-009-cierre-etapa-6.md) | R9 | en-implementacion (009a: documentación) | 6 | todas | ADR-025, seguridad, documentación, manuales, construir MV3 y V2 en el servidor real (V2 pasa a SC-2026-012) |
| [SC-2026-010](SC-2026-010-constructor-desde-el-panel.md) | R10 | verificada | 12 | 004, 006 | El servidor arranca el constructor como proceso hijo y lo enciende, vigila y detiene desde el panel; canal IPC, sin token ni ventana |
| [SC-2026-011](SC-2026-011-credenciales-gitlab-desde-el-panel.md) | R11 | verificada | 8 | 010 | Credenciales de GitLab por grupo cargadas en el panel: selladas con `clave.key`, solo escritura, fuera del respaldo |
| [SC-2026-012](SC-2026-012-grafos-murano-v2.md) | R12 | verificada | 6 | 011 | Perfil `php` y grafos centrales de ERP, ASM, BVG, CASAV y FIDU |
| [SC-2026-013](SC-2026-013-constructor-por-repositorio.md) | R13 | en-implementacion (criterio 6: latido y MV3 al día durante CASAV, BVG y ERP de cero, y un commit de MV3 en menos de 6 min; faltan las etapas de front y ASM) | 14 | 010, 011 | El constructor trabaja por repositorio: cola continua sin ciclos, latido vivo, «Actualizar el proyecto», revisión por proyecto, carriles liviano/pesado y ventana nocturna |
| [SC-2026-014](SC-2026-014-asistente-de-grafos.md) | R14 | verificada | 20 | 013 | Asistente paso a paso en Proyecto → Grafos: repositorios, ramas de GitLab, perfil detectado y vista previa del `.graphifyignore`, construir, contratos (reglas y a mano) y prueba |

Total ≈ 76 h de R1 a R9, más ≈ 26 h de la ampliación del 2026-11-26 (R10 a R12; pedido del usuario: todo desde el
panel, sin tokens por ventana, y los grafos de Murano V2) y ≈ 34 h de la del 2026-11-27 (R13 y R14; pedido del usuario
con V2 en uso: actualizar por repositorio o proyecto, balance de carga y un asistente para los microservicios). Orden
sugerido: 001 → 002 + 003 → 004 → 006 → 005 → 007 → 008 → 009; la ampliación, 010 → 011 → 012 → 013 → 014.

### Rutas y archivos que comparten las specs

| Ruta o archivo | Quién lo usa | Lo define |
|---|---|---|
| `/grafos/mcp` (MCP `kb-grafos`, herramientas `graph_*`) | agentes de Claude Code | SC-2026-001 |
| `<configDir>/grafos/config.json` · `GET /api/admin/graphs/config` · `PUT …/config/proyectos/:code` · `PUT …/config/constructor` | panel; el constructor la recibe en su plan | SC-2026-002 |
| `src/graph/contracts/` (`extractSources`, `buildContracts`) y el bloque `contratos` de `config.json` | constructor; servidor para la vista previa | SC-2026-003 |
| `GET /api/graphs/plan` · `POST /api/graphs/status` · `POST /api/admin/graphs/rebuild` · `<configDir>/grafos/estado.json` | constructor; panel («Reconstruir ahora») | SC-2026-004 |
| `POST /api/graphs/gitlab` | GitLab | SC-2026-005 |
| `GET /api/admin/graphs` · `GET /api/admin/graphs/builder` · `DELETE /api/admin/graphs` · `POST /api/admin/graphs/contracts/preview` | panel | SC-2026-006 |
| `scripts/instalar-constructor.ps1` · cuenta local `kb-constructor` · `C:\kb-grafos\espejos` (ruta corta: graphify falla con rutas de más de 260 caracteres) | instalación en el servidor | SC-2026-007 |
| `GET`/`POST /api/admin/graphs/builder/process` · `constructor.encendido`, `espejos` y `graphify` en `config.json` · canal IPC del constructor gestionado · `<configDir>/grafos/constructor.log` | panel; `kb serve` | SC-2026-010 |
| `GET /api/admin/graphs/credentials` · `PUT`/`DELETE …/credentials/:id` · `<configDir>/grafos/credenciales.json` (fuera del respaldo) | panel; constructor gestionado por IPC | SC-2026-011 |
| `src/graph/perfiles/php.txt` | constructor | SC-2026-012 |
| `GET`/`PUT /api/admin/graphs/wizard/:codigo` · `POST …/wizard/:codigo/repos/test` · `GET …/wizard/:codigo/branches` · `POST …/wizard/:codigo/preview` · `GET /api/admin/graphs/nodes` · `POST /api/admin/graphs/query` y `…/path` · `<configDir>/grafos/asistente.json` · `contratos.manuales` en `config.json` · preguntas `probar`, `ramas` y `vista_previa` por el canal IPC · `<espejos>/_asistente` | panel (asistente); constructor gestionado | SC-2026-014 |

Prerrequisito fuera del programa: **cuentas en MySQL activadas en el servidor real** (`auth.database`). Las piden el
login del panel con usuario y contraseña y la cuenta de servicio con la que sube el constructor (SC-2026-004).
**Cumplido el 2026-11-19.**

## Programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)

Origen: la revisión crítica de todo el proyecto del 2026-11-27 (el panel opción por opción, lo que falta desarrollar,
los planes, el prototipo del rediseño y la curación de los datos). Son 24 specs, SC-2026-015 a 038, ≈ 352 h. Aquí
figuran las firmadas; las demás siguen en `borrador`, con su índice y el orden recomendado, en
`C:\Users\vastudillo\Desktop\base_conocimiento\specs-etapa-7\`, y pasan a esta carpeta al firmarlas.

| ID | Paso | Estado | Horas | Depende de | Qué |
|---|---|---|---|---|---|
| [SC-2026-037](SC-2026-037-continuidad-y-relevo.md) | E23 | en-implementacion (criterios 1, 2 y 7 cumplidos y el 6 hecho; faltan el 3, el 4 y el 5, manuales: servidor real desde su clon, ensayo del segundo administrador y tokens; el pedido a TI no aplica desde el 2026-12-15) | 8 | — | Copia del código dentro del respaldo, producción separada del desarrollo, `kb version`, relevo escrito y orden de las specs abiertas |
| [SC-2026-038](SC-2026-038-defectos-encontrados-en-la-revision.md) | E24 | verificada | 6 | — | Guardar la configuración de grafos falla a veces en Windows (`EPERM` al renombrar) y cuatro detalles del panel |
| [SC-2026-015](SC-2026-015-lo-que-el-panel-puede-ejecutar.md) | E1 | verificada | 8 | — | Cierra la ejecución de un programa elegido por configuración y valida las URL de los repositorios |
| [SC-2026-016](SC-2026-016-confirmar-con-segundo-factor.md) | E2 | verificada | 12 | — | Confirmación con el segundo factor para lo de alto riesgo; sesión, bloqueo y administrador limitado |
| [SC-2026-017](SC-2026-017-panel-en-la-red.md) | E3 | verificada (criterios 1, 2 y 5 cumplidos: mutaciones 28/28 y batería 608/608; el 3 y el 4 no aplican: la base vive solo en esta máquina, sin TI, decisión del 2026-12-15) | 8 | 015, 016 | El panel se abre desde la red interna, por HTTPS, desde las redes permitidas (en el servidor real, recién con 015 y 016 verificadas) |
| [SC-2026-018](SC-2026-018-cola-de-verificacion-por-clase.md) | E4 | verificada | 14 | — | La cola separa conocimiento de catálogo; el catálogo se acepta por grupo, con muestra |
| [SC-2026-019](SC-2026-019-veredicto-con-contenido-y-devolucion.md) | E5 | en-implementacion (criterios 1 a 4 y 6 cumplidos, mutaciones 16/16, batería 628/628 sobre `8ea320e`; el 5 es manual, con el kit 0.10.0; a `main` con SC-2026-017 en la red) | 16 | 018 | El veredicto se da desde la entrada, dice qué se comprobó, no lo da el autor y puede devolverla (a `main` con SC-2026-017 en la red) |
| [SC-2026-020](SC-2026-020-commits-comprobados-en-el-espejo.md) | E6 | verificada (criterios 1, 2, 3, 5, 6 y 7 cumplidos, mutaciones 14/14, batería 644/644 sobre `5238d9e`; la historia de commits sin archivos, porque el espejo tiene uno solo; llena el indicador de SC-2026-034; el 4 se cumplió en el servidor real el 2026-12-17: 20 de 27 resueltos de ERP, ASM, BVG y MV3 comprobados, ninguno no encontrado, 7 sin repositorio ni rama) | 12 | 019 | El servidor comprueba en el espejo de GitLab los commits declarados |
| [SC-2026-021](SC-2026-021-la-verificacion-cuenta-en-la-busqueda.md) | E7 | verificada (criterios 1 a 4 y 6 cumplidos, mutaciones 41/41, batería 628/628 sobre `8ea320e`; el 5 se cumplió en el servidor real el 2026-12-17) | 12 | 018, 019 | La búsqueda ordena y avisa por confianza; el kit trata lo no verificado como hipótesis |
| [SC-2026-022](SC-2026-022-propuestas-que-se-aplican.md) | E8 | en-implementacion (criterios 1 a 4 y 6 cumplidos, mutaciones 37/37, batería 648/648 sobre `e1707a7`; el 5 es manual, en el servidor real) | 16 | 019 | Las propuestas se aplican al aprobar; retirar y reemplazar una entrada sin Obsidian (a `main` con SC-2026-019) |
| [SC-2026-023](SC-2026-023-servidor-como-servicio-con-supervisor.md) | E9 | en-implementacion (criterios 1, 2, 3 y 6 cumplidos, mutaciones 30/30, batería 661/661 sobre `e294a5c`; el 4 y el 5 son manuales, con el servidor en `C:\kb\`; toca la autenticación: revisión de seguridad antes de cerrarla) | 24 | 016 | El servidor arranca con la máquina, sin sesión abierta, y se reinicia desde el panel, con vuelta atrás de la configuración; código, vault y configuración fuera de los perfiles (`C:\kb\`) |
| [SC-2026-024](SC-2026-024-configuracion-desde-el-panel.md) | E10 | en-implementacion (criterios 1, 2, 3 y 5 cumplidos, mutaciones 38/38, batería 674/674 sobre `97f8811`; el 4 es manual, en el servidor real, con 023 en `main`; toca la autenticación: revisión de seguridad antes de cerrarla) | 16 | 016, 023 | La configuración del servidor (`kb.config.json`) y el certificado se ven y se cambian desde el panel: en caliente, al reiniciar con la vuelta atrás de SC-2026-023, o solo en la instalación |
| [SC-2026-025](SC-2026-025-respaldo-desde-el-panel.md) | E11 | verificada (criterios 1, 2, 3 y 5 cumplidos, mutaciones 32/32, batería 682/682 sobre `c451094`; el 4 se cumplió en el servidor real el 2026-12-17: respaldo y prueba de restauración en verde; revisión de seguridad el 2026-12-17, ni crítico ni alto; sus arreglos van a SC-2026-040) | 18 | 016, 023, 024 | El respaldo lo programa, lo ejecuta y lo prueba el servidor, desde el panel: siempre cifrado, con el manifiesto firmado, el destino fuera de los perfiles y la clave por el canal del supervisor |
| [SC-2026-026](SC-2026-026-cuentas-completas-desde-el-panel.md) | E12 | en-implementacion (criterios 1, 2, 3 y 5 cumplidos, mutaciones 38/38, batería 690/690 sobre `482cc7f`; el 4 es manual, en el servidor real, con `publicUrl` fijada y esta spec en `main`; toca la autenticación y datos personales: revisión de seguridad antes de cerrarla) | 12 | 016, 033 | Cuentas de servicio y clientes OAuth desde el panel; segundo factor, sesiones, propuestas y devueltas de cada persona en «Mi cuenta»; alta con enlace de primer ingreso; guarda del último administrador |
| [SC-2026-027](SC-2026-027-gestion-completa-de-proyectos-y-entradas.md) | E13 | en-implementacion (mutaciones 43/43 sobre `f50190a`, batería 700/700 sobre `e60cb38` y lint en 0 con `f39d977`; el criterio 4 es manual, en el servidor real, con esta spec en `main`) | 16 | 018, 022 | Campos que faltan con buscador de entradas, opciones del módulo, papelera, guardia de eliminación, filtros en la dirección, historial paginado, conflicto y borrador |
| [SC-2026-028](SC-2026-028-leer-y-editar-notas-sin-obsidian.md) | E14 | en-implementacion (firmada el 2026-12-09, sin carga por secciones ni imágenes: ninguna nota las necesita; mutaciones 44/44, tipos y lint en 0 y batería 709/709 sobre `48ea2d8`; el criterio 4 es manual, en el servidor real, con esta spec en `main`) | 12 | 027 | Notas y propuestas con formato y enteras en el panel, vistas de Obsidian como enlaces a Entradas, vista previa al editar |
| [SC-2026-029](SC-2026-029-documentos-versiones-y-restauracion.md) | E15 | en-implementacion (firmada el 2026-12-10: el revisor descarga en sus proyectos, secretos en documentos de oficina sin bibliotecas nuevas, 409 si la versión no se restaura entera; mutaciones 66/66, tipos y lint en 0 y batería 716/716 sobre `a7baad5`; el criterio 5 es manual, en el servidor real, con esta spec en `main`) | 12 | — | Restaurar un documento con su archivo; versiones anteriores que se descargan; el revisor descarga; lista con orden y búsqueda |
| [SC-2026-030](SC-2026-030-mapa-de-la-base-de-datos-en-el-panel.md) | E16 | en-implementacion (firmada el 2026-12-11: se sube el archivo de `kb bd extraer`, los comentarios de columnas siguen siendo de la base, importar pide la sesión confirmada; mutaciones 35/35, tipos y lint en 0 y batería 720/720 sobre `0cf76f9`; el criterio 5 es manual, en el servidor real, con esta spec en `main`) | 12 | 016 | Proyecto → Base de datos: resumen, lista con filtros y las tablas nombradas primero, simulación e importación por archivo; Entradas sin tablas por omisión |
| [SC-2026-031](SC-2026-031-salud-que-arregla.md) | E17 | en-implementacion (firmada el 2026-12-11: sin «Descartar» ediciones de Obsidian, el ID repetido no toca enlaces, Salud sigue siendo del administrador; mutaciones 40/40, tipos y lint en 0 y batería 728/728 sobre `c338d12`; el criterio 4 es manual, en el servidor real, con esta spec en `main`) | 14 | 016 | Informe de salud guardado y en segundo plano, problemas del servidor en Salud, una reparación por tipo de hallazgo y «Liberar» el vault |
| [SC-2026-032](SC-2026-032-auditoria-para-investigar.md) | E18 | en-implementacion (firmada el 2026-12-14: la dirección de origen en cada pedido HTTP, `hash` pasa a ser el HMAC con `v: 2`, anclas diarias en el respaldo, 24 meses de conservación, solo las tres lecturas sensibles que faltan; mutaciones 49/49, tipos y lint en 0 y batería 738/738 sobre `233340e`; falta el criterio 6, la revisión de seguridad) | 14 | — | Filtros por entrada, fechas, dirección y operación con nombre legible; CSV; cadena con clave y ancla diaria |
| [SC-2026-033](SC-2026-033-kit-y-alta-del-desarrollador.md) | E19 | en-implementacion (criterios 1, 2, 3, 6 y 7 cumplidos, mutaciones 31/31, batería sobre `95f5faa`; toma de SC-2026-026 solo «Mi cuenta» para los cuatro roles; los criterios 4 y 5 esperan a SC-2026-017 en la red y a `publicUrl`; el 8 es la revisión de seguridad) | 12 | 017 (criterios 4 y 5) | El kit se descarga del panel; versión del kit y última actividad por persona |
| [SC-2026-034](SC-2026-034-senal-de-uso-e-indicadores.md) | E20 | en-implementacion (criterios 1 a 4 y 6 cumplidos, mutaciones 25/25, batería sobre `9cd0718` con la prueba del menú corregida en `34972b9`; el indicador de SC-2026-030 dice «sin dato» hasta que exista; el 5 es manual, cuatro semanas después del despliegue; a `main` con 019) | 16 | 019, 033 | Lecturas contadas, `report_entry`, indicadores de adopción y curación, informe del mes |
| [SC-2026-035](SC-2026-035-vigencia-y-similares.md) | E21 | verificada (firmada el 2026-12-14: la revisión a los 180 días se calcula, «Sigue vigente» es volver a verificar con nota; similares por número de incidencia y commits, en la familia, solo al crear; Salud «Entradas que se parecen»; el aviso de código cambiado queda para otra spec; mutaciones 51/51, tipos y lint en 0 y batería 748/748 sobre `7bb914d`, y `d07af99`; el 2026-12-17, en el servidor real, ningún par de entradas que se parecen, como se esperaba) | 12 | 019, 022, 031 | Revisar de nuevo lo verificado, similares entre proyectos hermanos, rutas de código que empiezan a juntarse |
| [SC-2026-036](SC-2026-036-rediseno-visual-del-panel.md) | E22 | verificada (firmada el 2026-12-15: lo estructural del prototipo ya estaba; se hace el interruptor de tema con contraste AA, «¿Cómo funciona esta sección?» en las 12 del menú, Inicio con «Requiere su atención» y «Todo en orden», el buscador global con Ctrl K, los contadores del revisor, el ritmo en Verificación y el recorrido visual con capturas; mutaciones 31/31, tipos y lint en 0 y batería 752/752 sobre `437b2c0`; el 2026-12-17 el usuario miró el panel en el servidor real y aprobó los textos de ayuda) | 18 | 018, 019, 022, 026, 031, 034 | Tema, ayuda por sección, Inicio, buscador global y recorrido visual |
| [SC-2026-039](SC-2026-039-rediseno-profesional-del-panel.md) | — | verificada (firmada el 2026-12-15 con las 6 recomendaciones: todo el panel en cinco pasos con commit propio, la marca no se toca, lo raro o destructivo en «Más acciones», «Su sesión» más chica, tipo oración en vez de mayúsculas; mutaciones 36/36, tipos y lint en 0 y batería 762/762 sobre `e56b18b`; el usuario aprobó el resultado el 2026-12-15 y pasó a `main`) | 32 | 036 | Marco plegable, jerarquía de acciones, estados con color, entrada en dos columnas, Inicio, filtros y formularios |
| [SC-2026-040](SC-2026-040-respaldo-endurecido.md) | — | verificada (firmada el 2026-12-17 con las 4 recomendaciones: clave de 20 caracteres o más para respaldar, la huella del descifrador en la guía de relevo y en el gestor de contraseñas, la poda por firma, y una revisión de seguridad corta al terminar; mutaciones 55/55, tipos y lint en 0 y batería 773/773 sobre `e6f0809`; el criterio 8, el 2026-12-21 en el servidor real: el respaldo programado del día en verde, la huella del descifrador correcta y el simulacro de restauración por consola 19/19; revisión de seguridad corta el 2026-12-22: aprobación condicional, sin críticos ni altos, con sus arreglos en SC-2026-048) | 10 | 025 | El respaldo, endurecido tras la revisión de seguridad de SC-2026-025: clave con largo mínimo, huella de `descifrar.mjs`, `git` sin secretos, temporal barrido, poda y prueba solo de lo propio, rutas del manifiesto dentro |
| [SC-2026-048](SC-2026-048-respaldo-tras-su-revision.md) | — | lista (firmada el 2026-12-22 con las 2 recomendaciones: ningún git hereda una variable `KB_*`; la poda verifica a lo sumo 200 carpetas y avisa si hay más) | 8 | — | Etapa 8. Los arreglos de la revisión de seguridad corta de la 040: la poda solo cuenta los respaldos cuyo nombre es el de su manifiesto (SEC-1), el entorno de los git (SEC-2), el temporal en claro que no se pudo borrar (SEC-3) y el tope al mirar el destino (SEC-4) |
| [SC-2026-043](SC-2026-043-url-fija.md) | — | en-implementacion, verificada en lo mecánico (firmada el 2026-12-22 con las 2 recomendaciones; `etapa-7` = `2c2a3f2`: mutaciones 39/40 y 15/15, batería 796/796, recorrido con Edge 11/11; arregla de paso que cancelar un Atrás salteaba una página; falta el criterio 6 manual) | 10 | — | Etapa 8. La barra de direcciones del panel muestra siempre `…/admin/`: la página vive en memoria y en el historial del navegador; Atrás, Adelante y F5 siguen; una dirección vieja abre el inicio; el foco pasa al título de la página |
| [SC-2026-041](SC-2026-041-endurecimiento-tras-la-auditoria.md) | — | verificada (el 2026-12-22, con el criterio 11 en el servidor real y `main` = `d7fdc63`; pasos A y B, y los arreglos de la revisión de seguridad corta en `91e0805`; mutaciones 45/45, 44/47 con las tres sobrevivientes cubiertas y 18/18; batería 789/791 con las dos del MySQL de pruebas repetidas en verde; M4 decidido por el usuario: restaurar conserva la restricción) (firmada el 2026-12-21 con las 5 recomendaciones: el administrador limitado queda sin operaciones de servidor, `NOT_FOUND` también en las escrituras por ID, intentos de ingreso 90 días y configurable, sin `allowedRepoHosts` los servidores de las credenciales, paso A primero; revisión de seguridad corta antes de `main`) | 36 | — | Etapa 8. Los hallazgos de código de la auditoría contra WEB-ENG-STD-001: la restricción de una entrada solo por propuesta, `restore_version` y `audit_vault` fuera del MCP, el administrador limitado, IDs ajenos como inexistentes, retención, detector de secretos lineal, cabeceras, plazos, `/healthz` con la base de cuentas, búsqueda, repositorios, dependencias, compresión y registro de pedidos |

## Formato (adaptado de la plantilla `spec-cambio.md`)

- Encabezado YAML: `id`, `tipo: cambio`, `clase` (funcion | contrato | refactor | bug), `estado` (borrador | lista |
  en-implementacion | verificada | cerrada | abandonada), `nivel` (bajo | medio | alto), `autor` (la persona que firma),
  `creada`, `actualizada`, `programa`, `paso`, `horas`, `depende_de`, `repos`, `modulos` (rutas reales),
  `cumplimiento` (los 4 indicadores contestados: `datos_personales`, `datos_pago`, `toca_auth`,
  `toca_multitenencia`), `requiere_aprobacion_humana`.
- Secciones obligatorias: Problema (≤ 5 líneas) · Evidencia (`ruta:línea` verificadas contra el código, con fecha) ·
  Comportamiento esperado · Criterios de aceptación (cada uno `[mecanico]` con comando y código de salida, o
  `[manual]`; al menos uno mecánico) · Alcance · Fuera de alcance (nunca vacío) · Para revisar (preguntas abiertas
  y puntos que conviene decidir al leer) · Trazas.
- Secciones si aplican: Contrato (herramientas MCP, rutas HTTP, archivos de configuración: forma exacta, errores con
  el sobre de la kb `{ ok, data | error: { code, message, details, sugerencia?, pista? } }`) · Datos · UI (ruta del
  panel, rol, componentes) · Alternativas descartadas.
- Tamaño: hasta 2 páginas. Si no entra, se parte el cambio.
- Idioma: español neutro con imperativo formal, como el resto de la documentación de kb-mcp.

## Checklist para pasar a `lista` (DoR adaptado)

1. Toda la Evidencia cita `ruta:línea` que existe hoy.
2. Hay al menos un criterio `[mecanico]` con comando exacto y código de salida.
3. Si crea o cambia un contrato (herramienta MCP, ruta HTTP, archivo de configuración), la sección Contrato está completa.
4. Los 4 indicadores de `cumplimiento` están contestados; si `toca_auth: true`, `requiere_aprobacion_humana: true` y
   revisión de seguridad antes de cerrar.
5. «Fuera de alcance» tiene al menos una línea real.
6. «Para revisar» quedó contestado (o sus preguntas pasaron a otra spec).

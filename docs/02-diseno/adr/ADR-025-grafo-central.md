---
id: ADR-025
tipo: decision
titulo: El grafo de código central, en un MCP aparte, construido desde GitLab y administrado desde el panel
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-25
fecha_decision: 2026-11-19
---

# ADR-025 — El grafo de código central, en un MCP aparte, construido desde GitLab y administrado desde el panel

> Etapa 6 del plan de los pedidos de los jefes. Primero se aprobó (2026-11-18) un grafo central dentro del MCP
> `kb`, que se hizo en cuatro pasos: G1 `c439cb1`, G2 `678aaa5`, G3 `a29c1b3`, G4a `25f4352` y G4b `ff36a23`. El
> 2026-11-19 el usuario pidió replantearlo; el análisis (`base_conocimiento/analisis-grafos.md`) propuso 9 decisiones,
> que aprobó ese día, y las specs `specs/SC-2026-001` a `009` (firmadas el 2026-11-23, `74f34da`) las llevaron a
> código: SC-001 `6f8f140`, SC-002 `72487c7`, SC-003 `c860dad`, SC-004 `155fb76`, SC-006 `abfef13`, SC-007 `fcea55e` y
> SC-008a `fc1e6d4`. SC-005 (webhook de GitLab) espera a que TI lo permita; la parte de SC-008 del mv3-kit la hace el
> programa `hipocampo/specs/SC-2026-003a`–`c` de AmbienteErpIA.

## Contexto
Un agente que cambia código de Murano necesita saber quién llama a qué antes de tocarlo. graphify lo dice: arma, sin
IA, un grafo de símbolos y archivos con quién llama o importa a quién. Hasta esta etapa cada desarrollador mantenía
el suyo: graphify instalado con Python en cada PC, unos 676 MB de grafos locales que envejecían sin aviso, y en Murano
V3, que tiene un repositorio por microservicio, una capa de **contratos** entre repositorios armada a mano con
`construir-grafo-cross.ps1` y `generar_contratos.py` (587 líneas de Python con listas fijas de repositorios y
archivos). graphify no puede seguir una llamada HTTP de un servicio a otro porque la URL sale de una variable de
entorno: esos enlaces solo se reconstruyen leyendo los archivos de variables, las rutas del gateway y el proxy del
front.

Los jefes pidieron un grafo central. Hecho dentro del MCP `kb` (G1–G4), el usuario lo replanteó el 2026-11-19 porque
«no se siente bien»: quería que el grafo fuera **un MCP aparte** junto a la base, sin conflicto con ella; que **se
actualice desde GitLab** sin depender de Claude ni de scripts locales; que **todo se administre desde el panel**; y que
la base nunca dependa del grafo, que es información extra.

## Decisión
1. **Formato y almacén** (G1). El servidor guarda cada grafo de graphify (`graph.json`, formato node-link) en
   `<configDir>/grafos/<PRY>/<repo>/<rama>/`, fuera del vault: un `manifest.json` que se reemplaza entero y una carpeta
   por versión, así un lector nunca encuentra medio grafo. Lo **compacta** (tablas de textos, nodos y aristas en
   arreglos) en un worker aparte con memoria acotada (`graphs.prepareMemoryMb`), y **omite** todo id, etiqueta o ruta
   que parezca un secreto. Un grafo de 180 MB queda en unos 30 MB.
2. **Subida** (G2). Solo el administrador o una cuenta de servicio de rol contribuidor o más suben, por
   `POST /api/graphs` (cuerpo crudo hasta `graphs.maxGraphBytes`) o `kb grafo subir`; el mismo archivo otra vez solo
   anota que sigue vigente (`comprobado_en`); un grafo que perdió más del 20 % de sus nodos se rechaza
   (`GRAPH_SHRUNK`) salvo que se fuerce; el commit del grafo debe ser el de la subida. Cada subida va a la auditoría.
3. **Consultas** (G3): `graph_query`, `graph_explain`, `graph_path` y `graph_summary`, que dan los mismos resultados
   que graphify sobre el mismo grafo (7 de 7 consultas idénticas en el grafo real de `archivo`). Cada respuesta dice
   rama, commit y días desde ese commit: el código local puede ser más nuevo.
4. **Unión con contratos** (G4a). Sin `repositorio`, un proyecto de varios repositorios se consulta como **un solo
   grafo**: los ids pasan a `<repo>::<id>` y la capa `_contratos` une los extremos; lo que no resuelve queda como nodo
   externo. **Frescura** (G4b): un grafo que su constructor no envía en `graphs.staleAfterDays` (7) avisa como
   `grafos_desactualizados` en `/healthz`, en Salud y en el panel. **Carga** (G4c, medida): la unión de MV3 se arma en
   0,47 s con 30 MB más de memoria; CASAV (172 MB) se compacta a 28,7 MB en 4,5 s; la peor consulta tarda 1,04 s. No
   hizo falta un tiempo límite por consulta.
5. **MCP aparte, en el mismo servidor** (SC-001): las herramientas salen de `/mcp` y pasan a **`/grafos/mcp`**, un
   segundo servidor MCP `kb-grafos` en el mismo proceso y puerto, con una quinta herramienta, `graph_list`. Comparte
   usuarios, roles, acceso por proyecto, auditoría, certificado y panel; con OAuth cada MCP es un recurso aparte.
   `get_project` de la base solo cuenta los grafos (`grafos: N`). Es opcional por desarrollador: el instalador del kit
   pregunta, con «no» por omisión, y el mv3-kit lo registra solo.
6. **Qué se grafica, administrable** (SC-002): `<configDir>/grafos/config.json` dice, por proyecto, qué repositorios
   de la ficha se grafican, en qué rama (por omisión la `rama_principal` del módulo o del proyecto) y con qué perfil de
   exclusiones (`node-ts`, `node-ts-vendor`, `angular`, `gateway`, `personalizado`) más exclusiones extra; un
   repositorio nuevo queda inactivo con el perfil que sugiere su nombre. La lee un revisor o más, la escribe el
   administrador, entra en el respaldo.
7. **Contratos por reglas** (SC-003): un generador en TypeScript (`src/graph/contracts/`), con el mismo resultado que
   `generar_contratos.py` en MV3 (las mismas 40 aristas, en el mismo orden), y lo que el script tenía fijo convertido
   en **reglas del proyecto** editables, cada una con el valor detectado por omisión: servicios y su repositorio,
   archivos y patrón de las variables, carpeta del código que las usa, anclas, gateway y proxy. De los archivos de
   variables solo salen **nombres y líneas, nunca su valor**. Un servicio sin grafo queda como `absent::<servicio>`; una
   variable usada y no declarada se marca (`env_gap`); un ancla que falta deja afuera solo sus aristas.
8. **El constructor, un proceso aparte** (SC-004): `kb constructor`, en la misma máquina que el servidor, con su
   propia cuenta de servicio (`constructor-grafos`). Cada minuto pide su **plan**; cada `intervaloMinutos` (5) pregunta
   a GitLab la cabeza de cada rama con `git ls-remote`, sin clonar; un repositorio que cambió se trae a su **espejo**
   (`C:\kb-grafos\espejos`, ruta corta porque graphify falla con rutas de más de 260 caracteres; `fetch --depth 1`) y
   se construye con graphify solo AST (`update`; de cero una vez por semana, cuando cambia graphify y con «reconstruir
   ahora»). Uno sin cambios se reenvía una vez por día, para que el servidor sepa que vive. Después rehace los
   contratos y **reporta su estado** (latido, trabajos, disco, si GitLab le respondió). Nunca escribe la auditoría
   ni lee el vault: sube por la API.
9. **Desde GitLab, por sondeo** (decisión 3): con una credencial `read_repository` (deploy token de grupo si es
   posible), solo en la máquina del constructor. El webhook de push (SC-005) es un acelerador opcional que espera a
   TI, porque GitLab bloquea por defecto los avisos hacia la red interna; ni el webhook elige qué se construye: el
   constructor toma siempre la cabeza de la rama desde GitLab.
10. **Todo desde el panel** (SC-006): Sistema → Grafos (`#/grafos`, un revisor lee) con el estado de cada grafo y del
    constructor; en cada proyecto, Grafos (qué se grafica, «Reconstruir», «Borrar») y Contratos (reglas con vista
    previa que el servidor recalcula sin guardar), del administrador; fichas y avisos en Inicio.
11. **Instalación** (SC-007): `scripts\instalar-constructor.ps1` lo deja como la tarea programada «KB constructor» con
    una cuenta local propia, `kb-constructor`, distinta de la del servidor, graphify fijado en una versión y sus
    credenciales como variables de esa cuenta.
12. **Agentes** (SC-008): `/kb:contexto` y el orquestador del kit `kb` 0.9.0 consultan primero `kb-grafos`, después el
    grafo local si existe y después Grep, sin error. graphify local pasa a opcional en las PCs.
13. **Permisos**: los mismos que la base. Quien lee un proyecto consulta su grafo; construir, configurar y borrar es del
    administrador; subir, del administrador o de una cuenta de servicio.

Lo resuelto al revisar las specs el 2026-11-23: prefijo `graph_` en las herramientas; el revisor lee los grafos en
una página propia (`#/grafos`) porque no ve «Proyectos»; la capa de contratos se sube aunque sea parcial, con aviso;
los nombres de graphify se conservan (`absent::`); `environments` es un repositorio «solo fuente» que se espeja sin
graficarlo; una cuenta de servicio para el constructor; 20 GB para los espejos; reconstrucción de cero semanal a las
2 h. Lo resuelto al implementar: el secreto del webhook pasó a SC-005 (2026-11-25); el plan anota cuándo entregó cada
«reconstruir ahora», para distinguir «en cola» de «construyendo»; el constructor informa si GitLab le responde.

**Ampliación del 2026-11-26** (pedido del administrador: «todo debe manejarse desde la interfaz», sin tokens por
ventana ni git para todos los usuarios). SC-2026-010: el servidor mismo corre el constructor, encendido, detenido o
reiniciado desde el panel. Sigue siendo un proceso aparte (decisión 8), pero hijo de `kb serve`, con la cuenta del
servidor y sin token: pide el plan, informa y sube por el canal del proceso; el servidor sube a nombre de
`constructor-grafos` solo los grafos de la carpeta de espejos, y rechaza a un constructor aparte mientras tanto. La
tarea programada con su cuenta propia (decisión 11) queda para correrlo en otra máquina. SC-2026-011 (las credenciales
de GitLab en el panel) y SC-2026-012 (los grafos de Murano V2) siguen. SC-2026-011 **cambia la consecuencia de la
credencial**: ya no vive solo en la cuenta del constructor, sino sellada con `clave.key` en la carpeta de configuración,
una por grupo de GitLab, cargada y rotada desde el panel, fuera del respaldo y sin volver a mostrarse (aceptado por el
administrador el 2026-11-26: son tokens de solo lectura y el panel solo escucha en esa máquina).

## Consecuencias
- Los grafos se mantienen solos desde GitLab y se ven en el panel; nadie corre graphify a mano para que el equipo
  consulte. Un agente consulta la unión de los repositorios de MV3 con los contratos en una sola pregunta.
- La base no depende del grafo: si el constructor se detiene, la base sigue igual, el panel dice «sin latido» y a los
  7 días salta el aviso de grafo viejo.
- Consultas y base comparten proceso: una consulta pesada (~1 s) hace esperar a la base. Si fueran muchas a la vez,
  las consultas pasan a un worker aparte, como ya hace la subida.
- La máquina del servidor guarda una credencial que lee todos los repositorios y sus espejos (con los archivos de
  variables de `environments`): se protege como la clave del certificado (`seguridad.md` §3).
- El grafo muestra la estructura del código (nombres y rutas, nunca el código) a quien lee el proyecto.
- Un cambio de formato de graphify rompería la subida: la versión se fija en la instalación y la actualiza el
  administrador a mano, después de comparar consultas (README «Actualizar graphify»).
- `generar_contratos.py` y `construir-grafo-cross.ps1` dejan de mantenerse; se borran al cerrar la etapa, cuando la
  capa del servidor real coincida con la suya y el mv3-kit nuevo esté instalado.

## Alternativas
- **Las herramientas dentro del MCP `kb`** (G1–G4 originales): quien solo usa la base recibiría herramientas que no
  necesita, y la base parecería depender del grafo. Se mudaron a `kb-grafos` sin cambiar su lógica.
- **Otro proceso u otro puerto para las consultas**: tendría que leer los mismos usuarios y escribir la misma auditoría,
  que es una cadena con huellas; dos escritores constantes abren una carrera. Lo pesado (construir) sí va aparte, y
  sube por la API.
- **GitLab CI que construye y sube** (G9 del plan anterior): necesita un runner (no hay), permisos entre proyectos y
  cambios en cada repositorio. Queda como opción futura.
- **Espejo por push de GitLab**: configurarlo en 17 proyectos y un servidor git receptor, sin ventaja sobre el sondeo.
- **Seguir con `generar_contratos.py`**: Python con listas fijas; un microservicio nuevo exigía editar el script.
- **Un script con tarea programada en la PC del administrador** (G5 del plan anterior): no se administra desde el panel
  y depende de una persona.
- **Habilitar las rutas largas de Windows**: cambia toda la máquina y además pide ajustar git; se eligió una raíz corta.

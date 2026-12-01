---
id: SC-2026-012-grafos-murano-v2
tipo: cambio
clase: funcion
estado: verificada
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-26
actualizada: 2026-12-01
programa: Etapa 6 replanteada — grafos de código (ampliación del 2026-11-26, todo desde el panel)
paso: R12
horas: 6
depende_de: [SC-2026-011]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/graph/perfiles/php.txt       # nuevo
  - kb-mcp/src/graph/config.ts              # PROFILES suma php; suggestProfile lo propone
  - kb-mcp/web/core/graphs.js               # PROFILE_LABELS: la opción nueva del formulario
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: false
---

# SC-2026-012 — Grafos centrales de Murano V2 y FIDU, con el perfil `php`

## Problema
ERP, ASM, BVG y CASAV (Murano V2) y FIDU (V1) no tienen grafo central: sus grafos viven solo en las PCs, hechos a
mano entre agosto y octubre. No hay un perfil de exclusiones para PHP con Zend Framework 1 (hoy se les sugiere
`personalizado`, que no excluye nada) y el constructor no tenía la credencial de su grupo de GitLab (SC-2026-011).

## Evidencia (verificada contra el código y las copias locales el 2026-11-26)
- `src/graph/config.ts:18`: los perfiles no tienen `php`; `:123-130`: `suggestProfile` da `personalizado` a un
  proyecto PHP («ningún perfil predefinido le sirve todavía», SC-2026-009).
- Fichas PRY: ERP y ASM (`PHP 5.5`, MySQL), BVG, CASAV y FIDU (`PHP`, `Zend Framework 1.11.10`), un repositorio cada
  una. Ni ellas ni sus módulos tienen `rama_principal`, así que el plan manda `rama: null` y el constructor usa la rama
  por omisión de GitLab (`src/service/graph-builder.ts:89`, `src/builder/git.ts:48-55`).
- Copias en `C:\xampp\htdocs` (`git symbolic-ref refs/remotes/origin/HEAD`): la rama por omisión de las cinco es
  `testing`; las cinco tienen también `development`, `quality` y `production` (`git branch -r`).
- `.graphifyignore` de esas copias: muranov2_erp (2838 bytes: Zend, librerías de `library/`, `vendor/`, `public/lib`,
  35 carpetas de JS de terceros de `public/js`, cachés), BVG (1164, con `**/` para cualquier profundidad y todo
  `public/` afuera), CASAV y FIDU (760: solo `application/modules` y `public/js/jsMurano`, con negaciones `!`).
- graphify 0.9.57 lee `.graphifyignore` con las reglas de `.gitignore`, negaciones incluidas, y gana la última línea
  que coincide (`%APPDATA%\uv\tools\graphifyy\Lib\site-packages\graphify\detect.py:987` y `:1180-1185`).
- Grafos locales: ERP 113 MB, ASM 109 MB, BVG 118 MB, CASAV 181 MB, FIDU 78 MB. El tope de subida es 200 MB
  (`src/config.ts:94`); en G1 CASAV se compactó a 30 MB en 2,3 s y en G4c su peor consulta tardó 1,04 s.
- `src/builder/graphify.ts:12`: cada construcción tiene 2 h de tope.

## Comportamiento esperado
- Perfil `php` (`src/graph/perfiles/php.txt`) para Zend Framework 1 en `murano/` y `murano_ws/`, con patrones de
  cualquier profundidad (`**/`): el framework (`Zend/`), las librerías de terceros de `library/` (PHPExcel, dompdf,
  printer, PHPMailer, phpseclib, HTMLPurifier), `vendor/`, `node_modules/`, `public/` salvo `public/js/jsMurano`,
  cachés, registros, subidas y temporales, `*.min.js`, y lo que no es código en la raíz (`.claude/`, `.engram/`,
  `.obsidian/`, `docs/`, `specs/`, `graphify-out/`). El código propio de `library/` (como `library/Viamatica`) queda.
- `suggestProfile` propone `php` a un proyecto con PHP entre sus tecnologías; cada repositorio puede sumar
  exclusiones propias en el panel, como hoy.
- El administrador activa en el panel ERP, ASM, BVG, CASAV y FIDU (Proyecto → Grafos) con la rama **`development`**
  en el campo «Rama» (no la de GitLab por omisión, que es `testing`), y carga la credencial de cada grupo
  (SC-2026-011).
- Se mide la primera construcción de cada uno (tiempo, tamaño del `graph.json` y nodos) y se compara con el grafo
  local. Si uno pasa de 200 MB, se suma una exclusión propia o se sube `graphs.maxGraphBytes`; si la máquina sufre
  con varios a la vez, se baja `paralelo` en el panel.
- `/kb:contexto` en un repositorio V2 encuentra su grafo por `kb-grafos` (kit 0.9.0, sin cambios).

## Criterios de aceptación
1. `[mecanico]` `node --test test/graph-config.test.ts` sale 0: `php` es un perfil válido, sus líneas se leen sin
   comentarios ni blancos y `suggestProfile` lo propone para un proyecto con `PHP` entre sus tecnologías.
2. `[mecanico]` `node --test test/graph-profiles.test.ts` sale 0 (nuevo): sobre un árbol de ejemplo con la forma de
   V2 (`murano/library/Zend`, `murano/library/Viamatica`, `murano/public/js/jquery`, `murano/public/js/jsMurano`,
   `murano_ws/vendor`, `murano/application/modules`), `git check-ignore` con el perfil deja afuera lo de terceros y
   adentro `application/modules`, `library/Viamatica` y `jsMurano`.
3. `[mecanico]` `npm run check` sale 0.
4. `[manual]` los cinco grafos llegan por el constructor gestionado en la rama `development`, cada uno de 200 MB o
   menos, sin nodos de `Zend`, `jquery` ni `vendor`, y con nodos dentro de ±30 % del grafo local; se anotan aquí
   tiempos y tamaños.
5. `[manual]` `graph_query` sobre ERP con una pregunta real (un controlador de CXC, por ejemplo) responde en 2 s o menos.

## Alcance
- Perfil `php`, sugerencia, prueba de exclusiones, opción en el formulario, activación y medición de los cinco
  proyectos, README y docs/04.

## Contrato
```yaml
- grafos/config.json → proyectos.<PRY>.repos.<url>.perfil: node-ts | node-ts-vendor | angular | gateway | php | personalizado
  # php es nuevo; una configuración guardada antes sigue valiendo igual
```

## Fuera de alcance
- Partir el monorepo de ERP en `murano/` y `murano_ws/` como grafos aparte (G8 del plan anterior): solo si la
  medición lo pide.
- Contratos entre proyectos V2: cada uno es un solo repositorio; sus servicios SOAP no siguen las reglas HTTP de MV3.
- Borrar los grafos locales de las PCs (`graphify-out`): lo decide cada persona; el kit ya prefiere el central.

## Para revisar (contestado el 2026-11-26)
1. ¿Qué rama de V2 se grafica? **`development`** (el usuario: «en murano v2 es development»), no `testing`, que es la
   de GitLab por omisión. FIDU también la tiene y va con la misma.
2. ¿FIDU entra? Está en `murano1/murano-v1` y el token «Muranov2» puede no cubrirlo. **Se intenta** (el usuario:
   «intentémoslo»); si GitLab lo rechaza, se pide a TI un token para `murano-v1` y se carga como segunda credencial.
3. ¿Un perfil `php` común o el `.graphifyignore` de cada copia? **Común** y, donde haga falta, exclusiones propias: el
   de CASAV, por ejemplo, deja afuera también `library/` entera y queda más chico.
4. Construir los cinco de cero ocupa la máquina un buen rato: **activarlos de a uno o dos, fuera del horario de
   trabajo**.

## Trazas
- SC-2026-009: el perfil `php` con CASAV y «construir V2 en el servidor real» pasan a esta spec.
- G1 (compactación), G4c (prueba de carga), SC-2026-011 (credencial por grupo).
- Implementación (2026-11-26, en el worktree `kb-mcp-sc012`): `src/graph/perfiles/php.txt` (raíz anclada con `/` para
  lo que no es código; `**/library/<tercero>/` para Zend, PHPExcel, dompdf, printer, PHPMailer y phpseclib;
  `**/Viamatica/Filter/HTMLPurifier*`; `vendor/` y `node_modules/` a cualquier profundidad; `**/public/*` con las
  negaciones que dejan solo `public/js/jsMurano`; cachés, registros, temporales y `*.min.js`), `PROFILES` y
  `suggestProfile` en `src/graph/config.ts` (un proyecto PHP que no es también Node ni Angular toma `php`; antes,
  `personalizado`), la etiqueta del panel y el tipo `GraphProfile`, y el README. Pruebas: `test/graph-profiles.test.ts`
  nueva (15 rutas que quedan afuera y 6 que quedan adentro, preguntadas a `git check-ignore` con el perfil tal como lo
  escribe el constructor); `graph-config`, `admin-api` y `web` esperan `php` como sugerido para ERP, y usaban `php` como
  ejemplo de perfil inventado: ahora es `cobol`. Precisión: `vendor/` y `node_modules/` van sin `**/`, porque un patrón
  sin barra en el medio ya vale a cualquier profundidad (y la prueba de los perfiles exige la línea `node_modules/`).
  Otra precisión: `GraphRepoForm.js` no se tocó, porque sus opciones salen de `PROFILE_LABELS` (`web/core/graphs.js`).
- Criterios 1–3 (2026-11-26): `graph-config` 9/9 y `graph-profiles` en verde; la batería entera (`npm run check`, con
  concurrencia 4) dio 543/543. Mutaciones 11/11 (`herramientas/mutaciones-sc012.json`). La primera corrida dio 10/11:
  sobrevivía quitar `php` de `PROFILES`, porque ninguna prueba guardaba una configuración con ese perfil. Ahora la del
  esquema estricto lo hace. Faltan los **criterios 4 y 5** (manuales, en el servidor real: activar los cinco con la rama
  `development`, el perfil `php` y las credenciales de cada grupo; medir y anotar aquí tiempos, tamaños y nodos).
- Criterio 4, ASM (2026-11-27, servidor real con `5d6ed3e`, constructor gestionado): credenciales del panel «Murano-IA»
  (`…/murano1/muranov3-ia/`) y «Muranov2» (`…/murano1/murano-v2/erp/`), las dos **aceptadas** en el primer ciclo que
  las usó. `muranov2_erp_asm` en `development` (`b3c1f43`), perfil `php`: **construido de cero en 2704,6 s (≈ 45 min)**,
  `graph.json` de **122,8 MB** (compacto 19,1 MB), **97 775 nodos** y 154 763 aristas. El grafo local
  (`C:\xampp\htdocs\muranov2_erp_asm`, agosto) tiene 100 146 nodos: **−2,4 %**, dentro del ±30 %. Sin nodos con archivo en
  `Zend/`, `vendor/`, `node_modules/` ni `public/` fuera de `jsMurano` (el local tenía 2 744 de `public/`). Precisiones:
  (1) quedan 176 nodos (0,18 %) en archivos con «jquery» en el nombre, todos plugins copiados dentro de `jsMurano`
  (`jquery.smartCart-2.0.js` en 6 módulos, `jquery.timepicker.js`, `jquery.layout.min-1.2.0.js`, que `*.min.js` no
  alcanza); la librería jQuery de `public/js` no entra. (2) `Zend_Controller_Action` y `Zend_Db_Table` aparecen como
  nodos sin archivo: son las clases padre que el código propio nombra, no el framework. Hallazgo de operación: el ciclo
  espera a que terminen todos sus trabajos, así que durante esos 45 min MV3 no se revisó (de 14:38 a 15:23 UTC no hay
  líneas de MV3 en `constructor.log`).
- Criterio 5, referencia sobre ASM (ERP todavía sin grafo): cinco `graph_query` reales por `kb-grafos` (Streamable HTTP,
  presupuesto 2000, con el grafo ya cargado) tardaron **352 a 613 ms** (783 a 2 779 nodos recorridos).
- Criterio 4, CASAV (2026-11-27, servidor real con `6eb3451`, ya con SC-2026-013): `muranov2_erp_casav` en `development`
  (`d23b396`), perfil `php`, revisión periódica: **construido de cero en 1545 s (≈ 26 min: git 76,5 s, graphify 1465,2 s,
  servidor 3,3 s)**, en el carril pesado. `graph.json` de **125,5 MB** (compacto 19,3 MB), **98 146 nodos** y 158 508
  aristas. Sin nodos con archivo en `Zend/`, `vendor/`, `node_modules/` ni `public/` fuera de `jsMurano`; quedan 178 en
  plugins de jQuery copiados dentro de `jsMurano`, como en ASM, y 6 clases padre `Zend_*` sin archivo. **Contra el grafo
  local la diferencia es −38,3 %** (159 058 nodos), fuera del ±30 %. La causa es el grafo local, del 3 de septiembre, que
  se armó sin excluir terceros: tiene 40 476 nodos de `library/Zend` (en `murano` y `murano_ws`), 10 566 de `public/`
  fuera de `jsMurano`, 4 055 de jQuery, 144 de `vendor/`, y PHPExcel, dompdf, printer y sendgrid. En el código propio
  coinciden: `murano_ws/application/modules` 49 392 contra 49 358 y `murano/application/modules` 27 815 contra 27 790
  (+0,1 %). El criterio se da por cumplido en su intención, que el perfil no pierda código propio, con esta precisión.
- Criterio 5, referencia sobre CASAV: seis `graph_query` reales tardaron **655 ms la primera, en frío** (incluye cargar el
  grafo compacto) y **67 a 239 ms** las demás.
- Activación (2026-11-27): el usuario activó ERP, BVG y CASAV. **ERP y BVG quedaron «solo a pedido» a propósito** (el
  usuario: «si»), así que esperan a que alguien apriete «Actualizar el proyecto»; FIDU queda para después (hace falta
  una credencial con alcance `…/murano1/murano-v1/`). Faltan, entonces, los grafos de ERP, BVG y FIDU y el criterio 5
  sobre ERP.
- Criterio 4, BVG (2026-11-30, servidor real con `06326cf`; el usuario apretó «Actualizar el proyecto» a las 18:46 UTC):
  `muranov2_erp_bvg` en `development` (`26a8646`), perfil `php`: **construido de cero en 3255,2 s (≈ 54 min: git
  176,9 s, graphify 3072,8 s, servidor 5,4 s)**, en el carril pesado. `graph.json` de **138,9 MB** (compacto 21,3 MB),
  **103 162 nodos** y 167 191 aristas. Sin nodos con archivo en `Zend/`, `vendor/`, `node_modules/` ni `public/` fuera
  de `jsMurano`; quedan 178 en plugins de jQuery copiados dentro de `jsMurano`, como en ASM y CASAV. **Contra el grafo
  local la diferencia es +26,1 %** (81 800 nodos), dentro del ±30 %: el local se armó sin `public/js/jsMurano`, que en
  el central suma 21 341 nodos. En el código propio coinciden: `murano_ws/application/modules` 51 058 contra 51 029 y
  `murano/application/modules` 30 200 contra 30 186 (+0,1 %). Mientras se construía, MV3 se revisó 11 veces (cada
  5 min, los 11 repositorios, sin commits nuevos) y el latido nunca pasó de 94 s. ERP esperó en la cola, con «espera
  un lugar para construcciones pesadas», y empezó al terminar BVG (19:41 UTC).
- Criterio 4, ERP (2026-11-30, el mismo servidor): `muranov2_erp` en `development` (`7f3b69e`), perfil `php`:
  **construido de cero en 3511,0 s (≈ 58,5 min: git 75,0 s, graphify 3429,0 s, servidor 6,9 s)**, en el carril pesado.
  `graph.json` de **140,2 MB** (compacto 21,7 MB), **104 553 nodos** y 168 286 aristas. Sin nodos con archivo en `Zend/`,
  `vendor/`, `node_modules/` ni `public/` fuera de `jsMurano`; quedan 181 en plugins de jQuery copiados dentro de
  `jsMurano`. **Contra el grafo local la diferencia es +0,2 %** (104 323 nodos); en el código propio,
  `murano_ws/application/modules` 51 365 contra 51 122 y `murano/application/modules` 30 048 contra 29 907 (+0,5 %: el
  central es de un commit más nuevo). Mientras se construía, MV3 se revisó 11 veces (los 11 repositorios, sin commits
  nuevos ni errores) y el latido nunca pasó de 116 s.
- Criterio 5, ERP (2026-11-30, después de que terminara su construcción): cinco `graph_query` reales por `kb-grafos`
  (Streamable HTTP, presupuesto 2000) tardaron **1169 ms la primera, en frío** (incluye cargar el grafo compacto), y
  **94 a 303 ms** las demás, con 69 a 2 900 nodos recorridos: «controlador de cuentas por cobrar», «CxcController»,
  «registrar cobro de factura de cliente», «nota de credito cxc» y «estado de cuenta del cliente». **Cumplido.**
  Referencia sobre BVG, con tres de esas preguntas: 1074 ms en frío y 185 a 369 ms después.
- Estado al 2026-11-30: el criterio 4 está medido en ASM, CASAV, BVG y ERP; falta FIDU, que necesita una credencial con
  alcance `…/murano1/murano-v1/`. El criterio 5 está cumplido.
- Criterio 4, FIDU (2026-12-01, servidor real con `8fd60ab`): con la credencial de `…/murano1/murano-v1/` cargada desde
  el panel y FIDU configurado con el asistente (SC-2026-014), `muranov1_erp_fidu` en `development` (`cabaa27`), perfil
  `php`: **construido de cero en 1946,8 s (≈ 32 min: git 54,5 s, graphify 1889,0 s, servidor 3,3 s)**, en el carril
  pesado. `graph.json` de **91,9 MB** (compacto 14,2 MB), **73 302 nodos** y 115 938 aristas. Sin nodos con archivo en
  `Zend/`, `vendor/`, `node_modules/` ni `public/` fuera de `jsMurano`; quedan 175 en plugins de jQuery copiados dentro
  de `jsMurano`, como en los otros. Código propio: `murano_ws/application/modules` 34 575 y
  `murano/application/modules` 23 434; `jsMurano` 14 790. Contra el grafo local, **+17,8 % por tamaño** (78 MB): el
  conteo de nodos del local no se pudo repetir, porque esa copia ya no está en esta máquina. `graph_query` responde.
- Estado al 2026-12-01: el criterio 4 está medido en los cinco y el 5 está cumplido: **verificada**.

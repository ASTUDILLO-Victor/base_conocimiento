# Panel de administración

El panel es la pantalla web del administrador de la base de conocimiento: usuarios y tokens,
proyectos y módulos, documentos, entradas, propuestas, verificación, auditoría y salud del vault.
Un **revisor** entra con su propio token y ve solo Entradas, Propuestas y Verificación
([ADR-018](02-diseno/adr/ADR-018-revision-de-personas.md)): revisar y verificar son actos de una
persona, y el panel es el único lugar donde se hacen. Corre dentro de `kb serve`, viene **apagado**
y, encendido, responde **solo en el propio servidor** (`http://127.0.0.1:8788/admin/`), salvo que se
configure para la red interna, por HTTPS y desde las redes permitidas (SC-2026-017, §1). La decisión
y sus alternativas están en [ADR-015](02-diseno/adr/ADR-015-panel-de-administracion.md).

El panel no tiene reglas propias, salvo un resguardo en Usuarios (§4): cada pantalla llama a los
mismos casos de uso que la CLI y el MCP
(ADR-014), con los mismos permisos, validaciones, commits y auditoría. Lo que hace queda en el
historial del vault a nombre del administrador y en la auditoría con `client: panel`.

- Pasos para encenderlo en esta máquina: [guía de instalación, Parte 7](03-guia-instalacion-y-pruebas.md).
- Amenazas y controles: [`seguridad.md`](02-diseno/seguridad.md) (§1 y, en §3, S1, S3, E2 y A4).

## 1. Encenderlo

En `kb.config.json`, dentro de la carpeta de configuración (fuera del vault):

```json
"admin": { "enabled": true, "host": "127.0.0.1", "port": 8788 }
```

`host` y `port` son opcionales: esos son sus valores por defecto. Después de reiniciar `kb serve`
aparece una línea más:

```text
[kb] Panel de administración en http://127.0.0.1:8788/admin/
```

| Configuración | Qué pasa |
|---|---|
| `enabled: false` (por defecto) | No existen `/admin` ni `/api/admin`: el servidor se comporta igual que sin panel |
| `enabled: true` con `host` en loopback (`127.0.0.1`, `localhost` o `::1`) | Un segundo listener en `host:port`, por HTTP. Por el puerto del MCP, `/admin` y `/api/admin` responden 404 |
| `enabled: true` con `host` fuera de loopback | Exige `tls`: sin él, `kb serve` no arranca y explica por qué; con él, el listener del panel usa HTTPS y responde a las redes de `allowedNetworks` (abajo). Desde SC-2026-017, con SC-2026-015 y 016 verificadas (ADR-015) |
| `enabled: true` con el mismo `host` y `port` que el MCP | Un único listener para los dos; fuera de loopback también exige `tls` |

Con el panel encendido, `allowedHosts` y `allowedOrigins` (también uno configurado) suman
`localhost`, `127.0.0.1`, `admin.host` (entre corchetes si es IPv6, como `[::1]`) y el nombre de
`publicUrl` (SC-2026-017): el navegador abre el panel por esos nombres y los manda en `Host` y, al
cambiar algo, en `Origin`. Un `Host` que no está en la lista recibe 403.

**El panel en la red interna** (SC-2026-017). `admin.allowedNetworks` es la lista de redes desde
las que se acepta el panel, en notación CIDR; sin ella, solo esta máquina (`["127.0.0.0/8",
"::1/128"]`). Un pedido a `/admin` o a `/api/admin` desde otra dirección recibe 403
`FORBIDDEN_NETWORK` antes de mirar el token. Sin `trustProxy` se usa la dirección de la conexión.
Por ejemplo, para la red de desarrollo:

```json
"admin": { "enabled": true, "host": "0.0.0.0", "port": 8788, "allowedNetworks": ["127.0.0.0/8", "::1/128", "10.10.80.0/24"] }
```

Así el panel responde en `https://<nombre de publicUrl>:8788/admin/` con el mismo certificado que el
MCP. El puerto lo abre TI en el firewall solo para quienes revisan. Con el panel en la red, un
revisor o un administrador sin segundo factor activo no obtiene sesión desde otra máquina: lo activa
primero desde el propio servidor; `kb serve` avisa al arrancar cuáles faltan, e Inicio también.
Inicio muestra además las sesiones del panel de las últimas 24 horas, con su dirección.

Para apagarlo: `"enabled": false` (o quitar el bloque `admin`) y reiniciar `kb serve`.

## 2. Entrar y salir

1. Abrir la dirección en un navegador **del servidor**, por ejemplo Edge o Chrome por escritorio remoto.
2. Pegar el token de un **administrador o revisor activo** en «Token de administrador o de revisor» y
   pulsar «Ingresar». El panel lo comprueba con `GET /api/admin/me`. El administrador entra a Inicio;
   el revisor, a Propuestas.
3. El token queda en el `sessionStorage` de esa pestaña: no viaja en cookies, otras pestañas no lo
   ven y se borra al cerrarla. «Salir» también lo borra. Duplicar la pestaña copia el token, y el
   navegador puede devolverlo al reabrir una pestaña cerrada: para borrarlo con certeza, usar
   «Salir» antes de cerrarla.

- **Con las cuentas en la base** (`auth.database`, ADR-023) el panel pide **usuario y contraseña** en
  vez del token (lo pregunta al servidor con `GET /api/admin/session`), y lo que guarda la pestaña es
  la sesión `kbp_`, no el token personal: vence a los 30 minutos sin uso y a las 8 horas en total
  (SC-2026-016; solo cuenta lo que hace la persona, no una página que se actualiza sola). La primera contraseña es temporal: la da el
  administrador (`kb usuarios contrasena <usuario>`, o «Dar contraseña temporal» en el usuario) y,
  al entrar con ella, el panel solo muestra **Mi cuenta** hasta que la persona elige una propia.
  «Mi cuenta» (abajo, junto a «Salir») cambia la contraseña con la actual; al cambiarla se cierran las
  demás sesiones de esa persona. «Salir» también cierra la sesión en el servidor. Cinco intentos
  fallidos desde una dirección hacen esperar 1 minuto, y más fallos, más espera (§5); desde otra
  dirección la cuenta sigue entrando (SC-2026-016); el administrador ve en el usuario si la cuenta
  está bloqueada, desde qué dirección, y la desbloquea. Lo de **alto riesgo** (dar una contraseña
  temporal o un enlace, quitarle el segundo factor a otro, crear o promover a revisor o administrador,
  renovar el token de otro, las credenciales de GitLab y registrar o quitar un cliente OAuth) pide el código del segundo factor en un
  diálogo y la acción sigue sola; la confirmación vale 5 minutos para esa sesión (SC-2026-016). Quitar
  el segundo factor de un administrador o crear uno deja un aviso en Inicio para todos los
  administradores durante 7 días, y un administrador limitado a algunos proyectos gestiona solo
  usuarios de esos proyectos. El token personal sigue sirviendo para Claude Code:
  renovarlo desde el panel ya no cambia la sesión. Revisores y administradores configuran además un
  **segundo factor** en «Mi cuenta» (la clave en Google o Microsoft Authenticator, un código para
  confirmarla y diez códigos de respaldo que se muestran una vez); hasta tenerlo, el panel solo muestra
  esa página, y desde entonces el ingreso pide el código después de la contraseña. Contribuidores y
  lectores también pueden activarlo, aunque no se les exige (SC-2026-026). En «Mi cuenta», cada uno pide
  códigos de respaldo nuevos o quita su segundo factor con su contraseña y un código (para cambiar de
  teléfono: quitarlo y configurar uno nuevo en la misma página), ve sus sesiones abiertas del panel con
  «Cerrar las demás» y el vencimiento de su token personal; ve además «Devueltas a usted» (con el
  motivo) y «Mis propuestas» (con su resolución), cualquiera sea su rol: desde SC-2026-050, también un revisor que escribe. Si alguien pierde el
  teléfono, el administrador lo quita desde el usuario («Quitar segundo factor») o con
  `kb usuarios quitar-2fa`, que también sirve para el propio administrador; en su propia ficha el panel
  no ofrece ese botón, sino el enlace a «Mi cuenta».
- Un token de un lector o de un contribuidor no entra («El panel es para revisores y
  administradores»).
- Si el token deja de valer a mitad del trabajo (vencido, renovado o revocado: el servidor responde
  401), el panel vuelve a pedirlo con el aviso «La sesión terminó». Al ingresar la misma persona,
  vuelve a la página donde estaba, con lo escrito en los formularios (campos y secciones de una
  entrada, el comentario de una propuesta, un proyecto, un módulo o un usuario nuevos). Lo escrito
  vive solo en la memoria de la pestaña: recargarla, «Salir» o el ingreso de otra persona lo
  descartan, y nunca va al almacenamiento del navegador. Una subida de documento en curso se pierde.
- Desde 14 días antes de que venza el token de la sesión (los mismos que cuenta el servidor para
  `aviso_token` del MCP), un aviso arriba de cada página lo dice: «Su token vence en N día(s)». El
  administrador tiene ahí «Renovar el token», que abre su usuario; un revisor se lo pide al
  administrador.
- Si el servidor no responde (por ejemplo, mientras se reinicia), el panel conserva el token: cada
  pantalla muestra «No se pudo conectar con el servidor» con «Reintentar». Si pasa al abrir o
  recargar el panel, ofrece «Reintentar» o «Ingresar con otro token».
- Renovar el propio token desde el panel pasa la sesión al token nuevo, pero el anterior deja de
  funcionar en todos lados, incluida la variable `KB_TOKEN` que usa Claude Code.

## 3. Secciones

| Sección | En el menú | Rol | Qué permite |
|---|---|---|---|
| Inicio | Inicio, arriba de todo | admin | Los problemas y avisos del servidor (los mismos que su consola); **«Requiere su atención»** (SC-2026-036): lo que espera a una persona, en el orden en que conviene atenderlo (problemas del vault, conocimiento por verificar, lo que vuelve a revisarse, catálogo, propuestas, resueltos fuera de su rama, desde SC-2026-045 las personas frenadas en el ciclo y los cambios verificados que no llegaron a la rama principal (los dos llevan a Seguimiento), sin evidencia o sin verificar hace más de 14 días, cambios estancados, entradas que se parecen, tokens que vencen, ediciones sin confirmar, personas sin el kit, grafos sin enviar), cada tarea con su número delante (SC-2026-039) y su botón a la página donde se resuelve, que abre exactamente lo que contó (SC-2026-050: «resueltos fuera de su rama», la cola filtrada por esa evidencia; «sin verificar hace más de 14 días», la cola con la espera desde la resolución; «personas sin el kit», Usuarios con «Sin actividad» marcado; los dos primeros números salen de la misma selección que la cola, así que solo cuentan lo que espera su primer veredicto) («Sincronizar», ahí mismo, para las ediciones; los tokens y los archivos se despliegan con «Ver cuáles»); arriba de ella, en una franja con separadores, ocho indicadores (entradas, propuestas pendientes, conocimiento por verificar (lo que muestra la cola de Verificación), catálogo por aceptar, resueltos sin verificar hace más de 14 días (lleva a la cola con la espera contada desde la resolución), resueltos sin evidencia (lleva a Salud), ediciones sin confirmar y notas que no cargaron; los que están en cero, atenuados). Debajo de «Requiere su atención», «Semana a semana», las sesiones recientes y una línea con el servidor: desde cuándo corre y **qué código corre** (versión, commit y rama de su carpeta al arrancar, y cuántos archivos tenía sin confirmar: con alguno, lo que corre no es exactamente ese commit; lo mismo que dice `kb version`), con «Ver el servidor» (SC-2026-042, D3: la carpeta del vault, el commit servido y «Recargar» pasaron a Servidor). Al costado, lo verificado; la ficha «Grafos de código» con cuántos hay y el envío más viejo (lleva a Grafos, aunque todo esté al día) y, cuando los hay, los avisos de grafos sin enviar (lleva a Salud), construcciones fallidas (llevan a Grafos), constructor sin latido (lleva a la pestaña Constructor) y credenciales de GitLab rechazadas o que vencen en 14 días o menos (llevan a la pestaña Credenciales), una ficha bajo la otra (D2); **«Todo en orden»**, las comprobaciones en cero, y «Su sesión». Las dos columnas no dejan huecos entre bloques (D1). Si los grafos o el estado del constructor no se pueden leer, un aviso lo dice, con «Reintentar». El estado se actualiza solo cada minuto mientras la pestaña está a la vista; «Actualizar» vuelve a pedir también la salud, que lee todos los adjuntos. «Sincronizar» confirma ya las ediciones hechas en Obsidian, sin esperar el período de calma |
| Proyectos | Gestión → Proyectos | admin | Lista y alta de proyectos. Arriba, cuatro indicadores con la suma de todos: proyectos, módulos, documentos y entradas por verificar (en ámbar si hay alguna; lleva a Verificación). La lista tiene las pestañas «Todos», «Con pendientes» y «Al día», cada una con cuántos proyectos tiene, y un filtro por nombre o código que no distingue mayúsculas ni tildes; la tabla muestra el nombre de cada proyecto con el código y el primer repositorio debajo, los módulos, los documentos, el estado («Al día» o «n por verificar») y la fecha de actualización, y «Ver» abre el proyecto. La pestaña y el filtro se conservan mientras la pestaña del navegador sigue abierta. Desde SC-2026-054, el servidor arma la lista: la pide de a 50 proyectos (con «Anterior» y «Siguiente» si hay más), busca por código, nombre o familia, filtra por familia, área y criticidad, y manda con cada página los cuatro indicadores, cuántos proyectos tiene cada pestaña y las familias, así que miles de proyectos nunca viajan enteros. «Mostrando n de m» cuenta los proyectos que coinciden con los filtros. «Nuevo proyecto» pide código, nombre, descripción, carpeta, tecnologías, repositorios, rama principal y familia (cada repositorio, `https://<servidor>/<ruta>` y de un solo proyecto: el alta y la edición de la ficha responden 400 o 409 `POSSIBLE_DUPLICATE`, SC-2026-015). Cada proyecto tiene las pestañas Ficha («Editar la ficha»; muestra la rama principal), Módulos («Nuevo módulo»: código, título, descripción, rama principal y, si el proyecto tiene más de un repositorio, el de su código, elegido de los del proyecto; la tabla muestra el repositorio y la rama de los módulos que los tienen), Documentos («Registrar documento»), Base de datos (la fila siguiente), Historial (los commits de su carpeta), Grafos y, con dos o más repositorios con grafo, Contratos (SC-2026-006). Grafos muestra el estado de cada grafo del proyecto con «Actualizar» (SC-2026-013: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió), «Reconstruir de cero» y «Borrar» (con confirmación), y arriba «Actualizar el proyecto» para todos sus repositorios activos a la vez; debajo, cuándo se revisa el proyecto («Cada cierto tiempo», con sus minutos o, vacíos, los del constructor, o «Solo cuando se pide desde el panel») y, por cada repositorio de la ficha, si se grafica, la rama (vacía: la del módulo o del proyecto), el perfil con lo que deja fuera y las exclusiones extra, una por línea; «Guardar» reemplaza la configuración del proyecto y conserva sus contratos. Arriba, «Configurar paso a paso» (SC-2026-014; destacado mientras el proyecto no tiene grafos o el asistente quedó a mitad de camino, y entonces la pestaña dice en qué paso) abre en la misma pestaña el asistente de seis pasos, cada uno comprobado antes de pasar al siguiente, con «Atrás» y los pasos ya hechos para volver: 1) Repositorios: los de la ficha (sin nada configurado, todos marcados), «Agregar un repositorio» por su dirección https (se suma a la ficha al guardar) y «Probar GitLab», que pone en cada uno «GitLab responde» o el problema (sin credencial para su grupo, con un enlace a las credenciales; credencial rechazada; GitLab no responde); no deja pasar sin uno marcado ni con uno marcado que GitLab no responde; 2) Rama: un desplegable por repositorio con sus ramas de GitLab (la por omisión, marcada), con `development` elegida si existe, y «Usar … en todos los que la tengan»; 3) Qué entra en el grafo, por repositorio en pestañas: el perfil (con «Usar el sugerido» cuando sus archivos sugieren otro), las exclusiones extra (hasta 200 líneas de hasta 300 caracteres, sin caracteres de control), el `.graphifyignore` propio del repositorio con «Sumar estas líneas», y «Calcular la vista previa»: archivos de código, cuántos entran, cuántos quedan afuera, el tamaño estimado frente al tope, avisos de código de terceros (`vendor/`, `node_modules/`, `Zend/`, jQuery, `*.min.js`, `dist/`) o de un grafo cerca del tope, y la tabla por carpeta (las 15 más grandes) con ejemplos; después, se recalcula sola un momento después de cada cambio del perfil o de las exclusiones, y mientras tanto dice que es de antes del cambio; 4) Revisar y construir: el resumen de cada repositorio con lo que cambia frente a lo guardado (nuevo en la ficha, empieza, vuelve o deja de graficarse, la rama, el perfil o las exclusiones) y cuánto puede tardar (la última construcción o, la primera vez, un rango con sus archivos de código), «Cuándo se revisa», «Cuándo construir» (ahora, o esta noche en la ventana del constructor; esta noche por omisión si algún repositorio marcado todavía no tiene grafo, porque su primera construcción es de cero) y «Guardar y construir», con el avance de los grafos del proyecto, que se actualiza solo; 5) Contratos, solo con dos o más repositorios: la vista previa de las reglas, un atajo a la pestaña Contratos y «Contratos a mano» (desde y hacia: el repositorio y un nodo buscado por su nombre en su grafo; la relación —llamada HTTP, evento, cola de mensajes o tabla compartida— y una nota), con «Guardar los contratos y seguir»; 6) Probar: «Consultar el grafo», «Buscar el camino» entre dos repositorios (con el primer contrato a mano ya escrito) y el comando para Claude Code, y «Terminar». Con el constructor apagado, el asistente avisa dónde encenderlo, porque probar GitLab, las ramas y la vista previa se le preguntan a él. Contratos muestra la vista previa (aristas por tipo junto a lo que subió el constructor, servicios sin repositorio, variables usadas sin declarar, anclas que faltan), que el servidor recalcula sin guardar un momento después de cada cambio de las reglas, y las reglas con lo detectado marcado como tal en cada campo vacío; cambiar de dónde se leen las fuentes (repositorio, archivo, patrón, carpeta o una clave del proxy) se ve recién con el próximo ciclo del constructor |
| Grafos | Sistema → Grafos | revisor | En pestañas, como Servidor (SC-2026-042, D7): «Grafos», «Constructor» y, para quien administra el servidor, «Credenciales»; `?pestana=` abre una, y así llegan las fichas de Inicio y los avisos del asistente. Los grafos de todos los proyectos que ve (proyecto, repositorio, rama, commit, cuándo se envió, nodos y estado: «Al día», «En cola», «Construyendo», «Falló» con su error, «Sin enviar»; también los repositorios activos sin grafo) y el constructor: último informe («Sin latido» pasados 3 minutos sin informes: desde SC-2026-013 informa cada minuto, también mientras construye), qué construye (desde hace cuánto, si es de cero, si es pesado y cuánto tardó la última vez) y qué espera en su cola con su motivo (pedido del panel, cambió en GitLab, le toca revisar, reconstrucción de cero programada), los pedidos del panel, si GitLab le responde (nunca la credencial), graphify, espejos, disco libre, cómo trabaja y sus últimos trabajos con su origen. El webhook de GitLab dice «Sin activar» hasta SC-2026-005. Arriba de ese informe, el proceso del constructor que corre el servidor (SC-2026-010): encendido con su número de proceso y desde cuándo, detenido, reiniciándose con el intento y la hora del próximo, o «No arrancó» con el motivo; su carpeta de espejos y su graphify con la versión (los fija la instalación en `grafos/config.json` y la página solo los muestra, SC-2026-015) y su registro (las últimas líneas), que se actualizan solos cada 15 s mientras corre o espera. El administrador tiene «Encender», «Detener» (pregunta antes, porque los grafos dejan de renovarse) y «Reiniciar»; el revisor solo lee. En su pestaña, solo para el administrador, «Credenciales de GitLab» (SC-2026-011): cada credencial con su alcance, su usuario, cuántos repositorios cubre, si GitLab la aceptó en el último ciclo, su vencimiento y quién la cargó, con «Reemplazar token» y «Quitar» (pregunta antes); los repositorios activos sin credencial, y «Cargar una credencial» (alcance, con los grupos que faltan sugeridos; token, en un campo de contraseña; usuario, `oauth2` por omisión; vencimiento y nota). El token no se vuelve a mostrar. El revisor lee; el administrador además, en cada grafo, «Actualizar» (el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió), «Reconstruir de cero» y «Borrar», y en «Cómo trabaja» (SC-2026-013) cambia cada cuánto revisa cada repositorio, cuántos trabajos a la vez, cuántos de ellos pueden ser pesados, desde cuántos minutos una construcción es pesada, la ventana en que esperan las reconstrucciones de cero programadas de los pesados y la reconstrucción semanal. Mientras algo está en cola o construyéndose, la página se actualiza sola cada 15 s; «Actualizar» de arriba lo hace ya |
| Documentos | Gestión → Documentos | admin | Lista por proyecto y módulo, que busca por palabras del título, del nombre del archivo o del resumen (sin mirar mayúsculas ni tildes) y ordena por fecha de actualización, lo más reciente o lo más antiguo primero; los filtros van en la dirección (SC-2026-029). «Registrar documento»: arrastrar o elegir el archivo, ver el progreso del envío y cancelarlo mientras viaja; lo escrito sobrevive a una recarga o a una sesión vencida, y el archivo se vuelve a elegir. En cada documento, «Descargar», «Nueva versión» y la tabla «Versiones», con «Descargar» en cada una y «Volver a esta versión», que trae la ficha y el archivo de esa versión en un solo commit. El revisor de un proyecto abre el documento desde su entrada («Abrir el documento») y descarga la vigente y las anteriores; no ve la lista ni las acciones del administrador |
| Base de datos de un proyecto | Gestión → Proyectos → el proyecto, pestaña «Base de datos» | revisor | El mapa de la base de datos del proyecto (SC-2026-030, ADR-024): el esquema de referencia, la última importación que lo cambió, cuántas tablas y vistas tiene en uso, cuántas tienen descripción («12 de 933») y cuántas nombra alguna entrada. Debajo, las tablas en páginas, primero las que más entradas nombran y después por nombre, con filtro por nombre, por prefijo y «Solo las que no tienen descripción»; cada una abre su entrada, donde se escriben «Descripción» y «Notas» (sus columnas, claves, índices y relaciones vienen de la base y se actualizan al importar: editarlas responde 400). El administrador sube ahí el archivo JSON de `kb bd extraer`: «Ver qué cambiaría» muestra las tablas nuevas, cambiadas y que quedan obsoletas, las que no cambian y cuántas descripciones escritas a mano se conservan, e «Importar» lo hace en un commit con la sesión confirmada; «Esquema que reemplaza» es para una copia más nueva de la base con otro nombre. Sin mapa, la pestaña explica cómo obtenerlo. El revisor llega a la página de un proyecto desde su entrada («Abrir el proyecto») y la ve sin Grafos ni Contratos ni las acciones del administrador; la lista de Proyectos sigue siendo del administrador |
| Entradas eliminadas | Gestión → Entradas → «Eliminadas» | revisor | La papelera (SC-2026-027), desde «Eliminadas» en Entradas: lo eliminado, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo, en páginas («Ver más») y por proyecto. Solo el administrador ve «Restaurar», que pide un motivo y devuelve la entrada como estaba antes de eliminarse (un documento, con su archivo). Lo que se eliminó dos veces aparece una, por la última |
| Entradas | Gestión → Entradas | revisor | Una barra con el texto, el proyecto, el tipo y el estado; lo demás (módulo, «Todos menos el tipo elegido», familia, autor, verificación, etiqueta, fecha y orden), en «Más filtros», que se abre si la lista llega filtrada por algo de ahí (SC-2026-042, D4). Buscar con texto o filtrar por proyecto, módulo, tipo (un tipo, un grupo —Cambios, Conocimiento o Catálogo, desde SC-2026-028— o «Todos menos el tipo elegido»; sin elegir uno, la lista y la búsqueda dejan afuera las tablas del mapa de la base de datos, y «Todos, también las tablas» o el tipo `tabla` las traen, SC-2026-030), estado, autor (quien la escribió primero; SC-2026-050), etiqueta, verificación y fecha de actualización, en el orden elegido (actualizadas, creadas o por título); los filtros se recuerdan mientras la pestaña siga abierta, y «Pendientes» cuenta lo mismo que la cola de Verificación (SC-2026-027). Con texto, la búsqueda es la de los agentes (SC-2026-021): primero las entradas con todas las palabras, por relevancia y confianza (desde SC-2026-054, el autor, la verificación y la fecha de actualización filtran también la búsqueda, antes de ordenar; solo el orden queda apagado), y la columna «Confianza» (Verificada, Sin verificar, Devuelta, Catálogo o Referencia) en lugar de «Verificación»; si no llenan la página, la completan las que tienen la mayoría de las palabras, y el conteo lo dice («2 resultados con todas las palabras y 8 con la mayoría de ellas»). «Nueva entrada» (también en la pestaña Módulos de un proyecto) crea un fix, una funcionalidad, una decisión, conocimiento, arquitectura, una opción o una opción nueva: proyecto, tipo, título, módulo, estado (en fix, funcionalidad y decisión, sin ninguno elegido: lo dice quien registra; «resuelto» pide antes de enviar el repositorio, la rama y los commits), lo que afecta, los campos del tipo y el texto de cada sección; «Nueva entrada» desde Entradas filtrada por un proyecto, o desde la página de un proyecto, la abre con ese proyecto elegido. Los módulos se crean en su proyecto. Cada entrada tiene las pestañas Contenido, Ficha (los commits de un cambio enlazan a su página en GitLab, por el repositorio del cambio o, si no lo nombra, el único de su proyecto), Enlaces e Historial, y los botones «Editar secciones» (la acción principal), «Editar campos» y «Proponer un cambio», con «Validar», «Ver en la auditoría» y «Retirar esta entrada» en «Más acciones» (SC-2026-039; en una nota restringida o con una bandera, también «Proponer un cambio de campos»). «Proponer un cambio» ofrece renombrar, mover a otro módulo del proyecto, retirar (con el buscador de la entrada que la reemplaza), reactivar (si está retirada o archivada), archivar, restringir o quitar la restricción y las banderas, eliminar o reemplazar el contenido, siempre con un motivo, y abre la propuesta creada (sobre proyectos, índices, usuarios y propuestas propone solo el administrador). Si la entrada tiene una propuesta pendiente, la página lo avisa con su enlace; si está retirada, dice cuál la reemplaza. En el historial, «Ver cambios» muestra el diff y, solo para el administrador, «Volver a esta versión» la restaura con un commit nuevo; «Ver más» trae los commits anteriores hasta el primero (también en el historial del proyecto). Desde SC-2026-027: «Editar campos» ofrece todos los campos que el esquema permite para el tipo, estén o no en la nota (la rama principal del proyecto y del módulo, el repositorio del módulo elegido entre los del proyecto, los responsables, los decisores de una decisión y el responsable de un fix, una funcionalidad o una opción nueva), y «Agregar un enlace» busca la entrada o la persona por su título, nombre o ID, sin escribirlo; al crear una entrada, «Afecta a», «Relacionados» y la opción se eligen con el mismo buscador. Un módulo tiene además la pestaña «Opciones» (cada opción con su estado, su verificación y cuántas entradas la nombran). «Eliminar» no se ofrece sobre un proyecto o un módulo que todavía tiene módulos, entradas o documentos: se archiva. Si alguien guardó la entrada mientras usted la editaba, lo escrito sigue en el formulario, el panel dice qué cambió el otro y ofrece «Aplicar lo mío sobre la versión nueva» cuando tocan partes distintas; si los dos cambiaron lo mismo, muestra las dos versiones lado a lado y usted decide. Lo que escribe en un formulario sobrevive a una recarga de la página mientras la pestaña siga abierta; si la entrada cambió entretanto, la página lo avisa y deja ver lo que había escrito. Desde SC-2026-028, la pestaña Contenido muestra la nota con formato: títulos, párrafos, listas, tablas, bloques de código, citas, negritas, cursivas y enlaces; el HTML que traiga una nota se ve como texto, un enlace a la web abre en otra pestaña, uno a otra entrada lleva a su página (o se marca como roto si esa entrada no existe), y cada vista de Obsidian de un módulo o de un índice lleva a la misma lista en Entradas («Opciones» de un módulo, a sus opciones; «Conocimiento por verificar» de un índice, a lo pendiente del proyecto). «Ver el texto original» la muestra tal como está escrita. El panel lee la nota entera, hasta un millón de caracteres, así que «Editar secciones» y «Reemplazar el contenido» se ofrecen siempre; al editar una sección, la vista previa con formato queda al lado del texto |
| Propuestas | Revisión → Propuestas | revisor | Desde SC-2026-063, eliminar una entrada o quitarle la restricción (los cambios de `propuestas.delicadas`, en Sistema → Servidor → Configuración) se aplica con dos aprobaciones de dos personas: la primera deja la propuesta pendiente («Falta una aprobación» en la tabla; en el detalle, quién aprobó y que la segunda la da otro revisor del proyecto que no hizo la propuesta ni la aprobó; quien aprobó ve «Ya la aprobó» y puede rechazarla), la segunda la aplica en el commit de siempre y pide la sesión confirmada con el segundo factor (con las cuentas en la base). Un rechazo de cualquiera la cierra; si la entrada cambia entre las dos, la primera aprobación se descarta y la propuesta pide actualizarse. Lo demás (renombrar, mover, cambiar campos, restringir…) sigue con una. Pendientes, aprobadas, rechazadas o todas: las de Claude Code y las hechas en el panel desde una entrada. En cada una, la entrada afectada, el diff entre el contenido actual y el propuesto (en «Crear una entrada», la entrada que se crearía: tipo, título, campos y secciones; en «Eliminar la entrada», las entradas que la enlazan y quedarían con enlaces rotos; en «Archivar la entrada», «Retirar la entrada» y «Reactivar la entrada», el estado actual y el nuevo, y la que la reemplaza; en «Cambiar campos», cada campo con su valor actual y el propuesto; en «Restringir o quitar la restricción», la confidencialidad y las banderas, actuales y nuevas), debajo del diff, el contenido propuesto completo y con formato, en «Cómo queda» (SC-2026-028), la columna «Verificación de la entrada», la columna «Espera» (los días desde que se hizo, mientras está pendiente; SC-2026-050), y «Aprobar» o «Rechazar» con un comentario: aprobarla aplica el cambio. Si el contenido de la entrada cambió desde la propuesta, un aviso dice qué cambió y ofrece «Actualizar la propuesta» (SC-2026-022) |
| Vencimientos | Sistema → Vencimientos | admin (de todo el servidor) | Lo que vence (SC-2026-057) en una sola lista, por fecha: los tokens, el certificado TLS que corre, las credenciales de GitLab, las revisiones del conocimiento a 180 días, los documentos para revisar, el fin de acceso de las personas y la próxima prueba del respaldo. Muestra los próximos 90 días y todo lo ya vencido, arriba. Cada fila dice qué es, cuándo vence, cuánto falta (en rojo lo vencido, en ámbar lo que su clase ya avisa: 14 días el token, 30 el certificado, 14 la credencial) y lleva a donde se resuelve. Se filtra por clase y por proyecto. Inicio dice cuántas cosas vencen en los próximos 30 días, con enlace aquí |
| Seguimiento | Revisión → Seguimiento | revisor | Lo que cada persona tiene abierto en el ciclo (SC-2026-045): una fila por persona con su estado («Frenada», con los motivos, o «Puede seguir»), lo que espera a QA (y cuántos días tiene el más antiguo), lo devuelto, lo verificado que no llegó a la rama principal y lo resuelto sin sus commits en la rama. Cada número se despliega con sus entradas, cada una con los días que lleva ahí y su detalle. Solo personas y cambios de los proyectos del revisor; se filtra por proyecto. Arriba, cuántas personas están frenadas y el tope de cambios esperando a QA |
| Verificación | Revisión → Verificación | revisor | Arriba, el ritmo de la cola (SC-2026-036): cuántas esperan, los veredictos de esta semana y, con el promedio de las cuatro semanas completas anteriores, en cuántas semanas se vaciaría (sin veredictos en ellas, no promete plazo). La cola, en tres pestañas con cuántas esperan (SC-2026-018, SC-2026-035). **Conocimiento** (fix, funcionalidad, decisión, conocimiento, opción nueva, arquitectura): de la más antigua a la más nueva, con autor y días en espera (y «Propuesta pendiente», con su enlace, si la entrada tiene una: SC-2026-022); filtra por proyecto, tipo y estado, y en «Más filtros» por módulo, autor, espera (más de 7, 14 o 30 días; SC-2026-042, D4), desde cuándo se cuenta la espera (la creación o la resolución) y evidencia («Commits fuera de su rama»; SC-2026-050). La fila no tiene veredicto: se abre la entrada, y en su página un revisor elige «Verificada», «Devuelta al autor» o «No verificable», siempre con una nota de 20 caracteres o más de lo que comprobó (SC-2026-019); quien escribió la entrada o la editó por última vez no la verifica, pero puede devolverla (las alertas de Inicio de los resueltos fuera de su rama o sin verificar abren la cola con su filtro: SC-2026-050). **Catálogo** (proyectos, módulos, opciones y documentos): grupos por proyecto, módulo, autor y día de creación, cada uno con una muestra que eligió el servidor (5, o el 5 % si pasa de 100, tope 20); «Abrir» muestra cada una ahí mismo y «Aceptar el grupo», habilitado con toda la muestra abierta, verifica el grupo entero en un commit, con `verificacion_grupo: true`. **Para revisar de nuevo** (SC-2026-035): el conocimiento, las decisiones y la arquitectura verificados hace 180 días o más, del que venció primero al último, con quién la verificó y cuándo; filtra por proyecto. Se abre la entrada, que lo avisa, y se verifica otra vez con lo que se comprobó si sigue vigente (la fecha corre otros 180 días), se devuelve o se propone retirarla; la página de cualquier entrada que vence dice cuándo se revisa. Lo archivado u obsoleto no está en la cola |
| Usuarios | Sistema → Usuarios | admin | Desde SC-2026-055, «Accesos por revisar» muestra las cuentas cuya revisión del acceso venció (cada `access.reviewDays` días, 90 por omisión: `access.reviewDays` en Sistema → Servidor → Configuración, de 30 a 365), y la ficha de cada persona tiene «Revisión del acceso»: cuándo se revisó y por quién, cuándo vence, y «Sigue igual», «Cambiar el rol o los proyectos» o «Revocar». La revisa quien responde por ese acceso (el dato «responde por su acceso» de la persona) o un administrador de sus proyectos; Inicio cuenta las que esperan, «Mi día» las lista a quien le tocan, un aviso lo dice una vez por día, y una revisión vencida hace más de 14 días es un problema en Salud («Accesos sin revisar»). Una revisión vencida no corta el acceso. «Revocar» (también desde la revisión) muestra antes lo que la persona tiene a cargo, agrupado (fix y funcionalidades abiertos, proyectos y módulos, asignaciones de las colas), y pide para cada grupo con algo a quién pasa, o «Dejar sin responsable», dicho explícitamente. Lista; alta, que muestra una sola vez lo que se entrega, con «Copiar» y «Ya lo guardé»: con las cuentas en la base, a una persona el **enlace de primer ingreso** (por omisión), el token o los dos, y «Es una cuenta de servicio» (hasta contribuidor, días elegidos a mano, solo token) (SC-2026-026); «Editar», «Renovar token» y «Revocar»; debajo, **Aplicaciones conectadas**: los clientes OAuth de Claude Code, «Registrar una a mano» (nombre y puerto; muestra el comando `claude mcp add`) y «Quitar», que corta sus tokens |
| Auditoría | Sistema → Auditoría | admin | La integridad de la cadena (la misma comprobación que `kb auditoria verificar`: desde qué registro rige la clave, cuántas anclas diarias y, si está rota, dónde y por qué, con «Exportar el tramo afectado»; nunca «reparar») y los registros de cada mes, de a 50, con filtros por usuario, operación y canal (elegidos de la lista que da el servidor, por su nombre legible: «Verificó una entrada», no `verificar_entrada`), resultado, dirección de origen, días (desde y hasta) y entrada (SC-2026-032). El filtro «Referencia» busca un `request_id` en todos los meses (acepta el texto «Referencia: …» de un aviso tal como se copió); la entrada y los días también buscan en todos los meses. «Exportar» baja en JSONL o en CSV lo que eligen los filtros; sin filtros, el JSONL son las líneas del archivo del mes tal cual, verificables por su huella. Cada registro muestra su dirección, su canal y su referencia, y «Ver» lo abre completo, con el enlace a sus entradas y al usuario. «Ver en la auditoría», en la página de una entrada y en la de un usuario, abre la página filtrada por esa entrada o ese usuario |
| Salud | Sistema → Salud | admin | El informe del vault (el de `kb validar`) y lo que el servidor dice de sí mismo (SC-2026-031): vault bloqueado, sincronización, cadena de auditoría, cuentas, certificado, respaldo y grafos que el constructor dejó de enviar. Solo las comprobaciones que encontraron algo se muestran enteras, en sus grupos (Problemas, Avisos y Trabajo pendiente; un grupo sin nada no aparece); las que están en cero van juntas al final, en «Todo en orden» (SC-2026-042, D5). El informe se guarda: se rehace cuando cambia el commit del vault y, como mucho, cada 10 minutos, en segundo plano, y la suma de un adjunto se recalcula solo si cambió su tamaño o su fecha; dice cuándo se hizo, y «Revisar de nuevo» lo rehace al momento. Cada hallazgo tiene su acción: una nota que no carga, «Corregir el texto» (su texto crudo con el error; se guarda solo si carga y cumple las reglas, con la sesión confirmada); un ID repetido, «Conservar el ID en …» (la otra copia recibe un ID nuevo; los enlaces que ya existían quedan en la elegida); un adjunto sin ficha, «Registrarlo como documento» (con el control de una subida) o «Quitar el archivo»; un documento sin archivo, «Subir el archivo» (solo el que registró: su suma) o «Archivar la ficha»; uno modificado, «Aceptarlo como versión nueva» o «Volver al archivo registrado»; desde SC-2026-044, un enlace roto (cada enlace es un hallazgo), «Elegir el destino» (hasta cinco entradas que el servidor sugiere por el texto del enlace, u otra por su ID; la nota se corrige sin abrirla y un valor del frontmatter que era solo ese enlace queda escrito como los escribe el servidor, con el título) o «Quitar el enlace» (queda su texto: el alias o lo que nombraba; de una lista del frontmatter sale el elemento); una nota fuera de las reglas, «Corregir <campo>» por cada campo que falla (un formulario con ese campo solo: la lista de opciones si el esquema las dice, una línea por elemento si es una lista; vacío, el campo se quita; se guarda si la nota cumple entonces las reglas de cualquier escritura) y, si falla el ID, el tipo o el texto (posible secreto, marcadores de conflicto, tamaño), «Corregir el texto» en el mismo editor de las notas que no cargan; dos entradas vigentes con el mismo texto que ninguna nombra («Contenido duplicado», de a pares), «Relacionarlas» o «Retirar … a favor de …», como las que se parecen; una propuesta pendiente, «Revisar» (abre la propuesta); un resuelto sin evidencia, «Devolver al autor» (el veredicto «devuelta» con el motivo ya escrito y editable), «Completar la evidencia» (repositorio, rama y commits, a nombre de quien la completa) o «Asignar»; un resuelto sin verificar, «Verificar» (abre la entrada en su veredicto); un cambio estancado, «Pedir una actualización» (se devuelve a su autor con el motivo), «Descartar» (con su motivo) o «Asignar»; un grafo sin enviar, «Reconstruir ahora»; los pendientes de verificación, «Ir a la cola»; cada problema o aviso del servidor, su acción: «Sincronizar ahora», «Respaldar ahora», «Ir al respaldo», «Cambiar el certificado», «Ir a la clave del respaldo», «Comprobar la auditoría» o ver a la persona cuyo token vence; lo que no se arregla desde el panel (la base de cuentas, el archivo de usuarios, el disco) dice qué hacer y dónde. Cada comprobación muestra hasta 50 hallazgos y «Ver más (n)» trae 50 más; al resolver uno, el informe se vuelve a pedir sin recargar la página y el contador baja; dos fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común que ninguna nombra (un aviso, «Entradas que se parecen», SC-2026-035), «Relacionarlas» (cada una nombra a la otra en `relacionados`, en un commit) o «Retirar … a favor de …» (abre la página de la entrada con la propuesta de retirarla y su reemplazo puestos); el vault bloqueado por un merge o un rebase a medias o por el `index.lock` de un git que se cortó, «Liberar el vault» (con la sesión confirmada: nunca con otro git trabajando, y después confirma las ediciones que esperaban). Una carpeta que git considera de otra cuenta no se libera desde el panel (`safe.directory`, en la consola del servidor). Las reparaciones que quitan o reescriben algo se confirman antes |
| Servidor | Sistema → Servidor | admin | Cómo corre el servidor (SC-2026-023): desde cuándo, qué código, su proceso y su memoria, si lo arrancó su supervisor, los reinicios de los últimos 7 días con su causa (pedido, caída o configuración revertida) y las últimas 200 líneas del registro. Debajo, el vault que sirve (SC-2026-042, D3: estaba en Inicio): su carpeta, el commit servido, la carpeta del código y la última revisión de ediciones, con «Sincronizar» (confirma ya las ediciones hechas en Obsidian, sin esperar el período de calma) y «Recargar» (vuelve a leer el vault, como al reiniciar el servidor). En las tres pestañas, cada parte va en una tarjeta (D8). «Reiniciar» lo detiene en orden y lo arranca con el constructor; la página dice «El servidor está reiniciando» y vuelve sola cuando responde. «Secretos de arranque»: la contraseña de la base de cuentas y la clave del respaldo se reemplazan, nunca se leen, y el servidor se reinicia con ellas. Las dos acciones piden el código del segundo factor. Si el servidor se lanzó a mano, lo dice y las dos acciones quedan apagadas. Pestaña **Configuración** (SC-2026-024): las 57 claves de `kb.config.json` en tres grupos («Se aplican al guardar», «Se aplican al reiniciar», «Solo en la instalación»), cada una con su valor, de dónde viene (el archivo, el valor por omisión o una variable de entorno), para qué sirve y, si el servidor corre con otro valor, «Pendiente de reinicio» con el que está en uso. «Cambiar» abre el campo de esa clave (una lista, una por línea); «Volver al valor por omisión» la quita del archivo. Las de la instalación y las que fija una variable de entorno solo se muestran. Al cambiar `auth.personalTokensUntil`, el campo dice cuántas personas activas no tienen contraseña. «Certificado TLS»: el que corre (vence, emitido para), el nuevo si espera el reinicio, y «Cambiar el certificado», que recibe solo el `.pem` del certificado. Cambiar una clave o el certificado pide el código del segundo factor y es de un administrador de todos los proyectos. Pestaña **Respaldo** (SC-2026-025): el último respaldo, la programación (hora y cuántos conservar, «Programar»), la carpeta, si la clave está cargada, «Respaldar ahora» y los respaldos con su resultado, tamaño, duración y la prueba de su restauración («Probar la restauración»); mientras uno corre, la página se actualiza sola. Sin la clave del respaldo nada corre y lo dice. «Respaldar ahora» y «Programar» piden el código del segundo factor |

El menú muestra solo las secciones del rol de la sesión (`web/routes.js` lleva el rol de cada
página), y una dirección de otro rol responde «Página no encontrada». Es solo lo que se muestra: el
servicio rechaza con 403 cualquier operación del administrador que pida un revisor (§5).

Un error muestra un título por código (`web/core/errors.js`), el mensaje del servidor como detalle,
los problemas que listó el servicio y la «Referencia»: el `request_id` de la solicitud, que figura en
la columna «Referencia» de la Auditoría cuando la solicitud llegó al servicio (un rechazo por el
esquema de la API no se registra). Pegada en el filtro «Referencia», la Auditoría trae todas las líneas
de esa solicitud, de cualquier mes: «Sincronizar», por ejemplo, deja la suya y las de las ediciones
manuales que confirmó.

Si el administrador sale de la página mientras se crea un proyecto o un módulo, el aviso de lo creado
aparece igual, pero el panel no lo lleva de vuelta a lo creado.

### 3.1 Aspecto: el rediseño del panel

El panel sigue el rediseño recibido el 2026-12-23 (SC-2026-042), sobre el sistema de diseño de Viamatica de la Fase M:
su paleta, sus letras, su marco y sus componentes. Muestra solo lo que la base de conocimiento sabe; lo que el
rediseño agrega y el servidor todavía no guarda espera a SC-2026-049 (ver «Datos que todavía no se guardan», abajo).

- **Colores**: todos en `web/styles/tokens.css` (`--fondo`, `--superficie`, `--tinta`, `--suave`, `--linea`,
  `--marca`, `--ok`, `--aviso`, `--error`…). Hay tres paletas (Medianoche, la del panel; Borgoña y Bosque quedan
  definidas, sin un control que las elija) y el tema oscuro de cada una. Cada sección tiene su color
  (`data-seccion`): la acción, los enlaces y los acentos de una página toman el de su sección. Un color tiene un solo
  significado: el verde, lo verificado; el ámbar, lo que espera; el rojo, lo que falla o se borra. Los tokens son el
  tema de Tailwind: `web/styles/panel.css` da a cada color una clase con su mismo nombre (`bg-fondo`, `text-tinta`),
  y de la paleta propia de Tailwind solo queda el blanco. Cada componente lleva sus clases escritas enteras en su
  propio archivo: no hay hoja de componentes, ni estilos en línea (la política de contenido no los deja); un valor que
  cambia al ejecutar (el alto de una barra, el orden de una animación) toma una clase de `web/core/style-steps.js`.
  La barra superior tiene **«Tema»**, tres botones de ícono (SC-2026-039): del sistema, claro u oscuro (SC-2026-036).
  La elección queda en el navegador (`localStorage` `kb-tema`); sin ella, rige la del sistema operativo y el panel la
  sigue si cambia. `web/theme.js`, cargado antes que la hoja de estilos (las dos, ya construidas, en `web/dist/`), pone
  `<html data-tema>` antes de pintar: el tema oscuro rige con `data-tema="oscuro"`. `test/web-tokens.test.ts`
  comprueba el contraste de los pares que el panel usa en las tres paletas, en claro y en oscuro.
- **Tipografía**: Plus Jakarta Sans para el texto y Marcellus para los títulos, alojadas en `web/fonts/` con su
  licencia OFL (`font-src 'self'`, §6); sin ellas, el panel usa Segoe UI y Georgia. Las fuentes aparecen recién al
  reiniciar `kb serve`, porque la CSP la manda el servidor.
- **Marco**: el menú marino agrupa las secciones (Inicio; Gestión: Proyectos, Documentos y Entradas; Revisión:
  Propuestas y Verificación; Sistema: Usuarios, Auditoría, Salud, Grafos, Indicadores y Servidor) bajo la marca
  («Base de conocimiento · Administración»), con quien inició la sesión y «Salir» al pie. Junto a Propuestas y
  Verificación muestra cuántas esperan, cada minuto y al cambiar de página: al administrador, de `/status`; al revisor
  (SC-2026-036), de la cola (`/verification/queue`) y de las propuestas pendientes de otros (`/proposals`). El botón
  de su cabecera **pliega el menú** a sus íconos, y desde la tabla de Proyectos se **fija un proyecto** en el menú
  (muestra seis; el navegador guarda hasta doce, `localStorage` `kb-plegado` y `kb-fijados`). **La barra superior
  busca o lleva**: «Buscar o ir a…» o **Ctrl K** (⌘ K) abre el buscador desde cualquier página. Sin escribir nada,
  ofrece los proyectos fijados, las secciones y los formularios de «Crear»; al escribir, busca entradas, proyectos,
  módulos y documentos con la búsqueda del servidor y, para el administrador, también usuarios (leídos una vez por
  sesión: leerlos queda en la auditoría). Las flechas eligen, Enter abre lo marcado (el primero, de entrada), Escape
  cierra y «Ver todos en Entradas» lleva a Entradas con ese texto. Al lado, **«Crear»** abre los formularios que el
  rol alcanza (entrada, documento, proyecto, usuario). Las migas (Inicio › Gestión › Proyectos › ERP) van en la barra
  superior: la última es la página misma, sin enlace. Cada página lleva arriba el ícono de su sección sobre un
  grabado, el título, una descripción si la tiene, **«¿Cómo funciona esta sección?»** en cada sección del menú (sus
  pasos, en `web/core/help.js`; SC-2026-036) y las acciones a la derecha (la principal, al final). Inicio saluda a
  quien entra y lleva un dibujo. Desde SC-2026-039, junto al título van las insignias de lo que es la página y, debajo,
  su identificador y su recorrido. Cada página tiene **una sola acción principal**; las frecuentes van al lado y las
  raras o las que quitan algo, en **«Más acciones»** (un menú con teclado: las flechas recorren, Inicio y Fin van a los
  extremos, Escape cierra y devuelve el foco). En una entrada: «Editar secciones» es la principal («Editar campos», si
  la nota no tiene secciones que se editen aquí); «Proponer un cambio» y «Editar campos», al lado; «Validar», «Ver en
  la auditoría» y «Retirar esta entrada», en «Más acciones». Después de un veredicto, la entrada ofrece **la siguiente
  por verificar** (la más vieja de la cola que no sea propia).
- **Componentes**: botones de 34 px (28 px en una fila de tabla); indicadores con su ícono y el color de su sección,
  con el tono en un punto de la esquina (lo que espera o falla) y los ceros atenuados; gráficos de barras por semana y
  anillos en Inicio e Indicadores, dichos también en palabras para los lectores de pantalla; los estados llevan un
  punto y el texto, nunca solo el color; pestañas con su contador. En las tablas, la primera columna lleva una marca
  (las iniciales de una persona, el código de un proyecto, el ícono del tipo de una entrada), el título y el ID debajo,
  los dos en un mismo enlace; las cantidades van a la derecha, y las de usuarios y proyectos se ordenan desde su
  cabecera y muestran 25 filas por página. Una elección entre muchas opciones (13 o más: proyectos, módulos, personas)
  se escribe para acotar la lista. Las superficies llevan una sombra suave; lo que flota (menús, diálogos, avisos), una
  más alta.
- **Voz**: imperativo formal («Ingrese», «Elija»), como los mensajes del servidor que el panel muestra
  (`test/texts.test.ts` lo exige en `web/`).
- **Una entrada** (SC-2026-039): el contenido a la izquierda, sin repetir el título; las secciones todavía vacías se
  juntan en una línea («Sin completar: …»); a la derecha, Verificación, Evidencia y Uso, desde 45rem de ancho de
  página. El recorrido del estado (reportado → en análisis → resuelto → verificado, o propuesta → aceptada en una
  decisión) va bajo el título: lo hecho en tinta, el paso actual marcado con su tono y la verificación como sello verde.
- **Pantallas angostas**: bajo 960 px la barra lateral se esconde y la página queda primero: **«Menú»**, al comienzo
  de la barra superior, abre la navegación como panel modal (Escape, el fondo o «Cerrar el menú» lo cierran; ir a otra
  página también, y el foco vuelve a «Menú»). La barra superior queda fija al desplazar. Las tablas se desplazan de lado
  dentro de su recuadro y ninguna página queda más ancha que la ventana (el paso 4b del humo lo comprueba con
  `HUMO_ANCHO=390`).
- **El foco con teclado** se ve siempre: un contorno del color de la acción (en la hoja recibida no se dibujaba),
  también en el panel de unas pestañas y, en el buscador de Ctrl K, como la línea de su campo; la opción marcada no
  queda fuera de la lista.
- **Accesibilidad** (SC-2026-042, paso F): la primera parada de Tab es **«Saltar al contenido»**, que lleva el foco al
  título de la página, como al ir a otra. Cada campo con un error lo tiene asociado: `Field` le pasa a su control
  `aria-invalid` y `aria-describedby` con su pista y su error (`test/web-a11y.test.ts` recorre los formularios). El
  borde de un campo es `--control` entero, a 3:1 sobre la superficie y sobre el fondo, y el tema elegido lleva ese
  borde; `test/web-tokens.test.ts` mide esos pares. Las páginas que escribe el servidor (elegir una contraseña nueva,
  conectar Claude Code por OAuth) llevan los colores, las letras y las formas del panel, en claro y en oscuro, con los
  colores de `tokens.css` (una prueba los compara), y su problema queda asociado a sus campos.
- **Los datos del rediseño** (SC-2026-049): el servidor guarda lo que el rediseño agrega.
  - **De la persona** (Usuarios → «Nuevo usuario» y «Editar»): teléfono, cargo y área (los ve solo un administrador,
    también de su propia cuenta solo él), quién responde por su acceso, el vínculo (personal de la empresa, proveedor
    externo, temporal o pasante) y, si no es personal de la empresa, «Trabaja hasta»: su token nunca vence después de
    ese día, ni al crearlo ni al renovarlo, y el aviso de vencimiento la incluye 14 días antes. Al revocar la cuenta se
    borra su teléfono. La solicitud o el motivo del alta queda en el registro de auditoría (`crear_usuario`), no en la
    cuenta. La lista muestra el área y el cargo, y filtra por área.
  - **Del proyecto** (al crearlo y en «Editar campos» de su ficha): el responsable (en `responsables`), el área que lo
    usa, la criticidad (alta, media, baja), la etapa (`estado_proyecto`) y desde cuándo está en uso. La lista filtra por
    área y criticidad.
  - **Del documento** (al registrarlo y en «Editar campos» de su ficha): la clase, quién lo mantiene al día y «Revisar de
    nuevo el»: llegado ese día, aparece en Inicio y en Salud («Documentos para revisar»). «Quién puede verlo» es su
    confidencialidad: nace interno y pasa a confidencial (`restringida`) solo con una propuesta que aprueba un revisor.
  - **Las áreas** salen de la configuración (`areas`, Sistema → Servidor), con las seis del rediseño por omisión, y se
    cambian en caliente. Un valor fuera de la lista (un área, una criticidad, una clase) se rechaza con las opciones.
- **Avisos** (SC-2026-051): la campana de la barra superior, para todos los roles, abre «Avisos» con lo que le toca a
  cada persona y cuántos tiene sin leer. Al autor le llega que su entrada fue devuelta (con el motivo), verificada o
  reportada como incorrecta o desactualizada (con la nota), y cómo terminó su propuesta; a los revisores del proyecto,
  una propuesta nueva o un cambio que quedó resuelto y espera verificación; al autor, la pregunta que alguien le hizo
  con «Preguntar al autor» (en «Más acciones» de la entrada). Nadie recibe aviso de lo que hizo y una cuenta de servicio
  no recibe ninguno. Abrir «Avisos» los marca leídos; se guardan 90 días en `avisos.json`, junto a la configuración. Por
  MCP, `my_notices` da la misma bandeja, y `/kb:contexto` (desde el kit 0.11.1) empieza el informe con los avisos sin leer (desde el 0.12.0, después de «Frenado» si corresponde, SC-2026-046). Una
  vez al día, a la hora de `avisos.resumenHora` (08:00 por omisión), cada persona con avisos sin leer recibe un resumen;
  por correo solo si Sistema → Servidor tiene un servidor de correo (`avisos.smtp`, con la contraseña en
  `KB_SMTP_PASSWORD`): sin él, ningún correo sale del servidor. El correo nunca lleva enlaces ni contraseñas.
- **Dueño y plazo del trabajo pendiente** (SC-2026-052): la ficha del proyecto nombra un revisor titular y un suplente
  («Editar campos»), revisores del proyecto. Una propuesta nueva, un cambio que queda resuelto y una entrada reportada
  van al titular, o al suplente si el titular está ausente (lo marca el administrador en Usuarios o el propio revisor en
  «Mi cuenta», con el día de vuelta) o si es quien la escribió o la pidió: nadie verifica ni aprueba lo suyo. Sin
  titular, como antes, nadie en particular. Cada elemento vence a los días hábiles de la criticidad del proyecto
  (`colas.plazos`: alta 2, media 5, baja 10; sin criticidad, media). El ciclo con compuerta (SC-2026-045) se ajusta, en caliente, con
  `workflow.maxWaitingQa` (0 a 50, 3 por omisión: cuántos cambios propios pueden esperar a QA antes de frenar a su autor) y
  `workflow.integrationGraceDays` (0 a 30, 2 por omisión: los días que tiene un cambio verificado para llegar a la rama
  principal). Las colas de Verificación y Propuestas muestran el
  asignado y el plazo, en rojo si venció, con «Reasignar» (a otro revisor del proyecto, con un motivo que queda en la
  auditoría `reasignar`, y un aviso al nuevo). Salud asigna también los estancados y los resueltos sin evidencia (a su
  autor u otra persona del proyecto), lista los «Asignados vencidos» y muestra «Cómo cerró cada semana» en las últimas 8.
  Lo vencido avisa una vez al asignado y al titular, y cuenta en Indicadores. «Mi día», en el menú de todos los roles y
  arriba de Inicio para el administrador, trae lo asignado a cada persona (lo vencido primero), lo devuelto y sus
  propuestas pendientes.
- **Consulta** (SC-2026-053): una página del menú para los cuatro roles, en solo lectura. Busca con el proyecto y el tipo,
  y cada resultado lleva su confianza. Abre la entrada con su contenido, su ficha y sus enlaces, la fecha de su última
  verificación y «Qué cambió desde que se verificó» (el diff entre la última versión verificada y la de hoy). También
  trae «Me sirvió», «Está mal» y «Ya no vale»: es `report_entry`, con la nota obligatoria en las dos últimas y la misma
  vuelta a la cola. Un lector o un contribuidor ve solo sus proyectos, como por MCP, y descarga sus documentos. Un enlace
  a una entrada lo lleva a la consulta, no a Entradas. Editar, proponer y verificar siguen siendo del revisor.

## 4. Reglas que se ven en el panel

Son del servicio, salvo la última (Usuarios); el panel adelanta algunas para avisar antes de enviar.

- **Elegir un proyecto** (SC-2026-054): cada lista desplegable de proyecto (los filtros de Entradas,
  Documentos, Verificación, Propuestas, la papelera y Consulta; las altas de entrada y de documento) y
  el buscador de proyectos del formulario de usuario piden al servidor los primeros 20 proyectos que la
  persona ve, nunca todos. Con más de 20, arriba de la lista aparece «Buscar un proyecto»: desde dos
  letras trae los que tienen esas letras en el código o el nombre. El proyecto elegido se muestra con
  su nombre aunque no esté entre los primeros. Con 20 o menos, la lista es la de siempre. El alta de
  un módulo lee los repositorios de la ficha de su proyecto, no la lista de todos.

- **Sin autorrevisión** (ADR-007; ADR-015, decisión 7): en una propuesta propia, el panel muestra
  «Requiere otro revisor» en lugar de «Aprobar» y «Rechazar»: la revisa otro revisor o administrador
  con su propio token. Renombrar, mover, retirar, reactivar, archivar, restringir, eliminar o
  reemplazar el contenido se propone desde la entrada («Proponer un cambio»; «Retirar esta entrada»
  abre la propuesta de retirar, con el buscador de la entrada que la reemplaza). Sin excepción: con un
  solo revisor, la propuesta espera a otro (SC-2026-017 abre el panel a la red para el revisor y el
  segundo administrador).
- **Toda propuesta se aplica al aprobarla** (SC-2026-022): el cambio queda hecho en el mismo commit que
  la resolución, sobre la versión de la entrada de ese momento. Si desde la propuesta solo cambió la
  verificación, se aplica igual; si cambió el contenido, la página de la propuesta dice qué cambió
  («Cambió el contenido», «Cambió el campo Severidad») y un revisor o quien la hizo la actualiza con
  «Actualizar la propuesta», que la vuelve a comprobar sobre la versión actual, en lugar de rechazarla.
  La entrada y la cola de Verificación avisan cuando una entrada tiene una propuesta pendiente, con su
  enlace, y la lista de Propuestas muestra la verificación de cada entrada.
- **Cambios sensibles** (`contratos-mcp.md` §5): quitar más del 20 % del cuerpo de una nota (y al
  menos 200 caracteres), o editar una nota con `confidencialidad` distinta de `interna` o con una
  bandera de cumplimiento, responde «El cambio necesita una propuesta», también a un administrador,
  con los motivos y el botón «Proponer este cambio», que abre la propuesta con lo que se quiso guardar:
  un cambio de secciones pasa a «Reemplazar el contenido» con la nota como hubiera quedado (el panel
  aplica las secciones igual que el servidor), `estado: archivado` a «Archivar la entrada»,
  `estado: obsoleto` a «Retirar la entrada», sacarla de ahí a «Reactivar la entrada», y otros campos a
  «Cambiar campos», con los cambios en una tabla (el valor de ahora y el propuesto), que aprobarla
  aplica. En una nota restringida o con una bandera, «Proponer un cambio de campos» abre el formulario
  de campos y lo que se escribe forma esa propuesta; la restricción y las banderas se cambian con
  «Restringir o quitar la restricción». Crear una nota así tampoco se publica: llega como propuesta
  «Crear una entrada», y al aprobarla el panel la escribe a nombre de quien la propuso y la enlaza en
  «Entrada». El veredicto no es un cambio sensible: una nota restringida se verifica como las demás
  (SC-2026-019). Una entrada retirada sale de las búsquedas y las listas; su página dice cuál la
  reemplaza, y «Volver a esta versión» revierte un archivo.
- **Revisar y verificar lo hace una persona** (ADR-018): el panel presenta a quien entra como persona
  (`agent: false`), por eso puede aprobar y marcar `verificado`; por MCP, que actúa como agente, el
  servidor lo rechaza. El revisor edita campos y secciones como un contribuidor; restaurar una
  versión, y todo lo que no está en sus tres secciones, exige `admin` en el servicio.
- **Campos**: «Editar campos» ofrece solo los que el servidor deja cambiar. Dejar vacío un campo de
  texto, número, fecha u opción lo quita de la nota; una lista vaciada queda como lista vacía. El
  veredicto no es un campo: va en el recuadro «Verificación» de la página, con su nota, y el servidor
  escribe `verificado_por`, `fecha_verificacion` y `nota_verificacion` (SC-2026-019).
- **Origen**: lo que crea el panel queda con `origen: humano`, también una propuesta; lo que crea un
  agente por MCP, con `origen: ia`.
- **Entrada nueva**: el estado lo declara la persona (ADR-017); el formulario no trae ninguno
  elegido y no deja crear la entrada sin elegirlo. Un fix, una
  funcionalidad o una opción nueva afectan al menos un módulo u opción; una opción pide su módulo, y
  una opción nueva, la opción que agrega (de ella toma el módulo). Si el servidor encuentra entradas
  con un título muy parecido, las lista y se puede crear igual («Crearla aunque haya entradas
  parecidas»). Una entrada restringida o con una bandera de cumplimiento no se publica: el aviso
  ofrece «Proponer la creación», con un motivo, y la entrada nace al aprobarla otro revisor o
  administrador, a nombre de quien la propuso.
- **Proyectos**: el código tiene de 2 a 8 caracteres `[A-Z0-9]` y no se repite. Cada proyecto
  tiene **su propia carpeta** `Proyectos/<carpeta>/`, en minúsculas sin tilde, números y guiones:
  sale del nombre (recortada a 50 caracteres) o se indica (hasta 60), y no puede ser la de otro
  proyecto. El nombre tiene
  hasta 113 caracteres, porque el índice del proyecto se titula «Índice <nombre>» y un título tiene
  hasta 120. Un rechazo marca el campo que lo causa (`details.problemas` con `campo` y `mensaje`).
- **Documentos**: los mismos formatos y el mismo límite (`limits.maxDocumentBytes`) que
  `kb doc registrar`; el panel los revisa antes de enviar el archivo y propone el mismo título. El
  servidor pasa además el control de secretos de las notas (SC-2026-029): entero en `txt`, `csv`,
  `drawio`, RTF y los formatos de oficina que son un ZIP con XML (`docx`, `xlsx`, `pptx`, `vsdx`,
  `odt`, `ods`, `odp`), y en parte en PDF y en `doc`, `xls` y `ppt`; las imágenes no se revisan. Si
  encuentra algo, responde 400 con `details.problemas`, que dicen dónde: el párrafo del cuerpo, la hoja
  y la celda, la diapositiva o la parte (encabezado, comentarios, notas). Un documento que al
  descomprimirse supera 100 MB, o cuyo ZIP no se puede leer (sin directorio, con partes cifradas), no
  se acepta.
- **Usuarios**: el servicio impide que un administrador se quite el rol `admin` o revoque su propio
  usuario. Además, solo el panel (la API lo acepta) impide adelantar el vencimiento del propio token,
  porque el panel dejaría de funcionar antes de lo previsto; para cambiarlo, se renueva. La lista de
  proyectos nunca queda vacía (`*` = todos) y cada código debe ser un proyecto registrado: el servicio
  marca el campo `proyectos`. Al revocar, la ficha `USR-` pasa a `estado: archivado` y vuelve a
  `vigente` si se crea al usuario de nuevo. La vigencia de un token va de 1 a 365 días, y una fecha de
  vencimiento pasada la rechaza el servidor (campo `vence`), no solo el panel.

## 5. API `/api/admin`

Cada ruta pasa por la misma cadena: el listener del panel (si no, 404) → el límite por dirección IP,
antes de mirar el token (`requestsPerMinutePerIp`; si no, 429 con `Retry-After`) → el token
`Authorization: Bearer` (si no, 401) → el rol `revisor` o `admin`; un `contribuidor` o un `lector`
alcanza solo su cuenta (SC-2026-033): `GET /me`, `PUT /me/contrasena`, `GET /me/kit/info`,
`GET /me/kit` y `DELETE /session`, y desde SC-2026-026 `GET /me/cuenta`, `POST /me/segundo-factor`,
`POST /me/segundo-factor/confirmar`, `POST /me/segundo-factor/codigos`, `POST /me/segundo-factor/quitar`,
`GET /me/sessions`, `POST /me/sessions/close-others`, `GET /me/propuestas` y `GET /me/devueltas`, y desde SC-2026-051
`GET /me/avisos` y `POST /me/avisos/leidos`, y desde SC-2026-053 las rutas de lectura de «Consulta»; cualquier
otra ruta le responde 403 «El panel es para revisores y
administradores: con su rol, solo su cuenta» → un contexto de solicitud, cuyo `request_id` vuelve en la cabecera
`X-Request-Id` y llega a la auditoría y al trailer `KB-Request-Id` del commit. Esa puerta solo
distingue quién entra: cada ruta administrativa (usuarios, estado y salud, sincronizar y recargar,
auditoría, restaurar, configurar los grafos) exige `admin` en el servicio, nunca solo en el
router, y responde 403 a un revisor; leer la configuración de los grafos alcanza con `revisor`, y
descargar un documento de sus proyectos, también una versión anterior, y ver sus versiones, también
(SC-2026-029: verificar un documento es leerlo). Un contribuidor no descarga. Subir un documento o una versión exige `contribuidor` en el
servicio (ADR-019), así que un revisor también puede. `GET /me` y `GET /users/:user` sobre el propio
usuario responden a cualquier rol. Antes de esa cadena, el servidor ya revisó `Host` y `Origin` (403) y leyó
el cuerpo JSON (400 si está mal formado, 413 si supera el límite). El panel no tiene un límite por
usuario: `requestsPerMinute` es del MCP y de la API de documentos (`/api/documents`, en el puerto
del MCP, con el mismo sobre, canal `api` en la auditoría; `contratos-mcp.md` §2).

Con las cuentas en la base (`auth.database`, ADR-023), el token del panel es una **sesión** `kbp_`
(30 minutos sin uso, 8 horas en total: cada pedido con `X-KB-Inactivo` menor que 60, los segundos
desde el último clic o tecla de la persona, la estira; SC-2026-016) que abre `POST /session` con
usuario y contraseña, después del límite por dirección y
antes del token; el `kb_` personal ya no abre el panel, y una sesión `kbp_` no abre `/mcp` ni
`/api/documents`. Con una contraseña temporal, la sesión solo sirve para `GET /me`,
`PUT /me/contrasena` y `DELETE /session` (si no, 403 `PASSWORD_CHANGE_REQUIRED`). Revisores y
administradores necesitan un **segundo factor** (TOTP, cualquier app de autenticación): sin él, la
sesión solo sirve para `GET /me`, configurarlo y `DELETE /session` (si no, 403
`SECOND_FACTOR_REQUIRED`); con él, `POST /session` sin `codigo` responde 401 `TOTP_REQUIRED` y se
repite con el código de la app o un código de respaldo. Ningún código vale dos veces, y uno equivocado
cuenta como intento fallido. Cinco fallos
seguidos de un nombre desde una dirección en el día lo hacen esperar ahí 1 minuto, diez 5 y veinte 15;
a los 50 desde esa dirección solo lo abre un administrador, y desde otra entra igual (SC-2026-016).
Treinta fallos de una dirección en 15 minutos la hacen esperar, pruebe el nombre que pruebe. La
respuesta es la misma exista o no la cuenta. Una operación de alto riesgo (SC-2026-016) sin una
confirmación de los últimos 5 minutos responde 403 `CONFIRMATION_REQUIRED` con `sugerencia:
confirmar`; `POST /me/confirmar` con el código la confirma para esa sesión. Con `usuarios.json`, todo
sigue con el token y no hay confirmación. Desde una dirección que no está en `admin.allowedNetworks`,
`/admin` y `/api/admin` responden 403 `FORBIDDEN_NETWORK` antes de mirar el token (SC-2026-017). Con
el panel en la red, `POST /session` de un revisor o un administrador sin segundo factor activo, desde
otra máquina, responde 403 `SECOND_FACTOR_ON_SERVER` con la contraseña correcta (y la respuesta de
siempre con una equivocada); ni la sesión para cambiar una contraseña temporal se abre.

Respuestas: `{ "ok": true, "served_commit": "…", "data": … }`. Errores:
`{ "ok": false, "error": { "code", "message", "details"?, "sugerencia"?, "request_id"? } }`: `details`
en los errores del servicio y del esquema, y `request_id` en los que ocurren después de autenticar.
Fuera de este sobre quedan el 401, en el formato de OAuth del verificador de tokens del SDK, y el
403 por `Host` u `Origin`, en el formato JSON-RPC del SDK.

| Código | HTTP |
|---|---|
| `INVALID_ARGUMENT` (también un cuerpo o una query que no cumplen el esquema, con `details.problemas` como `{ campo, mensaje }`, y un JSON mal formado) | 400 |
| `INVALID_CREDENTIALS` (usuario, contraseña o código incorrectos, o la contraseña actual al cambiarla); `TOTP_REQUIRED` (contraseña correcta: falta el código del segundo factor) | 401 |
| `FORBIDDEN`; `PASSWORD_CHANGE_REQUIRED` (sesión con contraseña temporal); `SECOND_FACTOR_REQUIRED` (revisor o administrador sin segundo factor) | 403 |
| `NOT_FOUND` (también cualquier ruta inexistente bajo `/api/`) | 404 |
| `AMBIGUOUS_ID`, `VERSION_CONFLICT`, `POSSIBLE_DUPLICATE`, `WRONG_PROJECT`; `GIT_RUNNING` y `FINDING_GONE` (las reparaciones de Salud, SC-2026-031); `NO_PUBLIC_URL` (sin `publicUrl` no hay kit ni enlace que dar); `LAST_ADMIN` (el último administrador activo de todos los proyectos, SC-2026-026); `ATTACHMENT_NOT_IN_HISTORY` (un documento vuelve a una versión solo con su archivo, tal como se registró: SC-2026-029) | 409 |
| `TOO_LARGE` (también un cuerpo mayor que `maxRequestBytes`, o que `maxDocumentBytes` en una subida) | 413 |
| `VALIDATION_FAILED`, `SECRET_DETECTED`, `SENSITIVE_CHANGE` | 422 |
| `RATE_LIMITED`; `ACCOUNT_LOCKED` (demasiados fallos del nombre o de la dirección; `details.hasta` y `details.reintentar_en_segundos`, `null` si espera a un administrador; `Retry-After`) | 429 |
| `WRITE_FAILED`; `INTERNAL` para un error inesperado | 500 |
| `NOT_CONFIGURED` (contraseñas sin las cuentas en la base) | 501 |
| `VAULT_NOT_INITIALIZED`; `BUSY` (demasiadas contraseñas en verificación a la vez; `Retry-After: 5`); `DATABASE_UNAVAILABLE` (la base de cuentas no responde, con `Retry-After: 5`, o rechaza la consulta; también al verificar la sesión; el motivo, en la consola del servidor) | 503 |

Las listas de una query van separadas por comas (`tipo=fix,modulo`); `limit` y `cursor` paginan.

| Recurso | Rutas |
|---|---|
| Sesión con contraseña (ADR-023) | `GET /session` → `{ modo: "contrasena" \| "token" }` y `POST /session` `{ usuario, contrasena, codigo? }` → 201 `{ token, vence, debe_cambiar, configurar_segundo_factor, usuario }`, las dos sin token · `DELETE /session` (cierra la de la solicitud) · `PUT /me/contrasena` `{ actual, nueva }` → la sesión nueva (cierra todas las del usuario) · segundo factor: `POST /me/segundo-factor` → `{ clave, enlace, emisor, cuenta, qr: { lado, trazo } }` (la clave para escribir en la app, el enlace `otpauth://` y ese enlace como QR: el trazo SVG de los módulos oscuros sobre un cuadro de `lado` módulos con la zona en blanco incluida; lo dibuja el servidor, sin dependencias) · `POST /me/segundo-factor/confirmar` `{ codigo }` → la sesión nueva con `codigos_respaldo` (diez, se muestran una vez) · `POST /me/segundo-factor/codigos` `{ contrasena, codigo }` → `{ codigos_respaldo }` nuevos (SC-2026-016: también el código) · `POST /me/segundo-factor/quitar` `{ contrasena, codigo }` · `POST /me/confirmar` `{ codigo }` → `{ confirmada_hasta }` (SC-2026-016: la sesión puede hacer lo de alto riesgo durante 5 minutos; un código equivocado es 401 `INVALID_CREDENTIALS` y cuenta como intento; auditoría `confirmar_sesion`) · `GET /avisos-seguridad` (administrador) → `{ avisos: [{ texto, en, por }], sin_segundo_factor: [{ usuario, rol }] }` (los avisos de los últimos 7 días, del más nuevo al más viejo; con el panel en la red, también quiénes lo necesitan y no lo tienen, SC-2026-017) · `GET /sessions/recent` (administrador) → `{ sesiones: [{ usuario, rol, direccion, desde }] }` (las sesiones del panel abiertas en las últimas 24 horas, SC-2026-017) · lo propio, para los cuatro roles (SC-2026-026): `GET /me/cuenta` (el estado de la propia cuenta, como `GET /users/:user/cuenta`) · `GET /me/sessions` → `{ sesiones: [{ direccion, abierta, vence, actual }] }` (las sesiones del panel abiertas, nunca el hash de su token; auditoría solo si falla) · `POST /me/sessions/close-others` → `{ cerradas }` (deja solo la de la solicitud; Claude Code no es una sesión del panel y sigue; auditoría `cerrar_sesiones`) · `GET /me/propuestas` → `{ total, propuestas: [{ …, estado_propuesta, fecha_revision, resolucion }] }` (las 100 últimas que hizo) · `GET /me/devueltas` → `{ devueltas: [{ id, titulo, proyecto, motivo, devuelta_por, fecha }] }` (lo que un revisor le devolvió, SC-2026-019) |
| Sesión y vault | `GET /me` · `GET /config` (límites, formatos, roles, tipos, secciones) · `GET /status` (con `problemas`, `avisos`, `tokens_por_vencer`, `archivos_sin_commit`, `personas_sin_kit` y los contadores `resueltos_sin_evidencia`, `resueltos_sin_verificar` y `cambios_estancados`) · `GET /health` (el informe de `kb validar`, guardado: con `calculado_en`, `commit` y `servidor: { problemas, avisos, vault?: { codigo, detalle, liberable } }`; SC-2026-031) · `POST /health/refresh` (lo rehace) · `GET /health/notes?ruta` (`{ ruta, contenido, error }` de una nota que no carga) · `POST /health/repairs` (uno de `{ tipo: nota_que_no_carga, ruta, contenido }`, `{ tipo: id_repetido, conserva, otra }`, `{ tipo: adjunto_sin_ficha, ruta, accion: registrar\|quitar }`, `{ tipo: documento_sin_archivo, id, accion: archivar }`, `{ tipo: documento_modificado, id, accion: aceptar\|volver }`, `{ tipo: entradas_parecidas, a, b, accion: relacionar }` (SC-2026-035: el par sigue en el informe o 409 `FINDING_GONE`), `{ tipo: vault_bloqueado }` o, desde SC-2026-044, `{ tipo: enlace_roto, id, enlace, accion: reemplazar, destino }`, `{ tipo: enlace_roto, id, enlace, accion: quitar }`, `{ tipo: campo_invalido, id, campo, valor }` (`valor`: texto, lista, número, sí o no, o `null` para quitarlo; el campo tiene que fallar las reglas y no ser `id` ni `tipo`) y `{ tipo: contenido_duplicado, a, b, accion: relacionar }` → `{ commit?, detalle }`; la nota y el vault, con la sesión confirmada; 409 `GIT_RUNNING` con un git trabajando y `FINDING_GONE` si el hallazgo ya no está; auditoría `reparar_salud` con el tipo en `counts`) · `GET /health/links?id&enlace` (SC-2026-044: `{ enlace, sugerencias: [{ id, titulo, tipo }] }`, hasta cinco destinos para un enlace roto; 409 `FINDING_GONE` si ya no está roto) · `GET /health` da `servidor.problemas` y `servidor.avisos` como `{ codigo, texto, accion? }` (`accion`: `sincronizar`, `respaldar`, `respaldo`, `certificado`, `clave_respaldo`, `auditoria`, `usuarios` o `usuario:<id>`; `GET /status` y `/healthz` siguen con sus textos y sus códigos) · `GET /health/notes?ruta` abre también una nota que carga pero no cumple las reglas en su texto · `POST /health/repairs/documents/:id/archivo` (el archivo que falta, como cuerpo: solo con la suma que registró la ficha) · `GET /status` guarda 30 segundos lo que dice `git status` · `POST /vault/sync` · `POST /vault/reload` |
| Integración y trazabilidad (SC-2026-045) | `GET /entries/:id/integration` (revisor) → `{ estado: integrada \| pendiente \| sin-rama-principal \| sin-acceso \| sin-comprobar, faltan?, equivalentes?: [{ commit, en }], motivo?, comprobada_en? }` · `POST /entries/:id/integration/check` (revisor; «Comprobar ahora» junto a la evidencia, auditoría `comprobar_integracion`) · `GET /entries/:id/timeline` (revisor) → `{ id, eventos: [{ tipo: registrada \| estado \| commits \| evidencia \| veredicto \| correccion \| decision \| integracion, en, quien?, commit?, detalle, nota? }] }`, del más viejo al más nuevo · `GET /work?proyecto&usuario` (revisor) → `{ personas: [{ usuario, nombre?, frenado, motivos, tope, devueltas, sin_evidencia, sin_integrar, esperando_qa }], tope }`, solo personas con algo abierto y cambios de los proyectos del revisor. La entrada y los resúmenes traen `integracion` cuando el cambio está verificado y declara su evidencia; `/status` suma `personas_frenadas` y `sin_integrar`. La entrada muestra «Integración» y «Trazabilidad» al revisor |
| Evidencia (SC-2026-020) | `GET /entries/:id/evidence` (revisor) → `{ estado: comprobada \| no-encontrada \| sin-acceso \| sin-comprobar, faltan?, motivo?, comprobada_en? }` · `POST /entries/:id/evidence/check` (revisor; «Comprobar ahora», auditoría `comprobar_evidencia`). La entrada, la fila de la cola y los resúmenes traen `evidencia`; `/status` suma `resueltos_fuera_de_rama`; un veredicto `verificado` sobre una `no-encontrada` responde 409 `EVIDENCE_NOT_FOUND` |
| Indicadores (SC-2026-034) | `GET /indicators?desde=&hasta=&project=` (revisor; por omisión, las últimas 8 semanas) → `{ desde, hasta, proyecto?, semanas: [{ semana, adopcion: { escribieron, leyeron, entradas_conocimiento }, curacion: { veredictos, devueltas, segundos_entre_veredictos, apurado, por_revisor? }, uso: { busquedas, lecturas, consultas_grafos, reportes, consultas_grafos_por_persona? } }], actual: { adopcion, curacion, confianza, uso, cobertura } }`: por semana, lo que pasó; en `actual`, el estado de hoy (una cola o una confianza de una semana pasada no se puede rehacer); `apurado` cuando la mediana de segundos entre veredictos de algún revisor baja de 30; lo que trae otra spec dice `{ sin_dato: true, spec }`; lo de cada persona, solo para el administrador · `GET /indicators/report?mes=AAAA-MM` (administrador) → lo mismo para las semanas del mes, con `mes` y `generado`. En `GET /entries/:id`, un revisor recibe también `lecturas`, `ultima_lectura` y `reportes`; en la cola de conocimiento, una fila reportada trae `reportada[]` |
| Servidor (SC-2026-023) | `GET /server` (administrador: `desde`, `codigo`, `pid`, `memoria_mb`, `supervisado`, `supervisor_desde?`, `reinicios[]` `{ en, causa, detalle? }` (causa: `pedido`, `caida` o `configuracion_revertida`) de los últimos 7 días, `registro[]` y `aviso?` si el supervisor no responde) · `POST /server/restart` → 202 `{ reiniciando }` · `PUT /server/secrets/:nombre` `{ valor }` (`db` o `respaldo`; nunca se leen) → `{ secreto, guardado, reiniciando }`. Las dos escrituras son de alto riesgo (403 `CONFIRMATION_REQUIRED` sin la sesión confirmada); con el servidor lanzado a mano, 409 `NOT_SUPERVISED`. Auditoría: `reiniciar_servidor`, `reemplazar_secreto` (el nombre, nunca el valor) y, al arrancar, `configuracion_revertida` |
| Configuración del servidor (SC-2026-024) | `GET /server/config` (administrador: `claves[]` `{ clave, valor, origen: archivo\|omision\|entorno, aplica: caliente\|reinicio\|instalacion, tipo, ayuda, en_uso? }` en el orden del esquema, `pendiente_de_reinicio[]`, `certificado?` y `certificado_nuevo?` `{ vence, sujeto }`, `sin_contrasena?` con las cuentas en la base, `problema?` si el archivo no pasa sus reglas) · `PUT /server/config` `{ cambios: { <clave>: <valor> \| null } }` (`null` vuelve al valor por omisión) → `{ aplicadas, pendiente_de_reinicio }` · `PUT /server/config/certificate` `{ certificado }` (el texto del `.pem`, sin la clave privada) → `{ archivo, vence, sujeto, pendiente_de_reinicio }`. El cambio se valida como el archivo entero (esquema y reglas entre claves, entre ellas el panel fuera de loopback sin TLS) antes de escribirlo; se escribe entero y se renombra sobre el anterior, que queda en `kb.config.json.anterior`. Las claves en caliente cambian el servidor que corre; las demás esperan «Reiniciar». El certificado va a un archivo nuevo al lado del actual (`certificado-vence-AAAA-MM-DD-….pem`) y `tls.certFile` lo nombra: si no arranca, el supervisor vuelve a la configuración anterior. Errores: 400 `INVALID_ARGUMENT` con `details.problemas[]` `{ campo, mensaje }` (clave desconocida, valor inválido, certificado de otra clave, vencido o con la clave privada; el archivo queda igual), 403 `FORBIDDEN` (clave de la instalación, administrador de algunos proyectos), 403 `CONFIRMATION_REQUIRED`, 409 `LOCKS_OUT_SESSION` (la dirección o las redes nuevas del panel dejarían afuera a la sesión que guarda), 501 `NOT_CONFIGURED` (certificado sin TLS). Auditoría: `cambiar_configuracion` y `cambiar_certificado` con `cambios[]` `{ clave, antes, despues }` |
| Vencimientos (SC-2026-057) | `GET /expiries?dias=90&clase&proyecto` (administrador de todo el servidor) → `{ dias, vencimientos: [{ clase: token \| certificado \| credencial_git \| revision \| documento \| fin_acceso \| prueba_respaldo, id, nombre, vence, dias, avisa, enlace, proyecto? }] }`, por fecha; `dias` de 1 a 365. No calcula nada nuevo: cada clase sale de la función que ya la calcula. `/status` suma `vencen_este_mes` (0 para quien no administra todo el servidor) |
| Respaldo (SC-2026-025) | `GET /backups` (administrador: `programacion` `{ hora, conservar }`, `destino`, `aviso_destino?` si está en un perfil de usuario con el supervisor, `clave_cargada`, `en_curso?` `{ tipo: respaldo\|prueba, desde, id? }`, `respaldos[]` (los 31 más nuevos primero) `{ id, en, origen: programado\|pedido, por, resultado: ok\|fallo, motivo?, carpeta?, tamano?, duracion_s, avisos?, prueba? { en, origen?: programado\|pedido, resultado, notas?, commits?, problemas[], hallazgos?, por } }`). La prueba mensual (SC-2026-057): el día `backup.testDay` (1 a 28, 1 por omisión; 0 o `null`, ninguna) la revisión de cada minuto prueba el último respaldo correcto, como `servidor` y con origen `programado`; un servidor apagado ese día la hace al arrancar, una vez por mes. Si la última prueba falló, Inicio lo dice como problema y los administradores de todo el servidor reciben el aviso `prueba_respaldo_fallida` · `POST /backups` → 202 `{ respaldando, desde }` (alto riesgo, con la sesión confirmada) · `POST /backups/:id/test` → 202 `{ probando, id }` · `PUT /backups/schedule` `{ hora: HH:MM\|null, conservar: 1..365 }` → como `PUT /server/config` sobre `backup.time` y `backup.keep` (administrador de todos los proyectos, con la sesión confirmada). Corre uno a la vez, en segundo plano. Errores: 409 `NO_BACKUP_KEY` (sin la clave), 409 `BACKUP_RUNNING`, 404 `NOT_FOUND` (probar un respaldo que no está o falló). Ninguna ruta descarga un respaldo ni devuelve la clave. Auditoría: `pedir_respaldo`, `pedir_prueba_respaldo`, al terminar `respaldar` y `probar_respaldo` (con `counts`), y `programar_respaldo` con `cambios[]` |
| Kit de Claude Code (SC-2026-033) | `GET /me/kit/info` (todos) → `{ version, archivo, servidor, modo }` · `GET /me/kit` (todos) → el zip `kb-kit-<versión>.zip`, armado en el momento con la carpeta `kit` del servidor y `servidor.json` (`{ url, modo, version }`), sin secretos; sin `publicUrl`, 409 `NO_PUBLIC_URL`; auditoría `descargar_kit` · `GET /kit` (administrador) → `{ version, dias_sin_actividad, usuarios: [{ usuario, kit?, ultima_actividad?, entradas_30d, servicio?, desactualizado, sin_actividad }] }` (las cuentas activas; `entradas_30d` cuenta el conocimiento que escribió en 30 días) |
| Auditoría | `GET /audit/verify` → `{ ok, records, brokenAt?, motivo?, saltadas, con_clave_desde?, anclas }` · `GET /audit/months` · `GET /audit/operations` (SC-2026-032) → `{ operaciones[], canales[] }` `{ nombre, etiqueta }` · `GET /audit/events?month=AAAA-MM&user&tool&result&client&request_id&entrada&direccion&desde=AAAA-MM-DD&hasta=AAAA-MM-DD&limit&cursor` (sin `month`, busca la `request_id`, la entrada o los días en todos los meses que pueden tenerlos y trae `meses`, los meses donde están; sin ninguno, 400; los días son los locales del servidor, los dos incluidos; la dirección `::ffff:10.0.0.5` es la misma que `10.0.0.5`) · `GET /audit/export?…&formato=jsonl\|csv` (lo mismo sin páginas, como adjunto, de la línea más antigua a la más nueva: `application/x-ndjson` por omisión, o `text/csv` con BOM, una fila de títulos y una por registro, con el nombre legible de la operación y las celdas que una planilla correría como fórmula empezadas con un apóstrofo; el nombre es `auditoria-AAAA-MM`, `auditoria-AAAA-MM-filtrada`, `auditoria-<referencia>`, `auditoria-<ID>` o `auditoria-<desde>-a-<hasta>`; cada exportación queda en la auditoría como `exportar_auditoria`) |
| Consulta (SC-2026-053) | lector y contribuidor alcanzan, además de su cuenta, `GET /entries/search`, `GET /entries/:id`, `GET /entries/:id/history`, `GET /entries/:id/verificada` → `{ id, verificada, commit?, actual?, fecha_verificacion?, verificado_por?, sin_cambios?, diff? }`, `POST /entries/:id/report` `{ resultado: util | incorrecta | desactualizada, nota? }` (= `report_entry`), `GET /projects`, `GET /projects/opciones` (el selector de proyecto de Consulta, SC-2026-054), `GET /config`, `GET /documents/:id` y `GET /documents/:id/archivo` (`READER_ROUTES` en `src/http/auth.ts`); el servicio da solo lo de sus proyectos |
| Colas (SC-2026-052) | `GET /me/dia` (todos los roles) → `{ hoy, asignado: [{ id, titulo, tipo, proyecto, vence_el, vencido, asignado_por, motivo? }], devueltas, propuestas }` · `GET /queue/assignees?project=&para=revision|autor` (revisor) → `[{ user, name }]` · `POST /queue/assign` `{ ids, a, motivo }` (revisor; auditoría `reasignar` con el asignado antes y después) · `PUT /users/:user/ausencia` `{ hasta? }` (el administrador o el propio revisor) · `GET /health/evolucion?semanas=8` (administrador de todo) → `{ semanas: [{ semana, desde, estancados, sin_evidencia, vencidos }] }` · las filas de `/verification/queue` y de `/proposals` pendientes traen `asignado`, `vence_el` y `vencido` |
| Avisos (SC-2026-051) | `GET /me/avisos?no_leidos=true` → `{ no_leidos, avisos: [{ id, tipo, texto, entrada?, propuesta?, de, en, leido_en? }] }`, los propios y del más nuevo al más viejo · `POST /me/avisos/leidos` `{ ids? , todos? }` → `{ marcados }` (los de otra persona no se tocan) · `POST /entries/:id/pregunta` `{ texto }` (10 a 1000 caracteres) → 201 `{ id, para }`, un aviso al autor; la auditoría `preguntar_al_autor` nombra la entrada, nunca el texto |
| Usuarios | `GET /users` · `POST /users` → 201 `{ usuario, token?, enlace?, vence? }` (SC-2026-026: `servicio: true` crea una cuenta de servicio, hasta contribuidor, con `dias` obligatorio y solo token; `entrega: enlace \| token \| enlace_y_token` dice cómo entra una persona, por omisión `token`; con enlace, el de primer ingreso, de un solo uso y por 24 horas como el de restablecer, y sin la base 501 `NOT_CONFIGURED` o sin `publicUrl` 409 `NO_PUBLIC_URL`, en los dos casos antes de crear nada; la auditoría `crear_usuario` lleva `counts: { servicio, enlace, token }`) · `GET /users/:user` · `PATCH /users/:user` (`nombre`, `email`, `rol`, `proyectos`, `vence`, `datos`) · desde SC-2026-049, `POST` y `PATCH` llevan `datos: { cargo?, area?, telefono?, responsable?, vinculo?, fin_acceso? }` (vacío o `null` quita un campo; un área fuera de `areas` es 400 con la lista) y `POST` además `solicitud`, que va a la auditoría del alta; teléfono, cargo y área llegan solo a un administrador; con `fin_acceso`, el token no vence después de ese día y un `vence` posterior es 400 · `POST /users/:user/renew` `{ dias }` → `{ usuario, token }` · `DELETE /users/:user` (revoca; la ficha `USR-` queda archivada; desde SC-2026-055, si la persona tiene algo a cargo responde 400 y hay que usar el revocar con destino) · `POST /users/:user/revoke` `{ destinos: { cambios?, proyectos_y_modulos?, asignaciones? } }` (SC-2026-055: un destino por cada grupo con algo a cargo, un usuario activo que pueda recibir cada cosa (de su proyecto; una asignación de verificación o de propuesta, un revisor del proyecto que no la escribió ni la pidió) o `null` para dejarlo sin responsable (un fix o una funcionalidad queda con `responsable: desconocido`, que el esquema admite); sin uno, o con uno que no puede recibir algo, 400 con `details.problemas` y nada cambia; un administrador limitado no revoca a quien tiene a cargo algo de otros proyectos (403) ni ve esas entradas en `a-cargo` (`fuera_de_su_alcance` las cuenta); una nota que no cumple las reglas por algo propio no frena la revocación: queda como estaba y la respuesta la nombra en `sin_reasignar`; el token se corta apenas se confirma el commit; en la CLI, `kb usuarios revocar <usuario> --a <usuario>` o `--sin-responsable`; con todos, las fichas cambian `responsable` y `responsables` en el mismo commit que archiva la ficha `USR-`, con el trailer `KB-Pedido-por`, las asignaciones pasan al destino con su mismo plazo, y la auditoría `revocar_usuario` guarda cada destino; las propuestas de la persona siguen esperando con su autor) · `GET /users/:user/a-cargo` (administrador que la gestiona → `{ cambios, proyectos_y_modulos, asignaciones }`, cada uno `[{ id, titulo }]`: los fix, funcionalidades y opciones nuevas abiertos de los que es `responsable`, los proyectos y módulos de los que está entre los `responsables`, y lo asignado en las colas) · `GET /users?por_revisar=true` (revisor o administrador: los accesos cuya revisión venció que le toca revisar, `[{ user, name, role, projects, vence_el, dias_vencida, revisado_en?, revisado_por? }]`) · `POST /users/:user/revision` `{ decision: sigue | cambiar | revocar, rol?, proyectos?, destinos? }` (lo revisa quien responde por ese acceso o un administrador que gestiona sus proyectos, nunca el propio: si no, o si la cuenta no existe, 403; `sigue` puede llevar el `rol` y los `proyectos` que se vieron, y si cambiaron entretanto responde 409 `VERSION_CONFLICT`; `cambiar` es la edición de siempre y `revocar` el revocar con destino, los dos del administrador; auditoría `revisar_acceso`; `GET /users/:user` trae `revision` `{ revisado_en?, revisado_por?, vence_el, vencida, dias_vencida }` para el administrador) · con las cuentas en la base: `GET /users/:user/cuenta` → `{ usuario, contrasena: ninguna \| temporal \| propia, fallos, bloqueo?, segundo_factor: ninguno \| pendiente \| activo, segundo_factor_obligatorio, codigos_respaldo? }` (la propia o, para el administrador, cualquiera) · `POST /users/:user/contrasena` → `{ usuario, contrasena }` (temporal, se muestra una vez; cierra las sesiones del usuario y lo desbloquea) · `POST /users/:user/restablecer` `{ segundo_factor? }` → 201 `{ usuario, enlace, vence, reinicia_segundo_factor }` (solo el administrador y con `publicUrl`: el enlace a `/cuenta/restablecer` para que el usuario elija su contraseña; sirve una vez y por 24 horas, se muestra una vez y uno nuevo anula los anteriores sin usar; con `segundo_factor`, usarlo también quita el factor) · `POST /users/:user/desbloquear` · `DELETE /users/:user/segundo-factor` (teléfono perdido: sin código, cierra sus sesiones; sobre el propio, 400 que manda a «Mi cuenta», sin contar un intento fallido, SC-2026-026) · el último administrador activo de todos los proyectos no pierde el rol, todos los proyectos ni el acceso por el panel o la API: 409 `LAST_ADMIN` (la consola sigue siendo la salida); un administrador limitado no revoca a quien está fuera de sus proyectos · sin `publicUrl`, `restablecer` responde 409 `NO_PUBLIC_URL` · clientes OAuth (SC-2026-026, administrador): `GET /oauth/clients` → `[{ client_id, nombre, origen, registrado, ultimo_uso, vueltas }]` · `POST /oauth/clients` `{ nombre, puerto }` → 201 `{ client_id, nombre, vuelta, comando }` · `DELETE /oauth/clients/:id` (corta ya todos sus tokens); registrar y quitar piden la sesión confirmada; auditoría `registrar_cliente` y `quitar_cliente` |
| Proyectos y módulos | `GET /projects?q&tab&familia&area&criticidad&limit&cursor` (SC-2026-054: de a 50 por omisión, hasta 200; `q` busca en el código, el nombre y la familia sin mayúsculas ni tildes; `tab`: `todos`, `pendientes` o `al-dia`; responde `{ total, proyectos, next_cursor?, totales: { proyectos, modulos, documentos, pendientes }, pestanas: { todos, pendientes, al-dia }, familias }`, con los conteos solo de los proyectos de la página y los totales de todos los que el usuario ve) · `GET /projects/opciones?q&codigo&limit` (para elegir un proyecto: `{ total, opciones: [{ codigo, nombre }] }`, sin conteos, 20 por omisión y hasta 50; `codigo` admite hasta 50 códigos separados por comas y trae esos, si el usuario los ve) · `POST /projects` → 201 · `GET /projects/:codigo` · `GET /projects/:codigo/modules` · `POST /projects/:codigo/modules` (`codigo`, `titulo`, `descripcion`) → 201 · `GET /projects/:codigo/history?since&autor&limit` (los commits de la carpeta del proyecto, sin diff) · `GET /projects/:codigo/database` (revisor; `{ proyecto, esquema, generado_en, tablas, con_descripcion, nombradas }`, con `tablas: 0` sin mapa; SC-2026-030) · `GET /projects/:codigo/database/tables?q&prefijo&sin_descripcion&limit&cursor` (revisor; `{ total, prefijos: [{ prefijo, tablas }], tablas: [{ id, nombre, clase, prefijo, columnas, descripcion, nombrada_por }], next_cursor? }`, primero las más nombradas por entradas) · `POST /projects/:codigo/database/import?simular&reemplazar_esquema` (administrador; el cuerpo es el archivo de `kb bd extraer`, como un documento; responde lo que `kb bd importar` dice, más `descripciones_conservadas`; sin `simular`, alto riesgo con la sesión confirmada; un archivo que no es un modelo, 400; auditoría `importar_bd`) |
| Grafos de código (SC-2026-002) | `GET /graphs/config` (revisor o más) → `{ version, constructor, perfiles, proyectos: { <código>: { repos: [{ repositorio, configurado, activo, rama?, perfil?, excluir?, rama_efectiva, perfil_sugerido? }], contratos?, revision? } }, huerfanos: [{ proyecto, repositorio, … }] }` (cada repositorio de la ficha; uno sin configurar queda inactivo, con el perfil que sugiere su nombre; `rama_efectiva` es la propia, si no la `rama_principal` del módulo o del proyecto, o `null`; `huerfanos`, los configurados que la ficha ya no lista, que no se borran solos) · `PUT /graphs/config/proyectos/:codigo` `{ repos: { <url>: { activo, rama?, perfil, excluir? } }, contratos?, revision? }` (`revision` (SC-2026-013): `{ modo: periodica | a_pedido, minutos? }`, cuándo el constructor mira los repositorios del proyecto: cada `minutos` (sin ellos, los del constructor) o solo cuando se pide desde el panel; sin ella en el cuerpo, se conserva la que tenía; `contratos`: las reglas de SC-2026-003, `{ servicios?, variables?, consumidores?, anclas?, gateway?, proxy? }`, cada una con su valor por omisión; una ruta con `..` o fuera del repositorio, o un patrón sin el grupo `servicio`, es 400; reemplaza la del proyecto; cada repositorio, de la ficha, nombrado en cualquier forma que git lo escriba y guardado con la dirección de la ficha: si no, 404 `NOT_FOUND` o 409 `WRONG_PROJECT`, y 400 si además no tiene la forma `https://<servidor>/<ruta>` (SC-2026-015); sin repositorios ni contratos, el proyecto sale del archivo) · `PUT /graphs/config/constructor` `{ intervaloMinutos?, paralelo?, pesados?, umbralPesadoMinutos?, ventana?: { desde, hasta }, registros?, reconstruirCadaDias?, horaReconstruccion? }` (cambia solo los dados; `pesados` (1 a 16, el constructor usa a lo sumo `paralelo`), `umbralPesadoMinutos` (1 a 600) y `ventana` (dos horas `HH:MM`; puede pasar la medianoche; la misma hora dos veces es cualquier hora) son de SC-2026-013; `encendido` solo cambia con el botón, y `espejos` y `graphify` los fija la instalación en `grafos/config.json` (SC-2026-015): con cualquiera de los tres, 400). Las dos escrituras, solo el administrador, y cada una queda en la auditoría como `configurar_grafos` · `POST /graphs/rebuild` `{ project, repositorio?, modo? }` → 201 `{ pedido, proyecto, repos, modo }` (SC-2026-004, SC-2026-013, solo el administrador: un repositorio activo por su URL o su nombre o, sin él, todos los activos del proyecto; `modo: reconstruir` (el de siempre, por omisión) lo construye de cero, `modo: actualizar` pregunta a GitLab en ese minuto y construye solo lo que cambió; un pedido igual o más débil que el que espera deja el que espera, uno de cero reemplaza a una actualización; el constructor lo recibe en su plan en menos de un minuto, lo pone primero en su cola y lo atiende una vez; 404 si no está activo; en la auditoría, `reconstruir_grafos`). `GET /graphs/config` trae también `contenido_perfiles` (las líneas que deja fuera cada perfil). Para las pantallas (SC-2026-006): `GET /graphs` (revisor o más) → `{ dias_aviso, grafos: [{ proyecto, repo, repositorio, rama, activo, estado, grafo?: { commit, fecha_commit?, enviado_en, dias_sin_enviar, nodos, aristas, graphify? }, ultimo_trabajo?, pedido?, en_curso?, ultima_construccion_ms? }], resumen: { grafos, mas_viejo?, construyendo, en_cola, fallidos, sin_enviar } }` (cada grafo de los proyectos que ve y cada repositorio activo todavía sin grafo, sin `grafo`; `activo`: la rama que construye el constructor, o los contratos; `en_curso` (SC-2026-013): qué hace el constructor con él según su último informe, `{ desde, fase: revisar | construir, carril?, de_cero?, estimado_ms? }`; `ultima_construccion_ms`, cuánto tardó su última construcción; `estado`, el primero que corresponde: `construyendo` (el constructor informa que lo construye), `en_cola` (un pedido del panel que espera, o su construcción esperando un lugar para pesados), `fallido` (su último trabajo terminó en error), `sin_enviar` (sin grafo, o sin envío en más de `graphs.staleAfterDays`), `construido`) · `GET /graphs/builder` (revisor o más) → `{ latido?, esperado, sin_latido, minutos_sin_latido, graphify?, gitlab?: { estado: ok \| falla, en }, espejos_bytes?, disco_libre_bytes?, constructor, cola[], en_curso[], en_espera[], trabajos[] (del más nuevo al más viejo), webhook: { activo: false } }` (`cola`, los pedidos del panel; `en_curso` y `en_espera` (SC-2026-013), lo que el constructor construye o revisa y lo que espera en su cola con su `motivo`: `pedido`, `cambio`, `revision` o `programada`; `sin_latido` solo si hay repositorios activos y no informa en 3 minutos) · `GET /graphs/builder/process` (revisor o más) → `{ estado: encendido | detenido | reiniciando | fallo, pid?, desde?, intento?, proximo_intento?, mensaje?, espejos, graphify: { programa, version? }, registro[] }` (SC-2026-010: el constructor que corre el servidor como proceso hijo; `registro`, sus últimas 200 líneas, también en `<configDir>/grafos/constructor.log`) · `POST /graphs/builder/process` `{ accion: encender | detener | reiniciar }` (solo el administrador; responde lo mismo que el `GET`; `encendido` queda en `config.json` y el servidor lo arranca solo al levantarse; con la carpeta de espejos tomada por otro constructor, 409 `BUILDER_LOCKED` y no queda encendido; en la auditoría, `encender_constructor`, `detener_constructor` o `reiniciar_constructor`) · `GET /graphs/credentials` (solo el administrador; SC-2026-011) → `{ modo: panel | cuenta, credenciales: [{ id, alcance, usuario, nota?, vence_en?, dias_para_vencer?, cargada_por, cargada_en, repos[], gitlab?: { estado: aceptada | rechazada | sin_respuesta, en } }], sin_credencial[], sugeridos[] }` (nunca el token; `repos`, los repositorios que el constructor trae con ella, el alcance más largo gana; `sin_credencial`, los que ninguna cubre; `sugeridos`, los grupos que los cubrirían; `modo: cuenta`, sin credenciales: el constructor usa la cuenta del servidor) · `POST /graphs/credentials` `{ alcance, token, usuario?, nota?, vence_en? }` → 201 con la credencial sin el token (alcance `https://<servidor>/<grupo>/`, sin usuario, consulta ni fragmento; token sin espacios, hasta 500; usuario por omisión `oauth2`, sin dos puntos; un alcance repetido es 409 `POSSIBLE_DUPLICATE`; en la auditoría, `cargar_credencial_gitlab` con el alcance) · `PUT /graphs/credentials/:id` `{ token?, usuario?, nota?, vence_en? }` (`null` o vacío quita la nota, `null` el vencimiento; `reemplazar_credencial_gitlab`) · `DELETE /graphs/credentials/:id` (`quitar_credencial_gitlab`). Cada cambio llega enseguida al constructor que corre el servidor, que la prueba con GitLab en su próximo minuto. `GET /graphs/builder` suma `credenciales: { cargadas, rechazadas, por_vencer }` (solo cuentas, para Inicio) · `DELETE /graphs?project&repositorio&rama` (solo el administrador: el repositorio por su URL o su nombre, `_contratos` para la capa; en la auditoría, `borrar_grafo`) · `POST /graphs/contracts/preview` `{ project, reglas? }` (solo el administrador) → `{ proyecto, reglas, predeterminadas, borrador, fuentes_cambian[], fuentes_en?, ultimo?, vista? }`: con las fuentes que el constructor informó y los grafos de la rama de cada repositorio activo, la capa que armarían las reglas dadas (sin ellas, las guardadas), sin guardar nada; `vista` es su informe más `sin_declarar` (`repo`, `variable`, `archivo`, `linea`) y `repos`; `fuentes_cambian` nombra los grupos (`variables`, `consumidores`, `gateway`, `proxy`) cuyo cambio solo responde el próximo ciclo del constructor; sin fuentes todavía, sin `vista` ni `ultimo` · El asistente (SC-2026-014, solo el administrador): `GET /graphs/wizard/:codigo` → `{ proyecto, paso, constructor: { encendido, corre }, ventana, credenciales, repos: [{ repositorio, nombre, configurado, activo, rama?, rama_efectiva, perfil, excluir?, credencial, grafo?: { rama, commit, nodos } }], revision?, contratos?, tope_bytes }` (`paso`, el último que guardó, 1 sin ninguno; `credencial`, el alcance que cubre al repositorio, o `null`) · `POST /graphs/wizard/:codigo/repos/test` `{ repositorios[] }` → `{ proyecto, resultados: [{ repositorio, nuevo, estado: responde \| sin_rama \| sin_credencial \| rechazada \| sin_respuesta, rama?, commit?, mensaje? }] }` (en su rama, o en la por omisión si es nuevo) · `GET /graphs/wizard/:codigo/branches?repositorio` → `{ repositorio, ramas[], por_omision, sugerida }` (`sugerida`: `development` si existe, si no la por omisión) · `POST /graphs/wizard/:codigo/preview` `{ repositorio, rama, perfil, excluir? }` → `{ repositorio, perfil, lineas_perfil, rama, commit, archivos, codigo, entran, salen, carpetas: [{ ruta, entran, salen, ejemplos: { entran[], salen[] } }], perfil_detectado, ignore_propio?, terceros: [{ patron, archivos }], bytes_estimados, tope_bytes }` (cuenta los archivos de la rama con el mismo `git check-ignore` del constructor, sin construir nada). Las tres le preguntan al constructor que corre el servidor, por su canal: apagado, 503 `BUILDER_OFF`; si su respuesta falla, 502 `BUILDER_ERROR`; una dirección nueva vale si tiene la forma `https://<servidor>/<ruta>` (SC-2026-015) y no es de otro proyecto (409 `POSSIBLE_DUPLICATE`) · `PUT /graphs/wizard/:codigo` `{ paso, nuevos?, repos?, revision?, contratos?, construir?: ahora \| esta_noche }` (los `nuevos` entran a la ficha como en su editor, `update_entry`; `repos`, `revision` y `contratos` se escriben en una sola operación, `configurar_grafos`, sin `repos` se conservan los que había; `construir` pide `actualizar` para todo el proyecto, con `esta_noche` para la ventana; el paso queda en `<configDir>/grafos/asistente.json`) · los contratos a mano, en las reglas: `contratos.manuales: [{ desde: { repo, nodo }, hacia: { repo, nodo }, relacion: HTTP_CALL \| EVENT \| QUEUE \| SHARED_DB, nota? }]` (hasta 200; un extremo que no es un nodo del grafo de su repositorio es 400 `INVALID_ARGUMENT` con los `parecidos`; unas reglas que llegan sin `manuales`, como las de la pestaña Contratos, los conservan, y una lista vacía los quita) · `GET /graphs/nodes?project&repo&q&limit` → `{ nodos: [{ id, label, archivo, linea? }] }` (para elegir los extremos; un repositorio sin grafo, 404) · `POST /graphs/query` `{ project, query, repositorio?, budget? }` y `POST /graphs/path` `{ project, source, target, repositorio? }` → `{ texto, … }` (lo mismo que `graph_query` y `graph_path` de kb-grafos, para probar desde el panel) · `POST /graphs/rebuild` acepta `ventana: true` (SC-2026-014): el pedido espera la ventana del constructor; uno para ahora reemplaza al de esta noche, y uno para esta noche nunca reemplaza al de ahora |
| Documentos | `GET /documents?project&modulo&q&orden&limit&cursor` (`q`: todas las palabras, en el título, el nombre del archivo o el resumen; `orden`: `reciente`, el de siempre, o `antiguo`; SC-2026-029) · `POST /documents?project&fileName&modulo&titulo&resumen&version&fecha_documento` → 201 · `POST /documents/:id/versions?fileName&version&notas` · `GET /documents/:id` · `GET /documents/:id/versions` (revisor; `{ versiones: [{ commit, fecha, por, version, archivo, tamano_bytes, sha256, nota? }] }`, la más nueva primero: cada commit en que cambió el archivo, leído de los últimos 100 de la ficha) · `GET /documents/:id/archivo?commit` (revisor de su proyecto; descarga como adjunto, sin `commit` la vigente y con él la de esa versión; `X-Kb-Integro: true` si el sha256 coincide con la ficha de esa versión; la auditoría guarda el `commit` pedido) |
| Entradas | `GET /entries?project&tipo&excluir_tipo&modulo&estado&verificacion&actualizado_desde&tags&orden&solo_verificadas&limit&cursor` (`excluir_tipo` deja afuera esos tipos, también en la búsqueda: el panel manda `excluir_tipo=tabla` cuando no se elige un tipo, SC-2026-030; `orden`: `actualizado`, `creado` o `titulo`; `verificacion=pendiente` es la selección de la cola: tipos verificables, activas, más lo reportado; SC-2026-027) · `GET /entries/deleted?project&limit&cursor` (revisor; `{ results: [{ id, titulo, tipo, proyecto, eliminada_por, eliminada_en, commit, propuesta?, motivo? }], next_cursor? }`, en páginas de commits que eliminaron entradas) · `GET /projects/:codigo/modules/:id/options` (`{ results: [{ id, titulo, estado, verificacion, nombrada_por }] }`) · `GET /entries/search?q&…&verificacion&actualizado_desde&autor&solo_verificadas` (desde SC-2026-054, la verificación, la fecha y el autor —quien la escribió primero— filtran lo encontrado antes de ordenarlo por relevancia) · `POST /entries` → 201 (el cuerpo de `create_entry`, sin `repositorio`; con parecidas que la frenan, 409 `POSSIBLE_DUPLICATE` con `details.similar` y, para crearla igual, `allow_similar: { relacionada_con }` o `{ distinta_porque }`: SC-2026-035; `estado` es opcional y, en un tipo sin estado, 400) · `GET /entries/:id?section` (el cuerpo llega entero hasta 1.000.000 de caracteres; `truncated` solo es `true` por encima de ese tope, mientras `get_entry` por MCP sigue cortando en 60.000: SC-2026-028) · `PATCH /entries/:id` `{ expected_version, operaciones[], motivo? }` · `GET /entries/:id/related?depth&solo_verificadas` · las listas traen `confianza`, `motivo_devolucion` y `aviso` como `search_knowledge`, `list_entries` y `get_related`; `solo_verificadas=true` deja lo verificado, y un valor que no se lee como sí o no (`quizas`) responde 400 (SC-2026-021) · `GET /entries/:id/history?since&autor&limit&cursor&from&to` y `GET /projects/:codigo/history?…&cursor` (con `next_cursor` mientras haya commits más antiguos) · `GET /entries/:id` de un proyecto o un módulo trae `contiene` (cuántas entradas tiene); proponer o aprobar su eliminación con algo adentro responde 409 `NOT_EMPTY` · `POST /entries/:id/restore` `{ commit, expected_version, motivo }` (en un documento, la ficha y el archivo de ese commit en uno solo; si el archivo no está en el historial o su suma no es la de esa ficha, 409 `ATTACHMENT_NOT_IN_HISTORY` y nada cambia: SC-2026-029) · `POST /entries/:id/validate` |
| Cola de verificación (SC-2026-018) | `GET /verification/queue?clase=conocimiento|catalogo&project&modulo&autor&tipo&estado&espera_min&limit&cursor` → `{ total, results: [{ id, titulo, tipo, proyecto, modulo?, autor, estado, creado, dias_en_espera, version }], por_clase: { conocimiento, catalogo } }`, de la más antigua a la más nueva · `GET /verification/groups?project` → `{ grupos: [{ grupo, proyecto, modulo?, autor, dia, total, muestra: [{ id, titulo }] }], por_clase }` (solo catálogo) · `GET /verification/review?project&limit&cursor` → `{ total, results: [{ id, titulo, tipo, proyecto, modulo?, verificado_por?, fecha_verificacion, revisar_en, version }], por_clase }`: el conocimiento verificado que vence, del que venció primero (SC-2026-035; `por_clase` suma `revision` en las tres respuestas) · `POST /verification/groups/accept` `{ grupo, vistas }` → `{ verificadas, omitidas: [{ id, motivo }], commit }`, un commit con `verificacion_grupo: true`; 400 `INCOMPLETE_SAMPLE` sin toda la muestra en `vistas`, 409 `VERSION_CONFLICT` si el grupo cambió desde que se leyó; auditoría `aceptar_grupo` con la muestra y los totales. Revisor |
| Veredicto (SC-2026-019) | `PATCH /entries/:id` `{ expected_version, operaciones: [{ op: "set_verdict", veredicto: "verificado"|"devuelta"|"no-verificable", nota }] }`, solo, sin otras operaciones: guarda `verificacion`, `verificado_por`, `fecha_verificacion` y `nota_verificacion` (de 20 a 2000 caracteres) sin tocar `actualizado_por`; 403 `OWN_ENTRY` si quien da «verificado» escribió la entrada o la editó por última vez; un veredicto no es un cambio sensible; `set_field verificacion` responde 400; auditoría `verificar_entrada` con el veredicto, sin la nota. Una entrada `devuelta` vuelve a `pendiente` cuando se edita su contenido. Revisor, en persona |
| Propuestas | `GET /proposals?estado&project&entrada&limit&cursor` (cada una con `verificacion_entrada`) · `POST /proposals` → 201 (el cuerpo de `propose_change`, sin `repositorio`; la propuesta de una persona queda con `origen: humano`) · `GET /proposals/:id` (entera hasta 1.000.000 de caracteres, como una entrada: SC-2026-028; pendiente y sobre una entrada: `vigencia` `{ al_dia, version_actual, diferencia? }`) · `POST /proposals/:id/review` (en un cambio delicado, SC-2026-063: la primera aprobación responde `{ estado: pendiente, aprobaciones: 1, falta: 1 }` y escribe en la propuesta `aprobaciones: [{ por, fecha, huella }]`; la segunda, de otra persona que no la hizo ni la aprobó (si no, 403), aplica y pide la sesión confirmada (403 `CONFIRMATION_REQUIRED`); `GET /proposals[/:id]` suma `delicada` y `aprobaciones`; actualizar la propuesta descarta las aprobaciones) `{ decision, comentario }` (409 `VERSION_CONFLICT` con `diferencia` si el contenido de la entrada cambió) · `POST /proposals/:id/refresh` (un revisor o su autor: la rehace sobre la versión actual; `sin_cambios` si ya estaba al día) |

En una subida, el archivo viaja como cuerpo crudo (`Content-Type: application/octet-stream`) y el resto
de los datos en la query; el límite de esa ruta es `maxDocumentBytes`, y el del resto de la API,
`maxRequestBytes`.

## 6. Seguridad

- **Exposición**: apagado por defecto; encendido, un listener propio en loopback, y por el puerto del
  MCP las rutas del panel responden 404. Fuera de loopback exige TLS (`kb serve` no arranca sin él).
- **Identidad**: el token de un administrador o de un revisor activo, con el mismo verificador del
  MCP; lo administrativo lo exige el servicio (§5). Con las cuentas en la base, solo una sesión
  abierta con contraseña (scrypt, bloqueo progresivo, la misma respuesta exista o no la cuenta): un
  token de agente o de script ya no entra al panel (E3 en `seguridad.md`). Sin cookies, y por eso sin CSRF; sin CORS. El
  actor del panel es una persona (`client: panel`, `agent: false`).
- **Navegador**: la validación de `Host` y de `Origin` del servidor vale también para el panel.
- **Cabeceras de `/admin/*`**: `Content-Security-Policy: default-src 'none'; script-src 'self'
  'sha256-<hash del import map>'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self';
  base-uri 'none'; form-action 'self'; frame-ancestors 'none'` (la página lleva el hash; los demás
  archivos, la misma política sin él), `X-Frame-Options: DENY` y `Cache-Control: no-cache`. Las
  respuestas llevan `X-Content-Type-Options: nosniff` y `Referrer-Policy: no-referrer`, y las de la
  API, `Cache-Control: no-store`, salvo los rechazos por `Host` u `Origin` y los errores al leer el
  cuerpo, que se responden antes.
- **Contenido de las notas**: el panel lo muestra como texto (Preact lo escapa); nunca lo inserta
  como HTML. Un documento se descarga como adjunto.
- **Token de otro usuario, nuevo o renovado**: vive solo en el estado de la pantalla que lo muestra,
  nunca en el almacenamiento del navegador ni en la auditoría. El token propio renovado pasa a ser
  el de la sesión y queda en el `sessionStorage` de la pestaña.
- **Archivos servidos**: `web/` sin archivos ocultos, más Preact y htm desde `node_modules`, y nada
  fuera de esas carpetas. La fuente (Plus Jakarta Sans) también es un archivo de `web/fonts/`: el
  panel no hace pedidos a otros sitios.

## 7. Código y pruebas

| Dónde | Qué |
|---|---|
| `src/http/app.ts` | La aplicación HTTP: `/healthz`, `/mcp` y, si el panel está encendido, `/api/admin` y `/admin`; el listener propio del panel y las direcciones que anuncia `kb serve` |
| `src/http/auth.ts`, `middleware.ts`, `errors.ts` | Token y actor por canal, revisores y administradores en el panel y los demás solo en su cuenta (`requirePanelAccess`); límites, cabeceras, listener del panel y contexto de solicitud; errores de la API con su estado HTTP |
| `src/http/admin/` | `router.ts` (una ruta por caso de uso), `schemas.ts` (zod de cuerpos y queries) y `static.ts` (páginas, CSP y Preact y htm desde `node_modules`) |
| `web/` | El frontend. `npm run build:web` escribe `dist/` (SC-2026-042, paso G), que se guarda en el repositorio (el servidor no compila nada): la hoja compilada con Tailwind, el panel junto con Preact y htm en un solo archivo minificado con esbuild, `theme.js` minificado y `index.html`, la página que sirve el servidor; cada archivo lleva en el nombre la huella de su contenido (`app-2af2c54d78.js`) y el navegador lo guarda un año sin preguntar, mientras `index.html` pregunta siempre. Las fuentes: `index.html` con el import map (la página si falta el build), `app.js` (sesión y marco), `routes.js` (la tabla de rutas con el rol de cada una, que también arma el menú del rol y dice dónde empieza su sesión), `core/` (`html.js` es el único que importa Preact y htm; `api.js`, `router.js`, `errors.js`, `roles.js` (los roles en el orden del servidor), `session.js` (el fin de la sesión por un 401 y el aviso del vencimiento del propio token) y las reglas de cada tema), `hooks/` (`useDraft` conserva lo escrito en un formulario si la sesión termina), `components/` (átomos, moléculas, organismos y plantillas: reciben datos por props y no llaman a la API), `pages/` (los contenedores: con `app.js`, lo único que pide datos o cambios a la API, con `core/api.js` o con los hooks `useApi`, `useUpload` y `useSession`), `styles/` (`tokens.css` lleva los colores, la tipografía y los espacios del sistema de diseño de Viamatica; `panel.css` los hace el tema de Tailwind; `base.css`, la fuente y lo que va sobre Preflight) y `fonts/` (Plus Jakarta Sans, con su licencia OFL) |

- El frontend se escribe en JavaScript con `// @ts-check` y JSDoc; `npm run typecheck` lo revisa con
  `tsconfig.web.json`.
- `kb serve` sirve `web/` tal cual: un cambio en `web/` se ve al recargar la página, pero uno en
  `src/` exige reiniciar `kb serve`.
- Pruebas: `test/panel.test.ts` (7: listener propio, acceso para administradores y revisores con 403
  a los demás roles y a las rutas del administrador, TLS fuera de loopback, los nombres con que se
  abre, también con `allowedOrigins` configurado y en `::1`, y las direcciones anunciadas);
  `test/admin-api.test.ts` (13: cada grupo de rutas, la auditoría con `client: panel` y el mismo
  `request_id` de la respuesta, la búsqueda de una referencia sin mes y la exportación JSONL, `POST /entries` con estado, subida cruda, 409, 413, 429, 404 en JSON, el revisor que revisa y
  verifica pero no administra, y las páginas con su CSP); `test/graph-panel.test.ts` (8: los grafos con su
  estado, el pedido en cola y construyéndose, el constructor con su latido y GitLab, la vista previa de los
  contratos, qué reglas esperan al constructor y las rutas por HTTP con sus roles); `test/web.test.ts` (55: los módulos de
  `web/` cargados en Node, las rutas y el menú por rol con sus grupos, el buscador y los contadores
  del marco, las migas, los estados con punto y texto, las cuentas, pestañas y filtro de Proyectos,
  las reglas de los formularios, que la API
  acepte lo que el panel envía, el fin de la sesión por un 401 con sus borradores y el aviso del
  vencimiento del propio token, las propuestas desde una entrada, el reemplazo de secciones igual
  que el servidor y las entradas nuevas de cada tipo, también la propuesta de una sensible; de los grafos,
  cada estado con su palabra y su tono, cuándo se refresca sola la página, las fichas de Inicio, lo que
  envían los formularios de repositorios y de reglas, y que el revisor no tenga botones en Grafos; del
  asistente, qué no deja pasar en cada paso, cuándo aparece el paso de contratos y que la API acepte lo
  que envía);
  `test/web-tokens.test.ts` (3: con los colores de `styles/tokens.css`, cada texto que el panel muestra llega a 4,5:1
  sobre su fondo y cada borde de control a 3:1, en las tres paletas, en claro y en oscuro; el oscuro y las paletas
  solo cambian colores del claro; la reducción de movimiento va en `tokens.css`, fuera de toda capa);
  `test/web-build.test.ts` (`web/dist/` es lo que compila `npm run build:web` y pesa hasta 100 KB; cada color del tema
  toma el token de su mismo nombre, ningún nombre es a la vez color y tamaño de letra, y de la paleta de Tailwind solo
  queda el blanco);
  `test/web-classes.test.ts` (cada clase escrita entera, sin estilos en línea ni HTML armado como texto).

## 8. Limitaciones conocidas

- «Nueva entrada» no ofrece las banderas de cumplimiento (`datos_personales`, `datos_pago`,
  `toca_autenticacion`, `toca_multitenencia`) ni `reemplaza`: las banderas se ponen en Obsidian o por
  MCP (en `campos`), y `reemplaza`, después, con «Agregar un enlace» de «Editar campos». Tampoco los
  responsables ni los decisores: se eligen después, en «Editar campos», con el buscador de personas.
- El buscador de personas de «Editar campos» encuentra a los usuarios solo para quien ve todos los
  proyectos (las fichas de usuario no son de ningún proyecto): un revisor limitado a ERP no las encuentra.
- El borrador de un formulario sobrevive a una recarga, no a cerrar la pestaña: vive en el
  `sessionStorage` de esa pestaña, aparte para cada persona, y «Salir» lo borra.
- Una propuesta «Otro cambio (de antes)», hecha antes de SC-2026-022, no cambia ninguna nota al
  aprobarla: solo registra la decisión. Ya no se crean.
- Dos módulos con el mismo título (posible por MCP con `allow_similar`) comparten la carpeta
  `Modulos/<slug>/`, con sus vistas y documentos.
- La «Referencia» de un aviso de error es texto, no un enlace: para ver sus registros se copia al
  filtro «Referencia» de la Auditoría, que solo ve el administrador.
- El panel no muestra imágenes dentro de una nota (ninguna nota del vault las usa): `![[...]]` se ve como el
  enlace interno que es, y una imagen externa, como su enlace. Los diagramas Mermaid, las fórmulas y lo que
  agregan los complementos de Obsidian se ven como bloque de código (SC-2026-028).
- Una vista de Obsidian que el panel no conoce por su nombre (ni de las que escribe el servidor ni de los
  índices viejos) se ve como un aviso; «Ver el texto original» la muestra como está escrita.
- El control de secretos de un PDF y de los formatos viejos de Office (`doc`, `xls`, `ppt`) es parcial: lee
  los textos que se ven en el archivo, no los que una fuente incrustada codifica a su manera, y en un PDF
  deja de leer cuando sus flujos de texto superan los 100 MB descomprimidos. Las imágenes no se revisan, y
  los documentos que ya están en el vault no se vuelven a revisar: el control corre al subir (SC-2026-029).
- La lista de versiones de un documento se arma con los últimos 100 commits de su ficha, y el orden de
  Documentos es por día de actualización: dentro de un mismo día, por ID, como en Entradas.
- La exportación arma el archivo en la memoria del servidor (lee el mes entero, como la tabla): sirve
  para la auditoría de un mes, no para archivos de cientos de megabytes.

## 9. Prueba de humo

### 9.1 En un vault de prueba (no toca el real)

En PowerShell, desde la carpeta de `kb-mcp`. Los puertos 18787 y 18788 no chocan con un `kb serve`
real que esté corriendo.

```powershell
cd C:\Users\vastudillo\Desktop\base_conocimiento\kb-mcp
$humo = "$env:TEMP\kb-humo"
node src/cli/kb.ts init --vault "$humo\vault" --config "$humo\config"
notepad "$humo\config\kb.config.json"
```

En el Bloc de notas, agregar justo después de la llave `{` estas dos líneas, cada una con su coma al
final, y guardar y cerrar:

```json
  "port": 18787,
  "admin": { "enabled": true, "port": 18788 },
```

Después, crear el administrador de prueba (su token se muestra una sola vez) y levantar el servidor
en esa misma ventana:

```powershell
node src/cli/kb.ts usuarios crear prueba --config "$humo\config" --nombre "Administrador de prueba" --email prueba@localhost --rol admin --proyectos * --dias 1
node src/cli/kb.ts serve --config "$humo\config"
```

Debe mostrar `[kb] MCP escuchando en http://127.0.0.1:18787/mcp` y
`[kb] Panel de administración en http://127.0.0.1:18788/admin/`.

| # | Qué hacer | Resultado esperado |
|---|---|---|
| 1 | Abrir `http://127.0.0.1:18787/admin/` | 404 («No existe»): por el puerto del MCP el panel no existe |
| 2 | Abrir `http://127.0.0.1:18788/admin/`, pegar `kb_falso` e «Ingresar» | «La sesión no es válida o venció» |
| 3 | Pegar el token de `prueba` e «Ingresar» | «Sesión iniciada como Administrador de prueba» e Inicio con sus ocho indicadores en una franja; arriba, «Su token vence hoy.» con «Renovar el token», que abre `prueba` en Usuarios; en Inicio, «Avisos del servidor» y, en «Trabajo pendiente», `prueba` entre los tokens por vencer |
| 3b | En el Bloc de notas, agregar una línea al final de `$humo\vault\INDEX.md` y guardar; en Inicio, «Actualizar» y después «Sincronizar» | `INDEX.md` aparece en «Archivos sin confirmar» (pasados unos 20 segundos sin cambios, el período de calma, el servidor la confirma solo: si ya no figura, repetir más rápido); «Sincronizar» → «Ediciones confirmadas» y sale de la lista |
| 4 | Proyectos → «Nuevo proyecto»: código `PRB`, nombre `proyecto-prueba`, una descripción de al menos 10 caracteres y, en «Repositorios», `https://gitlab.viamatica.com/prueba/cobros.git` | Antes de crear, la pista de «Carpeta en el vault (opcional)» propone `proyecto-prueba`; después, la ficha de `PRY-PRB`, con las migas «Inicio › Gestión › Proyectos › PRB» |
| 4b | Proyectos: mirar los indicadores y las pestañas; en «Filtrar por nombre o código», escribir `PROYECTO-PRUEBA` y después `zzz`; borrar el filtro y abrir la pestaña donde no está `PRB` | Proyectos, Módulos, Documentos y Por verificar (este lleva a Verificación); «Todos 1», y las otras dos suman 1. `proyecto-prueba` aparece con «PRB · prueba/cobros» debajo y «Ver» abre `PRB`; con `zzz`, «Ningún proyecto de esta pestaña coincide con los filtros.» y «Mostrando 0 de 0 proyectos»; en la otra pestaña, la tabla dice por qué está vacía |
| 5 | Otro proyecto, con código `PRC` y el mismo nombre | Rechazado: «Carpeta en el vault (opcional)» avisa «Esa carpeta ya es de PRB: elija otra.» |
| 6 | En `PRB`, pestaña Módulos → «Nuevo módulo»: código `CXC`, título `Cuentas por Cobrar` | Se crea `MOD-PRB-CXC` |
| 7 | Documentos → «Registrar documento»: un PDF, proyecto `PRB`, módulo «CXC · Cuentas por Cobrar» | Progreso del envío y el detalle del documento; «Descargar» baja el mismo archivo; «Nueva versión» con otro PDF y otro nombre sube la versión; en «Versiones», «Descargar» de la 1 baja el primer PDF, y «Volver a esta versión» deja la 1 vigente con su archivo (SC-2026-029) |
| 8 | Entradas → buscar `Cuentas` → `MOD-PRB-CXC` → «Editar secciones», cambiar «Descripción» y guardar | Historial con dos versiones; «Ver cambios» muestra el diff; «Volver a esta versión» la restaura con un commit nuevo |
| 8b | Entradas → el documento del paso 7 (`DOC-PRB-…`) → «Proponer un cambio» → «Renombrar», título «Manual de cobranzas» y un motivo → «Enviar la propuesta» | Abre la propuesta `PRP-PRB-…` con «Requiere otro revisor»; el documento sigue con su título |
| 8c | En `MOD-PRB-CXC`, «Editar campos», «Estado» en `archivado` y «Guardar cambios»; en el aviso, «Proponer este cambio»; después, «Cancelar» | «El cambio necesita una propuesta» con el botón; el formulario abre con «Archivar la entrada» y «Estado actual: vigente»; «Cancelar» vuelve a la entrada sin crear ninguna propuesta |
| 8d | Entradas → «Nueva entrada»: proyecto PRB, tipo «Fix», título «Cobro duplicado al reintentar», «Afecta» `MOD-PRB-CXC`, «Estado» `en-analisis`, `abc1234` en «Commits», texto en «Problema» → «Crear la entrada» | Antes de elegir el estado, «Crear la entrada» pide «Elija el estado.». Después abre `FIX-PRB-…` con su título; en Ficha, `estado_cambio: en-analisis` y el commit `abc1234` como enlace a `https://gitlab.viamatica.com/prueba/cobros/-/commit/abc1234` (el único repositorio de `PRB`) |
| 8g | «Nueva entrada» de tipo «Funcionalidad», título «Cobro con tarjeta», «Afecta» `MOD-PRB-CXC`, «Estado» `resuelto` → «Crear la entrada»; después, `https://gitlab.viamatica.com/prueba/cobros.git` en «Repositorio», `master` en «Rama» y `abc1234` en «Commits» → «Crear la entrada» | La primera vez no envía nada: marca «Repositorio», «Rama» y «Commits». La segunda abre `FUN-PRB-…`; en Ficha, el repositorio, la rama, el commit enlazado y la fecha de resolución de hoy |
| 8e | «Nueva entrada» de tipo «Conocimiento», título «Accesos a la base de QA», «Confidencialidad» `restringida` → «Crear la entrada»; en el aviso, «Proponer la creación», un motivo y «Proponer» | «El cambio necesita una propuesta»; después, la propuesta `PRP-PRB-…` con «Requiere otro revisor» y la entrada que se crearía |
| 8f | En la barra superior, buscar `MOD-PRB-CXC` y Enter | Entradas con «Buscar» lleno y el módulo en los resultados; la barra de direcciones sigue en `…/admin/` |
| 9 | Verificación (en el menú, con cuántas esperan) → `MOD-PRB-CXC` → «Verificada»; después, «Estado» `resuelto` | Sale de la cola; con el estado, solo la `FUN-PRB-…` del paso 8g. La barra de direcciones sigue en `…/admin/` |
| 10 | Usuarios → «Nuevo usuario»: usuario `otra`, nombre `Otra Persona`, email `otra@localhost`, rol `revisor`, marcar «Todos los proyectos»; «Copiar» el token y «Ya lo guardé» | El detalle del usuario; el token ya no se ve |
| 11 | Crear una propuesta como `otra` (comando debajo de la tabla), abrirla en Propuestas, escribir un comentario y pulsar «Aprobar» | El panel pide confirmar («¿Aprobar la propuesta?»); al confirmar, queda «Aprobada» y el módulo se llama «Cuentas por cobrar de prueba» (SC-2026-022: aprobarla la aplica) |
| 11b | Crear como `otra` una propuesta «Crear una entrada» (segundo comando debajo de la tabla) y abrirla; comentar y «Aprobar» | «Cambio: Crear una entrada», «Entrada: Se crea al aprobarla», el tipo, el título y la sección propuesta; el diálogo dice «Se crea la entrada «Credenciales del ambiente de pruebas»…»; al confirmar, «Entrada» enlaza la `CON-PRB-…` recién creada, con `creado_por` de `otra` |
| 11c | Crear como `otra` una propuesta «Archivar la entrada» sobre la `CON-PRB-…` del paso 11b (tercer comando debajo de la tabla), abrirla, comentar y «Aprobar» | «Cambio: Archivar la entrada», «Estado actual: vigente» y «Estado nuevo: archivado»; al confirmar, queda «Aprobada» y la entrada muestra `archivado` en su ficha |
| 12 | Crear otra propuesta con el token de `prueba` y abrirla | «Requiere otro revisor», sin «Aprobar» ni «Rechazar» |
| 13 | «Salir» y entrar con el token de `otra` | «Sesión iniciada como Otra Persona» y la página Propuestas, sin aviso de vencimiento; el menú tiene solo Entradas, Propuestas y Verificación; la barra de direcciones muestra solo `…/admin/`, en cualquier página |
| 14 | Abrir la propuesta del paso 12, comentar y «Aprobar» | Queda «Aprobada»: la revisó otra persona. En Entradas → `MOD-PRB-CXC` → Historial no hay «Volver a esta versión» |
| 14b | En `MOD-PRB-CXC`, «Editar campos»: escribir `src/cxc/cobros.php` en «Rutas del código» y un motivo, sin guardar. En otra pestaña, entrar con el token de `prueba`, Usuarios → `otra` → «Renovar token» y copiar el token nuevo. En la primera pestaña, «Guardar cambios»; pegar el token nuevo e «Ingresar» | Al guardar, el login con «La sesión terminó»; al ingresar, vuelve a «Editar Cuentas por Cobrar» con la ruta y el motivo escritos; «Guardar cambios» → «Cambios guardados». Usar este token nuevo de `otra` en el resto de la prueba |
| 14c | Como `otra`, abrir la propuesta «Renombrar» del paso 8b, comentar y «Aprobar» | Queda «Aprobada»; el documento se llama «Manual de cobranzas» |
| 14d | Como `otra`, abrir la propuesta del paso 8e, comentar y «Aprobar» | Queda «Aprobada» y enlaza la `CON-PRB-…` creada, «Accesos a la base de QA», `restringida` |
| 15 | «Salir» y entrar otra vez con el token de `prueba` | Inicio |
| 16 | Usuarios → `otra` → «Revocar» | Queda revocado; su token ya no entra al panel |
| 17 | Auditoría | El recuadro «Cadena de auditoría» dice «Íntegra»; hay registros de `otra`. Canal «Panel»: todas las líneas dicen «Panel». Pegar «Referencia: <la de la primera línea>» en «Referencia» y «Filtrar»: solo las líneas de esa referencia, el mes deshabilitado y «La referencia está en …». «Exportar» baja `auditoria-<referencia>.jsonl` con una línea por registro; «Quitar los filtros» ofrece «Exportar el mes (JSONL)» |
| 18 | Salud | Sin problemas; en el trabajo pendiente, lo que espera verificación y las tres colas de cambios en cero (resueltos sin evidencia, resueltos sin verificar hace más de 14 días y cambios estancados: en un vault recién creado nada lleva tanto tiempo) |
| 19 | «Salir» | Pide el token |
| 20 | Entrar otra vez, cerrar la pestaña y abrir el panel en una pestaña nueva | Pide el token otra vez |

La propuesta del paso 11 (el 12 es igual, con el token de `prueba`), en otra ventana de PowerShell:

```powershell
$token = Read-Host 'Token'
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:18788/api/admin/proposals -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json' -Body '{"id":"MOD-PRB-CXC","tipo_cambio":"renombrar","nuevo_titulo":"Cuentas por cobrar de prueba","motivo":"Prueba de humo del panel"}'
```

La propuesta del paso 11b, con el mismo `$token` de `otra`:

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:18788/api/admin/proposals -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json' -Body '{"project":"PRB","tipo_cambio":"crear","nueva_entrada":{"tipo":"conocimiento","titulo":"Credenciales del ambiente de pruebas","campos":{"confidencialidad":"restringida"},"secciones":{"Descripción":"Se piden a infraestructura por ticket; nunca se escriben en la base."}},"motivo":"Dejar dicho dónde se piden, sin publicarlo a todos"}'
```

La del paso 11c, con el ID `CON-PRB-…` que enlazó la propuesta anterior al aprobarse:

```powershell
$id = Read-Host 'ID de la entrada creada'
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:18788/api/admin/proposals -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json' -Body "{`"id`":`"$id`",`"tipo_cambio`":`"archivar`",`"motivo`":`"Ya no se usa en la prueba de humo`"}"
```

Al final, en la ventana del servidor, apagarlo con `Ctrl + C` y, en esa misma ventana, comparar con
la CLI y con el historial del vault y borrar la carpeta de prueba:

```powershell
node src/cli/kb.ts auditoria verificar --config "$humo\config"
git -C "$humo\vault" log -5 --format="%h %an | %s | %(trailers:key=KB-Request-Id,valueonly,separator=)"
Remove-Item -Recurse -Force $humo
```

`auditoria verificar` debe responder `Cadena íntegra: N registros`, como la pantalla de Auditoría.
Cada commit, salvo el inicial de `kb init` (a nombre de `manualAuthor` y sin trailer), lleva el autor
real y un `KB-Request-Id` igual a la referencia de su registro.

### 9.2 Con el servidor real

Con `"admin": { "enabled": true }` en `kb-servidor\kb.config.json`:

1. `kb serve` muestra la línea del panel.
2. Desde Claude Code, `/mcp` muestra `kb` conectado, y lo que crea un agente queda con `origen: ia`.
3. En el panel: Inicio muestra el commit servido y las entradas del vault; crear el usuario de un
   compañero y copiar su token una sola vez; registrar un PDF; revisar una propuesta hecha por MCP
   con el token de otro usuario, por ejemplo el del compañero (una hecha con el token propio muestra
   «Requiere otro revisor»); la cadena de auditoría sigue íntegra, con el canal «Panel» en los
   registros nuevos, y `kb auditoria verificar` coincide.
4. En `git log` del vault, cada commit nuevo tiene su autor real (el de una edición manual, el de
   `manualAuthor`) y el trailer `KB-Request-Id` igual al `request_id` de su registro de auditoría.
5. Desde otra máquina, cuando TI habilite el puerto del MCP: `http://<ip>:8788/admin/` no responde y
   `/mcp` sí.

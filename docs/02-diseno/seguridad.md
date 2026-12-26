---
id: KB-DIS-004
tipo: documento
titulo: Política de seguridad, permisos y amenazas (v2, sin GitLab)
estado: vigente
origen: ia
verificacion: pendiente
fecha: 2026-10-28
---

# Política de seguridad, permisos y amenazas (v2, sin GitLab)

## 1. Modelo de confianza (ADR-012)

| Actor | Acceso | Control duro | Defensa en profundidad |
|---|---|---|---|
| Desarrollador y su agente (Claude Code) | **solo MCP** con token personal | servidor `kb-mcp`: token, rol, proyectos, política de sensibilidad, guarda de rutas, escáner de secretos, auditoría | "ask" para escribir, contenido como datos, contexto inicial solo con IDs y títulos |
| Administrador | escritorio remoto al servidor + CLI `kb` (como un administrador activo registrado, ADR-005) | cuenta del sistema operativo del servidor | historial git y auditoría de todo cambio, respaldo externo |
| Administrador o revisor, por el panel (ADR-015, ADR-018; apagado por defecto) | navegador del servidor → `http://127.0.0.1:8788/admin/` con su token | listener propio en loopback (por el puerto del MCP, 404); el token de un administrador o revisor activo en cada solicitud (un contribuidor o un lector, solo a su cuenta: SC-2026-033); los mismos casos de uso que la CLI y el MCP (ADR-014): lo administrativo exige `admin` en el servicio, y el revisor solo revisa, verifica y edita como contribuidor | CSP estricta, token solo en la pestaña (`sessionStorage`), sin cookies; auditoría con `client: panel` |
| Cualquier otro | ninguno | red interna o VPN + HTTPS + token | límite de solicitudes |

Los desarrolladores **no tienen acceso al sistema de archivos del servidor**: su agente no tiene otro camino al vault que el MCP.

## 2. Roles y matriz de permisos

Los roles se definen por usuario en la configuración de `kb-mcp` (fuera del vault), junto con los
proyectos permitidos (`*` = todos; una lista vacía no abre ninguno, y cada código debe ser un proyecto
registrado).

| Operación | Lector | Contribuidor | Revisor | Admin |
|---|---|---|---|---|
| Buscar, leer, ver relaciones e historial | ✔ | ✔ | ✔ | ✔ |
| Crear entrada / completar secciones o campos / relacionar | — | ✔ publicación inmediata | ✔ | ✔ |
| Proponer un cambio sensible | — | ✔ | ✔ | ✔ |
| Aprobar o rechazar propuestas (no las propias; en persona, desde el panel: nunca por MCP, ADR-018) | — | — | ✔ | ✔ |
| Marcar `verificado` (en persona, desde el panel) | — | — | ✔ | ✔ |
| Auditar el vault, restaurar versiones | — | — | — | ✔ (MCP o panel) |
| Reasignar lo firmado con un nombre que nunca fue usuario (`kb reparar identidad`) | — | — | — | ✔ (CLI) |
| Cargar documentos en `doc/` de sus proyectos y versionarlos (ADR-019) | — | ✔ | ✔ | ✔ (CLI o panel) |
| Crear proyectos, descargar el original de un documento | — | — | — | ✔ (CLI o panel) |
| Editar en Obsidian, cambiar `_Sistema/` | — | — | — | ✔ (en el servidor) |
| Gestionar usuarios y tokens | — | — | — | ✔ (CLI o panel, nunca vía MCP) |

## 3. Amenazas (STRIDE + específicas de agentes)

| # | Amenaza | Mitigación | Riesgo residual |
|---|---|---|---|
| S1 | Uso de un token robado | token de 256 bits, guardado con hash en el servidor, expiración (vigencia máxima de 365 días; el servidor avisa 14 días antes, por consola, en el panel, en `/healthz` y en cada respuesta MCP con `expira_en_dias` y `aviso_token`; una fecha de vencimiento pasada se rechaza: para cortar el acceso se revoca), revocación inmediata, solo red interna/VPN, HTTPS, auditoría por usuario y de cada token rechazado con su dirección; en el panel, el token de un administrador vive solo en el `sessionStorage` de la pestaña y se borra al cerrarla, y el de otro usuario, nuevo o renovado, se muestra una sola vez sin guardarse en el navegador ; con `auth.personalTokensUntil` (ADR-023), el de una persona avisa en cada respuesta del MCP las dos semanas previas y deja de servir ese día (401 con cómo conectar con OAuth, S8–S10), y quedan solo los de las cuentas de servicio (S14) | medio (depende de cómo se guarde el token en el equipo); bajo para las personas desde el corte |
| S2 | Atribución a una identidad no autenticada | autoría = usuario verificado: el del token por MCP, un administrador activo registrado en la CLI (ADR-005); las ediciones manuales quedan a nombre del servidor; los datos migrados quedan como `desconocido` | bajo (en la CLI, quien accede al servidor puede usar el nombre de otro administrador: una cuenta del sistema operativo por administrador) |
| S3 | Solicitud desde un navegador (DNS rebinding, CSRF) | `Host` dentro de `allowedHosts` y, si la solicitud trae `Origin` (un navegador), que esté permitido: si no, 403. El panel no usa cookies (el token viaja en `Authorization`, que una página ajena no puede poner) ni CORS | bajo |
| S4 | Contraseña adivinada (con las cuentas en la base, ADR-023) | de 12 a 128 caracteres sin reglas de composición (NIST SP 800-63B); rechazo del nombre de usuario, las repetidas, las secuencias y las más usadas; scrypt (N 2^15, r 8, p 3) con sal; bloqueo progresivo por usuario y dirección, derivado de los intentos guardados en la base (SC-2026-016: 1, 5 y 15 minutos a los 5, 10 y 20 fallos del día desde una misma dirección; a los 50 desde esa dirección, solo el administrador la abre allí; desde otra, la cuenta sigue entrando, así que nadie bloquea a un administrador sin conocer su contraseña) y 30 fallos por dirección en 15 minutos; la contraseña actual para cambiarla, con sus fallos contados; las últimas 6 no vuelven; cambiarla cierra todas las sesiones; cada intento auditado sin la contraseña | bajo desde revisor, con el segundo factor obligatorio (S6); medio para lector y contribuidor, que lo tienen opcional |
| S5 | Enumeración de cuentas | la misma respuesta y el mismo trabajo (un hash ficticio) exista o no la cuenta; el bloqueo cuenta los nombres escritos, existan o no; lo escrito como nombre solo se audita si es una cuenta (puede ser una contraseña tecleada en el campo equivocado) | bajo |
| S6 | Contraseña robada (adivinada, filtrada o tecleada en un equipo ajeno) de un revisor o un administrador | segundo factor TOTP (RFC 6238) obligatorio desde revisor: sin él, la sesión solo sirve para configurarlo; el secreto se guarda cifrado (AES-256-GCM, ligado a la cuenta) con `clave.key`, que vive en el servidor de la kb y no en la base; ningún código vale dos veces (el último paso usado se guarda en la misma sentencia que lo valida); diez códigos de respaldo de un solo uso, guardados como HMAC; un código equivocado cuenta en el bloqueo; quitarlo pide la contraseña y un código, salvo el administrador para otro (teléfono perdido, con cierre de sus sesiones, una sesión confirmada y un aviso si es de un administrador, S15) o la CLI del servidor; renovar los códigos de respaldo pide también la contraseña y un código (SC-2026-016) | bajo |
| S7 | Recuperación de la cuenta usada para tomarla (ADR-023) | no hay un formulario público para recuperar la contraseña: solo el administrador emite un enlace, por la CLI o el panel, y lo entrega por un canal privado tras confirmar quién lo pide; el código tiene 256 bits, se guarda solo su SHA-256, sirve una vez (se gasta en la misma sentencia que lo valida) y por 24 horas, y uno nuevo anula los anteriores sin usar; un código inexistente, vencido, usado o de un usuario revocado recibe la misma respuesta y cuenta contra la dirección (30 en 15 minutos la frenan), además de 20 visitas por minuto a la página; abrir el enlace no lo gasta (las vistas previas de los chats), solo el formulario, que exige la política de contraseña y el `Origin` del propio servidor; usarlo cierra las sesiones del usuario, lo desbloquea y, si se pidió, le quita el segundo factor; la página `/cuenta/restablecer` no tiene scripts (CSP con `default-src 'none'`, `frame-ancestors 'none'`), no se guarda en caché y manda `Referer` solo al propio servidor (`same-origin`: con `no-referrer` el navegador enviaría el formulario con `Origin: null`, que se rechaza); ni el código ni el enlace llegan a la auditoría | bajo |
| S8 | Token de acceso de Claude Code (`kba_`) robado (ADR-023) | vale 12 horas y solo en `/mcp`, nunca en `/api/documents` ni en el panel (E3); está ligado a la dirección del servidor para la que se emitió (RFC 8707: con otra, se rechaza); se guarda solo su SHA-256 y cada pedido lo consulta en la base, así que revocarlo corta al instante: lo revocan devolverlo (RFC 7009), revocar al usuario, cambiar o restablecer su contraseña, que el administrador le quite el segundo factor y quitar el cliente con `kb clientes quitar` | bajo |
| S9 | Código de autorización interceptado o usado dos veces | PKCE S256 obligatorio (sin el verificador el código no sirve); vale 60 segundos, para el mismo cliente y la misma vuelta, y se gasta en la misma sentencia que lo valida; usado otra vez, revoca todo lo emitido con esa autorización y queda en la auditoría como `reuso_detectado`; la respuesta lleva `iss` (RFC 9207) para que el cliente sepa qué servidor la dio | bajo |
| S10 | Token de renovación (`kbr_`) robado | vale 30 días, solo para el cliente al que se emitió, y rota en cada uso; si se presenta uno ya rotado, pasados 2 minutos de gracia (dos sesiones de Claude Code que renuevan a la vez), se revoca toda su familia y se audita como `reuso_detectado`; cae con las mismas revocaciones que S8 | bajo |
| S11 | Registro de clientes abusado (RFC 7591) | solo clientes públicos (sin secreto) con vueltas `http` a este mismo equipo (`localhost`, `127.0.0.1` o `[::1]`, RFC 8252): un cliente registrado por un tercero no puede recibir el código en otra máquina; 10 registros por minuto y dirección; tope de 200 clientes registrados solos, y los que no se usan en 90 días se borran; el administrador los ve y los quita con `kb clientes`; no se aceptan documentos de metadatos de cliente por URL (CIMD), que obligarían al servidor a salir a internet (I3) | bajo |
| S12 | Página de ingreso de OAuth (`/oauth/authorize`) usada para engañar o forzar un ingreso | muestra el nombre del cliente y pide seguir solo si la persona acaba de pedir conectar desde Claude Code; un cliente o una vuelta desconocidos nunca mandan el navegador a ninguna parte (el error queda en la página); sin scripts (CSP `default-src 'none'`), `form-action` solo al propio servidor y a las vueltas de este equipo, `frame-ancestors 'none'`, sin caché y con `Referer` solo al propio servidor (S7); el formulario exige el `Origin` del servidor (S3) y la solicitud, que vence a los 10 minutos y se responde una vez; contraseña, código y bloqueo son los del panel (S4, S6), con sus intentos en el canal `oauth`; una contraseña temporal no sirve (el usuario elige la suya con el enlace de S7) ni un revisor sin segundo factor; 20 visitas por minuto y dirección | bajo |
| S13 | Ticket de subida de `/kb:doc` (`kbu_`) robado: queda en la conversación del agente y en la línea de comandos del script | sirve una sola vez y 10 minutos, solo para subir un documento o una versión a nombre de quien lo pidió (listar con él responde 403 sin gastarlo; no abre `/mcp` ni el panel); lo pide un contribuidor activo por el MCP, cada pedido queda en la auditoría sin el ticket y cada usuario tiene a lo sumo cinco abiertos; el servidor guarda solo su hash y en memoria; la subida pasa por todas las reglas de `registerDocument` (rol, proyecto, formato, secretos, duplicados) | bajo |
| S14 | Token de una cuenta de servicio (`kb_` de un script o de la integración continua) robado o filtrado en un repositorio | una cuenta de servicio llega como mucho a contribuidor (nunca revisa, aprueba ni administra) y entra solo con su token: no tiene contraseña, segundo factor ni OAuth, y el ingreso la rechaza aunque alguien le escriba una contraseña en la base; su token vence (hasta 365 días), se revoca o renueva como el de cualquiera, y cada uso queda en la auditoría a su nombre; el panel la marca como cuenta de servicio; el token se guarda en los secretos del script o del CI, nunca en un repositorio | medio (vive en otro sistema) |
| S15 | Sesión de un administrador robada, o dejada abierta en un equipo, usada para tomar otra cuenta o dar acceso (SC-2026-016) | las operaciones de alto riesgo (contraseña temporal, enlace para elegirla, quitar el segundo factor de otro, crear o promover a revisor o administrador, renovar el token de otro, cargar, reemplazar o quitar una credencial de GitLab) exigen que esa sesión se haya confirmado con el segundo factor en los últimos 5 minutos: sin eso, 403 `CONFIRMATION_REQUIRED` y el panel pide el código y repite la acción; la confirmación vale para esa sesión, vive en la memoria del servidor (al reiniciarlo se pide otra vez) y un código equivocado cuenta en el bloqueo (S4); cada operación así anota `confirmada: true` en la auditoría; quitar el segundo factor de un administrador o crear o promover uno deja un aviso en Inicio para todos los administradores durante 7 días; un administrador limitado a algunos proyectos gestiona solo usuarios de esos proyectos y nunca da «todos»; la sesión del panel vence a los 30 minutos sin uso (cuenta lo que hace la persona: el panel manda en `X-KB-Inactivo` los segundos desde el último clic o tecla, y una página que se actualiza sola no la estira) y a las 8 horas en total; con TLS, `Strict-Transport-Security` de 180 días. La CLI del servidor no pide confirmar: quien la corre ya tiene la máquina | bajo |
| T1 | Alterar o borrar contenido | sin borrado ni retiro directo (propuesta + revisor, también para `archivado` u `obsoleto`); al proponer eliminar se listan las entradas que enlazan a esta y se sugiere archivar; todo cambio commiteado; restauración por commit nuevo, también de una entrada eliminada; respaldo externo diario y cifrado (`kb respaldo`) | bajo |
| T2 | Manipular el historial o la auditoría | solo el administrador accede al servidor; cadena de la auditoría firmada con una clave derivada de `clave.key` (HMAC-SHA-256, SC-2026-032): sin la clave no se rehace; un ancla diaria (cuántos registros y la huella del último, firmada) detecta un final cortado o una cadena rehecha antes de ella; bundle, cabeza de la cadena y anclas copiados fuera cada día, cifrados, y comparados al restaurar (`kb restaurar`). La clave está en la misma carpeta que la auditoría: protege de una edición suelta del archivo, no de quien controla toda la carpeta; para eso, la copia de las anclas en el respaldo, fuera de la máquina | bajo |
| T3 | Sobrescritura silenciosa | `expected_version` + mutex (ADR-008) | bajo |
| R1 | Repudio | commit con autor y trailers `KB-Actor`, `KB-Client` y `KB-Request-Id`; la línea de auditoría encadenada lleva el mismo `request_id`, que el panel busca en todos los meses; la exportación JSONL de un mes sin filtros trae las líneas tal cual, verificables por su huella fuera del servidor, y queda registrada | bajo |
| I1 | Secretos en el vault | escáner antes de escribir (`SECRET_DETECTED`), en tiempo proporcional al texto (SC-2026-041: los patrones de JWT y de URL con credenciales son pasadas lineales, que encuentran lo mismo que sus expresiones regulares de antes; una línea de 200 KB armada a propósito tarda milisegundos), Salud periódico y runbook §4; reconoce también los tokens del propio sistema: `kb_`, `kbp_`, `kba_`, `kbr_`, `kbc_` y `kbu_` (SC-2026-016) | medio (patrones desconocidos) |
| I2 | Lectura de información restringida | ACL de proyectos por usuario; vault aparte si hace falta; lecturas no `interna` auditadas; por ID, una entrada de un proyecto que el usuario no tiene responde `NOT_FOUND` con el mismo texto que una que no existe, y `links` de `get_entry` nombra solo entradas que el usuario ve (SC-2026-041); la confidencialidad y las banderas de cumplimiento cambian solo con una propuesta `marcar_restringida` aprobada, también para bajarlas, y restaurar una versión trae su contenido con la restricción que la entrada tiene hoy | bajo |
| I3 | Exfiltración vía agente | contenido como datos; el servidor no hace llamadas salientes, salvo, con `avisos.smtp` (SC-2026-051), el resumen diario de avisos por correo (cifrado con TLS o STARTTLS, sin cifrar solo hacia 127.0.0.1, con la contraseña solo en `KB_SMTP_PASSWORD`, nunca con enlaces ni contraseñas), y, con `auth.database` (ADR-023), la conexión a la base de cuentas `kb_usuarios` en el servidor de bases, con un usuario propio (`kb_app`) que solo lee y escribe esas tablas y cuya contraseña está solo en `KB_DB_PASSWORD`. Ese servidor no ofrece TLS: por esa conexión viajan hashes de tokens y datos de las cuentas, nunca un token en claro | medio |
| I4 | Datos o credenciales de una base de un proyecto que llegan a la kb con el mapa de la base de datos (ADR-024) | `kb bd extraer` lee solo `information_schema`: nunca filas ni valores por omisión; se niega si el usuario tiene algún permiso además de `SELECT`, `SHOW VIEW`, `SHOW DATABASES` o `USAGE`, y los nombra; la contraseña llega solo en la variable `KB_BD_PASSWORD`, nunca en un archivo, un argumento o un mensaje (un acceso denegado nombra la variable, no el valor); el DBA da un usuario de solo lectura de una base de **desarrollo**, nunca de producción (eso no se puede detectar); el modelo JSON se revisa antes de importarlo; la importación reemplaza un comentario que parece un secreto por «(comentario omitido: parecía un secreto)» y lo informa con su tabla y su columna, y cualquier otro secreto la frena entera; solo el administrador importa, en el servidor, con commit y auditoría (`importar_bd`); el servidor de la kb nunca se conecta a esa base | bajo; un comentario con datos personales que los patrones no reconocen pasaría (por eso se revisa el JSON) |
| D1 | Agotamiento | solicitudes por minuto por dirección IP antes de autenticar (`requestsPerMinutePerIp`) y por usuario después (`requestsPerMinute`), con 429 y `Retry-After`; plazos fijados a propósito (SC-2026-041): las cabeceras de un pedido en 30 s, el pedido entero en 5 minutos, la conexión quieta 65 s, y un `git` del vault a los 60 s se corta y libera el candado de escritura (`git_sin_respuesta`); el panel deja de esperar a los 30 s; cuerpo máximo (`maxRequestBytes`, 413); límites de tamaño de notas y documentos; paginación. El panel aplica solo el límite por dirección | bajo |
| D2 | Agotamiento por verificación de contraseñas | como mucho 4 scrypt a la vez en el proceso; uno más responde 503 `BUSY` con `Retry-After`; los cuerpos se acotan antes de calcular | bajo |
| D3 | Base de cuentas caída o red que se traba (ADR-023) | la conexión se abandona a los 5 s y cada consulta a los 10 s, con su conexión descartada: ningún pedido espera indefinidamente ni ocupa la conexión de otro; los usuarios se releen como mucho cada 5 s, también después de un fallo, y los pedidos simultáneos comparten esa lectura; los tokens de los agentes siguen valiendo con los usuarios ya leídos; el panel responde 503 `DATABASE_UNAVAILABLE` sin la dirección del servidor de bases, y la consola dice el motivo; `kb serve` espera la base unos 75 s al arrancar | bajo |
| E1 | Escalada de privilegios vía MCP | herramientas registradas por rol; usuarios, `_Sistema/` y la configuración fuera del MCP; desde SC-2026-041 tampoco restaurar ni el informe de Salud, para ningún rol: un token personal dura hasta un año y no pide segundo factor | bajo |
| E2 | Acceso al panel de administración desde la red, con un token sin rol `revisor` ni `admin`, o de un revisor a lo administrativo | apagado por defecto; encendido, un listener propio en loopback (por el puerto del MCP, 404); fuera de loopback exige TLS (`kb serve` no arranca sin `tls`) y, desde SC-2026-017, responde solo a las redes de `admin.allowedNetworks` (por omisión, esta máquina: 403 `FORBIDDEN_NETWORK` antes de mirar el token), con los nombres de `publicUrl` y `allowedHosts`; un revisor o un administrador sin segundo factor activo no obtiene sesión desde otra máquina (si no, quien tuviera solo su contraseña configuraría su propio autenticador en esa cuenta), y `kb serve` e Inicio avisan cuáles faltan; Inicio muestra las sesiones del panel de las últimas 24 horas con su dirección; la sesión y lo de alto riesgo, como en S15; cada ruta exige el token de un revisor o administrador activo (401 o 403), salvo las de la propia cuenta, que desde SC-2026-033 alcanza también un contribuidor o un lector (y el uso por persona, SC-2026-034: búsquedas, lecturas y consultas a grafos por día, nunca el texto de lo buscado, con el detalle de 12 meses; los números por persona los ve solo el administrador en Indicadores) (ver su cuenta, cambiar su contraseña, la información y la descarga del kit, cerrar la sesión; desde SC-2026-053, también leer la base en «Consulta»: buscar, leer una entrada de sus proyectos, su historial y lo que cambió desde que se verificó, sus documentos, y reportarla como hace `report_entry`, todo por `READER_ROUTES` y con el acceso por proyecto en el servicio, igual que por MCP: cualquier otra ruta le responde 403 en la puerta, antes de llegar al servicio; el kit descargado no lleva ningún secreto), y las administrativas (usuarios, salud, auditoría, documentos, restaurar) exigen `admin` en el servicio, nunca solo en el router (403); límite por dirección IP antes de mirar el token; un administrador de algunos proyectos administra sus usuarios y su contenido, nunca el servidor: auditoría, respaldos, reinicio, secretos de arranque y Salud le responden 403 y el panel no se los muestra, y la lista de usuarios le trae solo los de sus proyectos (SC-2026-041) | bajo |
| E3 | Token de un agente o de un script usado en el panel como si fuera una persona (ADR-018) | con las cuentas en la base, el panel acepta solo sesiones `kbp_` abiertas con contraseña; una sesión `kbp_` no abre `/mcp` ni `/api/documents`, y el token de acceso de Claude Code (`kba_`) abre solo `/mcp`: cada token sirve en su canal | bajo |
| A1 | Prompt injection indirecta | descripciones de las herramientas, "ask" para escribir, lo sensible solo por propuesta; nada se ejecuta desde notas | medio |
| A2 | Alucinación guardada como hecho | el servidor fija `origen: ia` en todo lo que crea un agente (las herramientas no aceptan `origen` y nadie lo cambia después); `verificacion: pendiente`; solo un revisor, en persona y nunca su agente (ADR-018), marca `verificado`; cola de revisión | medio |
| A3 | Duplicación masiva | `POSSIBLE_DUPLICATE`, Salud de duplicados | bajo |
| A4 | Contenido de una nota (por ejemplo, escrito por un agente) que se ejecuta en el navegador del administrador | el panel muestra el contenido como texto, nunca como HTML; CSP sin scripts en línea salvo el import map (por su hash), sin `unsafe-inline` ni conexiones a otros orígenes (`connect-src 'self'`); los documentos se descargan como adjunto, con `nosniff` | bajo |
| G1 | Grafo de código falso que engaña a los agentes (ADR-025) | solo suben el administrador y las cuentas de servicio de rol contribuidor (una persona con su token, nunca); el commit que dice el grafo (`built_at_commit`) debe ser el de la subida; uno que perdió más del 20 % de sus nodos se rechaza (`GRAPH_SHRUNK`) salvo que se fuerce, y queda marcado; cada subida va a la auditoría con su commit; cada respuesta de `kb-grafos` dice rama, commit y días, y que el contenido del grafo es dato, no instrucciones | bajo |
| G2 | Grafo gigante o malformado que tumba el servidor | el cuerpo se escribe a un archivo temporal a medida que llega, con tope `graphs.maxGraphBytes` (413); se compacta en un worker aparte con memoria acotada (`graphs.prepareMemoryMb`); un archivo que no es un grafo de graphify se rechaza con sus problemas; en memoria quedan como mucho `graphs.maxLoaded` grafos y salen a los `unloadAfterMinutes` sin uso | bajo |
| G3 | Exposición de la estructura del código | el grafo tiene nombres de símbolos y rutas, nunca el código; lo consulta solo quien lee el proyecto (las mismas reglas que la base); al compactarlo se omite todo id, etiqueta o ruta que parezca un secreto | bajo |
| G4 | Credencial de GitLab de la máquina del constructor robada | de solo lectura (`read_repository`, deploy token de grupo si es posible). Desde SC-2026-011 se carga en el panel (que solo escucha en esa máquina), una por grupo: se sella con `clave.key` bajo su alcance en `grafos/credenciales.json` (con una copia suelta del archivo no se lee; con toda la carpeta de configuración, sí, como ya pasa con el certificado), no entra en el respaldo, ninguna ruta la devuelve, cada carga, reemplazo o baja va a la auditoría sin el token, y el constructor la recibe solo por el canal de su proceso; cada `git` recibe solo la de su repositorio, en su propio entorno, y los mensajes, el registro y el estado limpian todo token conocido. Desde SC-2026-015 el constructor encendido desde el panel exige la credencial del panel para cada repositorio (sin ella el repositorio falla antes de llamar a git, aunque el entorno tenga `KB_GITLAB_TOKEN`), y git llega a un remoto solo por https (`GIT_ALLOW_PROTOCOL`) a una dirección `https://<servidor>/<ruta>` escrita después de `--`: la credencial no viaja a otro transporte ni a una dirección que la ficha no tenga. El modo aparte (SC-2026-007) la guarda como variable de la cuenta `kb-constructor`, nunca en un archivo ni la línea de comandos. Se rota en el panel («Reemplazar token») | medio (lee todos los repositorios: se protege como la clave del certificado) |
| G5 | Valores de los archivos de variables (`environments/*.env`) que salen de los espejos | de esos archivos solo salen nombres de variables y líneas, nunca lo que sigue al `=` (el estado que informa el constructor rechaza un nombre con `=`: 400); los espejos viven en `C:\kb-grafos\espejos`, solo para `kb-constructor` y los administradores, y no entran en el respaldo | bajo |
| G6 | Webhook de GitLab falsificado (SC-2026-005, cuando TI lo permita) | un solo secreto, guardado como hash y comparado en tiempo constante; sin secreto configurado la ruta no existe (404); un aviso aceptado solo pide «revisar ya»: el constructor toma la cabeza de la rama desde GitLab, nunca el commit del aviso, así que no elige qué se construye; cada rechazo se audita con su dirección | bajo |
| G7 | Cuenta de servicio del constructor (`constructor-grafos`) usada para otra cosa | rol contribuidor como mucho y solo los proyectos que se grafican; sin contraseña ni panel (S14); su plan y su estado son telemetría y solo un rechazo va a la auditoría, pero cada grafo que sube queda auditado; se revoca o renueva como cualquier token. Con el constructor encendido desde el panel (SC-2026-010) no hay token: el servidor actúa como `constructor-grafos` solo para lo que llega por el canal de su proceso hijo, sobre los proyectos con repositorios activos, y lee solo los grafos de la carpeta de espejos; el hijo no recibe `KB_DB_PASSWORD`, `KB_RESPALDO_CLAVE`, `KB_TOKEN`, `KB_BD_PASSWORD`, `KB_GITLAB_TOKEN` ni `KB_GITLAB_USUARIO` (SC-2026-015), y un constructor aparte recibe 409 mientras tanto | medio (vive en la máquina del constructor, G4) |
| G8 | Consultas al grafo que frenan la base | comparten proceso con la base: cada respuesta tiene un tope (`budget`) y la peor consulta medida tarda 1,04 s (CASAV); los mismos límites por dirección y por usuario que el resto del MCP (D1); si hiciera falta, las consultas pasan a un worker aparte, como la subida | bajo |
| G9 | Una sesión de administrador hace que el servidor ejecute un programa elegido o borre fuera de los espejos (SC-2026-015) | la carpeta de espejos y el graphify del constructor no se cambian por ningún pedido (`PUT …/config/constructor` responde 400): los fija la instalación en `grafos/config.json` y el panel solo los muestra; al arrancar, el supervisor los comprueba y, si no cumplen, queda en `fallo` con el motivo sin ejecutar nada, ni `--version`: graphify es `graphify` del PATH, el que nombra `KB_GRAPHIFY` en el entorno del servidor (lo eligió quien lo arranca, como el PATH) o una ruta local absoluta a un `.exe` que existe, nunca un script; la carpeta de espejos es una ruta local que no está dentro del vault ni de la configuración ni los contiene; ninguno es una ruta de otra máquina. La dirección de un repositorio tiene una sola forma, `https://<servidor>/<ruta>` sin usuario, consulta ni fragmento, comprobada por la misma función en el alta y la edición de la ficha (también por MCP), la configuración de grafos, el asistente y el constructor, que la rechaza antes de llamar a git | bajo |

## 3.1. Cada amenaza y la prueba que la cubre

Qué prueba automática comprueba la mitigación de cada amenaza de la tabla anterior (SC-2026-047). `test/texts.test.ts`
comprueba que cada amenaza tiene su fila, que el archivo existe y que contiene el texto citado. Una mitigación que es del
proceso o de la instalación, y no del código, lo dice en vez de nombrar una prueba.

| Amenaza | Prueba | Lo que comprueba (texto del archivo) |
|---|---|---|
| S1 | `test/http.test.ts` | `un token vencido recibe 401` |
| S2 | `test/identity.test.ts` | `la CLI nunca adivina` |
| S3 | `test/panel.test.ts` | `allowedOrigins` |
| S4 | `test/passwords.test.ts` | `el bloqueo crece con los fallos seguidos del día` |
| S5 | `test/accounts.test.ts` | `los fallos bloquean el nombre, exista o no` |
| S6 | `test/accounts.test.ts` | `el segundo factor se configura con la clave` |
| S7 | `test/accounts.test.ts` | `el administrador emite un enlace de un solo uso por 24 horas` |
| S8 | `test/oauth-http.test.ts` | `cada servidor MCP es un recurso aparte (RFC 8707)` |
| S9 | `test/oauth.test.ts` | `el código sirve una vez, por un minuto` |
| S10 | `test/oauth.test.ts` | `la renovación rota` |
| S11 | `test/oauth.test.ts` | `registro dinámico: solo clientes públicos` |
| S12 | `test/oauth-http.test.ts` | `la página: lo que no se puede confiar se queda en el servidor` |
| S13 | `test/uploads.test.ts` | `un contribuidor pide un ticket` |
| S14 | `test/accounts.test.ts` | `una cuenta de servicio: solo con la base` |
| S15 | `test/admin-api.test.ts` | `CONFIRMATION_REQUIRED` |
| T1 | `test/delicate-proposals.test.ts` | `eliminar: la primera aprobación deja la propuesta pendiente` |
| T2 | `test/audit.test.ts` | `verificar la cadena señala la primera línea alterada` |
| T3 | `test/proposals.test.ts` | `VERSION_CONFLICT` |
| R1 | `test/audit.test.ts` | `la línea de auditoría y el commit de una operación llevan el mismo request_id` |
| I1 | `test/knowledge.test.ts` | `el escáner de secretos informa el patrón y la línea, nunca el valor` |
| I2 | `test/mcp-tools.test.ts` | `un usuario de otro proyecto recibe, por cada herramienta y cada ruta por ID` |
| I3 | `test/notices.test.ts` | `con avisos.smtp, el correo sale por esa conexión` |
| I4 | `test/schema-map.test.ts` | `information_schema` |
| D1 | `test/http.test.ts` | `el límite por usuario responde 429 con Retry-After` |
| D2 | `test/passwords.test.ts` | `más verificaciones simultáneas que el límite se rechazan al instante` |
| D3 | `test/session.test.ts` | `si la base de cuentas no responde al verificar la sesión` |
| E1 | `test/http.test.ts` | `un administrador tampoco audita ni restaura por MCP` |
| E2 | `test/panel.test.ts` | `fuera de loopback, el panel exige TLS` |
| E3 | `test/session.test.ts` | `cada token en su canal` |
| A1 | `test/http.test.ts` | `al conectarse, el agente recibe la versión de package.json y las reglas de la base` |
| A2 | `test/service.test.ts` | `frontmatter['origen'], 'ia'` |
| A3 | `test/similar.test.ts` | `un commit en común frena con el motivo «commits»` |
| A4 | `test/web.test.ts` | `que la CSP bloquea` |
| G1 | `test/graphs-api.test.ts` | `GRAPH_SHRUNK` |
| G2 | `test/graphs-api.test.ts` | `TOO_LARGE` |
| G3 | `test/graph.test.ts` | `una etiqueta, un id o un archivo que parece un secreto se reemplaza` |
| G4 | `test/builder.test.ts` | `ni la credencial de GitLab ni un valor de .env aparecen en los registros ni en el estado` |
| G5 | `test/builder.test.ts` | `un valor de .env` |
| G6 | No aplica | Los webhooks de GitLab quedaron abandonados (SC-2026-005): la ruta no existe |
| G7 | `test/git.test.ts` | `no heredan ninguna variable KB_*` |
| G8 | `test/graph-query.test.ts` | `pasado el presupuesto se cortan nodos del final` |
| G9 | `test/graph-config.test.ts` | `la carpeta de espejos y el graphify del constructor no cambian por pedido` |

## 4. Política de secretos

- **Prohibido** guardar contraseñas, tokens, claves, cadenas de conexión con credenciales o `.env`
  en el vault. Se documenta solo el **nombre** de la variable, su propósito y dónde se configura.
- **Detección**: el MCP antes de escribir (`SECRET_DETECTED`, sin mostrar el valor), `kb validar`
  y Salud. Patrones: claves privadas, AWS, GitLab (`glpat-`), GitHub, npm, JWT, URL con
  credenciales, asignaciones de password/key/token.
- **Runbook de fuga**:
  1. **Rotar la credencial de inmediato.**
  2. Quitarla del contenido vigente.
  3. Evaluar con el administrador si se reescribe el historial local.
  4. Registrar el incidente.
- **Mapa de la base de datos** (ADR-024): la contraseña del usuario de solo lectura va solo en
  `KB_BD_PASSWORD`, leída sin mostrarla (la línea de PowerShell está en el README), y no se guarda;
  el JSON de `kb bd extraer` no lleva filas ni valores por omisión, y los comentarios que parecen
  secretos no llegan al vault (amenaza I4).
- **Tokens de la KB**: solo su hash en el servidor; en el cliente, variable de entorno de usuario
  o Administrador de credenciales, **nunca** en un `.mcp.json` de un repo.
- **Constructor de grafos** (ADR-025): con el constructor encendido desde el panel (SC-2026-010), no hay
  token `kb_`; las credenciales de GitLab de solo lectura se cargan en el panel, una por grupo, selladas
  con `clave.key` en `grafos/credenciales.json`, fuera del respaldo, y nunca se vuelven a mostrar
  (SC-2026-011); se rotan con «Reemplazar token». En el modo aparte, el token `kb_` de
  `constructor-grafos` y la credencial viven solo como variables de entorno de la cuenta local
  `kb-constructor` (`scripts\instalar-constructor.ps1` los pide sin mostrarlos). Nunca en el vault, los
  registros ni el estado (amenazas G4 y G7).
- **Secretos de arranque del servidor** (SC-2026-023): la contraseña de la base de cuentas y la clave del respaldo
  las guarda el supervisor en `secretos-servidor.json`, selladas con DPAPI por la cuenta local `kb-servicio` (solo
  ella las abre en esa máquina, un administrador tampoco; el instalador las sella como ella, o para la máquina si no
  puede, y el supervisor las vuelve a sellar para su cuenta al arrancar). Llegan al servidor por el canal del proceso,
  nunca por su entorno (que heredaría el constructor); el registro las tapa con `***`; el panel las reemplaza (alto
  riesgo, con el segundo factor) y nunca las lee; la auditoría nombra el secreto, no su valor. Un secreto nuevo con el
  que el servidor no arranca vuelve al anterior.
- **Configuración y certificado desde el panel** (SC-2026-024): `kb.config.json` no guarda secretos (la contraseña de
  la base va como secreto de arranque), así que el panel muestra todas sus claves. Cambiarlas es de alto riesgo (segundo
  factor) y de un administrador de todos los proyectos, nunca de un agente; la auditoría guarda cada clave con su valor
  de antes y de después. Las claves que equivalen a tomar el servidor o a dejar a todos afuera (`vaultDir`,
  `auth.database.*`, `trustProxy`, `admin.enabled`, `tls.keyFile`) son de la instalación: el panel las muestra y no las
  cambia. Un cambio de `admin.host` o `admin.allowedNetworks` que dejaría afuera a la sesión que lo guarda se rechaza
  (409). El archivo se valida entero antes de escribirse y la versión anterior queda al lado. El certificado TLS se
  cambia mandando solo el certificado: la clave privada no sale de la máquina y el certificado nuevo tiene que
  corresponderle; va a un archivo nuevo, así un certificado con el que el servidor no arranca vuelve al anterior.
- **Respaldo** (SC-2026-025): siempre cifrado; sin la clave no se escribe nada, ni por el servidor ni por `kb respaldo`
  (antes salía en claro, con `clave.key` y los usuarios adentro). La clave llega al servidor por el canal del supervisor
  y queda solo en su memoria; ninguna ruta la devuelve ni descarga un respaldo, que se recoge de su carpeta. El
  manifiesto va firmado (HMAC-SHA256 con una clave derivada de la del respaldo, distinta de la que cifra): restaurar
  rechaza uno alterado o un archivo de otro respaldo, y uno anterior sin firma solo con `--sin-firma`. La carpeta va
  fuera de los perfiles de usuario (la cuenta del servidor no escribe en ellos) y la copia fuera de la máquina la hace
  una carpeta compartida de TI. Restaurar valida la configuración y deja afuera las claves de la instalación de origen
  salvo `--con-instalacion`. «Probar la restauración» descifra en una carpeta temporal que se borra al terminar.
- **Respaldo, tras su revisión de seguridad** (SC-2026-040, 2026-12-17): la clave lleva 20 caracteres o más para
  hacer respaldos nuevos (cada archivo de un respaldo que sale de la máquina permite probar claves sin límite); los
  hechos con una más corta se siguen abriendo. `descifrar.mjs` va en claro y fuera de la firma: su huella la dan el
  panel, `kb respaldo` y `06-relevo.md`, se guarda con la clave y se compara antes de ejecutarlo. Los `git` del
  servidor no reciben `KB_RESPALDO_CLAVE` ni `KB_DB_PASSWORD`. Al arrancar, el servidor borra las copias en claro de
  más de una hora que dejó en el temporal un proceso que murió. La poda cuenta y borra solo carpetas firmadas con la
  clave; la prueba falla si la carpeta trae otro respaldo que el registrado; una `ruta` del manifiesto que sale de la
  carpeta rechaza el respaldo antes de escribir nada, firmado o no. Quedan fuera, por ahora, un `scrypt` más caro
  (pide un formato de archivo nuevo), que respaldar y probar exijan un administrador de todos los proyectos, y quitar
  del manifiesto en claro las rutas y el nombre del equipo.
- **Respaldo, tras la revisión de la 040** (SC-2026-048, 2026-12-22): un respaldo es propio solo si está firmado con la
  clave, su carpeta lleva el nombre del `creado` de su manifiesto y no repite el `id` de otro: una copia de uno real con
  otro nombre no saca a los reales de la poda, y se avisa como ajena. Un `git` del servidor no hereda ninguna variable
  `KB_*`, escrita como se escriba (Windows lee `kb_respaldo_clave` como `KB_RESPALDO_CLAVE`); el del constructor recibe
  por nombre solo la cuenta de un constructor aparte, que lee su ayudante de credenciales. Una copia en claro que no se
  pudo borrar se dice en la consola y en el registro del respaldo o de la prueba; cada copia lleva una marca desde que
  se crea y el barrido (al arrancar y antes de cada respaldo diario) borra solo carpetas con esa marca. Mirar el
  destino tiene tope: un manifiesto de más de 1 MiB es ajeno sin leerse, la poda verifica a lo sumo 200 carpetas y
  avisa del resto, y verificar no guarda la clave derivada de una sal ajena.
- **Hallazgo previo, fuera de alcance**: hay secretos en texto plano en `.mcp.json` de varios repos,
  `~/.claude.json` y `npm_token.txt`. Recomendación: moverlos y rotarlos.

## 5. Auditoría y trazabilidad

| Evento | Registro |
|---|---|
| Todo cambio en el vault | commit en el git local (autor, fecha, operación, diff) con los trailers `KB-Actor`, `KB-Operation`, `KB-Request-Id` y `KB-Client` |
| Operaciones por MCP, la CLI o el panel (escrituras, rechazos, descargas de documentos, recargas del índice, lecturas de contenido no `interna`) y ediciones manuales | JSONL del servidor encadenado por hash: fecha, usuario, rol, si se autenticó, canal (`client`: `http` y `stdio` para el MCP, `cli`, `panel`, `api`, `oauth`, `cuenta`, `constructor`, o `scheduler` para las ediciones manuales que confirma el servidor), dirección de origen (`address`, en cada pedido HTTP desde SC-2026-032; antes, solo en los ingresos, OAuth y los tokens rechazados), `request_id`, herramienta, IDs, resultado, código de error, commit hecho y commit servido. El panel devuelve ese `request_id` en la cabecera `X-Request-Id` y en sus errores |
| Importación del mapa de la base de datos (ADR-024) | un commit «kb(bd): <PRY> <esquema> — nuevas a, cambiadas b, obsoletas c» (operación `importar-bd`) y la línea `importar_bd` con `counts` (nuevas, cambiadas, obsoletas y sin cambios) y los IDs escritos; una simulación (`--dry-run`) también queda en la auditoría, sin commit; reimportar la misma estructura no hace commit |
| Tokens rechazados | un 401 de una solicitud que trajo un token (inválido, vencido o revocado) se cuenta por dirección durante una hora y se audita una vez por dirección y minuto: `user: desconocido`, `tool: autenticar`, `code: TOKEN_RECHAZADO` y la dirección de origen. Una solicitud sin token no cuenta. `/healthz` lo avisa (`tokens_rechazados`) |
| Identidades del sistema | `servidor` (ediciones manuales confirmadas), `desconocido` (tokens rechazados y datos migrados) y `scheduler` (canal del sondeo) son nombres del sistema, no usuarios: `kb usuarios crear` y el panel los rechazan, igual que `administrador` (la firma histórica de la CLI, ADR-005) y `nuevo` (una página del panel) |
| Lecturas sensibles (SC-2026-032) | siempre quedan, aunque no cambien nada: listar los usuarios, ver las credenciales de GitLab, ver la configuración del servidor, exportar la auditoría, descargar un documento o el kit. Las demás lecturas solo se cuentan como uso (SC-2026-034), sin detalle por consulta |
| Registro de pedidos (SC-2026-041) | una línea por pedido en la consola del servidor (y en `servidor.log` con el supervisor), al terminar: fecha, método, la ruta (el patrón de la que respondió, `/api/admin/entries/:id`, nunca el ID; los dos primeros tramos del camino cuando ninguna respondió), el estado, los milisegundos y el `request_id`, que lleva a su línea de auditoría |
| Lo que nunca se registra | contenido de notas, tokens, secretos, prompts; en el registro de pedidos, tampoco el cuerpo, la consulta ni una cabecera |
| Protección | solo el administrador accede; cada registro desde SC-2026-032 lleva `v: 2` y su `hash` es un HMAC-SHA-256 con una clave derivada de `clave.key` (HKDF, contexto `auditoria`: no es la clave que firma los códigos de respaldo); los registros anteriores conservan su SHA-256 y la comprobación dice desde cuál rige la clave; después de un registro con clave, uno sin ella rompe la cadena. Una vez por día el servidor anota en `auditoria/anclas.jsonl` cuántos registros tiene la cadena y la huella del último, firmados con la misma clave; la comprobación las compara. Copia nocturna fuera del servidor, con la cabeza de la cadena y las anclas |
| Conservación de la base de cuentas (SC-2026-041) | una vez por día (y al arrancar) el servidor borra de `kb_usuarios` los intentos de ingreso de más de `auth.retentionDays` días (90 por omisión, de 30 a 730), salvo los fallos de una cuenta desde su último ingreso, que sostienen su bloqueo; las sesiones del panel y los tokens de OAuth vencidos o revocados hace más de esos días (nunca un token personal), y los enlaces para elegir contraseña usados o vencidos hace más de 30 días. Lo tecleado como usuario que no es una cuenta se guarda como su marca (HMAC con `clave.key`), nunca como texto: puede ser una contraseña escrita en el campo equivocado; el bloqueo por nombre la cuenta igual. Cada purga deja la línea `purgar_cuentas` con cuántos borró. La auditoría del servidor no se toca |
| Conservación (SC-2026-032) | los registros, con la dirección de origen de cada pedido, se conservan **24 meses**. Borrar los meses que pasen ese plazo se programa cuando haga falta (el primero vencería en 2028): hoy no se borra nada, y la cadena no se reescribe |
| Una línea cortada | una escritura que el servidor no llegó a terminar (un corte de luz, un cierre forzado) deja una línea que no es un registro. En el medio no es una manipulación: `verify` la salta y la lista en `saltadas`, la cadena sigue desde el último registro legible y el siguiente se escribe en una línea nueva; `kb auditoria verificar` la nombra y sale con 0. **Al final** (SC-2026-032) es cadena rota (`motivo`: la última línea es ilegible), porque nada después dice qué era: puede ser un final recortado; el próximo registro la deja en el medio. Nadie la edita: el archivo es append-only. Un registro alterado o borrado, un final cortado antes de un ancla o un ancla alterada rompen la cadena (`brokenAt` y `motivo`), y eso sí es un problema: el panel conserva todo y ofrece exportar el mes afectado, nunca «reparar» |

## 6. Confidencialidad y adjuntos

- `interna`: visible para todo usuario con el proyecto permitido. `restringida`: solo para los
  usuarios que la ACL indique (o un vault aparte), con lecturas auditadas.
- **Adjuntos** (`doc/`, solo los carga el administrador): original sin convertir, sha256, límite de
  tamaño. **Nunca se ejecutan**: `.exe`, `.bat`, `.ps1`, `.js`, `.vbs`, `.msi` y documentos con
  macros (`.docm`, `.xlsm`) se rechazan.

## 7. Endurecimiento

- **Servidor**: acceso solo para administradores; `kb-mcp` como servicio con una cuenta sin
  privilegios, acotada a la carpeta del vault y su configuración; HTTPS; puerto abierto solo a la red interna/VPN. Con
  SC-2026-023, la tarea «KB supervisor» arranca con la máquina con la cuenta local `kb-servicio`, sin derecho a
  iniciar sesión (ni en la consola ni por escritorio remoto); la configuración y el vault quedan solo para ella, los
  administradores y quien instaló; el código, de solo lectura; y todo fuera de los perfiles de usuario (`C:\kb\`).
  Lo que no se hace desde la web, a propósito: instalarlo, actualizar su código (sería ejecutar código a distancia) y
  recuperarlo cuando ni el supervisor arranca.
- **Obsidian en el servidor**: sin plugins de la comunidad.
- **Panel de administración**: apagado mientras no se use; encendido, solo en loopback y abierto desde
  el navegador del servidor. En el puerto público, solo con TLS y una aprobación aparte (ADR-015).
- **Clientes**: token en una variable de entorno de usuario; permisos `ask` para las herramientas de escritura.
- **`kb-mcp`**: versión fijada, `npm ci --omit=dev` con lockfile (el servidor no instala TypeScript, Biome ni el cliente de
  MCP de las pruebas) y `npm run audit` (SC-2026-041): los avisos de las dependencias de producción, sin altos ni
  críticos, y la firma del registro de cada paquete; `npm run sbom` escribe el inventario (CycloneDX) en `sbom.cdx.json`.
- **Respuestas HTTP** (SC-2026-041): ninguna dice qué servidor web corre (sin `X-Powered-By`); las cabeceras comunes
  (`X-Content-Type-Options`, `Referrer-Policy`, `Cache-Control`) van también en un rechazo por `Host` u `Origin`; una
  ruta que no existe responde el 404 del servidor en JSON. El texto de más de 1 KB va comprimido (br o gzip, con
  `Vary: Accept-Encoding`), salvo `/mcp` y `/grafos/mcp`, que van como el SDK los escribe.
- **Constructor de grafos** (SC-2026-041): habla solo con los servidores de `graphs.allowedRepoHosts` (sin esa clave,
  con los de las credenciales cargadas): el plan no le entrega otros y el asistente no pregunta por ellos. Una dirección
  con segmentos `.` o `..` (también escritos `%2e`) o con `//` en la ruta se rechaza antes de llegar a git.

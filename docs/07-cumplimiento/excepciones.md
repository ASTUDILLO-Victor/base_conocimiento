# Excepciones a WEB-ENG-STD-001

Lo que el estándar exige y este despliegue no cumple, aceptado a propósito y por un tiempo (plantilla 29.3 del estándar).
Una excepción no arregla nada: dice por qué hoy no se cumple, qué riesgo queda, con qué se mitiga y hasta cuándo vale.
Al vencer, o se cumple el requisito o se vuelve a aprobar con una fecha nueva.

`test/texts.test.ts` comprueba que cada excepción tiene los ocho campos y su vencimiento, y **falla con el nombre de la
excepción cuando le faltan 30 días o menos**: es la alarma para renovarla o cumplir el requisito antes de que venza.

**Aprobación**: pendiente. El administrador lee este documento y lo aprueba escribiendo su nombre y la fecha en cada
campo «Aprobador» (SC-2026-047, criterio 6). Las fechas de vencimiento son las de la decisión del 2026-12-21 (8).

## EXC-01. Revisión por otra persona y ramas protegidas

- **Requisito**: CICD-001, CICD-002 y §28.3: todo cambio lo revisa otra persona antes de integrarse, y la rama principal
  está protegida.
- **Motivo**: hay un solo mantenedor; no existe otra persona que revise ni un servidor de repositorios que proteja ramas.
- **Riesgo**: un error o un cambio malicioso del mantenedor llega a `main` sin una segunda mirada.
- **Mitigación**: cada cambio nace de una spec firmada por el administrador antes de implementarse; la batería completa,
  las pruebas de mutación y una revisión de seguridad por spec cuando toca seguridad; el gancho local de git
  (`scripts/instalar-ganchos.ps1`) frena un `main` que no compila, no pasa el estilo o tiene dependencias vulnerables.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-02. Integración continua

- **Requisito**: CICD-003, CICD-004, CICD-009, SUP-002 y SUP-011: cada cambio pasa por un pipeline que compila, prueba y
  revisa las dependencias, y nada se integra si falla.
- **Motivo**: el repositorio vive en esta PC y no hay servidor de CI (decisión del 2026-11-23: nunca más a GitLab).
- **Riesgo**: una comprobación que se olvida de correr a mano deja pasar un error.
- **Mitigación**: `npm run check` local; el gancho `pre-push` corre los tipos, el estilo y `npm run audit` antes de mover
  `main`, y saltarlo queda dicho en la traza de la spec; la batería completa es un criterio de cada spec.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-03. Lista de materiales de software (SBOM)

- **Requisito**: SUP-006: se publica un SBOM de cada versión.
- **Motivo**: no hay a quién entregarlo: el sistema no se distribuye fuera del equipo.
- **Riesgo**: ante una vulnerabilidad nueva cuesta más saber si una dependencia está presente.
- **Mitigación**: `package-lock.json` con versiones exactas; `npm run sbom` (SC-2026-041) lo genera en el momento en que
  se pida; `npm run audit` revisa las de producción.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-04. Un solo entorno

- **Requisito**: INFRA-014: desarrollo, pruebas y producción están separados.
- **Motivo**: todo corre en una PC; no hay otra máquina para producción.
- **Riesgo**: una prueba o un desarrollo afecta al servidor que usa el equipo.
- **Mitigación**: el código se desarrolla en otra carpeta y otra rama (`kb-mcp-e7`, `etapa-7`) y pasa a `main` solo con
  el servidor detenido; las pruebas usan vaults y configuraciones temporales y una base de cuentas aparte.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-05. La base de cuentas sin TLS

- **Requisito**: DATA-003, INFRA-013 y API-012: la conexión a la base de datos va cifrada.
- **Motivo**: el servidor de MySQL que guarda las cuentas no ofrece TLS.
- **Riesgo**: quien escuche esa conexión ve los hashes de los tokens y los datos de las cuentas, y de ahí salen el rol y
  los proyectos de cada persona.
- **Mitigación**: por la conexión viajan hashes, nunca un token ni una contraseña en claro; el segundo factor va sellado
  con `clave.key`, que no está en la base; la cuenta `kb_app` solo lee y escribe sus tablas; hoy la base corre en esta
  misma PC.
- **Responsable**: el administrador de la base de conocimiento (con el DBA si la base vuelve a otro equipo).
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-06. Sin redirección de HTTP a HTTPS

- **Requisito**: NET-003: lo que llega por HTTP se redirige a HTTPS.
- **Motivo**: el puerto del servidor habla solo TLS; no hay un puerto HTTP que redirigir.
- **Riesgo**: quien escriba la dirección con `http://` recibe un error en vez de llegar.
- **Mitigación**: falla cerrado (nada viaja sin cifrar); la dirección que se reparte en el kit es `https`.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-07. La vuelta de OAuth a cualquier puerto local

- **Requisito**: §4.1: la dirección de vuelta de OAuth se compara exacta.
- **Motivo**: Claude Code abre un puerto local distinto en cada conexión (RFC 8252).
- **Riesgo**: otro programa de la misma máquina podría recibir el código de autorización.
- **Mitigación**: solo vuelve a la propia máquina (`localhost`, `127.0.0.1`, `[::1]`); PKCE S256 obligatorio, así que un
  código sin su verificador no sirve; el código vale 60 segundos y una sola vez.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-08. Respaldos solo en esta PC

- **Requisito**: DR-004, DR-005 y DR-009: hay una copia de los respaldos fuera del equipo y se ensaya restaurarla en otra
  máquina.
- **Motivo**: no hay otra máquina ni almacenamiento fuera de esta PC disponibles hoy.
- **Riesgo**: una falla del disco pierde a la vez el vault, el código, la configuración, la auditoría y sus respaldos
  (hallazgo H-01, alta).
- **Mitigación**: **ninguna suficiente**. El respaldo es diario y cifrado, y el código está además en el repositorio
  remoto; nada de eso protege el vault ni la auditoría de una falla del disco. Por eso vence antes que las demás.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-01-20.

## EXC-09. Sin monitor externo ni alertas

- **Requisito**: OBS-006 y OBS-007: un monitor externo avisa cuando el servicio cae.
- **Motivo**: no hay un servicio de monitoreo ni alguien de guardia.
- **Riesgo**: una caída se nota cuando alguien intenta usar la base.
- **Mitigación**: `/healthz` dice si el servidor y la base de cuentas responden; los avisos y Salud en el panel; el
  resumen diario de avisos por correo cuando hay servidor de correo (SC-2026-051); el supervisor reinicia el servidor si
  se cae (SC-2026-023).
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-10. MySQL sin TLS fuera de esta PC

- **Requisito**: DATA-003 (SC-2026-041 lo deja fuera): si la base de cuentas vuelve a otro equipo, la conexión va cifrada.
- **Motivo**: hoy la base corre en esta PC; si vuelve al servidor de bases de la oficina, ese servidor no ofrece TLS.
- **Riesgo**: el de EXC-05, pero por la red de la oficina.
- **Mitigación**: la de EXC-05; volver a la red exige revisar esta excepción con el DBA.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-11. El MCP sin TLS detrás de un proxy

- **Requisito**: NET-001 (SC-2026-041 lo deja fuera): el MCP nunca sirve HTTP plano fuera de esta PC.
- **Motivo**: el diseño admite un proxy HTTPS delante (el túnel de acceso remoto termina el TLS y habla con el servidor
  dentro de la misma PC).
- **Riesgo**: con una configuración equivocada, el MCP podría quedar en HTTP en la red.
- **Mitigación**: el servidor avisa al arrancar si sirve HTTP fuera de loopback; el panel nunca arranca fuera de loopback
  sin TLS; los tokens viajan solo en cabeceras.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

## EXC-12. Documentos con contenido activo

- **Requisito**: FILE-009 (SC-2026-041 deja fuera lo caro): los archivos subidos se analizan en busca de contenido activo.
- **Motivo**: no hay un analizador de PDF con JavaScript, Word con plantilla remota o CSV con fórmulas que corra en esta
  PC.
- **Riesgo**: quien abre un documento adjunto en su equipo puede ejecutar lo que trae; el servidor nunca lo ejecuta.
- **Mitigación**: se rechazan los formatos con macros y los ejecutables; la vista previa es solo de PDF, en línea y con
  `sandbox`; la guía 2 dice a los revisores cómo abrir un adjunto (vista protegida, antivirus); toda descarga queda en la
  auditoría.
- **Responsable**: el administrador de la base de conocimiento.
- **Aprobador**: pendiente.
- **Fecha**: 2026-12-25.
- **Vencimiento**: 2027-06-21.

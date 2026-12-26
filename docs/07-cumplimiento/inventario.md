# Inventario del sistema

Qué es la base de conocimiento, quién la usa, de qué piezas está hecha, qué datos guarda y con qué clase, y cuánto se
puede perder ante un desastre (§1 de WEB-ENG-STD-001, DR-001). Reemplaza al inventario repartido entre
`docs/02-diseno/arquitectura-despliegue.md` y `docs/06-relevo.md`, que siguen valiendo para el detalle.

## Qué es y quién la usa

`kb-mcp` es la base de conocimiento del equipo de desarrollo: guarda lo que se resolvió y se aprendió (fixes,
funcionalidades, decisiones, conocimiento), el catálogo de los proyectos (módulos, opciones, documentos, el mapa de sus
bases de datos) y los grafos de su código. Los desarrolladores la consultan y escriben desde Claude Code por MCP; los
revisores y los administradores la ven y la administran en un panel web.

| Quién | Cuántos, a la fecha | Cómo entra |
|---|---|---|
| Desarrolladores (lector o contribuidor) | Del orden de diez cuentas | Claude Code con el kit, por MCP y OAuth |
| Revisores y QA | Unos pocos | El panel, con contraseña y segundo factor |
| Administrador | Uno | El panel y la CLI `kb` en la PC del servidor |

## Piezas y puertos

| Pieza | Qué hace | Dónde | Puerto |
|---|---|---|---|
| Servidor `kb-mcp` | El MCP de la base, OAuth y las subidas de documentos | La PC del servidor | 8787, HTTPS |
| Panel de administración | La interfaz web de revisores y administradores | El mismo proceso | 8788, solo en esta PC salvo las redes de `admin.allowedNetworks` |
| `kb-grafos` | El MCP de los grafos de código | El mismo proceso, en `/grafos` | 8787 |
| Constructor de grafos | Clona los repositorios de los proyectos, arma los grafos y trae la historia de las ramas | Proceso hijo del servidor | Ninguno: habla con el servidor por su canal |
| Supervisor | Arranca el servidor, lo reinicia si se cae y guarda sus secretos sellados | Tarea programada de Windows (SC-2026-023) | Ninguno |
| Vault | Las notas en Markdown y los adjuntos, con su historial en git | Carpeta local; no tiene remoto | Ninguno |
| Base de cuentas | Usuarios, contraseñas, segundo factor, sesiones y tokens (`kb_usuarios`) | MySQL; hoy en esta PC | 3306, solo local |
| Acceso remoto | Publica el MCP por HTTPS para trabajar desde fuera de la oficina (Guía 4) | Un túnel en esta PC | El suyo, siempre HTTPS |

## Entornos

Hay **un solo entorno** (excepción EXC-04): la misma PC sirve a todos. El desarrollo se hace en otra carpeta y otra rama
del código, y las pruebas crean vaults, configuraciones y bases temporales; nada de eso toca el servidor que usa el
equipo. El código pasa a `main` solo con el servidor detenido, con una etiqueta de fecha (Guía 1, «Volver a la versión
anterior»).

## Con qué se integra

| Sistema | Para qué | Sentido | Credencial |
|---|---|---|---|
| GitLab de la empresa | Leer los repositorios de los proyectos para los grafos, la evidencia y los borradores desde integraciones | Solo salida, solo lectura | Token de solo lectura por grupo, sellado con `clave.key` |
| Servidor de correo (opcional) | El resumen diario de avisos | Solo salida | `KB_SMTP_PASSWORD` |
| Claude Code de cada persona | Consultar y escribir la base | Entrada | OAuth, tokens de 12 horas |
| Repositorio del código | Guardar el código de `kb-mcp` | Lo empuja el administrador | La suya; a GitLab nunca se sube nada |

## Cuántos datos maneja

A la fecha: miles de notas (solo el mapa de la base de BVG suma 933 tablas), unos cientos de documentos adjuntos, una
decena de cuentas, una línea de auditoría por operación (decenas de miles al año) y del orden de diez grafos de código de
hasta unos 120 MB cada uno. Lo que más crece son los grafos y los adjuntos. La capacidad esperada está en
`rendimiento.md`.

## Las clases de los datos

Las cuatro clases del estándar, aplicadas a lo que guarda el sistema:

| Datos | Clase | Dónde | Quién los ve |
|---|---|---|---|
| Notas del vault (conocimiento técnico) | Interna | El vault | Cada persona, los de sus proyectos |
| Notas marcadas `restringida` | Confidencial | El vault, con cada lectura auditada | Las personas de su proyecto; cada lectura queda en la auditoría |
| Cuentas: nombre, correo, teléfono, cargo, área, intentos con su dirección | Confidencial | La base de cuentas | El administrador (ver `datos-personales.md`) |
| Registro de auditoría | Confidencial | `auditoria/` de la configuración | El administrador de todo el servidor |
| Contraseñas, segundo factor, tokens | Restringida | La base de cuentas, solo sus hashes o sellados | Nadie en claro |
| `clave.key`, la clave del respaldo, la clave del certificado, las credenciales de GitLab | Restringida | La configuración y las variables del supervisor | Solo el proceso del servidor y el administrador |
| Respaldos | Confidencial | La carpeta de respaldos, siempre cifrados | El administrador |
| Configuración (`kb.config.json` y los archivos de estado) | Interna | La carpeta de configuración | El administrador |
| Grafos de código | Interna | La carpeta de grafos | Cada persona, los de sus proyectos |

No hay datos de clase pública: nada de la base se publica fuera del equipo.

## Cuánto se puede perder y en cuánto se vuelve (RPO y RTO)

- **RPO** (cuánto trabajo se puede perder): **un día**. El respaldo cifrado es diario (`backup.hour`); lo escrito después
  del último respaldo se pierde si el disco falla.
- **RTO** (en cuánto se vuelve a estar en marcha): **un día hábil**. Restaurar el último respaldo con `kb restaurar` en una
  PC con Node 24 y git (Guía 1, sección 4.2) y volver a repartir la dirección si cambia.

Las dos cifras son la recomendación de SC-2026-047 y **las confirma el administrador** (criterio 5). Mientras los
respaldos estén solo en esta PC (excepción EXC-08), el RPO real ante una falla del disco no está garantizado.

**Ensayo de restauración en otra máquina**: agendado. Se hace en cuanto haya una segunda máquina, con el último respaldo,
y su resultado se anota aquí.

## Lo que completa el administrador

Lo que solo él sabe (SC-2026-047, criterio 5):

- Quién renueva el certificado HTTPS antes de que venza: _COMPLETAR_.
- Dónde está la segunda copia de la clave del respaldo: _COMPLETAR_.
- La confirmación del RPO y el RTO: _COMPLETAR_.

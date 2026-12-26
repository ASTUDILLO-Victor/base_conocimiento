# Inventario de datos personales

Qué datos de personas guarda la base de conocimiento, dónde, quién los ve y cuánto tiempo se conservan. Empezó con
SC-2026-049 (los datos que agrega el rediseño del panel); SC-2026-047 lo completa con lo que guardan las demás specs
de la etapa 8 y con cómo se atiende un pedido de ver o borrar los datos propios. `test/compliance-docs.test.ts` comprueba que cada dato personal que guarda el servidor está en este inventario.

## Las cuentas

Viven en la base MySQL `kb_usuarios` (`docs/sql/kb_usuarios-v2.sql`) o, sin ella, en `usuarios.json` de la carpeta de
configuración. Nunca en el vault ni en un repositorio git.

| Dato | Dónde | Para qué | Quién lo ve | Cuánto se conserva |
|---|---|---|---|---|
| Usuario (`nombre_usuario`) | `usuario` | Identificar a la persona y firmar lo que escribe | Todos, en la autoría de las entradas | Mientras exista la cuenta; revocada, queda como autor |
| Nombre | `usuario` y la ficha `USR-` del vault | Mostrar quién escribió o revisó | Todos | Igual que el usuario |
| Correo | `usuario` | Entregar el acceso y avisar | Solo un administrador | Mientras exista la cuenta |
| **Teléfono** (opcional) | `usuario_datos.telefono` | Entregar el acceso por un canal privado | Solo un administrador | Hasta que se revoca la cuenta: al revocarla se borra |
| **Cargo** (opcional) | `usuario_datos.cargo` | Saber qué hace la persona al revisar su acceso | Solo un administrador | Mientras exista la cuenta |
| **Área** (opcional) | `usuario_datos.area` | Filtrar a las personas por área | Solo un administrador | Mientras exista la cuenta |
| Quién responde por su acceso | `usuario_datos.responsable` | Saber a quién preguntar si todavía lo necesita | Un administrador; la persona, en su cuenta | Mientras exista la cuenta |
| Vínculo y último día que trabaja | `usuario_datos.vinculo`, `fin_acceso` | Cortar solo el acceso de un proveedor, un temporal o un pasante | Un administrador; la persona, en su cuenta | Mientras exista la cuenta |
| Contraseña y segundo factor | `credencial_contrasena`, `segundo_factor` | Entrar | Nadie: solo su hash y su secreto cifrado | Mientras exista la cuenta |

Las filas de `usuario_datos` se borran con la cuenta (`ON DELETE CASCADE`). La solicitud o el motivo de un alta no se
guardan en la cuenta: quedan en la línea de auditoría de la creación (`crear_usuario`, `cambios: solicitud`).

## Lo que deja el uso

| Dato | Dónde | Para qué | Cuánto se conserva |
|---|---|---|---|
| Intentos de entrada, con su dirección | `intento_acceso` | Frenar el adivinado de contraseñas | `auth.retentionDays`, 90 días por omisión |
| Sesiones y tokens terminados | `token`, `autorizacion` | Saber quién entró y cerrar lo que quedó abierto | `auth.retentionDays`, 90 días por omisión |
| Registro de auditoría: usuario, dirección y operación | `auditoria/*.jsonl` de la configuración | Saber quién hizo qué, con su cadena de hash | No se purga nunca: es la prueba de lo que pasó |
| Uso por persona: búsquedas, lecturas y consultas a grafos por día | `uso/` de la configuración | Indicadores de adopción (nunca el texto de lo buscado) | 12 meses |
| Revisión de los accesos: quién revisó el acceso de quién y cuándo, y el día del aviso de cada revisor | `revisiones-de-acceso.json` de la configuración y la auditoría (`revisar_acceso`, `revocar_usuario` con sus destinos) | Confirmar cada cierto tiempo el rol y los proyectos de cada persona (SC-2026-055) | Mientras exista la cuenta; la auditoría, como toda la auditoría |
| Avisos de cada persona: a quién, qué pasó, quién lo hizo y, en una pregunta, su texto | `avisos.json` de la configuración | Avisar a cada persona lo que le toca (SC-2026-051) | 90 días |
| A quién se asignó cada elemento de las colas, quién lo asignó y por qué, y hasta cuándo está ausente un revisor | `asignaciones.json` de la configuración | Que cada elemento tenga dueño y plazo (SC-2026-052) | Mientras exista el elemento; la ausencia, hasta el día de vuelta |
| Kit instalado y última actividad por MCP | `actividad-kit.json` de la configuración | Saber quién no usa la base | Mientras exista la cuenta |
| Alertas de uso: usuario, dirección y qué hizo de raro | `alertas.json` de la configuración | Avisar de descargas o lecturas masivas, uso fuera de horario y fallos repetidos (SC-2026-056) | Las últimas 500 |
| Vistas guardadas de Entradas: su dueño y sus filtros | `vistas.json` de la configuración | Que cada persona vuelva a sus filtros (SC-2026-066) | Mientras exista la cuenta |
| Correo de quien integró una rama sin tener cuenta | `integraciones.json` de la configuración | Que el administrador asigne esa integración a la persona correcta o la descarte (SC-2026-060) | Hasta que se asigna o se descarta |
| Texto de los documentos adjuntos | `documentos-texto/` de la configuración | Buscar dentro de los archivos (SC-2026-068); si un documento trae datos personales, su texto también | Mientras exista el documento; se rehace del archivo, nunca va al respaldo |

## Lo que la persona escribe en la base

Las notas guardan quién las escribió y quién las revisó (`creado_por`, `actualizado_por`, `responsable`, la ficha `USR-`
de cada persona) y, en las solicitudes de conocimiento, quién las pidió (SC-2026-058). Es parte del conocimiento: sirve
para saber a quién preguntar y queda en el historial de git del vault.

## Cuando alguien pide ver o borrar lo suyo

1. **Confirmar quién lo pide**: por un canal que ya se conoce (su correo de la empresa, en persona), nunca por lo que
   diga el pedido.
2. **Ver lo suyo**: el administrador le entrega su ficha de cuenta (panel, Usuarios → la persona), sus líneas de
   auditoría (Auditoría, filtrada por su usuario, exportada) y su uso (Indicadores, por persona).
3. **Borrar lo suyo**: revocar la cuenta borra su teléfono; el resto de `usuario_datos` se va con la cuenta
   (`ON DELETE CASCADE`) cuando se la borra de la base. Los intentos, las sesiones y los tokens se purgan a los
   `auth.retentionDays`; sus avisos se van a los 90 días; sus vistas guardadas las borra su dueño desde Entradas, y lo que
   espera en `integraciones.json` se descarta desde Integraciones sin entrada.
4. **Responder** por el mismo canal, con lo que se hizo y lo que no se puede hacer (abajo), en el plazo que fije la ley
   aplicable.

**El límite real**: el **historial de git del vault no se reescribe**. Su nombre de usuario queda como autor de las notas
que escribió y en sus commits, y la **auditoría no se purga nunca**: las dos son la prueba de lo que pasó y reescribirlas
rompería la cadena de hash y las anclas de los respaldos. Lo que sí se puede es cambiar el nombre visible de su ficha
`USR-` y quitar de las notas vigentes un dato personal que alguien haya escrito en ellas (queda en las versiones viejas).

## Lo que queda para la revisión legal

La base jurídica del tratamiento y los plazos de respuesta los fija quien corresponda (fuera del alcance de SC-2026-047).
Las preguntas preparadas:

- ¿Con qué base se tratan los datos de las cuentas: la relación laboral o un consentimiento?
- ¿Es aceptable que la autoría y la auditoría se conserven sin plazo, como prueba?
- ¿En cuánto tiempo hay que responder un pedido de ver o borrar los datos propios?
- ¿Hay que informar a alguien si se exponen estos datos, y en qué plazo?

## Fuera del alcance

- El registro de auditoría no guarda los campos de teléfono, cargo ni área; de un cambio de cuenta guarda el rol, los
  proyectos y el último día de acceso, antes y después. La solicitud o el motivo de un alta es texto libre y queda ahí
  para siempre: el formulario pide no escribir datos personales en ella.
- Un respaldo lleva las cuentas (con estos datos) siempre cifrado (SC-2026-025).

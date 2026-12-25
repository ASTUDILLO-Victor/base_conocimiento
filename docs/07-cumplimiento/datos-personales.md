# Inventario de datos personales

Qué datos de personas guarda la base de conocimiento, dónde, quién los ve y cuánto tiempo se conservan. Empezó con
SC-2026-049 (los datos que agrega el rediseño del panel); SC-2026-047 lo completa con el resto de los documentos del
estándar WEB-ENG-STD-001. `test/compliance-docs.test.ts` comprueba que cada dato personal que guarda el servidor está en este inventario.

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

## Fuera del alcance

- El registro de auditoría no guarda los campos de teléfono, cargo ni área; de un cambio de cuenta guarda el rol, los
  proyectos y el último día de acceso, antes y después. La solicitud o el motivo de un alta es texto libre y queda ahí
  para siempre: el formulario pide no escribir datos personales en ella.
- Un respaldo lleva las cuentas (con estos datos) siempre cifrado (SC-2026-025).

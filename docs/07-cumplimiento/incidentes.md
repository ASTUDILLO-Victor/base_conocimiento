# Respuesta a incidentes

Qué hacer cuando algo sale mal con la base de conocimiento: un token robado, una fuga de un secreto, un acceso que no
debió pasar, un borrado, el servidor caído. Sigue los ocho pasos de la sección 17.2 de WEB-ENG-STD-001 con lo que este
sistema ofrece para cada uno (OBS-009, OBS-012). El caso particular de un secreto escrito en el vault tiene además su
runbook en `docs/02-diseno/seguridad.md`, sección 4.

## Severidad

| Severidad | Qué es | Ejemplos | Cuándo se actúa |
|---|---|---|---|
| Crítica | Alguien de fuera del equipo lee o cambia la base, o se filtra una clave restringida | Token de administrador robado y usado; `clave.key` o la clave del respaldo fuera de la PC | De inmediato, aunque sea fuera de horario |
| Alta | Una persona del equipo ve o cambia lo que no debía, o se pierde información | Lectura de una nota restringida de otro proyecto; un borrado sin propuesta; el disco del servidor falla | En el día |
| Media | Un servicio no responde o una regla no se cumplió sin daño a la vista | El servidor caído; la cadena de auditoría con un corte; un secreto escrito en una nota interna | En el día hábil |
| Baja | Un aviso o un uso raro sin consecuencia | Una alerta de uso fuera de horario de alguien conocido; un token vencido que se sigue intentando | En la semana |

## 1. Detección y registro

Por dónde llega un incidente:

- Las **alertas de uso** de Auditoría → Alertas (SC-2026-056): descargas o lecturas masivas, uso fuera de horario,
  fallos repetidos de ingreso y tokens rechazados.
- **Salud** y los avisos de **Inicio**: cadena de auditoría cortada, secretos en el vault, cuentas sin revisar.
- `/healthz` sin responder o con la base de cuentas caída.
- Alguien del equipo que avisa.

Se registra en el momento, en un documento aparte o en una nota restringida del vault: qué se vio, cuándo, quién avisó.

## 2. Clasificación de severidad

Con la tabla de arriba. Ante la duda, la severidad mayor: se baja después de investigar.

## 3. Contención

Lo primero es cortar el acceso, después se entiende el resto:

- **Un token o una cuenta comprometida**: revocar al usuario (panel, Usuarios → Revocar, o `kb usuarios revocar`). Corta
  sus tokens, sus sesiones del panel y lo que Claude Code tenga emitido con OAuth. Si es una contraseña, «Contraseña
  temporal» o «Enlace para elegirla», que cierran todas sus sesiones.
- **Un secreto del servidor filtrado** (la contraseña de la base, la clave del respaldo): Servidor → Secretos de arranque
  los reemplaza y reinicia el servidor. Una credencial de GitLab: Sistema → Grafos → Reemplazar token, y revocarla en
  GitLab.
- **El servidor tomado o en duda**: detenerlo (la tarea «KB supervisor» o la ventana donde corre).
- **Un secreto escrito en una nota**: el runbook de `seguridad.md`, sección 4.

## 4. Preservación de evidencia

Antes de cambiar nada más:

- **La auditoría**: Auditoría → elegir el mes → Exportar (JSONL sin filtros, verificable fuera del servidor por su
  huella). `kb auditoria verificar` comprueba la cadena entera y las anclas diarias.
- **El vault**: el historial de git no se reescribe; anotar el commit actual (`kb version`).
- **Un respaldo en el momento**: Servidor → Respaldo → Respaldar ahora. Queda cifrado, con la auditoría y sus anclas.
- El registro del servidor (Servidor → las últimas 200 líneas) y `servidor.log` de la configuración.

## 5. Investigación y alcance

- Auditoría filtrada por usuario, operación, proyecto o fecha; el `request_id` lleva del panel al commit del vault y a la
  línea de auditoría (trailers `KB-Actor`, `KB-Request-Id`).
- Las lecturas de notas restringidas están todas en la auditoría; las demás lecturas, en el uso por persona y día.
- El historial de una entrada (panel, la entrada → Historial) muestra cada versión con su autor.

## 6. Erradicación y recuperación

- **Una entrada cambiada o borrada**: restaurar la versión (panel, Historial → Volver a esta versión); una entrada
  eliminada también vuelve desde su último commit.
- **El vault o la configuración perdidos**: `kb restaurar` desde el último respaldo, en carpetas nuevas (Guía 1,
  sección 4.2). RPO y RTO en `inventario.md`.
- **Después de una cuenta comprometida**: revisar lo que escribió desde el momento del incidente y devolver o restaurar
  lo que no corresponda; darle una cuenta nueva cuando se confirme que es ella.

## 7. Comunicación

| A quién | Cuándo | Por dónde |
|---|---|---|
| El administrador de la base | Siempre, de inmediato | _COMPLETAR_ |
| El jefe del área de desarrollo | Severidad crítica o alta | _COMPLETAR_ |
| Seguridad de la información de la empresa | Severidad crítica, o datos personales expuestos | _COMPLETAR_ |
| Las personas afectadas | Cuando se expusieron sus datos o se perdió su trabajo | Correo, después de contener |

Si se expusieron datos personales, la comunicación sigue lo que pida la ley aplicable; `datos-personales.md` dice qué se
guarda de cada persona. Los contactos los completa el administrador (SC-2026-047, criterio 5).

## 8. Revisión posterior

En la semana siguiente: qué pasó, por qué, qué lo habría detectado antes y qué se cambia. Lo que se cambia en el código
nace como una spec; lo que se aprende se registra en la base como conocimiento (restringido si hace falta).

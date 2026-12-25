---
id: SC-2026-049-datos-que-agrega-el-rediseno
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-23
actualizada: 2026-12-25
programa: Etapa 8 — pedido del 21/12 (rediseño del panel recibido el 23/12)
paso: —
horas: 26
depende_de: [SC-2026-042]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/access/ (usuarios en MySQL)      # los datos de la persona: cargo, área, teléfono, responsable, vínculo, hasta cuándo
  - kb-mcp/src/knowledge/ (esquema de la ficha) # proyecto: responsable, área, criticidad, etapa, en uso desde; documento: clase, responsable, revisar
  - kb-mcp/src/http/admin/ (router, schemas)   # la API del panel acepta y devuelve esos datos
  - kb-mcp/src/config/                          # la lista de áreas
  - kb-mcp/web/                                  # los campos que el rediseño ya muestra con «—»
  - kb-mcp/docs/04-panel-administracion.md, docs/02-diseno/ (inventario de datos personales)
cumplimiento:
  datos_personales: true        # el teléfono, el cargo y el área de una persona
  datos_pago: false
  toca_auth: true               # «Trabaja hasta» limita el acceso; «Quién puede verlo» es la restricción de una nota
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-049 — Los datos que agrega el rediseño del panel

## Problema
El rediseño del panel recibido el 2026-12-23 (`base_conocimiento\Rediseño del panel (1).zip`) muestra, filtra y edita
datos que el servidor no guarda. El usuario decidió ese día hacer en la SC-2026-042 la parte visual, con esos campos
mostrando «—», y llevar los datos a una spec aparte: esta.

## Evidencia (el rediseño marca cada agregado con su átomo `Nuevo`)
- **Usuarios** (`components/organisms/UserForm.js`, `UserDetails.js`, `UserTable.js`, `pages/UsersPage.js` del
  rediseño): teléfono (opcional, «para entregarle su acceso»), cargo, área, quién responde por su acceso, vínculo
  (personal de la empresa, proveedor externo, temporal o pasante), «trabaja hasta» (solo si no es personal de la empresa)
  y la solicitud o motivo del alta. La lista filtra por área. Las cuentas viven en MySQL y no tienen ninguno de esos
  campos.
- **Proyectos** (`ProjectForm.js`, `ProjectFacts.js`, `pages/ProjectsPage.js`): responsable, área que lo usa,
  criticidad (alta: detiene la operación; media; baja), etapa (activo, en mantenimiento, retirado) y «en uso desde». La
  lista filtra por área y criticidad. La ficha de un proyecto (`PRY-…`, en el vault) no tiene esos campos.
- **Documentos** (`DocumentForm.js`, `DocumentDetails.js`): clase (manual, contrato, documento técnico, acta, pruebas),
  «quién puede verlo» (interna: todo el equipo; confidencial: solo el proyecto), quién lo mantiene al día y «revisar de
  nuevo el». Las notas ya tienen `confidencialidad` (`interna` o `restringida`, `src/knowledge/sensitivity.ts`), que
  solo cambia con una propuesta `marcar_restringida` aprobada (SC-2026-041).
- **Las áreas** son seis fijas en el rediseño (`components/molecules/Datos.js`): Desarrollo, Soporte, Calidad,
  Infraestructura, Producto y Proyectos.
- **Lo que ya existe**: la última actividad de cada persona (`kitUsage.ultima_actividad`) y las rutas de la API que usa
  el rediseño (todas están en `src/http/admin/router.ts`).

## Comportamiento esperado
- **Usuarios**: el administrador carga y cambia los datos de la persona al crearla y en su ficha; la lista los muestra y
  filtra por área. El teléfono, el cargo y el área solo los ve un administrador. La solicitud o motivo queda en el
  registro de auditoría del alta, no en la cuenta. Con «trabaja hasta», la cuenta no puede vencer después de ese día
  (ni al renovarla) y el aviso de vencimiento la incluye 14 días antes.
- **Proyectos**: los cinco datos van en la ficha del proyecto, en el vault, y se cambian como cualquier campo de la ficha;
  la lista filtra por área y criticidad.
- **Documentos**: la clase, el responsable y «revisar de nuevo» van en la ficha del documento. Llegada la fecha, el
  documento aparece en Inicio y en Salud como «para revisar», igual que una entrada que cumple 180 días (SC-2026-035).
  «Quién puede verlo» es la `confidencialidad` de siempre: confidencial es `restringida`, y cambiarla sigue pidiendo la
  propuesta aprobada.
- **Las áreas** salen de la configuración (`areas`, con las seis del rediseño por omisión), así se cambian desde el
  panel sin tocar código.

## Contrato
```yaml
- GET/POST/PATCH /api/admin/users[/:user]:  datos { cargo?, area?, telefono?, responsable?, vinculo, fin_acceso? }
  # POST acepta además «solicitud», que va al registro de auditoría del alta
- La ficha de un proyecto: responsable, area, criticidad (alta | media | baja), etapa (activo | mantenimiento |
  retirado), en_uso_desde (fecha)
- La ficha de un documento: clase, responsable, revisar_el (fecha)
- Configuración: areas: [texto]                 # clave caliente, cambiable desde Sistema → Servidor
- MySQL: una migración que agrega los datos de la persona a la tabla de usuarios
```

## Criterios de aceptación
1. `[mecanico]` la API guarda y devuelve los datos de la persona; un revisor no recibe teléfono, cargo ni área.
2. `[mecanico]` con «trabaja hasta», crear o renovar no deja la cuenta vencer después de ese día.
3. `[mecanico]` la ficha de un proyecto y la de un documento validan sus campos nuevos (valores fuera de la lista se
   rechazan con su sugerencia).
4. `[mecanico]` un documento con «revisar el» vencido aparece en Inicio y en Salud.
5. `[mecanico]` «Quién puede verlo» es `confidencialidad`: cambiarla desde el panel pide la propuesta aprobada.
6. `[mecanico]` las áreas salen de la configuración y se cambian desde el panel.
7. `[mecanico]` el inventario de datos personales (SC-2026-047) incluye el teléfono, el cargo y el área.
8. `[manual]` en el servidor real: cargar los datos de una persona, de un proyecto y de un documento, y verlos en las
   listas y los filtros del panel.

## Alcance
- El servidor (cuentas, ficha, API, configuración) y los campos del panel que hoy muestran «—».

## Fuera de alcance
- Lo visual del rediseño: es la SC-2026-042.
- Una revisión periódica de los accesos por quien responde por ellos: queda como dato, sin flujo.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 5 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **«Quién puede verlo»**: ¿es la confidencialidad de hoy o un campo nuevo? **Recomendación**: la de hoy (`restringida`
   = solo el proyecto), con su regla de la propuesta aprobada; dos campos para lo mismo se contradirían.
2. **«Trabaja hasta»**: ¿solo informa o limita el acceso? **Recomendación**: limita (la cuenta no vence después de ese
   día), porque un acceso de un proveedor o un pasante tiene que cortarse solo.
3. **Teléfono**: ¿se guarda? **Recomendación**: sí, opcional y visible solo para un administrador, como dice el
   rediseño («para entregarle su acceso»); entra en el inventario de datos personales y se borra con la cuenta.
4. **Las áreas**: ¿fijas o configurables? **Recomendación**: configurables, con las seis del rediseño por omisión.
5. **La solicitud o motivo**: ¿en la cuenta o en la auditoría? **Recomendación**: en el registro de auditoría del alta,
   que ya guarda quién la creó y cuándo.

## Trazas
- 2026-12-23: borrador. El usuario decidió ese día hacer la parte visual del rediseño en la SC-2026-042, con estos
  campos en «—», y esta spec aparte para los datos. Origen: el inventario de los átomos `Nuevo` del rediseño.
- 2026-12-24: la «Auditoría del panel Base de conocimiento» del 2026-12-23 cuenta como adelantados por el prototipo el
  responsable y la criticidad del proyecto, el fin de acceso y la vigencia del documento: son los datos de esta spec.
  Sobre ellos construyen SC-2026-052 (plazos por criticidad), 055 (revisión de accesos, que deja de ser «solo dato»),
  057 (vencimientos), 062 (verificación por criticidad), 064 (cierre de proyecto) y 068 (vigencia).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: **implementada** en `etapa-7` (sesión autónoma); falta el criterio 8 manual y pasar el esquema de la base
  real a la versión 2.
  - **La persona.** `datos` en la cuenta (`src/access/users.ts`), en MySQL en la tabla nueva `usuario_datos`
    (`src/access/mysql-users.ts`) o en `usuarios.json`. La API los toma en `POST` y `PATCH /users` y los devuelve; el
    teléfono, el cargo y el área solo a un administrador (`getUser` y la sesión le dan a cualquier otro rol solo quién
    responde, el vínculo y el último día, por lista de lo que puede ir). La solicitud va a la línea de auditoría del alta
    (`cambios: solicitud`).
  - **«Trabaja hasta» limita** (recomendación 2): el token nunca vence después de ese día al crearlo, renovarlo o
    editarlo (`cappedExpiry`); un `vence` posterior pedido a mano es 400; renovar con el día ya pasado es 400.
  - **El proyecto y el documento.** Sus campos van en la ficha y en el esquema (`policy/frontmatter.schema.json`); el área
    se comprueba contra la configuración y el responsable contra las personas activas (`src/service/card-fields.ts`), al
    crear y en «Editar campos». Un documento con «revisar el» vencido sale en Salud («Documentos para revisar») y en
    Inicio. «Quién puede verlo» es la confidencialidad de siempre (recomendación 1).
  - **Las áreas** son la clave caliente `areas` (recomendación 4), que `/api/admin/config` devuelve al panel.
  - **El panel** guarda lo que el rediseño mostraba con «—»: formularios, fichas, listas y los filtros por área y
    criticidad. La hoja de estilos no cambió (mismo hash).
  - **Decisiones al implementar.**
    - **Tabla aparte en vez de ALTER.** Los datos de la persona van en una tabla 1:1, `usuario_datos`, con `ON DELETE
      CASCADE`. Así el script sigue sin `ALTER` y pasar de la versión 1 a la 2 es correr `docs/sql/kb_usuarios-v2.sql`
      sobre la base (SCHEMA_VERSION 2; un servidor nuevo no arranca contra una base v1).
    - **Lo que ya existía.** El responsable del proyecto es `responsables` y la etapa es `estado_proyecto`: dos campos
      para lo mismo se contradirían, como en la recomendación 1.
    - **Al revocar se borra el teléfono.** Estaba para entregar el acceso; el cargo y el área quedan con la cuenta.
    - **El inventario** empieza en `docs/07-cumplimiento/datos-personales.md`, la carpeta que SC-2026-047 completa.
  - **Revisión de seguridad** (agente `security-reviewer`, por `toca_auth`): aprobación condicionada, con 2 hallazgos
    medios y 4 menores, todos arreglados en esta spec.
    - S1: la sesión del panel devolvía todos los datos de la persona a cualquier rol. Ahora va por lista de lo permitido
      (`personDataForOwner`).
    - S2: «trabaja hasta» no cortaba la contraseña, la sesión abierta ni OAuth. Ahora `activeUser` (por donde pasan
      todas las entradas) y `verify` cortan desde el fin de ese día, también los tokens ya emitidos.
    - S3: un último día escrito a mano que no es fecha ya no levanta el límite. El registro queda aparte y
      `accessEnded`/`cappedExpiry` lo toman como terminado.
    - S4: un último día para el personal de la empresa se rechaza, en vez de descartarse en silencio.
    - S5: el teléfono solo acepta espacios simples. El cargo, la solicitud y los nombres de área rechazan los controles
      C1, los separadores de línea y las marcas bidi y de ancho cero. El inventario ya no promete de más sobre la
      auditoría, y el campo de la solicitud pide no escribir datos personales.
    - S6 (el mensaje del responsable deja saber si un usuario existe) queda como está: los nombres ya están en las fichas
      `USR-`.
  - **Pruebas.** `test/person-data.test.ts` cubre los criterios 1 a 6 y los arreglos de seguridad.
    `test/compliance-docs.test.ts` cubre el criterio 7. `test/mysql-users.test.ts` prueba `usuario_datos` y la migración
    de una base v1 corriendo el mismo script. `test/web-redesign.test.ts` prueba lo que envía el panel y sus filtros.
  - Mutaciones (`herramientas/mutaciones-sc049.json`) 21/21. Tipos y lint en 0.

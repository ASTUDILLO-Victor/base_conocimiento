---
id: SC-2026-055-revision-de-accesos
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-25
programa: Etapa 8 — auditoría del panel del 23/12
paso: —
horas: 20
depende_de: [SC-2026-049, SC-2026-051, SC-2026-052]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/users.ts                 # revocar con reasignación; la campaña de revisión
  - kb-mcp/src/access/ (usuarios en MySQL)       # cuándo se revisó cada acceso y quién lo confirmó
  - kb-mcp/src/http/admin/ (router, schemas)    # las rutas de la revisión y el revocar con destino
  - kb-mcp/src/config/                          # cada cuántos días se revisa un acceso
  - kb-mcp/web/ (Usuarios, Inicio)               # la lista de accesos por revisar y el diálogo de revocar
cumplimiento:
  datos_personales: true        # quién confirmó el acceso de quién, y cuándo
  datos_pago: false
  toca_auth: true               # la revisión cambia roles y proyectos, y revoca
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-055 — La revisión periódica de los accesos y la reasignación al revocar

## Problema
Nadie confirma cada cierto tiempo que el rol y los proyectos de cada persona siguen siendo los que corresponden: el token
vence, pero se renueva sin mirar qué puede hacer. Y al revocar a alguien, lo que tenía a cargo (fix, funcionalidades,
proyectos, módulos) queda a nombre de una cuenta que ya no entra. La auditoría del 2026-12-23 lo marca como hallazgo 5.

## Evidencia
- Revocar solo archiva la ficha y corta el token (`src/service/users.ts:432-447`); el diálogo pide confirmar y nada más
  (`web/pages/UserDetailPage.js:311-321`: «La ficha USR-… queda archivada: sigue como autora de lo que escribió»).
- Lo que una persona tiene a cargo: `responsable` de cada fix y funcionalidad (`policy/frontmatter.schema.json:142-148`,
  `:156-160`), `responsables` del proyecto y del módulo (`:72`, `:90`), y las asignaciones de la SC-2026-052.
- El token vence a los 365 días como máximo (`web/core/users.js:63`); Inicio avisa 14 días antes
  (`src/service/health.ts:86`, `:286`) y Usuarios filtra «Sin actividad en N días» (`web/pages/UsersPage.js:109`). Ninguno
  pregunta si el acceso sigue siendo el correcto.
- La SC-2026-049 (borrador) agrega «quién responde por su acceso» y «trabaja hasta», y deja la revisión periódica
  «como dato, sin flujo» (su «Fuera de alcance»).

## Comportamiento esperado
- **La revisión**: cada `access.reviewDays` días (90 por omisión) cada cuenta activa queda «por revisar». La revisa quien
  responde por su acceso (SC-2026-049) o, si nadie, un administrador de sus proyectos. Para cada una elige:
  **sigue igual**, **cambiar** (rol o proyectos, con la edición de hoy) o **revocar**. La decisión queda en la auditoría
  (`revisar_acceso`) con quién la tomó.
- **Dónde se ve**: Usuarios filtra «Accesos por revisar»; «Mi día» (SC-2026-052) y los avisos (SC-2026-051) le dicen a
  cada revisor cuántos tiene. Una revisión vencida hace más de 14 días es un problema en Salud.
- **Revocar con destino**: antes de confirmar, el diálogo lista lo que la persona tiene a cargo, agrupado (fix y
  funcionalidades abiertos, proyectos y módulos, asignaciones) y pide un destino por grupo: otra persona o «dejar sin
  responsable», explícito. Revocar cambia las fichas en un solo commit, con el trailer de quién lo pidió.
- Las propuestas abiertas de la persona revocada no se reasignan: siguen esperando su revisión, con su autor.

## Contrato
```yaml
- Configuración: access.reviewDays: entero (30–365, por omisión 90)     # clave caliente
- MySQL: usuario.revisado_en (fecha y hora), usuario.revisado_por (usuario)
- GET  /api/admin/users?por_revisar=true            # las cuentas cuya revisión venció, del alcance de quien pide
- POST /api/admin/users/:user/revision  { decision: sigue | cambiar | revocar, rol?, proyectos? }
- GET  /api/admin/users/:user/a-cargo               # lo que tiene a cargo, agrupado
- POST /api/admin/users/:user/revoke  { destinos: { <grupo>: <usuario> | null } }   # null = sin responsable
- Auditoría: revisar_acceso, revocar_usuario (con los destinos)
```

## Criterios de aceptación
1. `[mecanico]` una cuenta sin revisar en `access.reviewDays` días aparece en `por_revisar`; al confirmarla «sigue igual»,
   sale de la lista y la auditoría guarda quién y cuándo.
2. `[mecanico]` la revisan quien responde por su acceso o un administrador de sus proyectos; otro revisor recibe 403.
3. `[mecanico]` revocar sin un destino por cada grupo con algo a cargo se rechaza y no cambia nada.
4. `[mecanico]` revocar con destinos cambia `responsable` y `responsables` en un solo commit, y la cuenta queda revocada.
5. `[mecanico]` una revisión vencida hace más de 14 días aparece en Salud.
6. `[manual]` en el servidor real: revisar dos accesos (uno sigue, otro cambia de proyectos) y revocar una cuenta de
   prueba reasignando sus fix.

## Alcance
- El servidor (cuentas, revisión, revocar con destino, configuración) y Usuarios, Inicio y Salud en el panel.

## Fuera de alcance
- Enviar la revisión por correo: los avisos son los de la SC-2026-051.
- Reasignar la autoría de lo escrito: el autor de una entrada no cambia nunca.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 4 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Revierte en parte la SC-2026-049**, que dejó la revisión «como dato, sin flujo». **Recomendación**: hacerla, porque
   es el hallazgo 5 de la auditoría y los datos (quién responde, hasta cuándo) ya los trae la 049.
2. **Cada cuánto**: **Recomendación**: 90 días por omisión (la «campaña trimestral» de la auditoría), configurable.
3. **¿Una revisión vencida corta el acceso?** **Recomendación**: no; avisa y sale en Salud. Cortar solo lo hace
   «trabaja hasta» (SC-2026-049) o una persona.
4. **«Dejar sin responsable»**: **Recomendación**: permitirlo, pero explícito por grupo, para que nunca quede algo a cargo
   de una cuenta revocada sin que alguien lo haya decidido.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), hallazgo 5 (página 1) y pantalla Usuarios
  (página 2). Relacionadas: SC-2026-049 (quién responde, trabaja hasta), SC-2026-051 (avisos), SC-2026-052 (asignaciones).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.
- 2026-12-25: **implementada** en `etapa-7` (sesión autónoma); falta el criterio 6 manual.
  - **La revisión** (`src/service/access-review.ts`, recomendaciones 1 y 2): cada `access.reviewDays` días (90 por
    omisión, de 30 a 365, en caliente) cada cuenta activa de una persona queda por revisar, contados desde su última
    revisión o, si nunca se revisó, desde que se creó (una fecha ilegible la deja vencida: nunca falla abierta). La revisa
    quien responde por su acceso (el dato de SC-2026-049) o un administrador que gestiona sus proyectos; nadie la suya.
    Decisiones: `sigue` (que puede llevar el rol y los proyectos que se vieron: si cambiaron, 409), `cambiar` (la edición
    de siempre, del administrador) y `revocar` (el revocar con destino). Auditoría `revisar_acceso`.
  - **Decisión al implementar (dónde se guarda)**: la spec nombraba columnas nuevas en `usuario` de MySQL. Se guarda en
    `<configDir>/revisiones-de-acceso.json`, igual con las cuentas en archivo o en la base y sin tocar el esquema de la
    base real (como la tabla aparte de SC-2026-049). Queda en el inventario de datos personales.
  - **Dónde se ve**: Usuarios → «Accesos por revisar» (`GET /users?por_revisar=true`), «Revisión del acceso» en la ficha
    de la persona (con «Sigue igual», «Cambiar el rol o los proyectos» y «Revocar»), «Mi día» (con «Sigue igual» ahí
    mismo para quien responde sin ser administrador), Inicio (`accesos_por_revisar` en `/status`), un aviso por día a
    cada revisor (`accesos_por_revisar`) y Salud: una revisión vencida hace más de 14 días es el problema «Accesos sin
    revisar». Una revisión vencida no corta el acceso (recomendación 3).
  - **Revocar con destino** (recomendación 4): `GET /users/:user/a-cargo` agrupa lo que la persona tiene a cargo (fix,
    funcionalidades y opciones nuevas abiertos de los que es `responsable`, proyectos y módulos de cuyos `responsables`
    es parte, asignaciones de las colas) y `POST /users/:user/revoke` pide un destino por grupo con algo: otra persona o
    `null`, explícito. Las fichas cambian en el mismo commit que archiva la ficha `USR-`, con el trailer `KB-Pedido-por`;
    las asignaciones pasan con su plazo y se avisa a quien las recibe; la auditoría guarda cada destino. Un fix o una
    funcionalidad «sin responsable» queda con `responsable: desconocido`, porque el esquema lo exige. La CLI suma
    `--a <usuario>` y `--sin-responsable`; `DELETE /users/:user` sigue para quien no tiene nada a cargo.
  - **Revisión de seguridad** (agente `security-reviewer`, por `toca_auth`): aprobada con condiciones, sin bypass de
    autorización. Arreglado en esta spec:
    - SEC-1: el destino se valida para cada elemento, como reasignar uno por uno (de su proyecto; una verificación o una
      propuesta, un revisor del proyecto que no la escribió ni la pidió), y un administrador limitado no revoca a quien
      tiene a cargo algo de otros proyectos.
    - SEC-2: una nota que no cumple las reglas por algo propio no frena la revocación: queda como estaba y la respuesta la
      nombra en `sin_reasignar`; la CLI puede pasar destinos.
    - SEC-3: el token se corta apenas se confirma el commit; las asignaciones, después, sin poder impedirlo.
    - SEC-4: un administrador limitado no ve en `a-cargo` lo de otros proyectos (`fuera_de_su_alcance` lo cuenta), y la
      revisión y `a-cargo` responden 403 igual para «no es suya» que para «no existe».
    - SEC-5: «Sigue igual» confirma lo que se vio. También: los enlaces con alias o encabezado a la persona se quitan
      todos, y quien responde sin ser administrador confirma desde «Mi día».
    - Quedan como están, a sabiendas: el aviso diario sin cerrojo (dos minutos a la vez podrían repetirlo) y que un
      rechazo de la revisión no nombre la cuenta en la auditoría, como el resto de la aplicación.
  - **Pruebas**: `test/access-review.test.ts` (los 5 criterios mecánicos, las rutas por HTTP y la revisión de
    seguridad), `web.test.ts` (el diálogo, la ficha, Salud e Inicio) y el conteo de claves de `server-config.test.ts`.
  - **Mutaciones**: 20/20 detectadas (`herramientas/mutaciones-sc055.json`); la de las cuentas revocadas sobrevivió la
    primera vez (la revocada de la prueba no estaba vencida) y murió con una revocada vencida.

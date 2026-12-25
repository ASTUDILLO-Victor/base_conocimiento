---
id: SC-2026-055-revision-de-accesos
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-24
actualizada: 2026-12-24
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

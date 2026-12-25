---
id: SC-2026-062-verificacion-por-prioridad-y-criticidad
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
depende_de: [SC-2026-049]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/verification-queue.ts   # el orden por prioridad, con su motivo
  - kb-mcp/src/knowledge/freshness.ts          # el plazo de revisión según la criticidad del proyecto
  - kb-mcp/src/config.ts                       # plazos y listas de control (claves calientes)
  - kb-mcp/src/service/ (veredicto)            # la lista de control queda en la nota del veredicto
  - kb-mcp/web/ (Verificación, VerdictBox)     # «por qué está arriba» y la lista al dar el veredicto
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-062 — Verificación por prioridad, plazos según la criticidad y lista de control por tipo

## Problema
La cola de verificación va de la más antigua a la más nueva: una entrada que todos leen, o un fix crítico, espera
detrás de una vieja que nadie usa. Todo lo verificado se revisa de nuevo a los 180 días, sea de un proyecto crítico o
no. Y el veredicto es una nota libre: cada revisor comprueba lo que recuerda.

## Evidencia
- `src/service/verification-queue.ts:210,221`: «the oldest first»; el orden es solo la fecha de creación.
- `src/service/verification-queue.ts:103-107`: lo reportado entra a la cola, pero al final, sin pasar adelante.
- `src/usage/usage.ts:44-46,59`: el servidor ya sabe cuántas lecturas tiene cada entrada y si tiene un reporte abierto.
- `policy/frontmatter.schema.json:146`: los fix tienen `severidad` (crítica, alta, media, baja); ni la cola ni el plazo
  la usan.
- `src/knowledge/freshness.ts:4-12,28-33`: la revisión es a los 180 días fijos, solo para conocimiento, decisión y
  arquitectura.
- Borrador `SC-2026-049`: agrega la criticidad del proyecto (alta, media, baja), sin efecto en el orden ni en el plazo.
- `src/mcp/schemas.ts:132`, `web/core/verification.js:67-73` y `web/components/organisms/VerdictBox.js:32`: el veredicto
  (`set_verdict`) es una elección y una nota de 20 caracteres o más, sin lista de lo que hay que comprobar.

## Comportamiento esperado
- **Prioridad.** La cola se ordena por un puntaje, y el que tiene el mismo puntaje se ordena por antigüedad. El puntaje
  suma lecturas de los últimos 30 días, reportes abiertos, la `severidad` del fix, la criticidad del proyecto y los días
  en espera, para que nada quede abajo para siempre. Cada fila dice por qué está arriba (p. ej. «crítica · 12 lecturas
  · 1 reporte»). El filtro «Más antiguas primero» deja el orden de hoy.
- **Plazos según la criticidad.** La revisión de lo verificado deja de ser 180 días para todo: depende de la criticidad
  del proyecto (alta, 90 días; media, 180; baja, 365, configurables). Un proyecto sin criticidad sigue con 180. Cambiar
  la criticidad recalcula la fecha, que sigue sin guardarse (SC-2026-035).
- **Lista de control por tipo.** Al dar el veredicto «Verificada», el revisor responde cada punto de la lista de ese tipo
  con «Sí», «No» o «No aplica». Ejemplos para un fix: «Se reprodujo o se leyó el síntoma», «Los commits están en la
  rama», «Hay una prueba que lo cubre», «Dice la causa raíz». Un «No» impide verificar y sugiere devolverla. Las
  respuestas quedan en la nota del veredicto, en el historial de la entrada. Las listas salen de la configuración, con
  una por omisión para cada tipo.

## Contrato
```yaml
- GET /api/admin/verification:  + prioridad (número) y motivo ([texto]) por fila; ?orden=prioridad (omisión) | antiguedad
- Configuración (calientes):
    revision_dias: { alta: 90, media: 180, baja: 365, sin_criticidad: 180 }
    prioridad_pesos: { lecturas_30d, reporte_abierto, severidad, criticidad, dia_en_espera }   # con valores por omisión
    listas_control: { fix: [texto], funcionalidad: [texto], conocimiento: [texto], decision: [texto], ... }
- Operación set_verdict (PATCH /api/admin/entries/:id y MCP update_entry):  + control: [{ punto, respuesta: si | no |
    no_aplica }]   # obligatoria para «verificado» cuando el tipo tiene lista; un «no» rechaza con «devuélvala»
- MCP: la descripción de update_entry nombra la lista de control de set_verdict
```

## Criterios de aceptación
1. `[mecanico]` con dos entradas del mismo día, la más leída va primero. Un fix `critica` pasa adelante de uno `baja`.
   Una entrada con reporte abierto sube. A igual puntaje, la más antigua primero. Cada fila trae su motivo.
2. `[mecanico]` una entrada que espera mucho termina arriba aunque no tenga lecturas.
3. `[mecanico]` con el proyecto en criticidad alta, la revisión vence a los 90 días de verificada y no a los 89. Sin
   criticidad, a los 180, como hoy.
4. `[mecanico]` verificar un fix sin responder su lista se rechaza; un «No» se rechaza y sugiere devolverla. Las
   respuestas quedan en la nota del veredicto y en el historial.
5. `[mecanico]` las listas, los plazos y los pesos se cambian desde Sistema → Servidor sin reiniciar.
6. `[manual]` en el servidor real: la cola ordenada con su motivo, y un veredicto con su lista.

## Alcance
- El orden de la cola, los plazos de revisión, la lista de control en `set_verdict` (panel y MCP), la configuración,
  Verificación, `docs/04` y la ayuda de la pantalla.

## Fuera de alcance
- Plazos para la primera verificación (fechas límite por entrada): los da la asignación de la SC-2026-052.
- Asignar revisores: SC-2026-052.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **Cambia dos reglas firmadas.** La SC-2026-035 (verificada) fijó la revisión a los 180 días para todo; aquí depende de
   la criticidad. La SC-2026-018 (verificada) ordenó la cola «de la más antigua a la más nueva»; aquí va por prioridad.
   **Recomendación**: aceptar las dos. Sin criticidad cargada, el plazo queda en 180. La opción «Más antiguas primero»
   conserva el orden de hoy.
2. ¿La lista de control es obligatoria? **Recomendación**: sí, para «Verificada». Una lista que se puede saltar no cambia
   cómo se verifica. Para «Devuelta» y «No verificable» basta la nota de hoy.
3. ¿Qué pesa más en la prioridad? **Recomendación**: un reporte abierto y la severidad crítica. Son daño ya visto. Las
   lecturas ordenan el resto. Los pesos quedan en la configuración.

## Trazas
- 2026-12-24: borrador. Origen: «Auditoría del panel Base de conocimiento» del 2026-12-23
  (`base_conocimiento\Auditoria del panel Base de conocimiento.pdf`), pantalla Verificación, página 2: «ordena por
  antigüedad; todo lo verificado se revisa a los 180 días, sea crítico o no» → «prioridad por uso y gravedad, plazos
  según criticidad y lista de control por tipo de entrada». Relacionadas: SC-2026-018 (cola), SC-2026-035 (revisión a
  180 días), SC-2026-049 (criticidad del proyecto), SC-2026-052 (dueño y plazo).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.

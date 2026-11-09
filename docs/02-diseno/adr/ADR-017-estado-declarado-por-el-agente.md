---
id: ADR-017
tipo: decision
titulo: El agente declara el estado de lo que registra
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-04
fecha_decision: 2026-11-04
---

# ADR-017 — El agente declara el estado de lo que registra

> Aprobada por el usuario el 2026-11-04, con el inventario de lo que falta a la base y al panel.

## Contexto
`create_entry` escribía `estado_cambio: resuelto` en todo fix o funcionalidad que llegaba sin ese
campo, y `estado_decision: aceptada` en toda decisión. En la primera prueba en red, el agente de una
desarrolladora registró un fix cuya sección «Pruebas» decía pendiente y que no tenía commit ni ticket;
quedó como resuelto, y la propia desarrolladora lo notó al releerlo en otra sesión. El campo
`campos.estado_cambio` existía, pero nada obligaba a usarlo y el esquema de la herramienta no lo
mostraba: el modelo no tenía por qué saber que había un estado que declarar.

Un fix que figura resuelto sin estarlo es peor que uno sin estado: otro desarrollador lo toma como
hecho y deja de investigar.

## Decisión
1. **`create_entry` por MCP recibe `estado`** y lo exige en fix, funcionalidad y decisión. El esquema
   de la herramienta (`createEntryToolInput`) enumera los valores y comprueba que sean los del tipo:
   `reportado`, `en-analisis`, `resuelto`, `verificado` o `descartado` para un cambio; `propuesta`,
   `aceptada`, `reemplazada` o `rechazada` para una decisión. Un tipo sin estado (módulo, opción,
   arquitectura, conocimiento, opción nueva) lo rechaza con `INVALID_ARGUMENT`.
2. **El servicio escribe el estado declarado** en `estado_cambio` o `estado_decision`
   (`STATE_FIELD` en `knowledge/types.ts`) y conserva la omisión anterior solo para quien no lo pasa:
   el panel y la CLI, que no crean cambios. Las constantes del servidor y el esquema de `policy/`
   listan los mismos valores; una prueba lo comprueba.
   _Desde la Fase K (2026-11-09), el panel crea cambios y decisiones («Nueva entrada»): la API admite
   `estado` como opcional, y el formulario lo ofrece con la omisión elegida, así lo declara la persona._
3. **Los textos para el agente lo acompañan**: la descripción de `estado` explica cada valor, la de
   `create_entry` dice que un fix sin commit o sin probar es `en-analisis`, y la regla de cierre
   (`RULES`, repetida en el bloque del `CLAUDE.md` del README) pide el estado real.

## Consecuencias
- Un agente que no declare el estado recibe un error de validación con los valores admitidos; no se
  registra nada hasta que lo diga.
- El estado sigue siendo lo que el agente afirma: el servidor no lo verifica. Lo que cambia es que
  ya no lo inventa.
- `update_entry` con `set_field` sigue cambiando `estado_cambio` y `estado_decision` sin exigir
  nada más: el valor lo valida el esquema.

## Alternativas
- **Cambiar la omisión a `en-analisis`**: una línea, pero sigue escribiendo un estado que nadie
  afirmó, y un fix probado y con commit quedaría como en curso.
- **Deducir el estado de las secciones** («Pruebas» vacía → en análisis): frágil y opaco; el modelo
  sabe mejor que el servidor en qué quedó la tarea.

---
id: SC-2026-019-veredicto-con-contenido-y-devolucion
tipo: cambio
clase: contrato
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-01
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E5
horas: 16
depende_de: [SC-2026-018]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/service/entries.ts          # operación `set_verdict`
  - kb-mcp/src/knowledge/verification.ts
  - kb-mcp/policy/frontmatter.schema.json  # `devuelta` y los campos del veredicto
  - kb-mcp/src/mcp/tools.ts                # `devueltas` en `get_project`
  - kb-mcp/web/pages/EntryDetailPage.js    # el veredicto se da aquí
  - kb-mcp/kit/plugins/kb/skills/contexto/SKILL.md
  - kb-mcp/kit/plugins/kb/hooks/recordatorio.mjs
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true  # cambia el contrato de la verificación (ADR-018, ADR-020)
---

# SC-2026-019 — El veredicto se da desde la entrada, dice qué se comprobó y puede devolverla a su autor

## Problema
«Verificada» hoy es un campo que cambia con un clic, sin decir qué se comprobó, que puede marcar el propio autor y
que no tiene contrario: una ficha equivocada solo puede quedar pendiente o «no verificable». Nadie le avisa al autor
ni a su agente que lo que escribió está mal.

## Evidencia (verificada contra el código y el vault el 2026-11-27; citas revisadas el 2026-12-01 sobre `c1d32fc`)
- `src/service/entries.ts:735-744`: el veredicto es `set_field verificacion`; guarda quién y cuándo si es
  `verificado` y los borra si es `no-verificable`. No hay comentario ni motivo.
- `web/pages/VerificationPage.js:28`: los veredictos son dos, `verificado` y `no-verificable`.
- `src/service/entries.ts:735-737`: pide rol de revisor y que sea una persona; no impide que sea el autor.
  En el vault, 218 de las 446 fichas verificadas las verificó quien las creó.
- `src/service/entries.ts:804` y `src/knowledge/sensitivity.ts:39-45`: verificar una nota restringida o con bandera de
  cumplimiento cuenta como cambio sensible y se rechaza; `docs/04-panel-administracion.md:204-205` lo deja «para
  Obsidian».
- `kit/plugins/kb/skills/contexto/SKILL.md:84`: el kit presenta todo como «[Declarado]», verificado o no.
- No existe ningún aviso al autor: ni en `get_project`, ni en el kit, ni en el panel.

## Comportamiento esperado
- Una entrada de la clase **conocimiento** recibe su veredicto solo desde su página, con tres opciones y una **nota
  obligatoria** de 20 caracteres o más:
  - **Verificada**: qué se comprobó («abrí el commit `a1b2c3d` y el cambio está en `Cobro.php`»).
  - **Devuelta al autor**: qué está mal o qué falta.
  - **No verificable**: por qué no hay forma de comprobarla.
- Se guardan `verificacion`, `verificado_por`, `fecha_verificacion` y `nota_verificacion`, también en «no
  verificable» y en «devuelta». El historial de la entrada muestra cada veredicto con su nota.
- Quien creó la entrada o hizo su última edición de contenido **no puede** marcarla «verificada» (403 `OWN_ENTRY`);
  sí puede devolverla o marcarla «no verificable».
- Un veredicto no es un cambio sensible: un revisor que puede leer una nota restringida puede verificarla.
- Una entrada **devuelta** vuelve a `pendiente` cuando su autor cambia el cuerpo o uno de los campos de
  `REVERIFY_FIELDS`; la nota de devolución queda en el historial.
- `get_project` devuelve `devueltas`: las entradas del usuario que llama que están devueltas, con su motivo.
  `/kb:contexto` las muestra antes de todo lo demás y el recordatorio de inicio de sesión dice cuántas hay (kit
  0.10.0).
- El catálogo (SC-2026-018) puede devolverse ficha por ficha con la misma operación.

## Contrato
```yaml
- PATCH /api/admin/entries/:id             # revisor, en persona
  operación: { op: set_verdict, veredicto: verificado|devuelta|no-verificable, nota: string(20..2000) }
  errores: [403 OWN_ENTRY si es «verificado» sobre una entrada propia, 409 VERSION_CONFLICT,
            400 INVALID_ARGUMENT si falta la nota]
  # `set_field verificacion` deja de aceptarse: 400 con la pista «use set_verdict»
- frontmatter: verificacion: pendiente|verificado|devuelta|no-verificable
               verificado_por, fecha_verificacion, nota_verificacion
- MCP get_project → data.devueltas: [{ id, titulo, motivo, devuelta_por, fecha }]
- MCP list_entries / search_knowledge: `verificacion` acepta `devuelta`
- auditoría: `verificar_entrada` con el veredicto (la nota no va a la auditoría: está en el vault)
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/entries.test.ts` sale 0: los tres veredictos guardan quién, cuándo y la nota; sin
   nota responde 400; el autor recibe 403 `OWN_ENTRY` al verificar lo suyo y puede devolverlo; `set_field
   verificacion` responde 400.
2. `[mecanico]` la misma prueba: una entrada devuelta que su autor edita vuelve a `pendiente`; una nota restringida
   se verifica sin pasar por una propuesta.
3. `[mecanico]` `node --test test/mcp-tools.test.ts` sale 0: `get_project` trae en `devueltas` solo las del usuario
   que llama; un agente no puede dar un veredicto.
4. `[mecanico]` `node --test test/web.test.ts` sale 0: la página de la entrada ofrece los tres veredictos con su
   nota y no deja enviar con menos de 20 caracteres.
5. `[manual]` con el kit 0.10.0: devolver un fix de prueba y abrir Claude Code como su autor; `/kb:contexto` lo
   muestra primero con el motivo.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Operación, esquema, panel, `get_project`, kit 0.10.0 (`contexto`, recordatorio, orquestador), ADR-018 y ADR-020
  anotados, `contratos-mcp.md`, `ciclo-del-conocimiento.md`, docs/04.

## Fuera de alcance
- Comprobar que los commits existen en GitLab: SC-2026-020.
- Reverificar las 446 fichas ya marcadas: quedan como están, con `nota_verificacion` vacía; SC-2026-034 las cuenta
  aparte.
- Avisar por correo o por chat.

## Para revisar
Firmada el 2026-12-01 («si»; las tres de curación juntas, 018, 019 y 021): se implementa con las recomendaciones de abajo, en
orden 018 → 019 → 021. La 018 pasa a `main` apenas esté verificada; la 019 y la 021 quedan en `etapa-7` hasta que el
panel esté en la red (SC-2026-017): desde la 019 nadie verifica lo propio, y hoy revisa una sola persona.

1. **Revisor distinto del autor.** Hoy una sola persona verifica y además escribe. Con SC-2026-017 hay tres personas
   que pueden revisar. **Recomendación**: regla estricta, sin excepción para el administrador.
2. ¿Qué hacer con las 218 verificadas por su propio autor? **Recomendación**: nada automático; el indicador de
   SC-2026-034 las muestra y se revisan las de conocimiento (son pocas).
3. ¿Mínimo de 20 caracteres? **Recomendación**: sí; evita «ok» y no obliga a un párrafo.

## Trazas
- Revisión crítica del 2026-11-27 (frente de curación, hallazgos 1, 5 y 6; frente del panel, hallazgos sobre notas
  restringidas).
- ADR-018 (revisión de personas), ADR-020 (evidencia y reverificación), `ciclo-del-conocimiento.md`.

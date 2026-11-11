---
name: cerrar
description: Registra en la base de conocimiento del equipo (MCP kb) lo que se resolvió o se aprendió en la tarea que termina (fix, funcionalidad, decisión o conocimiento), con el estado real que muestra git, sus commits y el módulo afectado, sin duplicar lo que ya está. Úsela al cerrar una tarea o después del commit, o cuando el usuario pida registrar, documentar o guardar en la kb lo hecho.
---

# /kb:cerrar — registrar lo resuelto al terminar una tarea

Deja en la base lo que la tarea resolvió o enseñó, con el estado que de verdad tiene. Se publica al
instante con verificación pendiente; después una persona (QA o el líder) lo verifica en el panel.

Se registra una sola vez por tarea: si en esta sesión ya lo registró un orquestador (por ejemplo
`mv3-orquestador`), no cree otra entrada; complete esa.

## Pasos

1. **Qué cambió.** Ejecute en el repositorio `git status --short`, `git rev-parse --abbrev-ref HEAD`
   (la rama) y `git log -10 --format="%h %s"`. Con eso y la conversación, identifique los commits de
   esta tarea (sus SHA) y si quedan cambios sin commit.
2. **Proyecto.** Consulte `get_project` con la URL de `git remote get-url origin` y tome el código del
   proyecto y `modulos`. Si el `rol` del sobre es lector, no puede registrar: dígalo y deténgase. Si
   responde `NOT_FOUND` con `registrar_repositorio`, el repositorio no está en ninguna ficha: pida al
   administrador que lo agregue y deténgase.
3. **Qué registrar.** Elija el tipo:
   - fix: corrige un error;
   - funcionalidad: agrega o cambia un comportamiento;
   - decisión (`decision`): se eligió entre alternativas y eso condiciona lo que viene;
   - conocimiento: un hallazgo, patrón o convención que sirve a otros aunque no haya cambio de código
     (lleva `subtipo`: patron, convencion, hallazgo, configuracion, guia o referencia).

   Una tarea deja a lo sumo dos entradas (por ejemplo, el fix y el hallazgo que lo explicó). Si no
   dejó nada que le sirva a otro desarrollador, dígalo y no registre.
4. **Estado.** Para un fix o una funcionalidad, proponga el estado según lo que muestra git:
   - `resuelto`: el cambio está commiteado en la rama y se probó (pruebas automáticas que pasaron o
     una prueba manual que el usuario confirma);
   - `en-analisis`: hay cambios sin commit, o hay commit pero nadie lo probó;
   - `reportado`: solo se describió el problema;
   - `descartado`: se decidió no hacerlo; la entrada dice por qué.

   Nunca declare `verificado`: eso lo marca una persona en el panel. Una decisión va `aceptada` si ya
   rige, o `propuesta` si falta acordarla.
5. **Confirmación.** Antes de escribir, muestre en pocas líneas el tipo, el título, el estado con su
   razón, los commits y el módulo, y pregunte una sola vez si lo registra así. Sin el sí del usuario,
   no escriba nada.
6. **Duplicados.** Busque con `search_knowledge` (el proyecto, el tipo y de 2 a 6 palabras clave, más
   la incidencia si la hay). Si ya existe una entrada de esta misma tarea (por ejemplo, la que mostró
   `/kb:contexto`), complétela en lugar de crear otra: lea su `version` con `get_entry` y use
   `update_entry` con `set_field` en `estado_cambio` (o `estado_decision`) y en `commits`,
   `append_section` para lo nuevo y `add_relation` para los enlaces.
7. **Registro.** Si no existe, créela con `create_entry`:
   - `project` (el código), `repositorio` (la URL del remoto), `tipo` y `estado`;
   - `titulo` corto y fácil de buscar, con la incidencia al principio si la hay (por ejemplo «Rm-26489:
     Fecha de retención sin contar feriados»);
   - `afecta` en un fix o una funcionalidad: el módulo y, si corresponde, la opción (sus IDs);
   - `campos`: `commits` (los SHA), y `incidencia` y `severidad` (critica, alta, media o baja) si se
     conocen; en conocimiento, `subtipo`;
   - `secciones`, con los títulos de su tipo:
     - fix: Problema, Síntomas y reproducción, Causa raíz, Solución aplicada, Archivos afectados, Pruebas, Lecciones
     - funcionalidad: Necesidad, Descripción funcional, Diseño e implementación, Reglas de negocio, Pruebas y validaciones
     - decision: Contexto, Decisión, Consecuencias, Evidencia, Alternativas
     - conocimiento: Descripción, Evidencia

   Escriba hechos concretos: rutas, funciones, tablas, cómo se reprodujo y cómo se probó. Nunca
   incluya contraseñas, tokens, cadenas de conexión ni datos de clientes o pacientes.
8. **Resultado.** Informe el ID y el estado, y que queda con verificación pendiente hasta que una
   persona lo revise en el panel. Si el sobre trajo `aviso_token`, repítalo.

## Si el servidor rechaza el registro

| Respuesta | Qué hacer |
|---|---|
| `POSSIBLE_DUPLICATE` con `actualizar_existente` o `actualizar_o_permitir_similares` | Muestre las entradas parecidas (`details.similar`) y complete la que corresponda con `update_entry`; solo si de verdad es distinta, repita con `allow_similar` |
| `SENSITIVE_CHANGE` con `proponer_crear` | El contenido es sensible: explíquelo y, si el usuario acepta, use `propose_change` con `tipo_cambio` crear; lo aprueba un revisor en el panel |
| `WRONG_PROJECT` con `usar_proyecto_del_repositorio` | Repita con el proyecto que indica `details.proyectos` |
| `NOT_FOUND` con `registrar_repositorio` | Ningún proyecto declara el repositorio: lo agrega el administrador |
| `FORBIDDEN` con `pedir_acceso` | El usuario no tiene ese proyecto: lo resuelve el administrador |
| `VALIDATION_FAILED` con `corregir_campos` | Corrija lo que indica `details.problemas` y repita |
| `SECRET_DETECTED` con `quitar_secretos` | Quite la credencial (deje solo el nombre de la variable) y repita |
| `TOO_LARGE` con `acortar` | Resuma o reparta el contenido y repita |
| `INVALID_ARGUMENT` con `cambiar_titulo` | Repita con un título más corto o distinto |
| `VERSION_CONFLICT` con `releer` | Lea la entrada otra vez con `get_entry` y vuelva a aplicar el cambio |
| `invalid_token` (401) | El token venció o fue revocado: el usuario pide uno nuevo al administrador |

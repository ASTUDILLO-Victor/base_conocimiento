---
name: cerrar
description: Registra en la base de conocimiento del equipo (MCP kb) lo que se resolvió o se aprendió en la tarea que termina (fix, funcionalidad, decisión o conocimiento), con el estado real que muestra git, su rama y sus commits subidos, y el módulo afectado, sin duplicar lo que ya está. Úsela al cerrar una tarea o después del commit, o cuando el usuario pida registrar, documentar o guardar en la kb lo hecho.
---

# /kb:cerrar — registrar lo resuelto al terminar una tarea

Deja en la base lo que la tarea resolvió o enseñó, con el estado que de verdad tiene. Se publica al
instante con verificación pendiente; después una persona (QA o el líder) lo verifica en el panel.

Se registra una sola vez por tarea: si en esta sesión ya lo registró un orquestador (por ejemplo
`mv3-orquestador`), no cree otra entrada; complete esa.

## Pasos

1. **Qué cambió.** Ejecute en el repositorio `git status --short`, `git rev-parse --abbrev-ref HEAD`
   (la rama), `git log -10 --format="%h %s"` y `git fetch --quiet`. Con eso y la conversación,
   identifique los commits de esta tarea (sus SHA) y si quedan cambios sin commit.
   Compruebe después si esos commits ya están subidos: `git rev-parse --abbrev-ref --symbolic-full-name @{u}`
   da la rama remota (si falla, la rama no tiene remota y nada está subido), y
   `git merge-base --is-ancestor <sha> @{u}` termina con código 0 si el commit está en ella.
   `commits_en_rama` es verdadero solo si todos los commits de la tarea lo están.
2. **Proyecto.** Consulte `get_project` con la URL de `git remote get-url origin` y tome el código del
   proyecto, `modulos` y `modulos_del_repositorio` (los módulos cuyo código vive en este repositorio:
   en un proyecto de varios repositorios, como Murano V3, es el módulo que va en `afecta`). Tome
   también la `rama_principal` de ese módulo o, si no la tiene, la del proyecto (en `ficha`). Si el
   `rol` del sobre es lector, no puede registrar: dígalo y deténgase. Si responde `NOT_FOUND` con
   `registrar_repositorio`, el repositorio no está en ninguna ficha: pida al administrador que lo
   agregue y deténgase.
3. **Qué registrar.** Elija el tipo:
   - fix: corrige un error;
   - funcionalidad: agrega o cambia un comportamiento;
   - decisión (`decision`): se eligió entre alternativas y eso condiciona lo que viene;
   - conocimiento: un hallazgo, patrón o convención que sirve a otros aunque no haya cambio de código
     (lleva `subtipo`: patron, convencion, hallazgo, configuracion, guia o referencia).

   Una tarea deja a lo sumo dos entradas (por ejemplo, el fix y el hallazgo que lo explicó). Si no
   dejó nada que le sirva a otro desarrollador, dígalo y no registre.
4. **Estado.** Para un fix o una funcionalidad, proponga el estado según lo que muestra git:
   - `resuelto`: el cambio está commiteado, subido a la rama remota (`commits_en_rama` verdadero) y
     se probó (pruebas automáticas que pasaron o una prueba manual que el usuario confirma);
   - `en-analisis`: hay cambios sin commit, commits que todavía no se subieron, o hay commit pero
     nadie lo probó;
   - `reportado`: solo se describió el problema;
   - `descartado`: se decidió no hacerlo; la entrada dice por qué.

   Nunca declare `verificado`: eso lo marca una persona en el panel. Un `resuelto` lleva su evidencia
   (repositorio, rama y commits); sin ella el servidor lo rechaza. Una decisión va `aceptada` si ya
   rige, o `propuesta` si falta acordarla.
   Si hay `rama_principal` y un commit todavía no está en ella
   (`git merge-base --is-ancestor <sha> origin/<rama_principal>` no termina con 0), avíselo en la
   confirmación: el cambio está subido pero aún no se integró. Es un aviso, no cambia el estado.
5. **Confirmación.** Antes de escribir, muestre en pocas líneas el tipo, el título, el estado con su
   razón, la rama, los commits (y si están subidos) y el módulo, y pregunte una sola vez si lo
   registra así. Sin el sí del usuario, no escriba nada.
6. **Borrador desde GitLab.** Antes de buscar duplicados, consulte `list_entries` con el proyecto y
   `estado` ["borrador"]: el servidor crea un borrador (`borrador: true`) por cada integración de una rama
   de cambio a la rama principal, con el repositorio, la rama y los commits ya cargados (SC-2026-060). Si
   uno tiene la rama de esta tarea o alguno de sus commits, complete ese en lugar de crear otra entrada: lea
   su `version` con `get_entry` y use `update_entry` con `replace_section` en «Causa raíz» y «Solución
   aplicada» (o «Necesidad» y «Descripción funcional» en una funcionalidad), `set_field` en `estado`
   (`vigente`), `estado_cambio` (el del paso 4) y `commits_en_rama`. Solo su responsable y los revisores
   lo ven.
7. **Duplicados.** Busque con `search_knowledge` (el proyecto, el tipo y de 2 a 6 palabras clave, más
   la incidencia si la hay). Si ya existe una entrada de esta misma tarea (por ejemplo, la que mostró
   `/kb:contexto`), complétela en lugar de crear otra: lea su `version` con `get_entry` y use
   `update_entry` con `set_field` en `estado_cambio` (o `estado_decision`), `repositorio`, `rama`,
   `commits` y `commits_en_rama`, `append_section` para lo nuevo y `add_relation` para los enlaces.
   Salir de `resuelto` o de `descartado`, o pasar a `descartado`, lleva `motivo` (por qué cambia).
8. **Registro.** Si no existe, créela con `create_entry`:
   - `project` (el código), `repositorio` (la URL del remoto), `tipo` y `estado`;
   - `titulo` corto y fácil de buscar, con la incidencia al principio si la hay (por ejemplo «Rm-26489:
     Fecha de retención sin contar feriados»);
   - `afecta` en un fix o una funcionalidad: el módulo y, si corresponde, la opción (sus IDs);
   - `tablas`: si el cambio tocó tablas de la base y el proyecto tiene el mapa (`mapa_bd` en
     `get_project`), sus IDs `TBL-…` (búsquelas con `search_knowledge` y `tipo` ["tabla"]); en una
     entrada que ya existe, con `add_relation` y el campo `tablas`;
   - `campos`: en un fix o una funcionalidad, `rama` (la rama actual), `commits` (los SHA) y
     `commits_en_rama` (lo que comprobó en el paso 1); `incidencia` y `severidad` (critica, alta,
     media o baja) si se conocen; en conocimiento, `subtipo`; en conocimiento, decisión o
     arquitectura, `rutas_codigo`: los archivos de los que habla, relativos a la raíz del repositorio
     (por ejemplo `src/cobros/retencion.php`), que algún día dirán si su código cambió;
   - `secciones`, con los títulos de su tipo:
     - fix: Problema, Síntomas y reproducción, Causa raíz, Solución aplicada, Archivos afectados, Pruebas, Lecciones
     - funcionalidad: Necesidad, Descripción funcional, Diseño e implementación, Reglas de negocio, Pruebas y validaciones
     - decision: Contexto, Decisión, Consecuencias, Evidencia, Alternativas
     - conocimiento: Descripción, Evidencia

   Escriba hechos concretos: rutas, funciones, tablas, cómo se reprodujo y cómo se probó. Nunca
   incluya contraseñas, tokens, cadenas de conexión ni datos de clientes o pacientes.
9. **Resultado.** Informe el ID y el estado, y que queda con verificación pendiente hasta que una
   persona lo revise en el panel. Después consulte `get_my_work` y diga cuántos cambios suyos esperan a
   QA (`esperando_qa`) y cuántos le faltan para el tope (`tope`): al pasarlo, el agente no empieza
   trabajo nuevo hasta que QA emita su veredicto. Si `frenado` es verdadero, repita sus `motivos`. Si el
   sobre trajo `aviso_token` o `aviso_kit`, repítalo.
10. **Lo que se usó.** Si en esta tarea `/kb:contexto` trajo entradas de la base, muestre las que se
   usaron (sus ID) y pregunte de cada una si sirvió. Con la respuesta, use `report_entry` con el
   `resultado`: `util`; `incorrecta` o `desactualizada` siempre con una `nota` de 20 caracteres o más
   que diga qué estaba mal o qué cambió. Una incorrecta o desactualizada vuelve a la cola de un revisor;
   no la corrija usted con `update_entry` por ese solo motivo. Si la persona no quiere opinar, no reporte.

## Si el servidor rechaza el registro

| Respuesta | Qué hacer |
|---|---|
| `POSSIBLE_DUPLICATE` con `actualizar_existente` o `actualizar_o_permitir_similares` | Muestre las entradas parecidas (`details.similar`: cada una con su proyecto y por qué se parece, `titulo`, `incidencia` o `commits`, también en los proyectos hermanos) y complete la que corresponda con `update_entry`. Solo si de verdad es otra, pregunte al usuario y repita con `allow_similar`: `{ "relacionada_con": "<ID>" }` si se relaciona con una, o `{ "distinta_porque": "<por qué no es la misma>" }` (20 caracteres o más) |
| `SENSITIVE_CHANGE` con `proponer_crear` | El contenido es sensible: explíquelo y, si el usuario acepta, use `propose_change` con `tipo_cambio` crear; lo aprueba un revisor en el panel |
| `WRONG_PROJECT` con `usar_proyecto_del_repositorio` | Repita con el proyecto que indica `details.proyectos` |
| `NOT_FOUND` con `registrar_repositorio` | Ningún proyecto declara el repositorio: lo agrega el administrador |
| `FORBIDDEN` con `pedir_acceso` | El usuario no tiene ese proyecto: lo resuelve el administrador |
| `VALIDATION_FAILED` con `corregir_campos` | Corrija lo que indica `details.problemas` y repita |
| `VALIDATION_FAILED` con `declarar_evidencia` | A un resuelto le falta evidencia (`details.faltan`): complete `repositorio`, `rama` y `commits`, o regístrelo `en-analisis` si el commit todavía no está subido |
| `INVALID_ARGUMENT` con `indicar_motivo` | Reabrir o descartar se explica: repita con `motivo` |
| `SECRET_DETECTED` con `quitar_secretos` | Quite la credencial (deje solo el nombre de la variable) y repita |
| `TOO_LARGE` con `acortar` | Resuma o reparta el contenido y repita |
| `INVALID_ARGUMENT` con `cambiar_titulo` | Repita con un título más corto o distinto |
| `VERSION_CONFLICT` con `releer` | Lea la entrada otra vez con `get_entry` y vuelva a aplicar el cambio |
| `invalid_token` (401) | El token venció o fue revocado: el usuario pide uno nuevo al administrador |

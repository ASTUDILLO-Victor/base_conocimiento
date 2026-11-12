---
id: ADR-016
tipo: decision
titulo: El servidor comprueba el repositorio al registrar conocimiento
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-04
fecha_decision: 2026-11-04
---

# ADR-016 — El servidor comprueba el repositorio al registrar conocimiento

> Aprobada por el usuario el 2026-11-04, después de la primera prueba en red con una compañera.

## Contexto
En la primera prueba en red, una desarrolladora trabajaba en el repositorio `muranov2_erp_asm`
(proyecto ASM) y pidió registrar un fix. Su agente lo creó en el proyecto ERP, junto con un módulo
nuevo, sin consultar el proyecto del repositorio. Nada lo impedía: `create_entry` recibía solo el
código del proyecto, la descripción del parámetro daba «p. ej. ERP» como ejemplo, y el nombre del
repositorio contiene «erp». El fix quedó donde nadie del ASM lo iba a buscar.

Las instrucciones del servidor ya pedían usar `get_project`, pero una instrucción es una sugerencia
para el modelo: puede saltársela. El dato que no se equivoca es el remoto git del repositorio en
que trabaja, y la ficha de cada proyecto ya lista sus `repositorios` (`get_project` los usa para
encontrar el proyecto por URL).

## Decisión
1. **`create_entry` por MCP exige `repositorio`**: la URL del remoto git en que trabaja el agente
   (`git remote get-url origin`). El servicio la compara con los `repositorios` de la ficha del
   proyecto indicado, con la misma normalización que `get_project` (https o ssh, con o sin `.git` o un puerto):
   - si el proyecto la declara, registra como antes;
   - si la declara otro proyecto, responde `WRONG_PROJECT` (409 en la API del panel) con
     `details.proyectos` y la sugerencia de repetir en ese proyecto. Solo nombra los proyectos que
     el usuario puede ver: a quien no ve ninguno, el error no le dice cuál es y le sugiere pedir
     acceso (`pedir_acceso`). `get_project` por URL responde igual (`FORBIDDEN` sin el código);
   - si no la declara ningún proyecto, responde `NOT_FOUND` con la sugerencia
     `registrar_repositorio`: el administrador agrega la URL a la ficha del proyecto. Un repositorio
     nuevo no registra nada hasta entonces.
2. **El panel y la CLI no la piden**: el administrador elige el proyecto a mano y no trabaja desde
   un repositorio. En el servicio, `repositorio` es opcional; el esquema de la herramienta MCP
   (`createEntryToolInput`) lo hace obligatorio.
3. **Los mensajes no devuelven credenciales**: si la URL trae usuario y token (un clon por https con
   un token de GitLab), el error la muestra sin ellos. Una ficha editada a mano con una sola URL en
   lugar de una lista también vale.
4. **Los textos para el agente acompañan la regla**: la descripción de `project` ya no da un ejemplo
   de código, y las reglas (`RULES`, repetidas en el bloque del `CLAUDE.md` del README) piden
   identificar el proyecto con `get_project` y la URL del repositorio, no por su nombre.

## Consecuencias
- El error se ataja en el servidor, no depende de que el modelo obedezca, y el mensaje le dice al
  agente cuál es el proyecto correcto.
- Cada repositorio desde el que se documenta tiene que estar en la ficha de su proyecto. Dar de
  alta un proyecto incluye su URL de GitLab; un repositorio compartido por dos proyectos va en las
  dos fichas, y el registro se acepta en cualquiera de ellas.
  _Desde ADR-022 (2026-11-11), un repositorio es de un solo proyecto: el alta de un proyecto con la
  URL de otro se rechaza, un producto de varios repositorios es un solo proyecto, y los forks de un
  producto se unen por `familia`._
- Solo se comprueba al crear. `update_entry` y `propose_change` trabajan sobre un ID que ya tiene
  proyecto, y documentar desde un repositorio una entrada de otro proyecto relacionado es válido.
- Un cliente MCP que no pase `repositorio` recibe un error de validación del esquema: los agentes
  conectados toman el esquema nuevo al reconectarse.

## Alternativas
- **Solo instrucciones** (quitar el ejemplo y pedir `get_project`): más simple, pero es lo que ya
  había y el modelo lo salteó.
- **Deducir el proyecto del repositorio y no pedir `project`**: menos parámetros, pero oculta el
  desacuerdo cuando el agente cree que es otro proyecto; con los dos, el servidor lo detecta y lo
  explica.

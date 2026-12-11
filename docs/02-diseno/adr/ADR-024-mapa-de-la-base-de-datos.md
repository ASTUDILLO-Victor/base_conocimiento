---
id: ADR-024
tipo: decision
titulo: El mapa de la base de datos de un proyecto, leído de su estructura y nunca de sus datos
estado_decision: aceptada
ambito: plataforma-kb
origen: ia
verificacion: pendiente
fecha: 2026-11-18
fecha_decision: 2026-11-17
---

# ADR-024 — El mapa de la base de datos de un proyecto, leído de su estructura y nunca de sus datos

> Aprobada por el usuario el 2026-11-17 con el plan detallado de la etapa 5 del plan de los pedidos de
> los jefes (decisiones 1 a 9). Hecha en `kb-mcp` en `82db7fe` (B1, el tipo), `799f0e7` (B2, el
> extractor), `2bcde29` (B3, la importación) y `cb807ae` (B4, la CLI, la relación y la búsqueda).
>
> Anotada el 2026-11-19: el mapa de BVG se importó de una copia con fecha en el nombre
> (`murano_bvg_16julio2026`), y cada copia nueva lleva otra fecha. `kb bd importar --reemplazar-esquema
> <anterior>` pasa el mapa al esquema del modelo: sus tablas se reescriben con el nombre nuevo y las que
> faltan quedan `obsoleto` con el esquema del que venían. El esquema del mapa es el de sus tablas
> vigentes; sin la opción, un modelo de otro esquema se sigue rechazando.

## Contexto
Un agente que trabaja en Murano V3 necesita saber qué guarda cada tabla, qué columnas tiene y con qué
otras se relaciona: el esquema de referencia (`maestra_empresa`, unas 800 tablas) es común a todas las
empresas, y hoy esa estructura se deduce leyendo entidades de TypeORM repartidas en once repositorios
o se pregunta. La base de conocimiento no tenía la noción de tabla: una opción las nombraba como
texto en `artefactos`, sin enlace ni detalle. El importador de fichas desde el código se descartó en
su momento: el código no dice lo que significa una regla de negocio. La estructura de una base, en
cambio, sí es un hecho que la propia base declara.

## Decisión
1. **Dos comandos.** `kb bd extraer` corre en cualquier equipo que llegue a la base de desarrollo, lee
   solo `information_schema` con `mysql2` y escribe un **modelo JSON** (versión 1): tablas, vistas,
   columnas con su tipo, nulos, `extra` y comentario, clave primaria, índices y claves foráneas.
   **Nunca filas ni valores por omisión** (un valor por omisión puede ser un dato real). `kb bd
   importar <modelo.json> --proyecto <código>` corre en el servidor de la kb y convierte el modelo en
   notas. Separarlos permite revisar el JSON antes de importarlo y que el servidor de la kb no
   necesite llegar a la base de datos.
2. **Solo lectura comprobada.** La extracción lee los permisos del usuario (`USER_PRIVILEGES`,
   `SCHEMA_PRIVILEGES`, `TABLE_PRIVILEGES` y `COLUMN_PRIVILEGES` de `CURRENT_USER()`) y **se niega** si
   tiene alguno además de `SELECT`, `SHOW VIEW`, `SHOW DATABASES` o `USAGE`, nombrándolos con su
   ámbito. La contraseña llega solo en la variable `KB_BD_PASSWORD` (en PowerShell se lee sin mostrarla; la
   línea está en el README), nunca en un archivo, un argumento ni un mensaje. Que la base sea de
   desarrollo y no de producción lo garantiza el DBA al dar el usuario: no se puede detectar.
3. **Tipo `tabla`**, ID `TBL-<PRY>-<NOMBRE>` (el nombre en mayúsculas ASCII; otro carácter, `_`), en
   `Proyectos/<slug>/BaseDatos/<prefijo>/` (el prefijo es lo anterior al primer `_`; sin prefijo,
   `_otras`; un prefijo que Windows reserva, como `con`, lleva un `_` al final). `origen: codigo`,
   `verificacion: no-verificable`, fuera de la cola de verificación. Un agente no crea tablas, pero
   completa «Descripción» y «Notas»; lo que escribe la importación (los campos `nombre`, `esquema`,
   `clase`, `motor`, `prefijo`, `comentario`, `columnas`, `claves_primarias`, `claves_foraneas` y
   `generado_en`, y las secciones «Columnas», «Índices» y «Relaciones») lo rechaza `update_entry`.
4. **Un esquema de referencia por proyecto.** La importación se niega si el mapa del proyecto vino de
   otro esquema (salvo que el administrador diga cuál reemplaza con `--reemplazar-esquema`: una copia
   más nueva de la misma base con otro nombre), si el modelo no tiene tablas (un usuario sin permisos ve un esquema vacío, y eso
   retiraría el mapa entero) o si dos nombres darían la misma nota (`Usuario` y `usuario`).
5. **Lo que desaparece queda obsoleto, nunca se borra**: puede tener una descripción escrita a mano
   y enlaces. Si la tabla vuelve, la misma nota vuelve a `vigente`; una archivada por el administrador
   no se toca.
6. **Procedimientos y funciones fuera de la versión 1**: se cuentan y se informan.
7. **Relación `tablas`** (enlaces) en módulo, opción, fix, funcionalidad, opción nueva y conocimiento,
   solo hacia tablas del mapa del mismo proyecto; la aceptan `create_entry`, `add_relation` y
   `set_field`. `get_project` suma `mapa_bd` (`esquema`, `tablas` vigentes, `generado_en`) o `null`, y
   la búsqueda encuentra una tabla por sus columnas, su esquema o su prefijo.
8. **Comentarios con secretos**: un comentario de tabla o de columna que los patrones de secretos
   reconocen se reemplaza por «(comentario omitido: parecía un secreto)» y se informa con su tabla y
   su columna, sin el valor. Un secreto en cualquier otro lugar (un tipo `enum`, por ejemplo) frena
   toda la importación y dice en qué tabla.
9. **Idempotente y en un solo commit**: una nota cuya estructura no cambió no se escribe, así que
   reimportar lo mismo no hace commit; lo demás va en un commit «kb(bd): <PRY> <esquema> — nuevas a,
   cambiadas b, obsoletas c» (operación `importar-bd`) y en la auditoría `importar_bd` con esos números
   (`counts`). `generado_en` es la fecha de la extracción que cambió la nota. Con `--dry-run` dice lo
   que haría y no escribe.

### Ajuste del 2026-12-11 (SC-2026-030, implementado)
- El mapa se ve y se completa en el panel: Proyecto → Base de datos (revisor) con el resumen, la lista con las tablas
  que nombran las entradas primero, y cada tabla abre su entrada, donde se escriben «Descripción» y «Notas». Los
  comentarios de las columnas siguen siendo de la base: la importación los reescribe y el panel no los edita.
- La importación también se hace desde el panel: se sube el archivo de `kb bd extraer` (el servidor no recibe
  credenciales de otra base), se ve la simulación con cuántas descripciones escritas a mano se conservan, y se importa
  con la sesión confirmada, porque reescribe cientos de notas de una vez.
- Entradas deja afuera las tablas cuando no se elige un tipo; las herramientas por MCP no cambian. El indicador
  `tablas_con_descripcion` cuenta las tablas descritas sobre las que están en uso.

## Consecuencias
- (+) Un agente encuentra la tabla de un dato con `search_knowledge` (por su nombre, una columna o
  el prefijo del módulo), ve sus columnas y llega por enlaces a las tablas relacionadas y a los fixes
  que la tocaron (`get_related`).
- (+) Lo que el equipo sabe de una tabla y la base no dice (para qué sirve, quién la llena, qué no
  hay que hacer) vive en «Descripción» y «Notas» y sobrevive a cada importación.
- (+) La kb nunca guarda datos de la base ni su contraseña, y el servidor sigue sin conectarse a ella.
- (−) El mapa envejece: alguien tiene que extraer e importar de nuevo cuando cambia la estructura.
  `mapa_bd.generado_en` deja ver su antigüedad.
- (−) La primera importación de unas 800 tablas es un commit de 800 archivos (unos 12 s en la PC de
  prueba, casi todo git); el índice se rearma en unos 0,2 s.
- (−) Un comentario con datos personales que los patrones de secretos no reconocen pasaría: por eso
  se revisa el JSON antes de importarlo.

## Alternativas
- **Que el servidor de la kb consulte la base en cada pedido**: el servidor guardaría una credencial
  más y saldría a la red de bases de datos (amenaza I3), y un agente podría pedir más de lo que hace
  falta. Descartada.
- **Leer las entidades de TypeORM del código**: no cubren las tablas sin entidad ni Murano V2, y
  repiten el problema del importador de código descartado. Descartada.
- **Interpretar un `mysqldump --no-data`**: un intérprete de DDL es frágil y el volcado no dice los
  permisos del usuario. Descartada.
- **Una nota por columna**: decenas de miles de notas para lo que se lee junto. Descartada.
- **Pedir la contraseña oculta en la CLI**: era la idea inicial; quedó solo la variable, que
  PowerShell ya lee sin mostrarla.

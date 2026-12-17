---
id: SC-2026-037-continuidad-y-relevo
tipo: cambio
clase: funcion
estado: en-implementacion
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-11-30
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E23
horas: 8
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/src/backup/respaldo.ts          # el respaldo lleva un `git bundle` del código
  - kb-mcp/src/cli/kb.ts                   # `kb version` dice de qué commit corre el servidor
  - kb-mcp/docs/06-relevo.md               # nuevo: qué hacer si quien administra no está
  - kb-mcp/specs/INDICE.md                 # estados de 005, 007, 012, 013 y 014
  - kb-mcp/src/backup/codigo.ts            # (agregado al implementar) nuevo: de qué commit corre el código
  - kb-mcp/src/backup/restaurar.ts         # (agregado al implementar) `--fuentes`: clona el código y compara su commit
  - kb-mcp/src/vault/git.ts                # (agregado al implementar) clonar un bundle con todas sus ramas
  - kb-mcp/scripts/descifrar-respaldo.mjs  # (agregado al implementar) nuevo: abre un `.enc` solo con Node
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true  # decide dónde vive la única copia del código
---

# SC-2026-037 — Continuidad: una copia del código fuera de esta PC, un servidor que no sea el de desarrollo y un relevo escrito

## Problema
Todo depende de una PC y de una persona. El código vive solo en el Escritorio de esa PC, sin remoto; el servidor
«real» corre desde esa misma carpeta de trabajo, donde se desarrolla; el segundo administrador nunca inició sesión;
y no hay nada escrito sobre qué hacer si quien administra no está o el disco falla.

## Evidencia (verificada el 2026-11-27)
- `git -C kb-mcp remote -v` no devuelve nada; 182 commits de un solo autor; **25 commits** posteriores a `a29c1b3`
  (lo último que llegó a GitLab) existen solo en esta PC.
- `C:\kb\kb-mcp` es un clon en el mismo disco, detenido en `7ea164a` (25/11); `main` está en `8fb971f`.
- `kb-servidor/kb.config.json:2`: el vault de producción es `C:\Users\vastudillo\Desktop\base_conocimiento\
  BaseConocimiento`; el servidor se lanza desde `Desktop\base_conocimiento\kb-mcp`, la carpeta donde se edita (por
  eso las specs 011 a 014 se implementaron en carpetas aparte, para no cargar código a medio hacer).
- `src/backup/respaldo.ts:24`: el respaldo lleva el vault y la configuración, no el código.
- Historial del vault y auditoría: todos los veredictos y todos los ingresos al panel son de una persona.
- El certificado vence el 2027-01-28; `mejoras-pendientes.md` §2 y §6: la mudanza a 172.16.1.188 y el DNS siguen
  pendientes de TI.
- La memoria del proyecto anota que los dos tokens de GitLab cargados son de prueba, se pegaron en un chat y tienen
  vencimientos mal escritos (2061 y 2090), así que el aviso de 14 días no saltará.
- `specs/INDICE.md`: 005 «lista (espera a TI)», 007 «en-implementacion» aunque 010 la reemplazó, 012 y 013 con
  criterios manuales sin cerrar, 014 «lista». Al 2026-11-30, 014 está implementada en la rama `sc-014` (`97fa200`,
  47 archivos, carpeta `kb-mcp-sc014`), sin pasar a `main`.

## Comportamiento esperado
- **Copia del código**: el respaldo diario incluye un `git bundle` de `kb-mcp` (todas las ramas), cifrado como el
  resto (SC-2026-025). No usa GitLab. «Probar la restauración» comprueba que el bundle se puede clonar y que su
  cabeza es el commit del servidor.
- **(Agregado al implementar) El código cifrado se tiene que poder abrir sin el código**: junto a un respaldo
  cifrado va, en claro, `descifrar.mjs`, que abre un `.enc` con Node y nada más. Sin él, perder la máquina era
  perder también lo único que sabe descifrar el respaldo. `kb respaldo --fuentes <carpeta>` toma el código de otra
  carpeta (la de desarrollo, con todas sus ramas) y `kb restaurar --fuentes <carpeta nueva>` lo clona y compara su
  commit con el del manifiesto. El código viaja **solo cifrado**: un respaldo sin clave (que hoy se permite, con
  aviso) no lo lleva y lo dice en `problemas`, porque la carpeta de respaldos está sincronizada con la nube.
- **(Agregado al implementar) Inicio dice qué código corre**: hasta que exista Sistema → Servidor (SC-2026-023), la
  ficha «Servidor» de Inicio muestra versión, commit, rama y archivos sin confirmar de la carpeta del código, leídos
  al arrancar; `kb serve` lo anota también en su consola.
- **Producción separada del desarrollo**: el servidor corre desde un clon propio (`C:\kb\kb-mcp`) en un commit
  conocido; `kb version` y Sistema → Servidor dicen cuál. Desplegar es traer ese clon a un commit de `main` que pasó
  `npm run check`, y reiniciar. La carpeta del Escritorio queda solo para desarrollar.
- **Relevo escrito** (`docs/06-relevo.md`, dos páginas): dónde está cada cosa, cómo saber si el servidor anda, cómo
  reiniciarlo, cómo restaurar el último respaldo en otra máquina, dónde está guardada la clave del respaldo, a quién
  pedir el certificado y el DNS, y qué **no** tocar. Lo ejecuta una vez el segundo administrador, sin ayuda, y anota
  dónde se trabó.
- **Dos administradores de verdad**: el segundo entra al panel con su contraseña y su segundo factor, verifica una
  entrada y hace un «Respaldar ahora».
- **Credenciales de GitLab**: se reemplazan los dos tokens de prueba por los definitivos, con su vencimiento real.
- **Certificado**: queda escrito quién lo renueva y en qué fecha se pide (30 días antes).
- **Orden de las specs abiertas**: 005 pasa a `abandonada` (ahorra a lo sumo 5 minutos sobre construcciones de 9 a 45
  y depende dos veces de TI); 007 a `abandonada` (la reemplazan 010 y SC-2026-023); 012 y 013 se cierran con lo que
  de verdad se midió o vuelven a `en-implementacion` con lo que falta; 014, ya implementada en su rama, se
  termina antes de empezar esta etapa (batería completa, paso a `main`, reinicio y su criterio manual).

## Criterios de aceptación
1. `[mecanico]` `node --test test/backup.test.ts` sale 0: el respaldo contiene un bundle del repositorio de prueba;
   clonarlo da el mismo commit; no queda sin cifrar.
2. `[mecanico]` `node --test test/cli.test.ts` sale 0: `kb version` imprime el commit y si la carpeta tiene cambios
   sin confirmar.
3. `[manual]` el servidor real corre desde `C:\kb\kb-mcp` y Sistema → Servidor muestra el commit; la carpeta del
   Escritorio se puede editar sin afectar al servidor.
4. `[manual]` el segundo administrador sigue `docs/06-relevo.md` solo: reinicia el servidor y restaura el último
   respaldo en otra máquina; el documento se corrige con lo que encontró.
5. `[manual]` los dos tokens de GitLab son los definitivos y su vencimiento es el real; el pedido del certificado y
   del DNS a TI está enviado, con fecha.
6. `[manual]` `specs/INDICE.md` refleja los estados nuevos de 005, 007, 012, 013 y 014.
7. `[mecanico]` `npm run check` sale 0.

## Alcance
- Bundle en el respaldo, `kb version`, clon de producción, documento de relevo, ensayo del segundo administrador,
  tokens y certificado, estados de las specs abiertas, `mejoras-pendientes.md` al día.

## Fuera de alcance
- Volver a subir el código a GitLab: se decidió que no. El bundle cifrado en el respaldo cumple la función de copia.
- La mudanza al servidor del equipo: depende de TI; SC-2026-023 es lo que la hace posible.
- Alta disponibilidad o un segundo servidor.

## Para revisar
1. **Es la primera de la lista**, no la última: el bundle y el clon de producción son medio día de trabajo y cubren
   el único riesgo que hoy no tiene vuelta atrás. **Recomendación**: hacerla antes que cualquier otra.
2. ¿Dónde queda la clave del respaldo además de esta PC? **Recomendación**: en un sobre cerrado en poder de la
   dirección o en el gestor de contraseñas de la empresa; sin ella el respaldo no sirve.
3. 014 se implementó después de esta revisión (rama `sc-014`, `97fa200`). **Recomendación**: terminarla antes de
   empezar esta etapa; una rama de 47 archivos abierta se une peor con cada spec que entra a `main`. Al unirla,
   volver a comprobar las líneas citadas en la Evidencia de cada spec que se firme.

## Trazas
- Revisión crítica del 2026-11-27 (frente de planes, hallazgos 4, 6, 7, 11 y 12; comprobación directa de remotos,
  clon y puertos).
- Evidencia externa: en 133 proyectos populares, el 65 % depende de una o dos personas (Avelino et al., ICPC 2016).
- ADR-001, ADR-013, `mejoras-pendientes.md`, memoria del proyecto (decisión del 23/11 de no subir más a GitLab).
- 2026-12-15, decisión del usuario: la base vive solo en esta máquina y no se pide nada a TI. **La segunda mitad del
  criterio 5 no aplica** (el pedido del certificado y del DNS a TI); queda la primera, los dos tokens de GitLab. El
  certificado vence el 2027-01-28 y ya no lo renueva TI: se decide aparte (`pendientes-cierre-etapa-7.md`).

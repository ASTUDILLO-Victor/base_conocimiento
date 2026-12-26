// @ts-check

/**
 * «¿Cómo funciona esta sección?» (SC-2026-036): three to five steps for each section of the menu, under the title of
 * its page, in the formal imperative of the rest of the panel. They start from the prototype of the redesign and say
 * what the panel does today; a person reviews them before the spec closes.
 * @type {Record<string, string[]>}
 */
export const SECTION_HELP = {
  '/': [
    'Empiece por «Requiere su atención»: cada fila dice qué espera y su botón lleva a la página donde se resuelve.',
    '«Todo en orden» junta las comprobaciones que están en cero: ahí no hay nada que hacer.',
    'Si editó notas en el servidor con Obsidian, «Sincronizar» las confirma sin esperar el período de calma.',
    'El estado se renueva solo cada minuto; «Actualizar» lo pide de nuevo junto con el informe de salud.',
    'Al pie, una línea dice desde cuándo corre el servidor y con qué código; su vault y su mantenimiento están en Sistema → Servidor.',
  ],
  '/proyectos': [
    'Use las pestañas para ver todos los proyectos, los que tienen entradas por verificar o los que están al día.',
    'Abra un proyecto para ver sus módulos, sus repositorios, su base de datos, sus grafos y sus contratos.',
    '«Nuevo proyecto» registra un sistema que todavía no está en la base, con su código y sus repositorios.',
  ],
  '/documentos': [
    'Filtre por proyecto y módulo, o busque por el título del documento.',
    'Abra un documento para leer su resumen, ver sus versiones y descargar el archivo.',
    '«Registrar documento» sube un archivo nuevo; una versión nueva se sube desde la página del documento.',
    'La búsqueda mira también dentro del archivo y dice dónde coincidió; «Solo los vencidos» deja los que pasaron su día de revisión. Un PDF se abre con «Ver», sin descargarlo.',
  ],
  '/entradas': [
    'Escriba en el buscador para ordenar por relevancia, o filtre por proyecto, tipo y estado; «Más filtros» tiene el módulo, la familia, la verificación, la etiqueta, la fecha y el orden.',
    'Abra una entrada para leerla, editar sus campos o sus secciones, o proponer un cambio sensible.',
    '«Nueva entrada» registra un fix, una funcionalidad, una decisión o un conocimiento; «Eliminadas» muestra la papelera.',
    'Vistas guardadas: con los filtros puestos, «Guardar esta vista» les da un nombre; quedan en el servidor y las abre en cualquier navegador. Un administrador puede publicar una para todo el equipo.',
    'Un revisor elige filas y cambia a todas el módulo, las etiquetas o el responsable en un solo commit; lo sensible, como archivar, se propone una por una.',
  ],
  '/propuestas': [
    'Abra una propuesta para ver qué cambia en la entrada: lo que se quita y lo que se agrega.',
    '«Aprobar» aplica el cambio sobre la versión actual de la entrada; «Rechazar» lo descarta con un comentario.',
    'Nadie decide su propia propuesta: la revisa otra persona con rol de revisor o de administrador.',
  ],
  '/verificacion': [
    'En «Conocimiento», arriba va lo más leído, lo reportado y lo más grave; debajo de cada entrada dice por qué. «Más antiguas primero» deja el orden por fecha.',
    'Abra cada entrada y compárela con el código, el commit o el documento. Para verificarla, responda la lista de control de su tipo; un «No» la devuelve al autor.',
    'En «Catálogo», abra la muestra de cada grupo y, si está bien, acepte el grupo entero.',
    'En «Para revisar de nuevo», confirme que lo verificado sigue vigente (a los 90, 180 o 365 días según la criticidad del proyecto), o devuélvalo a su autor.',
    'Quien escribió una entrada o la editó por última vez no la verifica: puede devolverla, y la verifica otro revisor.',
  ],
  '/usuarios': [
    'El lector consulta; el contribuidor registra y propone; el revisor verifica y aprueba; el administrador gestiona todo.',
    'Abra un usuario para cambiar su rol o sus proyectos, renovar su token o revocarlo.',
    '«Nuevo usuario» entrega un enlace para que la persona elija su contraseña; lo que se entrega se muestra una sola vez.',
  ],
  '/auditoria': [
    'Arriba está la integridad del registro: si la cadena está rota, dice dónde y permite exportar el tramo afectado.',
    'Elija el mes y filtre por fechas, usuario, operación, canal, entrada o dirección de origen; «Ver» abre un registro completo.',
    '«Referencia» busca en todos los meses el código que muestra un aviso de error; «Exportar» baja lo filtrado en JSONL o en CSV.',
    'En «Alertas», la revisión de cada hora avisa descargas o lecturas masivas, escrituras fuera de horario y fallos repetidos; márquelas vistas con una nota. Nada se bloquea solo.',
  ],
  '/salud': [
    'Arriba, el resumen del informe y la fecha en que se hizo; debajo, solo las comprobaciones que encontraron algo, y al final, en «Todo en orden», las que están en cero.',
    'Cada hallazgo trae su acción ahí mismo: corregir una nota o un campo, elegir el destino de un enlace roto, conservar un ID, registrar un adjunto, relacionar dos entradas, devolver un cambio a su autor, respaldar o liberar el vault.',
    'Cada comprobación muestra hasta 50 hallazgos; «Ver más» trae los siguientes.',
    '«Revisar de nuevo» rehace el informe al momento; si no, se rehace solo cuando cambia el vault.',
  ],
  '/grafos': [
    'En «Grafos», cada repositorio activo muestra su grafo de código, con la rama, el commit y los días que tiene.',
    '«Constructor» dice si el proceso que arma los grafos está encendido, su último informe y sus trabajos.',
    'En «Credenciales» se cargan las credenciales de GitLab; un repositorio nuevo se agrega desde su proyecto, con «Configurar paso a paso».',
  ],
  '/preguntar': [
    'Escriba su pregunta: la respuesta son las tres entradas verificadas que mejor la responden, con su fragmento y su enlace.',
    'Lo que nadie comprobó todavía aparece aparte, marcado «Sin verificar».',
    'Si no hay nada verificado, «Pedir este tema» crea una solicitud con lo que usted escriba; su pregunta no se guarda en ningún lado.',
  ],
  '/solicitudes': [
    'Lo que alguien pidió que se documente, por proyecto y estado, con los días que lleva abierta y quién la tiene.',
    'Un contribuidor la toma y, cuando registra la entrada que la responde, la resuelve indicando su ID.',
    'Un revisor puede descartarla con un motivo. Quien la pidió recibe un aviso en cada paso.',
  ],
  '/vencimientos': [
    'Una sola lista, por fecha, de lo que vence en los próximos días y de lo ya vencido: tokens, el certificado, las credenciales de GitLab, las revisiones del conocimiento, los documentos para revisar, el fin de acceso de las personas y la próxima prueba del respaldo.',
    'Lo vencido va arriba; cada fila dice cuántos días faltan y lleva a donde se resuelve.',
    'Se filtra por clase y por proyecto. El servidor prueba solo la restauración del respaldo el día del mes de backup.testDay.',
  ],
  '/integraciones': [
    'Cada hora el servidor mira las integraciones de una rama de cambio (fix/, feature/…) a la rama principal y crea un borrador para quien la hizo, que solo escribe la causa y la solución.',
    'Aquí quedan las de un autor cuyo correo no es el de ninguna cuenta: asígnela a la persona que la hizo (su borrador se crea a su nombre) o descártela.',
    'Lo descartado no vuelve en las vueltas siguientes. Los comienzos de rama se configuran en Servidor (integraciones.*).',
  ],
  '/seguimiento': [
    'Una fila por persona con lo que tiene abierto en el ciclo: lo que espera a QA y desde cuándo, lo devuelto, lo verificado que no llegó a la rama principal y lo resuelto sin sus commits en la rama.',
    'Una persona frenada tiene algo devuelto, sin evidencia o sin integrar, o más cambios esperando a QA que el tope; su agente no toma trabajo nuevo hasta cerrarlo.',
    'Cada número abre su lista; el tope y los días para integrar se cambian en Sistema → Servidor → Configuración.',
  ],
  '/mi-dia': [
    'Arriba, lo asignado a usted: primero lo vencido, en rojo, y después por su plazo.',
    'Cada elemento dice qué le pide (revisar, verificar, retomar o completar la evidencia) y quién se lo asignó.',
    'Debajo, lo que un revisor le devolvió y sus propuestas que todavía esperan.',
  ],
  '/consulta': [
    'Escriba lo que busca (un síntoma, una opción, una tabla) y elija «Buscar»; filtre por proyecto o por tipo si hace falta.',
    'Cada resultado dice su confianza: «Verificada» la comprobó una persona; «Sin verificar» es una hipótesis.',
    'Abra una entrada para leerla; abajo, «Qué cambió desde que se verificó» y si le sirvió, estaba mal o ya no vale.',
  ],
  '/indicadores': [
    'Arriba, cómo está la base hoy: las colas y su espera, lo verificado, lo leído y quién tiene el kit al día.',
    'Debajo, semana por semana: quién escribe y quién lee, los veredictos y su ritmo, y lo que reportan quienes consultan.',
    'Filtre por proyecto o por fechas; el administrador arma desde aquí el «Informe del mes».',
    'Debajo, lo que falta documentar (búsquedas sin resultado por proyecto, sin guardar qué se buscó), las metas que cargó el administrador y los informes que el servidor guarda el día 1 de cada mes.',
  ],
  '/servidor': [
    '«Estado» dice cómo corre el servidor y permite reiniciarlo, confirmar ya las ediciones del vault («Sincronizar»), volver a leerlo («Recargar») y cambiar los secretos con que arranca.',
    '«Configuración» cambia las claves del servidor; las que se aplican al reiniciar lo dicen al guardarlas.',
    '«Respaldo» programa la copia diaria, la hace al momento y prueba que se pueda restaurar.',
  ],
};

/**
 * The steps of the help of a section of the menu, or undefined for a page that has none (a detail, a form).
 * @param {string} path
 */
export function helpFor(path) {
  return SECTION_HELP[path];
}

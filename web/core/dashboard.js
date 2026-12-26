// @ts-check
import { plural } from './format.js';
import { problemCount } from './health.js';

/**
 * What Inicio puts first (SC-2026-036): «Requiere su atención», the work that waits for a person, in the order to take
 * it, each with where it is solved; and «Todo en orden», the checks that are at zero. A check whose figure has not
 * arrived (the health report is still being made) is in neither.
 * @typedef {import('./types.js').VaultReport & { resueltos_fuera_de_rama?: number }} DashboardStatus
 * @typedef {{ key: string, count: number, text: string, action: string, to?: string }} AttentionTask
 * @typedef {{ key: string, text: string }} QuietCheck
 * @typedef {{
 *   key: string,
 *   count: (status: DashboardStatus | undefined, health: import('./types.js').HealthData | undefined, due: number | undefined) => number | undefined,
 *   task: (count: number) => string,
 *   quiet: string,
 *   to?: string,
 *   action: string,
 * }} Check
 */

/** @type {Check[]} */
const CHECKS = [
  {
    key: 'vault',
    count: (_status, health) => (health ? problemCount(health) : undefined),
    task: (n) => `${plural(n, 'problema', 'problemas')} en el vault: notas que no cargan, IDs repetidos, enlaces rotos o archivos sin ficha`,
    quiet: 'El vault no tiene problemas',
    to: '/salud',
    action: 'Ver en Salud',
  },
  {
    key: 'conocimiento',
    count: (status) => status?.conocimiento_por_verificar,
    task: (n) => `${plural(n, 'entrada de conocimiento espera', 'entradas de conocimiento esperan')} verificación`,
    quiet: 'No hay conocimiento por verificar',
    to: '/verificacion',
    action: 'Verificar',
  },
  {
    key: 'revision',
    count: (_status, _health, due) => due,
    task: (n) => `${plural(n, 'entrada verificada vuelve', 'entradas verificadas vuelven')} a revisarse: pasaron 180 días`,
    quiet: 'Nada de lo verificado vence todavía',
    to: '/verificacion',
    action: 'Revisar',
  },
  {
    key: 'catalogo',
    count: (status) => status?.catalogo_por_aceptar,
    task: (n) => `${plural(n, 'entrada del catálogo espera', 'entradas del catálogo esperan')} que se acepte su grupo`,
    quiet: 'El catálogo está aceptado',
    to: '/verificacion',
    action: 'Aceptar',
  },
  {
    key: 'propuestas',
    count: (status) => status?.propuestas_pendientes,
    task: (n) => `${plural(n, 'propuesta espera', 'propuestas esperan')} una decisión`,
    quiet: 'No hay propuestas pendientes',
    to: '/propuestas',
    action: 'Revisar',
  },
  {
    key: 'fuera_de_rama',
    count: (status) => status?.resueltos_fuera_de_rama,
    task: (n) => `${plural(n, 'cambio resuelto tiene', 'cambios resueltos tienen')} commits que no están en su rama`,
    quiet: 'Los commits de lo resuelto están en su rama',
    // Exactly what it counts (SC-2026-050): the queue counts it with the same selection.
    to: '/verificacion?estado=resuelto&evidencia=no-encontrada',
    action: 'Ver',
  },
  {
    key: 'frenadas',
    count: (status) => status?.personas_frenadas,
    task: (n) =>
      `${plural(n, 'persona está frenada', 'personas están frenadas')} en el ciclo: algo devuelto, sin evidencia o sin integrar, o más cambios esperando a QA que el tope`,
    quiet: 'Nadie está frenado en el ciclo',
    to: '/seguimiento',
    action: 'Ver en Seguimiento',
  },
  {
    key: 'sin_integrar',
    count: (status) => status?.sin_integrar,
    task: (n) => `${plural(n, 'cambio verificado no llegó', 'cambios verificados no llegaron')} a la rama principal`,
    quiet: 'Lo verificado está en la rama principal',
    to: '/seguimiento',
    action: 'Ver en Seguimiento',
  },
  {
    key: 'sin_evidencia',
    count: (status) => status?.resueltos_sin_evidencia,
    task: (n) => `${plural(n, 'cambio resuelto no tiene', 'cambios resueltos no tienen')} su evidencia (repositorio, rama y commits)`,
    quiet: 'Lo resuelto tiene su evidencia',
    to: '/salud',
    action: 'Ver en Salud',
  },
  {
    key: 'sin_verificar',
    count: (status) => status?.resueltos_sin_verificar,
    task: (n) => `${plural(n, 'cambio resuelto espera', 'cambios resueltos esperan')} verificación hace más de 14 días`,
    quiet: 'Ningún resuelto espera más de 14 días',
    to: '/verificacion?estado=resuelto&espera=14&espera_desde=resolucion',
    action: 'Verificar',
  },
  {
    key: 'documentos',
    count: (status) => status?.documentos_para_revisar,
    task: (n) => `${plural(n, 'documento llegó', 'documentos llegaron')} al día de revisarse de nuevo`,
    quiet: 'Ningún documento espera su revisión',
    to: '/salud',
    action: 'Ver en Salud',
  },
  {
    key: 'estancados',
    count: (status) => status?.cambios_estancados,
    task: (n) => `${plural(n, 'cambio abierto lleva', 'cambios abiertos llevan')} más de 90 días sin actualizarse`,
    quiet: 'Ningún cambio está estancado',
    to: '/salud',
    action: 'Ver en Salud',
  },
  {
    key: 'parecidas',
    count: (_status, health) => health?.entradas_parecidas?.length,
    task: (n) => `${plural(n, 'par de entradas se parece', 'pares de entradas se parecen')}: la misma incidencia o commits en común`,
    quiet: 'No hay entradas que se parezcan',
    to: '/salud',
    action: 'Ver en Salud',
  },
  {
    key: 'solicitudes',
    count: (status) => status?.solicitudes_viejas,
    task: (n) =>
      `${plural(n, 'solicitud de conocimiento abierta', 'solicitudes de conocimiento abiertas')} hace más de 14 días: alguien espera que se documente`,
    quiet: 'Ninguna solicitud espera más de 14 días',
    to: '/solicitudes?estado=abierta',
    action: 'Ver las solicitudes',
  },
  {
    key: 'borradores',
    count: (status) => status?.borradores_por_completar,
    task: (n) => `${plural(n, 'borrador suyo', 'borradores suyos')} desde GitLab para completar: escriba la causa y la solución`,
    quiet: 'No tiene borradores para completar',
    to: '/cuenta',
    action: 'Completarlos',
  },
  {
    key: 'integraciones',
    count: (status) => status?.integraciones_sin_entrada,
    task: (n) => `${plural(n, 'integración sin entrada', 'integraciones sin entrada')}: su autor no tiene cuenta`,
    quiet: 'Toda integración tiene su entrada',
    to: '/integraciones',
    action: 'Asignar o descartar',
  },
  {
    key: 'mapas',
    count: (status) => status?.mapas_viejos,
    task: (n) => `${plural(n, 'mapa de la base sin importar', 'mapas de la base sin importar')} hace más de 90 días: puede que ya no diga cómo es la base`,
    quiet: 'Los mapas de la base están al día',
    to: '/salud',
    action: 'Ver cuáles',
  },
  {
    key: 'alertas',
    count: (status) => status?.alertas_sin_ver,
    task: (n) => `${plural(n, 'alerta de uso sin ver', 'alertas de uso sin ver')}: descargas o lecturas masivas, fuera de horario o fallos repetidos`,
    quiet: 'No hay alertas de uso sin ver',
    to: '/auditoria?pestana=alertas',
    action: 'Ver las alertas',
  },
  {
    key: 'vencimientos',
    count: (status) => status?.vencen_este_mes,
    task: (n) =>
      `${plural(n, 'cosa vence', 'cosas vencen')} en los próximos 30 días o ya venció: tokens, certificado, credenciales, revisiones o la prueba del respaldo`,
    quiet: 'Nada vence en los próximos 30 días',
    to: '/vencimientos',
    action: 'Ver el calendario',
  },
  {
    key: 'accesos',
    count: (status) => status?.accesos_por_revisar,
    task: (n) => `${plural(n, 'acceso espera', 'accesos esperan')} su revisión: confirmar que el rol y los proyectos siguen siendo los que corresponden`,
    quiet: 'Los accesos están revisados',
    to: '/usuarios?por_revisar=si',
    action: 'Revisar',
  },
  {
    key: 'tokens',
    count: (status) => status?.tokens_por_vencer.length,
    task: (n) => `${plural(n, 'token vence', 'tokens vencen')} en menos de 14 días`,
    quiet: 'Ningún token vence pronto',
    to: '/usuarios',
    action: 'Ver en Usuarios',
  },
  {
    key: 'archivos',
    count: (status) => status?.archivos_sin_commit.length,
    task: (n) => `${plural(n, 'archivo editado', 'archivos editados')} en el servidor sin confirmar`,
    quiet: 'No hay ediciones sin confirmar',
    action: 'Sincronizar',
  },
  {
    key: 'kit',
    count: (status) => status?.personas_sin_kit,
    task: (n) => `${plural(n, 'persona con cuenta activa no tiene', 'personas con cuenta activa no tienen')} el kit o no usó la base en 14 días`,
    quiet: 'Todos tienen el kit y usan la base',
    to: '/usuarios?sin_actividad=si',
    action: 'Ver en Usuarios',
  },
  {
    key: 'grafos',
    count: (_status, health) => health?.grafos_desactualizados.length,
    task: (n) => `${plural(n, 'grafo de código no se envía', 'grafos de código no se envían')} hace más de los días configurados`,
    quiet: 'Los grafos de código están al día',
    to: '/grafos',
    action: 'Ver en Grafos',
  },
];

/**
 * The work that waits, in the order of `CHECKS`, and the checks at zero.
 * @param {DashboardStatus | undefined} status
 * @param {import('./types.js').HealthData | undefined} health
 * @param {number | undefined} due How much verified knowledge is due for review again (SC-2026-035).
 * @returns {{ tasks: AttentionTask[], quiet: QuietCheck[] }}
 */
export function attention(status, health, due) {
  /** @type {AttentionTask[]} */
  const tasks = [];
  /** @type {QuietCheck[]} */
  const quiet = [];
  for (const check of CHECKS) {
    const count = check.count(status, health, due);
    if (typeof count !== 'number') continue;
    if (count > 0) tasks.push({ key: check.key, count, text: check.task(count), action: check.action, ...(check.to ? { to: check.to } : {}) });
    else quiet.push({ key: check.key, text: check.quiet });
  }
  return { tasks, quiet };
}

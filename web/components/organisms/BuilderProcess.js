// @ts-check
import { formatDateTime } from '../../core/format.js';
import { ago, processState } from '../../core/graphs.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/**
 * @typedef {import('../../core/types.js').BuilderProcess} BuilderProcessView
 * @typedef {import('../../core/types.js').ProcessAction} ProcessAction
 */

/**
 * The builder the server runs itself (SC-2026-010): whether it runs and since when, why it ended or could not
 * start, its mirrors' folder, its graphify and its last lines. The buttons come only for the administrator,
 * when `onAction` is given; a reviewer reads.
 * @param {{ process: BuilderProcessView, now: number, busy?: ProcessAction, onAction?: (action: ProcessAction) => void }} props
 */
export function BuilderProcess({ process, now, busy, onAction }) {
  const state = processState(process.estado);
  const running = process.estado === 'encendido';
  const since = process.desde
    ? html` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${ago(process.desde, now)} (${formatDateTime(process.desde)})</span>`
    : null;
  /** @type {Array<{ label: string, value: unknown }>} */
  const items = [
    {
      label: 'Proceso',
      value: html`<${Badge} tone=${state.tone} dot>${state.label}<//>${running && process.pid ? html` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">proceso ${process.pid}</span>` : null}${since}`,
    },
  ];
  if (process.estado === 'reiniciando' && process.proximo_intento) {
    items.push({
      label: 'Próximo intento',
      value: html`${formatDateTime(process.proximo_intento)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(intento ${process.intento ?? 1} seguido)</span>`,
    });
  }
  if (process.mensaje) items.push({ label: 'Motivo', value: process.mensaje });
  items.push(
    { label: 'Carpeta de espejos', value: html`<code>${process.espejos}</code>` },
    {
      label: 'graphify',
      value: html`<code>${process.graphify.programa}</code>${process.graphify.version ? html` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">versión ${process.graphify.version}</span>` : null}`,
    },
  );
  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${KeyValueList} items=${items} />
    ${
      onAction
        ? html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            ${
              running || process.estado === 'reiniciando'
                ? html`<${Button} variant="secondary" busy=${busy === 'reiniciar'} disabled=${busy !== undefined} onClick=${() => onAction('reiniciar')}>Reiniciar<//>
                    <${Button} variant="danger" busy=${busy === 'detener'} disabled=${busy !== undefined} onClick=${() => onAction('detener')}>Detener<//>`
                : html`<${Button} busy=${busy === 'encender'} disabled=${busy !== undefined} onClick=${() => onAction('encender')}>Encender<//>`
            }
          </div>`
        : null
    }
    <${Heading} level=${3}>Registro<//>
    ${
      process.registro.length
        ? html`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label="Últimas líneas del constructor">${process.registro.join('\n')}</pre>`
        : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin líneas todavía: aparecen cuando el constructor arranca.</p>`
    }
  </div>`;
}

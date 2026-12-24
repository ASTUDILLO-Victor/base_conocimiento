// @ts-check
import { html } from '../../core/html.js';

/**
 * «Nuevo» next to the name of a datum the redesign adds and the server does not keep yet (SC-2026-049, see
 * core/new-data.js). It is hidden: it shows only with `<html data-mejoras="si">`, which the redesign's prototype
 * turns on to review what it adds. In the code it says which fields wait for that change.
 */
export function NewMark() {
  return html` <span class="kb-nuevo">Nuevo</span>`;
}

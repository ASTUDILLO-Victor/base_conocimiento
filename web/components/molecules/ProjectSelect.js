// @ts-check
import { html, useState } from '../../core/html.js';
import { PROJECT_OPTIONS_LIMIT, useProjectOptions } from '../../hooks/useProjectOptions.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';

/**
 * The choice of a project (SC-2026-054): the projects the person sees, asked to the server 20 at a time. With more than
 * 20, a field above the list looks for one by code or name. The one chosen shows its name even when it is not among
 * those listed. With few projects it is the list it always was.
 * @param {{
 *   id: string,
 *   value: string,
 *   onChange: (code: string) => void,
 *   first: string,
 *   invalid?: boolean,
 *   describedBy?: string,
 *   disabled?: boolean,
 * }} props
 */
export function ProjectSelect({ id, value, onChange, first, invalid = false, describedBy, disabled = false }) {
  const [text, setText] = useState('');
  const { options, total } = useProjectOptions(text, value ? [value] : []);
  const many = total > PROJECT_OPTIONS_LIMIT || text.trim().length >= 2;
  const select = html`<${Select}
    id=${id}
    value=${value}
    onChange=${onChange}
    options=${[{ value: '', label: first }, ...options.map((option) => ({ value: option.codigo, label: `${option.codigo} · ${option.nombre}` }))]}
    invalid=${invalid}
    describedBy=${describedBy}
    disabled=${disabled}
  />`;
  if (!many) return select;
  return html`<span class="grid content-start gap-1 min-w-0">
    <label class="sr-only" for=${`${id}-buscar`}>Buscar un proyecto por código o nombre</label>
    <${Input} id=${`${id}-buscar`} type="search" value=${text} onInput=${setText} placeholder="Buscar un proyecto" maxLength=${120} autocomplete="off" disabled=${disabled} />
    ${select}
  </span>`;
}

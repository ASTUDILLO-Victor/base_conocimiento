// @ts-check
import { html, useEffect, useRef, useState } from '../../core/html.js';
import { Button } from '../atoms/Button.js';

const STATUS = {
  idle: '',
  copied: 'Copiado al portapapeles.',
  manual: 'El navegador no permitió copiar: el texto quedó seleccionado; cópielo con Ctrl+C.',
};

/**
 * A value to copy, such as a token. «Copiar» puts it in the clipboard; if the browser does not allow
 * it, the text is selected so the administrator can copy it by hand. With `autofocus` the value takes
 * the focus when it appears (it replaced what had it, such as a form or a dialog).
 * @param {{ id: string, label: string, value: string, autofocus?: boolean }} props
 */
export function CopyField({ id, label, value, autofocus = false }) {
  const input = useRef(/** @type {HTMLInputElement | null} */ (null));
  const [status, setStatus] = useState(/** @type {keyof typeof STATUS} */ ('idle'));

  useEffect(() => {
    if (autofocus) input.current?.focus();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      input.current?.select();
      setStatus('manual');
    }
  };

  return html`<div class="kb-field">
    <label class="kb-field__label" for=${id}>${label}</label>
    <div class="kb-copy">
      <input
        id=${id}
        ref=${input}
        class="kb-input kb-copy__value"
        value=${value}
        readOnly
        spellcheck=${false}
        aria-describedby=${`${id}-status`}
        onFocus=${(/** @type {FocusEvent & { currentTarget: HTMLInputElement }} */ event) => event.currentTarget.select()}
      />
      <${Button} variant="secondary" onClick=${copy}>${status === 'copied' ? 'Copiado' : 'Copiar'}<//>
    </div>
    <p id=${`${id}-status`} class="kb-field__hint" aria-live="polite">${STATUS[status]}</p>
  </div>`;
}

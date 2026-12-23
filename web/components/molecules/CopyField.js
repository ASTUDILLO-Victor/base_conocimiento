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

  return html`<div class="grid gap-1">
    <label class="text-sm font-semibold" for=${id}>${label}</label>
    <div class="flex gap-2">
      <input
        id=${id}
        ref=${input}
        class="min-h-control w-full py-2 px-3 border border-line-control rounded-control bg-surface text-ink font-mono text-(length:--kb-size-sm) transition-[border-color] not-disabled:hover:border-ink-muted aria-invalid:border-danger placeholder:text-ink-subtle placeholder:opacity-100 disabled:cursor-not-allowed disabled:opacity-70"
        value=${value}
        readOnly
        spellcheck=${false}
        aria-describedby=${`${id}-status`}
        onFocus=${(/** @type {FocusEvent & { currentTarget: HTMLInputElement }} */ event) => event.currentTarget.select()}
      />
      <${Button} variant="secondary" onClick=${copy}>${status === 'copied' ? 'Copiado' : 'Copiar'}<//>
    </div>
    <p id=${`${id}-status`} class="m-0 wrap-anywhere text-ink-muted text-sm" aria-live="polite">${STATUS[status]}</p>
  </div>`;
}

// @ts-check
import { PANEL_HREF } from '../../core/router.js';
import { describeError } from '../../core/errors.js';
import { plural } from '../../core/format.js';
import { canSearch, isSearchShortcut, MIN_SEARCH, searchKey } from '../../core/global-search.js';
import { html, useEffect, useRef, useState } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Icon } from '../atoms/Icon.js';

/** A result of the list; the one the arrows are on is tinted and marked on its left edge. */
const RESULT_LINK = 'grid gap-0.5 rounded-control px-3 py-2 text-ink no-underline';
const RESULT = { plain: RESULT_LINK, active: `${RESULT_LINK} bg-action-tint [box-shadow:inset_3px_0_0_var(--kb-action)]` };

/** How long the search waits after the last key before asking the server. */
const PAUSE_MS = 250;

/**
 * The search of the whole base (SC-2026-036): the field of the top bar opens it, and so does Ctrl K (⌘ K) from any
 * page. It is the browser's modal dialog: the focus goes to its field, Escape closes it and the focus goes back to
 * where it was. The arrows mark a result (the field keeps the focus and says which one) and Enter opens it; without
 * one marked, Enter goes to Entradas with the text, as «Ver todos en Entradas».
 * @param {{
 *   find: (text: string) => Promise<import('../../core/global-search.js').SearchResult[]>,
 *   onGo: (path: string) => void,
 *   allPath: (text: string) => string,
 * }} props
 */
export function GlobalSearch({ find, onGo, allPath }) {
  const dialog = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const field = useRef(/** @type {HTMLInputElement | null} */ (null));
  const opener = useRef(/** @type {HTMLButtonElement | null} */ (null));
  // Closed without choosing, the focus goes back to the field of the bar; after choosing, the page takes it.
  const giveBack = useRef(false);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [results, setResults] = useState(/** @type {import('../../core/global-search.js').SearchResult[]} */ ([]));
  const [active, setActive] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(/** @type {string | undefined} */ (undefined));

  useEffect(() => {
    const onKey = (/** @type {KeyboardEvent} */ event) => {
      if (!isSearchShortcut(event)) return;
      event.preventDefault();
      setOpen(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      field.current?.select();
    }
    if (!open && element.open) {
      element.close();
      // Only once the dialog is closed: while it is modal, what is outside it cannot take the focus.
      if (giveBack.current) opener.current?.focus();
    }
    giveBack.current = false;
  }, [open]);

  // What was typed, a moment after the last key: an answer that arrives after another key is dropped.
  useEffect(() => {
    if (!open || !canSearch(text)) {
      setResults([]);
      setActive(-1);
      setBusy(false);
      return undefined;
    }
    let stale = false;
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const found = await find(text);
        if (stale) return;
        setResults(found);
        setActive(found.length ? 0 : -1);
        setFailure(undefined);
      } catch (error) {
        if (!stale) setFailure(describeError(error).title);
      } finally {
        if (!stale) setBusy(false);
      }
    }, PAUSE_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [text, open]);

  const close = () => {
    giveBack.current = true;
    setOpen(false);
  };
  const go = (/** @type {string} */ path) => {
    setOpen(false);
    setText('');
    onGo(path);
  };
  const onKeyDown = (/** @type {KeyboardEvent} */ event) => {
    const action = searchKey(event.key, { active, results, text, allPath });
    if (action.kind === 'none') return;
    event.preventDefault();
    if (action.kind === 'move') setActive(action.index);
    else if (action.kind === 'go') go(action.path);
    else close();
  };
  const cancel = (/** @type {Event} */ event) => {
    event.preventDefault();
    close();
  };
  // A click on the shade around the dialog (the dialog itself, not its content) closes it.
  const onBackdrop = (/** @type {MouseEvent} */ event) => {
    if (event.target === dialog.current) close();
  };

  const state = !canSearch(text)
    ? `Escriba al menos ${MIN_SEARCH} letras.`
    : busy
      ? 'Buscando…'
      : failure
        ? failure
        : results.length
          ? `${plural(results.length, 'resultado', 'resultados')}: las flechas eligen uno y Enter lo abre.`
          : `Nada coincide con «${text.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`;

  return html`<button ref=${opener} type="button" class="items-center flex gap-2 h-10 max-w-104 w-full py-0 px-3 border border-line-control rounded-control bg-surface text-ink-subtle text-start cursor-pointer focus-within:[outline:2px_solid_var(--kb-focus)] focus-within:[outline-offset:2px] hover:border-ink-muted focus-visible:[outline:2px_solid_var(--kb-focus)] focus-visible:[outline-offset:2px]" aria-haspopup="dialog" onClick=${() => setOpen(true)}>
      <${Icon} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ink-subtle text-ellipsis whitespace-nowrap">Buscar en la base</span>
      <kbd class="py-0 px-2 border border-line rounded-badge bg-sunken text-ink-muted font-sans text-caption whitespace-nowrap max-[36rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${dialog} class="max-w-128 w-[calc(100%_-_2_*_var(--kb-space-4))] p-6 border border-line rounded-modal bg-surface text-ink shadow-lg [&:modal]:m-[auto] [&::backdrop]:bg-backdrop" aria-labelledby="kb-buscar-titulo" onCancel=${cancel} onClick=${onBackdrop}>
      <div class="grid gap-4 [&>p]:m-0">
        <h2 id="kb-buscar-titulo" class="sr-only">Buscar en la base</h2>
        <div class="items-center flex gap-2 h-10 w-full max-w-none py-0 px-3 border border-line-control rounded-control bg-surface text-ink-subtle focus-within:[outline:2px_solid_var(--kb-focus)] focus-within:[outline-offset:2px]">
          <${Icon} name="buscar" />
          <label class="sr-only" for="kb-buscar">Entradas, proyectos, módulos, documentos o usuarios</label>
          <input
            ref=${field}
            id="kb-buscar"
            class="flex-1 min-w-0 border-0 px-0.5 py-px [outline:none] bg-transparent text-ink placeholder:text-ink-subtle placeholder:opacity-100"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded=${results.length > 0 ? 'true' : 'false'}
            aria-controls="kb-buscar-resultados"
            aria-activedescendant=${active >= 0 ? `kb-buscar-${active}` : undefined}
            aria-describedby="kb-buscar-estado"
            value=${text}
            onInput=${(/** @type {Event} */ event) => setText(/** @type {HTMLInputElement} */ (event.currentTarget).value)}
            onKeyDown=${onKeyDown}
            placeholder="Entradas, proyectos, módulos, documentos…"
            maxlength="500"
            autocomplete="off"
          />
        </div>
        <p id="kb-buscar-estado" class="text-ink-muted" aria-live="polite">${state}</p>
        <ul id="kb-buscar-resultados" class="grid gap-1 max-h-[50vh] m-0 p-0 list-none overflow-y-auto [&:empty]:hidden" role="listbox" aria-label="Resultados">
          ${results.map(
            (result, index) => html`<li
              key=${`${result.kind}-${result.id}`}
              id=${`kb-buscar-${index}`}
              role="option"
              aria-selected=${index === active ? 'true' : 'false'}
            >
              <a class=${index === active ? RESULT.active : RESULT.plain} href=${PANEL_HREF} tabindex="-1" onClick=${(/** @type {Event} */ event) => {
                event.preventDefault();
                go(result.path);
              }} onMouseEnter=${() => setActive(index)}>
                <span class="wrap-anywhere font-semibold">${result.title}</span>
                <span class="wrap-anywhere text-ink-muted text-sm">${result.detail}</span>
              </a>
            </li>`,
          )}
        </ul>
        <div class="items-center flex flex-wrap gap-2 justify-end">
          <${Button} variant="ghost" onClick=${close}>Cerrar<//>
          <${Button} variant="secondary" disabled=${!canSearch(text)} onClick=${() => go(allPath(text))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`;
}

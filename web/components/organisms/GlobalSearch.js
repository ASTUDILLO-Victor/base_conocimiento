// @ts-check
import { PANEL_HREF } from '../../core/router.js';
import { describeError } from '../../core/errors.js';
import { plural } from '../../core/format.js';
import { canSearch, isSearchShortcut, MIN_SEARCH, searchKey } from '../../core/global-search.js';
import { html, useEffect, useRef, useState } from '../../core/html.js';
import { preferences } from '../../core/preferences.js';
import { useStore } from '../../core/store.js';
import { Button } from '../atoms/Button.js';
import { Icon } from '../atoms/Icon.js';

/** How long the search waits after the last key before asking the server. */
const PAUSE_MS = 250;

/** @typedef {import('../../core/global-search.js').SearchResult & { group: string }} PaletteItem What the palette lists, under the name of its group. */
/** @typedef {{ group: string, label: string, path: string, detail?: string }} Shortcut A place to go to without searching. */

/** @type {Shortcut[]} */
const NONE = [];

/** A text as it is compared: without accents nor case. @param {string} text */
function plain(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/**
 * The search of the whole base (SC-2026-036): the field of the top bar opens it, and so does Ctrl K (⌘ K) from any
 * page. It is the browser's modal dialog: the focus goes to its field, Escape closes it and the focus goes back to
 * where it was. The arrows mark a result (the field keeps the focus and says which one) and Enter opens it; without
 * one marked, Enter goes to Entradas with the text, as «Ver todos en Entradas».
 *
 * It is also the way to go anywhere (SC-2026-042): before anything is written it offers the projects pinned to
 * the menu and the `shortcuts` (the sections and the forms of «Crear»), and what is written narrows them too. The
 * results go by group (Fijados, Ir a, Crear, En la base, Personas), and the first one is always marked.
 * @param {{
 *   find: (text: string) => Promise<import('../../core/global-search.js').SearchResult[]>,
 *   onGo: (path: string) => void,
 *   allPath: (text: string) => string,
 *   shortcuts?: Shortcut[],
 * }} props
 */
export function GlobalSearch({ find, onGo, allPath, shortcuts = NONE }) {
  const dialog = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const field = useRef(/** @type {HTMLInputElement | null} */ (null));
  const opener = useRef(/** @type {HTMLButtonElement | null} */ (null));
  // Closed without choosing, the focus goes back to the field of the bar; after choosing, the page takes it.
  const giveBack = useRef(false);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [results, setResults] = useState(/** @type {import('../../core/global-search.js').SearchResult[]} */ ([]));
  const [active, setActive] = useState(0);
  const pinned = useStore(preferences, (state) => state.pinned);
  const nearby = [
    ...(text.trim() ? [] : pinned.slice(0, 4).map((one) => ({ group: 'Fijados', label: one.titulo, path: `/proyectos/${one.codigo}`, detail: one.codigo }))),
    ...shortcuts.filter((one) => plain(one.label).includes(plain(text.trim()))),
  ].map((one) => ({ kind: /** @type {const} */ ('atajo'), id: one.path, title: one.label, detail: one.detail ?? '', path: one.path, group: one.group }));
  /** @type {PaletteItem[]} */
  const all = [...nearby, ...results.map((one) => ({ ...one, group: one.kind === 'usuario' ? 'Personas' : 'En la base' }))];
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
      setActive(0);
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
        setActive(0);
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
    const action = searchKey(event.key, { active, results: all, text, allPath });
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
    ? `Escriba al menos ${MIN_SEARCH} letras para buscar en la base, o elija a dónde ir.`
    : busy
      ? 'Buscando…'
      : failure
        ? failure
        : results.length
          ? `${plural(results.length, 'resultado', 'resultados')}: las flechas eligen uno y Enter lo abre.`
          : `Nada coincide con «${text.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`;

  return html`<button ref=${opener} type="button" class="kb-shell__search kb-shell__search--trigger" aria-haspopup="dialog" onClick=${() => setOpen(true)}>
      <${Icon} name="buscar" />
      <span class="kb-shell__search-text">Buscar o ir a…</span>
      <kbd class="kb-kbd">Ctrl K</kbd>
    </button>
    <dialog ref=${dialog} class="kb-dialog kb-palette" aria-labelledby="kb-buscar-titulo" onCancel=${cancel} onClick=${onBackdrop}>
      <div class="kb-dialog__body">
        <h2 id="kb-buscar-titulo" class="kb-visually-hidden">Buscar en la base</h2>
        <div class="kb-search kb-palette__field">
          <${Icon} name="buscar" />
          <label class="kb-visually-hidden" for="kb-buscar">Entradas, proyectos, módulos, documentos o usuarios</label>
          <input
            ref=${field}
            id="kb-buscar"
            class="kb-search__input"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded=${all.length > 0 ? 'true' : 'false'}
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
        <p id="kb-buscar-estado" class="kb-muted" aria-live="polite">${state}</p>
        <ul id="kb-buscar-resultados" class="kb-palette__results" role="listbox" aria-label="Resultados">
          ${all.map(
            (
              result,
              index,
            ) => html`${result.group !== all[index - 1]?.group ? html`<li class="kb-palette__grupo" role="presentation" key=${`g-${result.group}`}>${result.group}</li>` : null}<li
              key=${`${result.kind}-${result.id}`}
              id=${`kb-buscar-${index}`}
              role="option"
              aria-selected=${index === active ? 'true' : 'false'}
              class=${index === active ? 'kb-palette__result kb-palette__result--active' : 'kb-palette__result'}
            >
              <a class="kb-palette__link" href=${PANEL_HREF} tabindex="-1" onClick=${(/** @type {Event} */ event) => {
                event.preventDefault();
                go(result.path);
              }} onMouseEnter=${() => setActive(index)}>
                <span class="kb-palette__title">${result.title}</span>
                ${result.detail ? html`<span class="kb-palette__detail">${result.detail}</span>` : null}
              </a>
            </li>`,
          )}
        </ul>
        <div class="kb-actions kb-actions--end">
          <${Button} variant="ghost" onClick=${close}>Cerrar<//>
          <${Button} variant="secondary" disabled=${!canSearch(text)} onClick=${() => go(allPath(text))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`;
}

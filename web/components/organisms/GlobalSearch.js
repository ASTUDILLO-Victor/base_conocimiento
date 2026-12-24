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

  // The marked option stays in sight while the arrows move it down a long list (SC-2026-042, step F).
  useEffect(() => {
    if (open) document.getElementById(`kb-buscar-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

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

  return html`<button ref=${opener} type="button" class="flex items-center gap-2 h-8.5 w-full px-3 border rounded-full border-linea bg-superficie text-tenue text-start shadow-suave transition-colors max-[40rem]:justify-center max-[40rem]:px-0 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control hover:bg-hundido" aria-haspopup="dialog" onClick=${() => setOpen(true)}>
      <${Icon} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-[40rem]:hidden">Buscar o ir a…</span>
      <kbd class="px-1.5 border [border-radius:0.25rem] border-linea bg-hundido text-nota font-sans whitespace-nowrap text-suave max-[40rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${dialog} class="group/palette max-w-xl p-0 overflow-hidden border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby="kb-buscar-titulo" onCancel=${cancel} onClick=${onBackdrop}>
      <div class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0">
        <h2 id="kb-buscar-titulo" class="sr-only">Buscar en la base</h2>
        <div class="flex items-center gap-2 w-full h-11 max-w-none px-4 border-0 border-b rounded-none border-linea bg-superficie text-tenue text-lectura shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control focus-within:outline-none focus-within:border-accion">
          <${Icon} name="buscar" />
          <label class="sr-only" for="kb-buscar">Entradas, proyectos, módulos, documentos o usuarios</label>
          <input
            ref=${field}
            id="kb-buscar"
            class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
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
        <p id="kb-buscar-estado" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${state}</p>
        <ul id="kb-buscar-resultados" class="grid px-2 pb-2 list-none overflow-y-auto [max-height:50vh] empty:hidden" role="listbox" aria-label="Resultados">
          ${all.map(
            (
              result,
              index,
            ) => html`${result.group !== all[index - 1]?.group ? html`<li class="px-2 pt-2 pb-1 text-nota text-tenue" role="presentation" key=${`g-${result.group}`}>${result.group}</li>` : null}<li
              key=${`${result.kind}-${result.id}`}
              id=${`kb-buscar-${index}`}
              role="option"
              aria-selected=${index === active ? 'true' : 'false'}
              class=${index === active ? 'group/palette-result-active' : ''}
            >
              <a class="grid px-2.5 py-1.5 rounded-lg text-tinta no-underline group-[&]/palette-result-active:bg-accion-tenue hover:text-tinta" href=${PANEL_HREF} tabindex="-1" onClick=${(
                /** @type {Event} */ event,
              ) => {
                event.preventDefault();
                go(result.path);
              }} onMouseEnter=${() => setActive(index)}>
                <span class="wrap-anywhere font-medium">${result.title}</span>
                ${result.detail ? html`<span class="wrap-anywhere text-nota text-suave">${result.detail}</span>` : null}
              </a>
            </li>`,
          )}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${Button} variant="ghost" onClick=${close}>Cerrar<//>
          <${Button} variant="secondary" disabled=${!canSearch(text)} onClick=${() => go(allPath(text))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`;
}

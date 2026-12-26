// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Link } from '../components/atoms/Link.js';
import { Checkbox } from '../components/atoms/Checkbox.js';
import { Heading } from '../components/atoms/Heading.js';
import { Input } from '../components/atoms/Input.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { FileDrop } from '../components/molecules/FileDrop.js';
import { KeyValueList } from '../components/molecules/KeyValueList.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { UploadStatus } from '../components/molecules/UploadStatus.js';
import { DatabaseTables } from '../components/organisms/DatabaseTables.js';
import { affectedTable, importLines, importPath, NO_TABLE_FILTERS, TABLES_PAGE, tablesPath } from '../core/database.js';
import { formatDay, plural, shortSha } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { shareLabel } from '../core/indicators.js';
import { useApi } from '../hooks/useApi.js';
import { useLeaveGuard } from '../hooks/useLeaveGuard.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { showToast } from '../hooks/useToast.js';
import { useUpload } from '../hooks/useUpload.js';
import { LEAVE_SAVING, LEAVE_UPLOAD } from './DocumentRegisterPage.js';

/**
 * @typedef {import('../core/types.js').DatabaseSummary} DatabaseSummary
 * @typedef {import('../core/types.js').DatabaseTables} DatabaseTablesPage
 * @typedef {import('../core/types.js').SchemaImport} SchemaImport
 * @typedef {import('../core/database.js').TableFilters} TableFilters
 */

/**
 * Proyecto → Base de datos (SC-2026-030): the map of the project's database, from the structure `kb bd extraer` reads of
 * a development database. How much of it someone described, and the tables in pages, first the ones entries name, with
 * a filter by name, by prefix and by «sin descripción». Each table opens its entry, where «Descripción» and «Notas» are
 * written. The administrator imports a new extraction: first what it would change, then the import.
 * @param {{ code: string, admin: boolean }} props
 */
export function ProjectDatabaseTab({ code, admin }) {
  /** @type {import('../hooks/useApi.js').ApiState<DatabaseSummary>} */
  const summary = useApi(`/projects/${code}/database`);
  const [filters, setFilters] = useState(/** @type {TableFilters} */ (NO_TABLE_FILTERS));
  const [typed, setTyped] = useState('');
  const [offset, setOffset] = useState(0);
  const hasMap = Boolean(summary.data?.tablas);
  /** @type {import('../hooks/useApi.js').ApiState<DatabaseTablesPage>} */
  const list = useApi(hasMap ? tablesPath(code, filters, offset) : null);
  useOffsetWithin(list.data?.total, offset, TABLES_PAGE, setOffset);

  const apply = (/** @type {TableFilters} */ next) => {
    setFilters(next);
    setOffset(0);
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    apply({ ...filters, q: typed.trim() });
  };
  const refresh = () => {
    summary.reload();
    list.reload();
  };

  const data = summary.data;
  const prefixes = [
    { value: '', label: 'Todos' },
    ...(list.data?.prefijos ?? []).map((group) => ({ value: group.prefijo, label: `${group.prefijo} (${group.tablas})` })),
  ];
  return html`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${summary.error ? html`<${ErrorBanner} ...${summary.error} onRetry=${summary.reload} />` : null}
    ${data ? html`<${MapSummary} summary=${data} />` : summary.loading ? html`<${Spinner} label="Cargando el mapa de la base de datos" />` : null}
    ${
      hasMap
        ? html`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar tablas" onSubmit=${submit}>
              <${Field} id="bd-q" label="Nombre">
                <${Input} id="bd-q" type="search" value=${typed} onInput=${setTyped} placeholder="vts_turno" maxLength=${100} autocomplete="off" />
              <//>
              <${Field} id="bd-prefijo" label="Prefijo">
                <${Select} id="bd-prefijo" value=${filters.prefijo} onChange=${(/** @type {string} */ prefijo) => apply({ ...filters, prefijo })} options=${prefixes} />
              <//>
              <${Checkbox}
                id="bd-sin-descripcion"
                checked=${filters.sinDescripcion}
                onChange=${(/** @type {boolean} */ sinDescripcion) => apply({ ...filters, sinDescripcion })}
                label="Solo las que no tienen descripción"
              />
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} type="submit">Buscar<//></div>
            </form>
            <p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Primero van las tablas que alguna entrada nombra, porque describirlas ayuda a las búsquedas. La descripción y las notas se
              escriben en la página de cada tabla; sus columnas, claves y relaciones vienen de la base y se actualizan al importar.
            </p>
            ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
            ${
              list.data
                ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${plural(list.data.total, 'tabla', 'tablas')}</p>
                    <${DatabaseTables} tables=${list.data.tablas} />
                    ${
                      list.data.total > TABLES_PAGE
                        ? html`<${Pagination} offset=${offset} limit=${TABLES_PAGE} total=${list.data.total} busy=${list.loading} onChange=${setOffset} />`
                        : null
                    }`
                : list.loading
                  ? html`<${Spinner} label="Cargando las tablas" />`
                  : null
            }`
        : null
    }
    ${admin ? html`<${SchemaImportForm} code=${code} current=${data?.esquema ?? null} onImported=${refresh} />` : null}
  </div>`;
}

/**
 * What the map of the database of a project holds, or how to get one.
 * @param {{ summary: DatabaseSummary }} props
 */
export function MapSummary({ summary }) {
  if (!summary.tablas) {
    return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-sin-mapa">
      <${Heading} level=${2} id="bd-sin-mapa">Este proyecto todavía no tiene el mapa de su base de datos<//>
      <p>
        Quien tenga acceso de solo lectura a la base de desarrollo lo extrae en su máquina con <code>kb bd extraer</code> (la contraseña va
        en la variable <code>KB_BD_PASSWORD</code>), y el administrador sube aquí el archivo que escribe. El usuario de solo lectura lo
        entrega el administrador de la base de datos.
      </p>
    </section>`;
  }
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-resumen">
    <${Heading} level=${2} id="bd-resumen">Mapa de la base de datos<//>
    <${KeyValueList}
      items=${[
        { label: 'Esquema de referencia', value: html`<code>${summary.esquema}</code>` },
        { label: 'Última importación', value: formatDay(summary.importado_en ?? summary.generado_en ?? undefined) },
        { label: 'Última importación con cambios', value: formatDay(summary.generado_en ?? undefined) },
        { label: 'Tablas y vistas en uso', value: String(summary.tablas) },
        { label: 'Con descripción', value: shareLabel(summary.con_descripcion, summary.tablas) },
        { label: 'Nombradas por alguna entrada', value: String(summary.nombradas) },
      ]}
    />
  </section>`;
}

/**
 * Importing an extraction of the database: the file `kb bd extraer` wrote, first to see what it would change, then to
 * import it in one commit. The import asks for the session confirmed with the second factor. A file of a newer copy of
 * the database under another name says which schema it replaces.
 * @param {{ code: string, current: string | null, onImported: () => void }} props
 */
function SchemaImportForm({ code, current, onImported }) {
  const [file, setFile] = useState(/** @type {File | null} */ (null));
  const [replaces, setReplaces] = useState('');
  const [preview, setPreview] = useState(/** @type {SchemaImport | null} */ (null));
  const upload = useUpload();
  const release = useLeaveGuard(upload.busy, upload.delivered ? LEAVE_SAVING : LEAVE_UPLOAD);
  // What was seen belongs to that file and that schema: changing either asks to see it again.
  const reset = () => {
    setPreview(null);
    upload.clear();
  };
  const simulate = async () => {
    if (!file) return;
    const result = /** @type {SchemaImport | undefined} */ (await upload.send(importPath(code, { simular: true, reemplaza: replaces }), file));
    if (result) setPreview(result);
  };
  const run = async () => {
    if (!file || !preview) return;
    const result = /** @type {SchemaImport | undefined} */ (await upload.send(importPath(code, { simular: false, reemplaza: replaces }), file));
    if (!result) return;
    release();
    showToast({
      kind: 'ok',
      title: 'Mapa importado',
      detail: result.commit ? `Commit ${shortSha(result.commit)}.` : 'No había cambios: no se hizo ningún commit.',
    });
    setFile(null);
    setReplaces('');
    setPreview(null);
    onImported();
  };
  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-importar">
    <${Heading} level=${2} id="bd-importar">Importar una extracción<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Suba el archivo JSON que escribe <code>kb bd extraer</code>. Primero se ve qué cambiaría; al importar, todo va en un solo commit, y
      la descripción y las notas que escribieron las personas se conservan.
    </p>
    <${FileDrop}
      id="bd-archivo"
      label="Archivo del modelo"
      file=${file}
      onChange=${(/** @type {File | null} */ chosen) => {
        setFile(chosen);
        reset();
      }}
      accept=".json"
      hint="El archivo que escribe kb bd extraer."
      disabled=${upload.busy}
    />
    <${Field}
      id="bd-reemplaza"
      label="Esquema que reemplaza (opcional)"
      hint=${`Solo si el archivo es de una copia más nueva de la base, con otro nombre${current ? `: escriba ${current}` : ''}.`}
    >
      <${Input}
        id="bd-reemplaza"
        value=${replaces}
        onInput=${(/** @type {string} */ value) => {
          setReplaces(value);
          reset();
        }}
        maxLength=${64}
        autocomplete="off"
        describedBy="bd-reemplaza-hint"
      />
    <//>
    <${UploadStatus} id="bd-progreso" progress=${upload.progress} failure=${upload.failure} />
    ${preview ? html`<${KeyValueList} items=${importLines(preview)} />` : null}
    ${
      preview?.afectadas?.length
        ? html`<div class="grid gap-1.5">
            <p class="m-0 font-medium">Entradas que nombran tablas que cambian: revíselas después de importar</p>
            ${preview.afectadas.map(
              (item) => html`<div key=${item.tabla} class="grid gap-0.5">
                <span class="text-nota">${affectedTable(item)}</span>
                <ul class="grid gap-0.5 pl-5 m-0">${item.entradas.map((entry) => html`<li key=${entry.id}><${Link} to=${`/entradas/${entry.id}`}>${entry.titulo}<//> <span class="text-nota text-suave">${entry.confianza}</span></li>`)}</ul>
              </div>`,
            )}
          </div>`
        : null
    }
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} variant=${preview ? 'secondary' : 'primary'} busy=${upload.busy && !preview} disabled=${!file} onClick=${simulate}>Ver qué cambiaría<//>
      ${preview ? html`<${Button} busy=${upload.busy} onClick=${run}>Importar<//>` : null}
    </div>
  </section>`;
}

// @ts-check
import { html } from '../../core/html.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { GraphTiles } from './GraphTiles.js';

/**
 * @typedef {import('../../core/types.js').GraphsOverview} GraphsOverview
 * @typedef {import('../../core/types.js').BuilderOverview} BuilderOverview
 */

/**
 * The code graphs on Inicio: their tiles, and what failed when the graphs or the builder's state could
 * not be read, with «Reintentar» for what failed. One notice for both: when the server does not answer,
 * the two fail for the one reason. The tiles stay under it with what did arrive.
 * @param {{
 *   graphs: import('../../hooks/useApi.js').ApiState<GraphsOverview>,
 *   builder: import('../../hooks/useApi.js').ApiState<BuilderOverview>,
 *   now: number,
 * }} props
 */
export function DashboardGraphs({ graphs, builder, now }) {
  const error = graphs.error ?? builder.error;
  const what = graphs.error ? 'No se pudieron leer los grafos de código.' : 'No se pudo leer el estado del constructor de grafos.';
  const retry = () => {
    if (graphs.error) graphs.reload();
    if (builder.error) builder.reload();
  };
  return html`${error ? html`<${ErrorBanner} ...${error} detail=${[what, error.detail].filter(Boolean).join(' ')} onRetry=${retry} />` : null}
    ${graphs.data ? html`<${GraphTiles} overview=${graphs.data} builder=${builder.data} now=${now} />` : null}`;
}

// @ts-check
import { offsetWithin } from '../components/molecules/Pagination.js';
import { useEffect } from '../core/html.js';

/**
 * Keeps a paged list on a page that has records: when the list shrinks below the page on screen (its
 * last rows were verified, reviewed or moved), it goes to the last page that has some.
 * @param {number | undefined} total How many records the list has now; undefined while it loads.
 * @param {number} offset
 * @param {number} limit
 * @param {(offset: number) => void} setOffset
 */
export function useOffsetWithin(total, offset, limit, setOffset) {
  useEffect(() => {
    if (total === undefined) return;
    const within = offsetWithin(offset, limit, total);
    if (within !== offset) setOffset(within);
  }, [total, offset]);
}

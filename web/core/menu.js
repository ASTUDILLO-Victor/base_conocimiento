// @ts-check

/**
 * The keyboard of «Más acciones» (SC-2026-039), as the WAI-ARIA menu button pattern asks: the arrows go through the
 * items and wrap around, Home and End go to the ends, Escape closes and gives the focus back to the button, Tab
 * closes and lets the focus go on. Enter and Space act on the item itself, as on any button or link.
 * @typedef {{ kind: 'move', index: number } | { kind: 'close', refocus: boolean }} MenuMove
 */

/**
 * @param {string} key the `key` of the keyboard event
 * @param {number} index the item that has the focus
 * @param {number} length how many items the menu has
 * @returns {MenuMove | undefined} undefined: the key is not the menu's
 */
export function menuKey(key, index, length) {
  if (key === 'Escape') return { kind: 'close', refocus: true };
  if (key === 'Tab') return { kind: 'close', refocus: false };
  if (length < 1) return undefined;
  if (key === 'ArrowDown') return { kind: 'move', index: (index + 1 + length) % length };
  if (key === 'ArrowUp') return { kind: 'move', index: (index - 1 + length) % length };
  if (key === 'Home') return { kind: 'move', index: 0 };
  if (key === 'End') return { kind: 'move', index: length - 1 };
  return undefined;
}

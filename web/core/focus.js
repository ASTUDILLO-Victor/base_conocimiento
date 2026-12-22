// @ts-check

/**
 * The focus follows the page (SC-2026-043, finding H-25 of the audit): after going to another page it goes to that
 * page's title, which a screen reader announces, instead of staying on the link that was clicked, about eighteen
 * stops of Tab away from the content. Answers whether there was a title to take it.
 * @param {{ getElementById(id: string): { focus(): void } | null }} doc
 * @param {string} titleId
 */
export function focusPageTitle(doc, titleId) {
  const title = doc.getElementById(titleId);
  if (!title) return false;
  title.focus();
  return true;
}

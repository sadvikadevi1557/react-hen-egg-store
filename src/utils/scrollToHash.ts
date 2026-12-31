// A link like /#recipes can open before React has rendered that section, so
// each section scrolls itself into view once it is on the page.
export function scrollToHash(sectionIds: string[]) {
  const id = window.location.hash.slice(1);
  if (sectionIds.includes(id)) document.getElementById(id)?.scrollIntoView();
}

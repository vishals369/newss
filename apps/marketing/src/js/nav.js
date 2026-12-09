/** Closes open menus after navigation choices and keeps focus sensible. */
export function initNav() {
  const menus = /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.site-header [popover]'));
  for (const menu of menus) {
    const invokers = document.querySelectorAll(`[popovertarget="${menu.id}"]`);
    // Browsers expose the expanded state to assistive tech; mirror it in the DOM for styling.
    for (const invoker of invokers) {
      invoker.setAttribute('aria-expanded', 'false');
      invoker.setAttribute('aria-controls', menu.id);
    }
    menu.addEventListener('toggle', (event) => {
      const open = /** @type {ToggleEvent} */ (event).newState === 'open';
      for (const invoker of invokers) invoker.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) menu.hidePopover();
    });
  }
  // Restore menus closed when the page is shown again from the back/forward cache.
  window.addEventListener('pageshow', () => {
    for (const menu of menus) if (menu.matches(':popover-open')) menu.hidePopover();
  });
}

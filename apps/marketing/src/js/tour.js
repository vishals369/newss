/** Turns the feature tour into an accessible tab set (ARIA tabs pattern). */
for (const tour of document.querySelectorAll('[data-tour]')) {
  const tabs = /** @type {HTMLButtonElement[]} */ ([...tour.querySelectorAll('[role="tab"]')]);
  const panels = [...tour.querySelectorAll('[role="tabpanel"]')];
  /** @param {number} index @param {boolean} focus */
  const select = (index, focus) => {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = panels[i];
      if (panel instanceof HTMLElement) panel.hidden = !selected;
    });
    if (focus) tabs[index]?.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i, false));
    tab.addEventListener('keydown', (event) => {
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      const next = keys[/** @type {keyof typeof keys} */ (event.key)];
      select((next + tabs.length) % tabs.length, true);
    });
  });
  select(0, false);
  tour.classList.add('is-enhanced');
}

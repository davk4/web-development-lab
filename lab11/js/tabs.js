// 2) Tabs — WAI-ARIA tablist, roving tabindex
import { tabIndexFromKey } from './pure.js';
import { state } from './state.js';

export function initTabs(rerender) {
  const tablist = document.querySelector('[role="tablist"]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];

  function select(index, focus = true) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    state.tab = tabs[index].dataset.tab;
    if (focus) tabs[index].focus();
    rerender();
  }

  tablist.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) select(tabs.indexOf(tab));
  });

  tablist.addEventListener('keydown', (e) => {
    const current = tabs.indexOf(document.activeElement);
    const next = tabIndexFromKey(e.key, current, tabs.length);
    if (next === null) return;
    e.preventDefault();
    select(next);
  });

  select(0, false);
}

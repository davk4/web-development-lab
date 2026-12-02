// 1) Like товч — immutable Set, render-ийн дараа focus-ийг буцаана
import { toggleInSet } from './pure.js';
import { state } from './state.js';

export function initLikes(rerender) {
  const grid = document.getElementById('grid');
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.like');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const wasLiked = state.liked.has(id);
    state.liked = toggleInSet(state.liked, id);
    if (wasLiked) state.likeCount.dec(); else state.likeCount.inc();
    rerender();
    // DOM дахин үүссэн тул ижил товчинд focus буцаана
    grid.querySelector(`.like[data-id="${id}"]`)?.focus();
  });
}

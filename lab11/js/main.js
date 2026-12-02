import { state } from './state.js';
import { filterByTab } from './pure.js';
import { initLikes } from './likes.js';
import { initTabs } from './tabs.js';
import { initLightbox } from './lightbox.js';
import { initEcho } from './echo.js';

let query = '';
const grid = document.getElementById('grid');

function card(p, i) {
  const li = document.createElement('li');
  li.className = 'card';
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'open';
  open.dataset.index = i;
  open.setAttribute('aria-label', `${p.title} — томоор харах`);
  const img = document.createElement('img');
  img.src = p.src; img.alt = ''; img.loading = 'lazy';
  open.append(img);
  const body = document.createElement('div');
  body.className = 'card__body';
  const h = document.createElement('h2'); h.textContent = p.title;
  const liked = state.liked.has(p.id);
  const like = document.createElement('button');
  like.type = 'button';
  like.className = 'like';
  like.dataset.id = p.id;
  like.setAttribute('aria-pressed', String(liked));
  like.textContent = liked ? '❤ Таалагдсан' : '♡ Like';
  like.setAttribute('aria-label', `${p.title}: ${liked ? 'like-ийг болиулах' : 'like дарах'}`);
  body.append(h, like);
  li.append(open, body);
  return li;
}

function render() {
  const q = query.toLowerCase();
  state.visible = filterByTab(state.photos, state.tab, state.liked)
    .filter((p) => !q || p.title.toLowerCase().includes(q) || p.place.toLowerCase().includes(q));
  grid.replaceChildren(...state.visible.map(card));
  document.getElementById('count').textContent =
    `${state.visible.length} зураг · ${state.likeCount.get()} like`;
}

initLikes(render);
initTabs(render);
initLightbox();
initEcho((q) => { query = q; render(); });
render();

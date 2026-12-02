// Лаб 10 — хуудас
import { PHOTOS } from './data.js';
import { FeaturedAlbum } from './album.js';
import { filterByTag, searchPhotos, sortByLikes, uniqueTags, totalLikes, groupByPlaceNative } from './photoTools.js';
import { validateName, validateMessage } from './validators.js';

const album = new FeaturedAlbum(PHOTOS);
const state = { tag: '', query: '', sort: 'default' };

const $grid = document.getElementById('grid');
const $tag = document.getElementById('tag');
const $search = document.getElementById('search');
const $sort = document.getElementById('sort');
const $stats = document.getElementById('stats');

// ----- Бэлэн функцууд (өөрчлөхгүй) -----
function makeCard(photo, featured = false) {
  const li = document.createElement('li');
  li.className = 'card' + (featured ? ' card--featured' : '');
  li.dataset.id = photo.id;
  const img = document.createElement('img');
  img.src = photo.src || '../lab6/img/photo1.jpg';
  img.alt = photo.title;
  img.loading = 'lazy';
  const body = document.createElement('div');
  body.className = 'card__body';
  const h2 = document.createElement('h2');
  h2.textContent = photo.title + (featured ? ' ★' : '');
  const meta = document.createElement('p');
  meta.className = 'card__meta';
  meta.textContent = `${photo.place} · ${photo.date ?? ''}`;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'like';
  btn.dataset.id = photo.id;
  btn.setAttribute('aria-label', `${photo.title} зурагт like дарах`);
  btn.textContent = `❤ ${photo.likes}`;
  body.append(h2, meta, btn);
  li.append(img, body);
  return li;
}

function renderCards(list) {
  $grid.replaceChildren(...list.map((p) => makeCard(p, album.isFeatured(p.id))));
  if (list.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Илэрц олдсонгүй.';
    $grid.append(li);
  }
}
// ---------------------------------------

/** Шүүлтүүр, хайлт, эрэмбийг хэрэглэсэн одоогийн жагсаалт */
function currentList() {
  let list = album.photos;
  list = filterByTag(list, state.tag);
  list = searchPhotos(list, state.query);
  if (state.sort === 'likes') list = sortByLikes(list);
  return list;
}

function render() {
  renderCards(currentList());
  const all = album.photos;
  $stats.textContent = `${all.length} зураг · нийт ${totalLikes(all)} like`;
}

function fillTags() {
  const keep = $tag.value;
  const opts = [new Option('Бүх ангилал', ''), ...uniqueTags(album.photos).map((t) => new Option(t, t))];
  $tag.replaceChildren(...opts);
  $tag.value = keep;
}

// Like товч — event delegation
$grid.addEventListener('click', (e) => {
  const btn = e.target.closest('.like');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  album.like(id);
  render();
  $grid.querySelector(`.like[data-id="${id}"]`)?.focus();
});

// Шүүлтүүрийн listener-ууд
$tag.addEventListener('change', () => { state.tag = $tag.value; render(); });
$search.addEventListener('input', () => { state.query = $search.value; render(); });
$sort.addEventListener('change', () => { state.sort = $sort.value; render(); });

// Нэмэх form — Лаб 9-ийн validator
const $form = document.getElementById('add-form');
$form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = $form.elements.title.value;
  const place = $form.elements.place.value;
  const date = $form.elements.date.value;
  const errors = {
    title: validateName(title),
    place: validateName(place),
    date: date ? '' : 'Огноо сонгоно уу.',
  };
  for (const [k, msg] of Object.entries(errors)) {
    document.getElementById(`${k}-error`).textContent = msg;
    $form.elements[k].setAttribute('aria-invalid', String(Boolean(msg)));
  }
  if (Object.values(errors).some(Boolean)) return;
  album.add({ title: title.trim(), place: place.trim(), date });
  $form.reset();
  fillTags();
  render();
});

// Хадгалах/сэргээх — toJSON / static from
document.getElementById('export').addEventListener('click', () => {
  document.getElementById('json').value = JSON.stringify(album, null, 2);
});

console.log('groupByPlace (Object.groupBy):', groupByPlaceNative(album.photos));
fillTags();
render();

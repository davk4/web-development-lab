// Frontend — Лаб 13-ын Node сервертэй ижил API-г дууддаг тул PHP-д шилжихэд өөрчлөгдөөгүй.
const API = 'api/photos';
const state = { q: '', tag: '', sort: '', page: 1 };
const $ = (id) => document.getElementById(id);

async function request(url, options = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw Object.assign(new Error(data?.error ?? res.statusText), { status: res.status, data });
  return data;
}

function card(p) {
  const li = document.createElement('li');
  li.className = 'card';
  const img = document.createElement('img');
  img.src = p.src; img.alt = p.title; img.loading = 'lazy';
  const body = document.createElement('div');
  body.className = 'card__body';
  const h = document.createElement('h2'); h.textContent = p.title;
  const m = document.createElement('p'); m.textContent = `${p.place} · ${p.date}`;
  const like = document.createElement('button');
  like.type = 'button'; like.className = 'like'; like.dataset.id = p.id;
  like.textContent = `❤ ${p.likes}`;
  like.setAttribute('aria-label', `${p.title}: like дарах (${p.likes})`);
  body.append(h, m, like);
  li.append(img, body);
  return li;
}

async function load() {
  const qs = new URLSearchParams({ ...state, per_page: 6 });
  try {
    const r = await request(`${API}?${qs}`);
    $('grid').replaceChildren(...r.items.map(card));
    $('meta').textContent = `${r.total} зураг олдлоо`;
    $('page').textContent = `${r.page} / ${r.pages}`;
    $('prev').disabled = !r.has_prev;
    $('next').disabled = !r.has_next;
    state.page = r.page;
  } catch (err) {
    $('meta').textContent = `Алдаа: ${err.message}`;
  }
}

let timer;
$('filters').addEventListener('input', (e) => {
  const { name, value } = e.target;
  state[name] = value;
  state.page = 1;
  clearTimeout(timer);
  timer = setTimeout(load, 250);
});
$('filters').addEventListener('submit', (e) => e.preventDefault());
$('prev').addEventListener('click', () => { state.page--; load(); });
$('next').addEventListener('click', () => { state.page++; load(); });

$('grid').addEventListener('click', async (e) => {
  const btn = e.target.closest('.like');
  if (!btn) return;
  btn.disabled = true;
  try {
    const r = await request(`${API}/${btn.dataset.id}/like`, { method: 'POST' });
    btn.textContent = `❤ ${r.likes}`;
  } finally {
    btn.disabled = false;
    btn.focus();
  }
});

$('add').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const body = {
    title: f.title.value, place: f.place.value, date: f.date.value,
    tags: f.tags.value.split(',').map((t) => t.trim()).filter(Boolean),
  };
  try {
    const p = await request(API, { method: 'POST', body: JSON.stringify(body) });
    $('add-msg').textContent = `«${p.title}» нэмэгдлээ (id ${p.id}).`;
    f.reset();
    load();
  } catch (err) {
    $('add-msg').textContent = err.data?.errors ? Object.values(err.data.errors).join(' ') : err.message;
  }
});

load();

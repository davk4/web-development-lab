// Лаб 11 — DOM-гүй цэвэр функцууд (тестлэгдэнэ)

/** 1) Closure тоолуур */
export function createCounter(start = 0) {
  let n = start;
  return { inc: () => ++n, dec: () => --n, get: () => n };
}

/** 1) Immutable Set: байвал хасна, байхгүй бол нэмнэ. ШИНЭ Set буцаана. */
export function toggleInSet(set, value) {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

/** 2) Индексийг [0, length) завсарт эргүүлнэ: -1 → length-1, length → 0 */
export function wrapIndex(i, length) {
  if (length <= 0) return -1;
  return ((i % length) + length) % length;
}

/** 2) WAI-ARIA tabs: товчлуураас дараагийн tab-ын индекс. Хамааралгүй товчлуурт null. */
export function tabIndexFromKey(key, current, length) {
  switch (key) {
    case 'ArrowRight': case 'ArrowDown': return wrapIndex(current + 1, length);
    case 'ArrowLeft': case 'ArrowUp': return wrapIndex(current - 1, length);
    case 'Home': return 0;
    case 'End': return length - 1;
    default: return null;
  }
}

/** 2) Tab-аар шүүх: 'all' — бүгд, 'liked' — like дарсан, бусад нь tag */
export function filterByTab(photos, tab, likedIds = new Set()) {
  if (tab === 'all') return [...photos];
  if (tab === 'liked') return photos.filter((p) => likedIds.has(p.id));
  return photos.filter((p) => p.tags.includes(tab));
}

/** 3) Lightbox: сумаар шилжих (эргэлдэнэ) */
export function stepIndex(current, delta, length) {
  return wrapIndex(current + delta, length);
}

/** 3) Lightbox-ын тайлбар: "Хөвсгөл нуур — Хөвсгөл (1 / 6)" */
export function captionText(photo, index, length) {
  return `${photo.title} — ${photo.place} (${index + 1} / ${length})`;
}

/** 4) HTML escape — XSS-ээс хамгаална */
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** 4) Debounce: сүүлийн дуудлагаас wait мс өнгөрсний дараа нэг удаа дуудна */
export function debounce(fn, wait = 300) {
  let timer = null;
  const debounced = function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; fn.apply(this, args); }, wait);
  };
  debounced.cancel = () => { clearTimeout(timer); timer = null; };
  return debounced;
}

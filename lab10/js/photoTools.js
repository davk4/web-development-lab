// Лаб 10 — Даалгавар 2: массивын аргууд. for/while хэрэглэхгүй, оролтыг өөрчлөхгүй.

/** Like-ийн тоогоор буурахаар эрэмбэлнэ (шинэ массив). */
export const sortByLikes = (photos) => [...photos].sort((a, b) => b.likes - a.likes);

/** Тухайн tag-тай зургууд. tag хоосон бол бүгд. */
export const filterByTag = (photos, tag) =>
  tag ? photos.filter((p) => p.tags.includes(tag)) : [...photos];

/** Гарчиг эсвэл газраар хайх (том жижиг үсэг, хоёр захын зай үл хамаарна). */
export const searchPhotos = (photos, query) => {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return [...photos];
  return photos.filter((p) => p.title.toLowerCase().includes(q) || p.place.toLowerCase().includes(q));
};

/** Нийт like. */
export const totalLikes = (photos) => photos.reduce((sum, p) => sum + p.likes, 0);

/** Хамгийн их like-тай n зураг. */
export const topN = (photos, n) => sortByLikes(photos).slice(0, Math.max(0, n));

/** Давхардалгүй, цагаан толгойн дараалсан tag-ууд. */
export const uniqueTags = (photos) =>
  [...new Set(photos.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b, 'mn'));

/** Газраар бүлэглэх: { 'Өвөрхангай': [..], ... } — reduce хувилбар */
export const groupByPlace = (photos) =>
  photos.reduce((acc, p) => ({ ...acc, [p.place]: [...(acc[p.place] ?? []), p] }), {});

/** Нэмэлт: Object.groupBy хувилбар (Chrome 117+, Firefox 119+, Safari 17.4+, Node 21+) */
export const groupByPlaceNative = (photos) => ({ ...Object.groupBy(photos, (p) => p.place) });

/** Огноогоор (шинэ нь эхэндээ) эрэмбэлсэн гарчгийн жагсаалт. */
export const titlesByDate = (photos) =>
  [...photos].sort((a, b) => b.date.localeCompare(a.date)).map((p) => p.title);

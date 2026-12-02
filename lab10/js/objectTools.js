// Лаб 10 — Даалгавар 3: объект. Spread, destructuring, rest. Оролтыг өөрчлөхгүй.

/** Зөвхөн заасан түлхүүрүүдийг авна. */
export const pick = (obj, ...keys) =>
  Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));

/** Заасан түлхүүрүүдийг хасна. */
export const omit = (obj, ...keys) =>
  Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));

/** Зургийн талбарыг шинэчилсэн ШИНЭ объект. id-г өөрчлөхгүй. */
export const updatePhoto = (photo, changes) => {
  const { id, ...rest } = changes; // id-г үл тооно
  return { ...photo, ...rest, tags: [...(rest.tags ?? photo.tags)] };
};

/** Like-ийг 1-ээр нэмсэн шинэ объект. */
export const addLike = ({ likes = 0, ...rest }) => ({ ...rest, likes: likes + 1 });

/** Tag байвал хасаж, байхгүй бол нэмнэ. */
export const toggleTag = (photo, tag) => ({
  ...photo,
  tags: photo.tags.includes(tag) ? photo.tags.filter((t) => t !== tag) : [...photo.tags, tag],
});

/** Түлхүүрийн нэр солих. */
export const renameKey = (obj, from, to) => {
  if (!(from in obj)) return { ...obj };
  const { [from]: value, ...rest } = obj;
  return { ...rest, [to]: value };
};

/** Товч тайлбар: destructuring + default. */
export const describe = ({ title, place = 'Тодорхойгүй', likes = 0 }) => `${title} (${place}) — ${likes} ❤`;

/** Гүн хуулбар (structuredClone). */
export const deepCopy = (value) => structuredClone(value);

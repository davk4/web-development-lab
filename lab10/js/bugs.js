// Лаб 10 — Даалгавар 5: алдаа олох.
// Функц бүр анх нэг алдаатай байсан. Тест унасан шалтгааныг console.log /
// DevTools breakpoint-оор олж, доор зассан. Анхны алдаатай мөрийг тайлбарт үлдээв.

/**
 * 1) Массивын дундаж.
 * АЛДАА: `for (let i = 0; i <= nums.length; i++)` — i === length үед nums[i] = undefined
 *        болж нийлбэр NaN гарч байсан (off-by-one). console.log(i, nums[i]) хийхэд харагдсан.
 */
export function averageOf(nums) {
  if (nums.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < nums.length; i++) sum += nums[i];
  return sum / nums.length;
}

/**
 * 2) Like-аар эрэмбэлэх.
 * АЛДАА: `return photos.sort(...)` — sort нь ОРОЛТЫН массивыг өөрчилж байсан тул
 *        дараагийн тест анхны дараалал алдагдсанаас унасан. Хуулбар дээр эрэмбэлэв.
 */
export function sortedByLikes(photos) {
  return [...photos].sort((a, b) => b.likes - a.likes);
}

/**
 * 3) Tag-аар тоолох.
 * АЛДАА: `counts[tag] = counts[tag] + 1` — анх undefined + 1 = NaN гарч байсан.
 *        Breakpoint тавьж counts объектыг харахад бүх утга NaN байсан.
 */
export function countTags(photos) {
  const counts = {};
  photos.forEach((p) => p.tags.forEach((tag) => { counts[tag] = (counts[tag] ?? 0) + 1; }));
  return counts;
}

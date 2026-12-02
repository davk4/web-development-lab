# Лаб 10. Функц, массив, объект, class

```bash
cd lab10 && node tests/run-tests.js   # 59 тест
```

Хуудсыг Live Server-ээр нээнэ (ES module тул `file://`-ээр ажиллахгүй).

| Файл | Агуулга |
|---|---|
| `js/utils.js` | clamp, average, greet, makeCounter, applyN, compose — бүгд arrow |
| `js/photoTools.js` | sortByLikes, filterByTag, searchPhotos, totalLikes, topN, uniqueTags, groupByPlace, titlesByDate (+ groupByPlaceNative) — for/while-гүй, оролтыг өөрчлөхгүй |
| `js/objectTools.js` | pick, omit, updatePhoto, addLike, toggleTag, renameKey, describe, deepCopy — spread/destructuring/rest |
| `js/album.js` | `class Album` (#photos private, size, photos гүн хуулбар, find, add, remove, like, toJSON, static from) ба `FeaturedAlbum extends Album` |
| `js/app.js` | currentList(), like товчны listener (event delegation, focus буцаана), шүүлтүүр/хайлт/эрэмбэ, нэмэх form (Лаб 9-ийн validator) |
| `js/bugs.js` | 3 алдааг олж зассан, анхны алдааг тайлбарт бичсэн |

## Алдаа олох (bugs.js)

1. `averageOf` — `i <= nums.length` (off-by-one) → `nums[length]` = `undefined` → NaN. `console.log(i, nums[i])`-ээр олов.
2. `sortedByLikes` — `photos.sort()` оролтын массивыг өөрчилж байсан → `[...photos].sort()`.
3. `countTags` — `counts[tag] + 1` анх `undefined + 1 = NaN` → `(counts[tag] ?? 0) + 1`. Breakpoint тавьж `counts`-ийг шалгав.

## Object.groupBy — хөтөчийн дэмжлэг (caniuse)

`Object.groupBy()` нь ES2024-ийн функц: Chrome/Edge 117+, Firefox 119+, Safari 17.4+, Node.js 21+ дэмждэг. Хуучин хөтөчид зориулж `reduce` хувилбар (`groupByPlace`)-ыг үндсэн болгон үлдээсэн, хоёулаа ижил үр дүн өгөхийг тестээр шалгасан.

## Өөрийн 5 шинэ тест

хоосон массив эрэмбэлэх, хоосон массивын нийт like, давхардсан like, зөвхөн зай бүхий хайлт, хоосон Album-д add хийхэд id=1.

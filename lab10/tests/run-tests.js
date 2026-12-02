// node tests/run-tests.js
import * as U from '../js/utils.js';
import * as P from '../js/photoTools.js';
import * as O from '../js/objectTools.js';
import { Album, FeaturedAlbum } from '../js/album.js';
import * as B from '../js/bugs.js';
import { PHOTOS } from '../js/data.js';

let pass = 0, fail = 0;
const deq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function t(name, actual, expected) {
  if (deq(actual, expected)) pass++;
  else { fail++; console.log(`✗ ${name}\n   хүлээсэн: ${JSON.stringify(expected)}\n   гарсан:   ${JSON.stringify(actual)}`); }
}
function throws(name, fn) { try { fn(); fail++; console.log(`✗ ${name}: алдаа шидээгүй`); } catch { pass++; } }
const snapshot = JSON.stringify(PHOTOS);

// 1. utils
t('clamp дунд', U.clamp(5, 0, 10), 5); t('clamp доод', U.clamp(-3, 0, 10), 0); t('clamp дээд', U.clamp(99, 0, 10), 10);
t('average', U.average(2, 4, 6), 4); t('average хоосон', U.average(), 0);
t('greet', U.greet('Бат'), 'Сайн байна уу, Бат!'); t('greet default', U.greet(), 'Сайн байна уу, Зочин!');
const c = U.makeCounter(5); c.inc(); c.inc(); c.dec(); t('makeCounter', c.value(), 6); c.reset(); t('counter reset', c.value(), 5);
const c2 = U.makeCounter(); c2.inc(); t('counter тусдаа', [c.value(), c2.value()], [5, 1]);
t('applyN', U.applyN((x) => x * 2, 3, 1), 8); t('applyN 0', U.applyN((x) => x + 1, 0, 7), 7);
t('compose', U.compose((x) => x + 1, (x) => x * 10)(2), 21);

// 2. photoTools
t('sortByLikes', P.sortByLikes(PHOTOS).map((p) => p.id), [4, 1, 2, 6, 5, 3]);
t('filterByTag зун', P.filterByTag(PHOTOS, 'зун').map((p) => p.id), [1, 3, 5]);
t('filterByTag хоосон', P.filterByTag(PHOTOS, '').length, 6);
t('searchPhotos газар', P.searchPhotos(PHOTOS, '  өвөрхангай ').map((p) => p.id), [5, 6]);
t('searchPhotos гарчиг', P.searchPhotos(PHOTOS, 'нуур').map((p) => p.id), [1]);
t('totalLikes', P.totalLikes(PHOTOS), 206);
t('topN', P.topN(PHOTOS, 2).map((p) => p.id), [4, 1]);
t('uniqueTags', P.uniqueTags(PHOTOS), ['говь', 'зун', 'нуур', 'түүх', 'ус', 'уул', 'цас', 'элс']);
t('groupByPlace', Object.keys(P.groupByPlace(PHOTOS)), ['Хөвсгөл', 'Өмнөговь', 'Төв', 'Баян-Өлгий', 'Өвөрхангай']);
t('groupByPlace == native', P.groupByPlace(PHOTOS), P.groupByPlaceNative(PHOTOS));
t('titlesByDate', P.titlesByDate(PHOTOS)[0], 'Хөвсгөл нуур');
t('оролт өөрчлөгдөөгүй', JSON.stringify(PHOTOS), snapshot);

// 3. objectTools
const ph = PHOTOS[0];
t('pick', O.pick(ph, 'id', 'title', 'zzz'), { id: 1, title: 'Хөвсгөл нуур' });
t('omit', Object.keys(O.omit(ph, 'src', 'tags')), ['id', 'title', 'place', 'date', 'likes']);
t('updatePhoto', O.updatePhoto(ph, { id: 99, title: 'Шинэ' }).id, 1);
t('updatePhoto title', O.updatePhoto(ph, { title: 'Шинэ' }).title, 'Шинэ');
t('addLike', O.addLike(ph).likes, 43);
t('toggleTag нэмэх', O.toggleTag(ph, 'шинэ').tags, ['нуур', 'зун', 'шинэ']);
t('toggleTag хасах', O.toggleTag(ph, 'зун').tags, ['нуур']);
t('renameKey', Object.keys(O.renameKey({ a: 1, b: 2 }, 'a', 'x')), ['b', 'x']);
t('describe', O.describe({ title: 'А' }), 'А (Тодорхойгүй) — 0 ❤');
const deep = O.deepCopy(ph); deep.tags.push('x'); t('deepCopy', ph.tags.length, 2);
t('объект өөрчлөгдөөгүй', JSON.stringify(PHOTOS), snapshot);

// 4. Album
const a = new Album(PHOTOS);
t('size', a.size, 6);
const leak = a.photos; leak[0].title = 'ХАКЕР'; leak.push({}); leak[0].tags.push('x');
t('photos гүн хуулбар', [a.size, a.find(1).title, a.find(1).tags.length], [6, 'Хөвсгөл нуур', 2]);
t('#photos private', Object.keys(a), []);
t('find байхгүй', a.find(999), undefined);
const added = a.add({ title: 'Шинэ', place: 'УБ' });
t('add id', [added.id, added.likes, added.tags], [7, 0, []]);
throws('add давхар id', () => a.add({ id: 1, title: 'x', place: 'y' }));
t('like', a.like(7), 1); t('like байхгүй', a.like(999), undefined);
t('remove', [a.remove(7), a.size, a.remove(7)], [true, 6, false]);
const restored = Album.from(JSON.stringify(a));
t('toJSON/from', restored.photos, a.photos);
t('from instanceof', restored instanceof Album, true);

// 5. bugs
t('averageOf', B.averageOf([1, 2, 3, 4]), 2.5);
const arr = [{ likes: 1 }, { likes: 5 }];
t('sortedByLikes', B.sortedByLikes(arr).map((x) => x.likes), [5, 1]);
t('sortedByLikes оролт', arr.map((x) => x.likes), [1, 5]);
t('countTags', B.countTags(PHOTOS)['зун'], 3);

// 6. Нэмэлт: FeaturedAlbum + өөрийн 5 шинэ тест
const f = new FeaturedAlbum(PHOTOS);
t('featured top3', f.featured.map((p) => p.id), [4, 1, 2]);
f.like(3); f.like(3); f.like(3); for (let i = 0; i < 27; i++) f.like(3);
t('featured автомат шинэчлэгдэнэ', f.featured.map((p) => p.id), [4, 3, 1]);
t('FeaturedAlbum.from', FeaturedAlbum.from(JSON.stringify(f)) instanceof FeaturedAlbum, true);
// өөрийн 5 тест
t('[шинэ] хоосон массив sort', P.sortByLikes([]), []);
t('[шинэ] хоосон массив totalLikes', P.totalLikes([]), 0);
const dbl = new Album(PHOTOS); dbl.like(2); dbl.like(2);
t('[шинэ] давхардсан like 2 нэмнэ', dbl.find(2).likes, 37);
t('[шинэ] зөвхөн зай бүхий хайлт = бүгд', P.searchPhotos(PHOTOS, '    ').length, 6);
t('[шинэ] хоосон Album add id=1', new Album().add({ title: 'a', place: 'b' }).id, 1);

console.log(`\n${pass} / ${pass + fail} тест амжилттай`);
process.exit(fail ? 1 : 0);

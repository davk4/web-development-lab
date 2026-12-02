// node tests/run-tests.js
import * as F from '../js/pure.js';
import { PHOTOS } from '../js/data.js';

let pass = 0, fail = 0;
const t = (name, a, e) => JSON.stringify(a) === JSON.stringify(e) ? pass++ : (fail++, console.log(`✗ ${name}: хүлээсэн ${JSON.stringify(e)}, гарсан ${JSON.stringify(a)}`));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1
const c = F.createCounter(2); c.inc(); c.inc(); c.dec(); t('createCounter', c.get(), 3);
t('createCounter тусдаа', [F.createCounter().inc(), c.get()], [1, 3]);
const s1 = new Set([1, 2]); const s2 = F.toggleInSet(s1, 3); const s3 = F.toggleInSet(s2, 1);
t('toggleInSet нэмэх', [...s2], [1, 2, 3]); t('toggleInSet хасах', [...s3], [2, 3]);
t('toggleInSet immutable', [...s1], [1, 2]); t('шинэ Set', s1 !== s2, true);
// 2
t('wrapIndex', [F.wrapIndex(0, 4), F.wrapIndex(4, 4), F.wrapIndex(-1, 4), F.wrapIndex(-5, 4), F.wrapIndex(9, 4)], [0, 0, 3, 3, 1]);
t('wrapIndex 0 урт', F.wrapIndex(1, 0), -1);
t('key →', F.tabIndexFromKey('ArrowRight', 3, 4), 0); t('key ←', F.tabIndexFromKey('ArrowLeft', 0, 4), 3);
t('key Home/End', [F.tabIndexFromKey('Home', 2, 4), F.tabIndexFromKey('End', 0, 4)], [0, 3]);
t('key бусад', F.tabIndexFromKey('a', 0, 4), null);
t('filterByTab all', F.filterByTab(PHOTOS, 'all').length, 6);
t('filterByTab tag', F.filterByTab(PHOTOS, 'уул').map((p) => p.id), [3, 4]);
t('filterByTab liked', F.filterByTab(PHOTOS, 'liked', new Set([2, 5])).map((p) => p.id), [2, 5]);
t('filterByTab liked хоосон', F.filterByTab(PHOTOS, 'liked'), []);
// 3
t('stepIndex', [F.stepIndex(5, 1, 6), F.stepIndex(0, -1, 6), F.stepIndex(2, 1, 6)], [0, 5, 3]);
t('captionText', F.captionText(PHOTOS[0], 0, 6), 'Хөвсгөл нуур — Хөвсгөл (1 / 6)');
// 4
t('escapeHtml', F.escapeHtml(`<img src=x onerror="alert('1')">&`), '&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;&amp;');
t('escapeHtml тоо', F.escapeHtml(5), '5');
t('escapeHtml давхар', F.escapeHtml('&amp;'), '&amp;amp;');
let calls = []; const d = F.debounce((x) => calls.push(x), 30);
d(1); d(2); d(3); await sleep(60); t('debounce сүүлийнх', calls, [3]);
d(4); d.cancel(); await sleep(50); t('debounce cancel', calls, [3]);
calls = []; const d2 = F.debounce((x) => calls.push(x), 20); d2('a'); await sleep(40); d2('b'); await sleep(40);
t('debounce тусдаа', calls, ['a', 'b']);

console.log(`\n${pass} / ${pass + fail} тест амжилттай`);
process.exit(fail ? 1 : 0);

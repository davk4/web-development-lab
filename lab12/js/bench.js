// Даалгавар 5: 5 дугаарыг дараалан / 3-аар / бүгдийг зэрэг шалгаж хугацааг хэмжинэ.
// node js/bench.js
import { createMockApi } from './mockApi.js';
import { checkMany } from './checker.js';

const DELAY = 200;
const numbers = ['111111', '123456', '222222', '777777', '333333'];
const theory = (n, limit) => Math.ceil(n / limit) * DELAY;

const rows = [];
for (const [name, limit] of [['Дараалан (limit=1)', 1], ['3-аар (limit=3)', 3], ['Бүгд зэрэг (limit=5)', 5]]) {
  const api = createMockApi({ minDelay: DELAY, maxDelay: DELAY, failRate: 0 });
  const t0 = performance.now();
  await checkMany(numbers, { api, limit });
  const ms = Math.round(performance.now() - t0);
  rows.push({ горим: name, 'хэмжсэн (мс)': ms, 'онол ⌈n/limit⌉·d (мс)': theory(numbers.length, limit), 'хамгийн их зэрэг': api.stats().maxActive });
}
console.table(rows);

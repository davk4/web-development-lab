// node tests/run-tests.js — Даалгавар 1 (12), 2 (12), 3 (16), 4 (5) тест
import { sleep, withTimeout, retry, TimeoutError } from '../js/async.js';
import { checkOne, mapLimit, checkMany, parseNumbers } from '../js/checker.js';
import { createMockApi } from '../js/mockApi.js';
import { setBusy, showResult, onSubmit } from '../js/ui.js';

const groups = {};
let current = '';
const tests = [];
const test = (name, fn) => tests.push({ group: current, name, fn });
const group = (g) => { current = g; };
function assert(cond, msg = 'assert') { if (!cond) throw new Error(msg); }
const eq = (a, b) => assert(JSON.stringify(a) === JSON.stringify(b), `${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
async function rejects(p, check) { try { await p; } catch (e) { if (check) assert(check(e), `буруу алдаа: ${e}`); return; } throw new Error('reject хийгээгүй'); }
const fixed = (ms, extra = {}) => createMockApi({ minDelay: ms, maxDelay: ms, failRate: 0, ...extra });
const now = () => performance.now();

// ---------- Даалгавар 1 ----------
group('1: sleep/withTimeout/retry');
test('sleep хүлээнэ', async () => { const t = now(); await sleep(50); assert(now() - t >= 45); });
test('sleep undefined буцаана', async () => eq(await sleep(1), undefined));
test('sleep abort', async () => { const c = new AbortController(); const p = sleep(1000, c.signal); c.abort(); await rejects(p, (e) => e.name === 'AbortError'); });
test('sleep аль хэдийн abort', async () => { const c = new AbortController(); c.abort(); await rejects(sleep(10, c.signal), (e) => e.name === 'AbortError'); });
test('withTimeout амжилт', async () => eq(await withTimeout(Promise.resolve(7), 50), 7));
test('withTimeout хэтэрсэн', async () => rejects(withTimeout(sleep(200), 20), (e) => e instanceof TimeoutError));
test('withTimeout анхны алдааг дамжуулна', async () => rejects(withTimeout(Promise.reject(new Error('x')), 50), (e) => e.message === 'x'));
test('withTimeout хурдан дуусна', async () => { const t = now(); await rejects(withTimeout(sleep(1000), 30)); assert(now() - t < 200); });
test('retry эхний удаа', async () => { let n = 0; eq(await retry(async () => ++n), 1); eq(n, 1); });
test('retry 2 дахь удаа амжилт', async () => { let n = 0; eq(await retry(async () => { if (++n < 2) throw new Error('x'); return 'ok'; }, { delay: 5 }), 'ok'); eq(n, 2); });
test('retry бүгд унавал сүүлийн алдаа', async () => { let n = 0; await rejects(retry(async () => { throw new Error(`e${++n}`); }, { retries: 2, delay: 1 }), (e) => e.message === 'e3'); eq(n, 3); });
test('retry shouldRetry=false', async () => { let n = 0; await rejects(retry(async () => { n++; throw new Error('x'); }, { retries: 5, delay: 1, shouldRetry: () => false })); eq(n, 1); });

// ---------- Даалгавар 2 ----------
group('2: checkOne');
test('хожсон', async () => { const r = await checkOne('123456', { api: fixed(5) }); eq([r.status, r.prize], ['win', 1000000]); });
test('хожоогүй', async () => eq((await checkOne('111111', { api: fixed(5) })).status, 'lose'));
test('зай хасна', async () => eq((await checkOne('  777777 ', { api: fixed(5) })).number, '777777'));
test('invalid үсэг', async () => eq((await checkOne('12ab56', { api: fixed(5) })).status, 'invalid'));
test('invalid урт', async () => eq((await checkOne('1234567', { api: fixed(5) })).status, 'invalid'));
test('invalid хоосон/null', async () => eq([(await checkOne('', { api: fixed(5) })).status, (await checkOne(null, { api: fixed(5) })).status], ['invalid', 'invalid']));
test('invalid сервер дуудахгүй', async () => { const api = fixed(5); await checkOne('abc', { api }); eq(api.stats().calls, 0); });
test('timeout', async () => eq((await checkOne('111111', { api: fixed(300), timeout: 30 })).status, 'timeout'));
test('error (retry-гүй)', async () => eq((await checkOne('111111', { api: fixed(5, { failRate: 1 }), retries: 0 })).status, 'error'));
test('error-ийг retry хийнэ', async () => { const api = fixed(5, { failRate: 1 }); await checkOne('111111', { api, retries: 2, retryDelay: 1 }); eq(api.stats().calls, 3); });
test('aborted', async () => { const c = new AbortController(); const p = checkOne('111111', { api: fixed(300), signal: c.signal }); setTimeout(() => c.abort(), 10); eq((await p).status, 'aborted'); });
test('хэзээ ч throw хийхгүй', async () => { const bad = { checkTicket: () => { throw new Error('sync'); } }; const r = await checkOne('111111', { api: bad, retries: 0 }); eq(r.status, 'error'); });

// ---------- Даалгавар 3 ----------
group('3: mapLimit/checkMany');
test('mapLimit дараалал хадгална', async () => eq(await mapLimit([30, 10, 20], 3, async (ms, i) => { await sleep(ms); return i; }), [0, 1, 2]));
test('mapLimit хоосон', async () => eq(await mapLimit([], 3, async (x) => x), []));
test('mapLimit index', async () => eq(await mapLimit(['a', 'b'], 1, async (x, i) => x + i), ['a0', 'b1']));
test('mapLimit limit хэтрэхгүй', async () => { let a = 0, m = 0; await mapLimit(Array(10).fill(0), 3, async () => { a++; m = Math.max(m, a); await sleep(10); a--; }); eq(m, 3); });
test('mapLimit limit=1 дараалан', async () => { const log = []; await mapLimit([1, 2, 3], 1, async (x) => { log.push(`s${x}`); await sleep(5); log.push(`e${x}`); }); eq(log, ['s1', 'e1', 's2', 'e2', 's3', 'e3']); });
test('mapLimit limit > n', async () => eq(await mapLimit([1, 2], 10, async (x) => x * 2), [2, 4]));
test('mapLimit буруу limit', async () => rejects(mapLimit([1], 0, async (x) => x), (e) => e instanceof RangeError));
test('mapLimit алдаа дамжуулна', async () => rejects(mapLimit([1, 2], 2, async (x) => { if (x === 2) throw new Error('b'); return x; }), (e) => e.message === 'b'));
test('mapLimit хугацаа ⌈n/limit⌉', async () => { const t = now(); await mapLimit(Array(6).fill(40), 3, (ms) => sleep(ms)); const d = now() - t; assert(d >= 75 && d < 160, `${d}`); });
test('mapLimit оролт өөрчлөхгүй', async () => { const a = [1, 2, 3]; await mapLimit(a, 2, async (x) => x); eq(a, [1, 2, 3]); });
test('checkMany статусууд', async () => eq((await checkMany(['123456', '111111', 'x'], { api: fixed(5) })).map((r) => r.status), ['win', 'lose', 'invalid']));
test('checkMany limit серверт', async () => { const api = fixed(20); await checkMany(Array(8).fill('111111'), { api, limit: 3 }); eq(api.stats().maxActive, 3); });
test('checkMany onProgress', async () => { const seen = []; await checkMany(['111111', '222222'], { api: fixed(5), onProgress: (r, d, t) => seen.push(`${d}/${t}`) }); eq(seen, ['1/2', '2/2']); });
test('checkMany abort бүгдийг', async () => { const c = new AbortController(); setTimeout(() => c.abort(), 10); const r = await checkMany(Array(5).fill('111111'), { api: fixed(200), limit: 2, signal: c.signal }); assert(r.every((x) => x.status === 'aborted')); });
test('checkMany хэзээ ч throw хийхгүй', async () => { const r = await checkMany(['111111', '222222'], { api: fixed(5, { failRate: 1 }), retries: 0 }); eq(r.map((x) => x.status), ['error', 'error']); });
test('parseNumbers', () => eq(parseNumbers(' 123456, 111111\n777777;  '), ['123456', '111111', '777777']));

// ---------- Даалгавар 4 (жижиг fake DOM) ----------
group('4: хуудас');
class El {
  constructor(tag = 'div') { this.tagName = tag; this.children = []; this.attrs = {}; this.textContent = ''; this.className = ''; this.disabled = false; this.value = ''; }
  append(...c) { this.children.push(...c); }
  replaceChildren(...c) { this.children = [...c]; }
  setAttribute(k, v) { this.attrs[k] = v; }
  get innerHTML() { throw new Error('innerHTML хэрэглэсэн!'); }
  set innerHTML(v) { throw new Error('innerHTML хэрэглэсэн!'); }
  querySelectorAll(sel) { const cls = sel.slice(1); return this.children.filter((c) => c.className.split(' ').includes(cls)); }
}
const fakeDoc = { createElement: (t) => new El(t) };
const makeEls = () => ({ input: new El(), submit: new El(), cancel: new El(), status: new El(), progress: new El(), results: new El() });

test('setBusy true/false', () => { const e = makeEls(); setBusy(e, true); eq([e.submit.disabled, e.cancel.disabled, e.results.attrs['aria-busy']], [true, false, 'true']); setBusy(e, false); eq([e.submit.disabled, e.cancel.disabled], [false, true]); });
test('showResult textContent (XSS-гүй)', () => { const e = makeEls(); const li = showResult(e, { number: '<img src=x onerror=alert(1)>', status: 'invalid', ms: 1 }, fakeDoc); eq(li.children[0].textContent, '<img src=x onerror=alert(1)>'); eq(li.className, 'result result--invalid'); });
test('onSubmit хоосон', async () => { const e = makeEls(); e.input.value = '   '; eq(await onSubmit(null, e, { api: fixed(5), doc: fakeDoc }), []); assert(e.status.textContent.includes('Дор хаяж')); });
test('onSubmit бүх үр дүн', async () => { const e = makeEls(); e.input.value = '123456 111111'; const r = await onSubmit({ preventDefault() {} }, e, { api: fixed(5), doc: fakeDoc }); eq(r.map((x) => x.status), ['win', 'lose']); eq(e.results.children.length, 2); eq(e.submit.disabled, false); assert(e.status.textContent.includes('хожсон 1')); });
test('onSubmit цуцлах товч', async () => { const e = makeEls(); e.input.value = '111111 222222 333333'; const p = onSubmit(null, e, { api: fixed(300), limit: 1, doc: fakeDoc }); await sleep(10); eq(e.cancel.disabled, false); e.cancel.onclick(); const r = await p; assert(r.every((x) => x.status === 'aborted')); eq(e.status.textContent, 'Цуцлагдлаа.'); });

// ---------- run ----------
for (const t of tests) {
  groups[t.group] ??= { pass: 0, total: 0 };
  groups[t.group].total++;
  try { await t.fn(); groups[t.group].pass++; }
  catch (e) { console.log(`✗ [${t.group}] ${t.name}: ${e.message}`); }
}
let p = 0, n = 0;
for (const [g, r] of Object.entries(groups)) { console.log(`${g}: ${r.pass}/${r.total}`); p += r.pass; n += r.total; }
console.log(`\nНийт: ${p} / ${n} тест амжилттай`);
process.exit(p === n ? 0 : 1);

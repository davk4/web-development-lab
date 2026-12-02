// Даалгавар 2–3: checkOne, mapLimit, checkMany
import { withTimeout, retry, TimeoutError } from './async.js';

export const TICKET_RE = /^\d{6}$/;

/**
 * Нэг дугаар шалгана. Хэзээ ч throw хийхгүй — үргэлж үр дүнгийн объект буцаана.
 * status: 'win' | 'lose' | 'invalid' | 'timeout' | 'error' | 'aborted'
 */
export async function checkOne(raw, { api, timeout = 2000, retries = 1, retryDelay = 100, signal } = {}) {
  const number = String(raw ?? '').trim();
  const started = Date.now();
  const result = (status, extra = {}) => ({ number, status, ms: Date.now() - started, ...extra });

  if (!TICKET_RE.test(number)) return result('invalid', { message: '6 оронтой тоо байх ёстой' });
  if (signal?.aborted) return result('aborted');

  try {
    const res = await retry(
      () => withTimeout(api.checkTicket(number, { signal }), timeout),
      {
        retries,
        delay: retryDelay,
        signal,
        // Timeout ба цуцлалтыг дахин оролдохгүй, зөвхөн серверийн алдааг
        shouldRetry: (err) => !(err instanceof TimeoutError) && err?.name !== 'AbortError',
      },
    );
    return res.win ? result('win', { prize: res.prize }) : result('lose', { prize: 0 });
  } catch (err) {
    if (err?.name === 'AbortError' || signal?.aborted) return result('aborted');
    if (err instanceof TimeoutError) return result('timeout', { message: err.message });
    return result('error', { message: String(err?.message ?? err) });
  }
}

/**
 * items-ийг fn-ээр боловсруулна, нэгэн зэрэг хамгийн ихдээ limit ажил.
 * Үр дүнгийн дараалал оролтын дараалалтай ижил.
 */
export async function mapLimit(items, limit, fn) {
  const list = [...items];
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit ≥ 1 бүхэл тоо байна');
  const results = new Array(list.length);
  let next = 0;

  async function worker() {
    while (next < list.length) {
      const i = next++;
      results[i] = await fn(list[i], i);
    }
  }

  const workers = Array.from({ length: Math.min(limit, list.length) }, worker);
  await Promise.all(workers);
  return results;
}

/** Олон дугаар шалгана. onProgress(result, doneCount, total) */
export async function checkMany(numbers, { limit = 3, onProgress, ...opts } = {}) {
  let done = 0;
  return mapLimit(numbers, limit, async (n) => {
    const r = await checkOne(n, opts);
    done++;
    onProgress?.(r, done, numbers.length);
    return r;
  });
}

/** Дугааруудыг текстээс салгах: зай, таслал, мөрөөр */
export const parseNumbers = (text) => String(text).split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);

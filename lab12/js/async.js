// Даалгавар 1: sleep, withTimeout, retry

export class TimeoutError extends Error {
  constructor(ms) { super(`${ms} мс-д хариу ирсэнгүй`); this.name = 'TimeoutError'; }
}

/** ms хүлээнэ. signal цуцлагдвал AbortError-оор reject. */
export function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new DOMException('Цуцлагдсан', 'AbortError')); return; }
    const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, ms);
    function onAbort() { clearTimeout(timer); reject(new DOMException('Цуцлагдсан', 'AbortError')); }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/** promise ms дотор шийдэгдэхгүй бол TimeoutError. Таймерыг үргэлж цэвэрлэнэ. */
export function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError(ms)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * fn()-ийг алдаа гарвал дахин оролдоно.
 * retries — нэмэлт оролдлогын тоо, delay — эхний хүлээлт (дараагийнх нь 2 дахин өснө),
 * shouldRetry(err) — false буцаавал шууд шиднэ (жишээ нь AbortError).
 */
export async function retry(fn, { retries = 2, delay = 100, factor = 2, shouldRetry = () => true, signal } = {}) {
  let attempt = 0;
  let wait = delay;
  for (;;) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt >= retries || !shouldRetry(err) || signal?.aborted) throw err;
      attempt++;
      await sleep(wait, signal);
      wait *= factor;
    }
  }
}

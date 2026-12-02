// Жишиг сервер — сугалааны дугаар шалгана. Сүлжээний саатал, санамсаргүй алдааг дуурайна.

const abortError = () => new DOMException('Цуцлагдсан', 'AbortError');

/** Тестэд зориулж тохируулж болох API үүсгэнэ */
export function createMockApi({
  minDelay = 300,
  maxDelay = 900,
  failRate = 0.1,
  random = Math.random,
  winning = ['123456', '777777', '202612'],
} = {}) {
  let active = 0;
  let maxActive = 0;
  let calls = 0;

  function checkTicket(number, { signal } = {}) {
    calls++;
    active++;
    maxActive = Math.max(maxActive, active);
    const delay = minDelay + Math.floor(random() * (maxDelay - minDelay + 1));
    return new Promise((resolve, reject) => {
      const done = () => { active--; };
      if (signal?.aborted) { done(); reject(abortError()); return; }
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        done();
        if (random() < failRate) { reject(new Error('503 Сервер түр ажиллахгүй байна')); return; }
        const win = winning.includes(number);
        resolve({ number, win, prize: win ? 1_000_000 : 0 });
      }, delay);
      function onAbort() { clearTimeout(timer); done(); reject(abortError()); }
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  return {
    checkTicket,
    stats: () => ({ calls, active, maxActive }),
  };
}

/** Хуудсанд ашиглах анхдагч сервер */
export const api = createMockApi();

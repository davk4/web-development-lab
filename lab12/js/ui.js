// Даалгавар 4: хуудасны функцууд. Элементүүдийг параметрээр авдаг тул тестлэгдэнэ.
import { checkMany, parseNumbers } from './checker.js';

const LABELS = {
  win: '🎉 Хожсон',
  lose: 'Хожоогүй',
  invalid: 'Буруу дугаар',
  timeout: 'Хугацаа хэтэрсэн',
  error: 'Серверийн алдаа',
  aborted: 'Цуцлагдсан',
};

/** Ачаалж буй төлөв: товч идэвхгүй, цуцлах товч идэвхтэй, aria-busy */
export function setBusy(els, busy) {
  els.submit.disabled = busy;
  els.cancel.disabled = !busy;
  els.results.setAttribute('aria-busy', String(busy));
  els.status.textContent = busy ? 'Шалгаж байна…' : '';
}

/** Нэг үр дүнг жагсаалтад нэмнэ. Хэрэглэгчийн дугаарыг ЗӨВХӨН textContent-ээр. */
export function showResult(els, r, doc = globalThis.document) {
  const li = doc.createElement('li');
  li.className = `result result--${r.status}`;
  const num = doc.createElement('strong');
  num.textContent = r.number || '(хоосон)';
  const label = doc.createElement('span');
  label.textContent = ` — ${LABELS[r.status] ?? r.status}`
    + (r.prize ? ` (${r.prize.toLocaleString('mn-MN')}₮)` : '')
    + ` · ${r.ms} мс`;
  li.append(num, label);
  els.results.append(li);
  return li;
}

/** Form илгээхэд: дугааруудыг салгаж, зэрэг шалгаж, үр дүнг харуулна. */
export async function onSubmit(event, els, { api, limit = 3, doc = globalThis.document } = {}) {
  event?.preventDefault?.();
  const numbers = parseNumbers(els.input.value);
  els.results.replaceChildren();
  if (numbers.length === 0) {
    els.status.textContent = 'Дор хаяж нэг дугаар оруулна уу.';
    return [];
  }
  const controller = new AbortController();
  els.cancel.onclick = () => controller.abort();
  setBusy(els, true);
  const started = Date.now();
  try {
    const results = await checkMany(numbers, {
      api, limit, signal: controller.signal,
      onProgress: (r, done, total) => {
        showResult(els, r, doc);
        els.progress.textContent = `${done} / ${total}`;
      },
    });
    return results;
  } finally {
    setBusy(els, false);
    const wins = els.results.querySelectorAll?.('.result--win').length ?? 0;
    els.status.textContent = controller.signal.aborted
      ? 'Цуцлагдлаа.'
      : `Дууслаа: ${numbers.length} дугаар, ${Date.now() - started} мс, хожсон ${wins}.`;
    els.cancel.onclick = null;
  }
}

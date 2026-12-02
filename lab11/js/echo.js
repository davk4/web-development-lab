// 4) Хайлт + "Та ... гэж хайлаа" echo.
//
// АНХНЫ XSS НҮХ:
//   out.innerHTML = 'Та <b>' + input.value + '</b> гэж хайлаа';
//   → хэрэглэгч `<img src=x onerror=alert(1)>` бичихэд скрипт ажиллана.
// ЗАСВАР: хэрэглэгчийн утгыг escapeHtml()-ээр цэвэрлэв (эсвэл textContent ашиглана).
import { escapeHtml, debounce } from './pure.js';

export function initEcho(onSearch) {
  const input = document.getElementById('q');
  const out = document.getElementById('echo');

  const update = debounce(() => {
    const q = input.value.trim();
    out.innerHTML = q ? `Та <b>${escapeHtml(q)}</b> гэж хайлаа` : '';
    onSearch(q);
  }, 250);

  input.addEventListener('input', update);
}

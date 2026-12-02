// 3) Lightbox — <dialog>, сум, Esc, focus буцаалт
import { stepIndex, captionText } from './pure.js';
import { state } from './state.js';

export function initLightbox() {
  const dialog = document.getElementById('lightbox');
  const img = dialog.querySelector('img');
  const caption = dialog.querySelector('#lb-caption');
  let index = 0;
  let opener = null;

  function show(i) {
    const list = state.visible;
    index = stepIndex(i, 0, list.length);
    const p = list[index];
    img.src = p.src;
    img.alt = p.title;
    caption.textContent = captionText(p, index, list.length);
  }

  document.getElementById('grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.open');
    if (!btn) return;
    opener = btn;
    show(Number(btn.dataset.index));
    dialog.showModal();                       // Esc-ээр хаагдана (native)
    dialog.querySelector('.lb-close').focus();
  });

  dialog.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
  dialog.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
  dialog.querySelector('.lb-close').addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });

  // Арын дэвсгэр дээр дарахад хаана
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  // Хаагдахад нээсэн товчинд focus буцаана
  dialog.addEventListener('close', () => {
    if (opener && document.contains(opener)) opener.focus();
  });
}

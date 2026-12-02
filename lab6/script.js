// Лаб 6 — theme товч ба flip товч
(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.querySelector('.btn__label').textContent = dark ? 'Гэрэлтэй' : 'Харанхуй';
    themeBtn.querySelector('[aria-hidden]').textContent = dark ? '☀️' : '🌙';
  };

  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* storage хаалттай */ }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));

  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
  });

  // Flip товч — гар ашигладаг хэрэглэгчид зориулсан
  document.querySelectorAll('.btn--flip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.gallery__item').querySelector('.flip');
      const flipped = card.classList.toggle('flip--flipped');
      btn.setAttribute('aria-pressed', String(flipped));
    });
  });
})();

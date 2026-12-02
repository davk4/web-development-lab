# Лаб 11. DOM ба Event: tab, lightbox, like, аюулгүй хайлт

```bash
cd lab11 && node tests/run-tests.js   # 24 тест (цэвэр функцууд)
```

| Даалгавар | Хийсэн зүйл |
|---|---|
| 1 | `createCounter` (closure), `toggleInSet` (immutable — шинэ `Set` буцаана), like товч; render-ийн дараа ижил товчинд focus буцаана (`likes.js`) |
| 2 | `wrapIndex`, `tabIndexFromKey` (←/→/↑/↓/Home/End), `filterByTab` + `tabs.js` (WAI-ARIA tablist, roving tabindex) |
| 3 | `stepIndex`, `captionText` + `<dialog>` lightbox: сум, Esc, арын дэвсгэр дарж хаах, хаахад нээсэн товчинд focus буцаана |
| 4 | **XSS нүх:** `echo.js` анх `out.innerHTML = 'Та <b>' + input.value + '</b> гэж хайлаа'` байсан тул `<img src=x onerror=alert(1)>` бичихэд скрипт ажилладаг байв. `escapeHtml()`-ээр засав. `debounce` (250 мс) нэмэв |
| 5 | Хулгана ашиглахгүйгээр Playwright-оор шалгасан: Tab/сум/Enter/Esc бүгд ажилласан, console алдаагүй. **Lighthouse: Performance 100, Accessibility 100, Best Practices 100, SEO 100** |

# web-development-lab

Вэб зохиомж хичээлийн лабораторийн ажлууд (Лаб 1–12, 14).

**GitHub Pages:** https://davk4.github.io/web-development-lab/

| Лаб | Сэдэв | Хавтас |
|---|---|---|
| 1 | Хөгжүүлэлтийн орчин, товч CV (HTML), GitHub Pages | [lab1](lab1) |
| 2 | Семантик бүртгэлийн форм (header/main/footer, 6+ input төрөл, label, required/pattern) | [lab2](lab2) |
| 3 | Формыг External CSS-ээр загварчлах (class, box model, badge/tooltip, Google Fonts) | [lab3](lab3) |
| 4 | Flexbox + CSS Grid layout | [lab4](lab4) |
| 5 | Responsive (Mobile-First) + Wireframe | [lab5](lab5) |
| 6 | CSS3 animation, transform, custom properties, multimedia | [lab6](lab6) — мөн `lab6` branch |
| 7 | Sass/SCSS refactor | [lab7](lab7) |
| 8 | Bootstrap ба Tailwind — нэг хуудас, хоёр арга + харьцуулалт | [lab8](lab8) |
| 9 | JavaScript validation | [lab9](lab9) |
| 10 | Функц, массив, объект, class | [lab10](lab10) |
| 11 | DOM ба Event | [lab11](lab11) |
| 12 | Асинхрон JavaScript | [lab12](lab12) |
| 14 | Node серверийг PHP-ээр солих | [lab14](lab14) |

## Тест ажиллуулах

```bash
node lab9/tests/run-tests.js     # 46/46
node lab10/tests/run-tests.js    # 59/59
node lab11/tests/run-tests.js    # 24/24
node lab12/tests/run-tests.js    # 45/45
php  lab14/tests/run-tests.php   # 156/156
```

## Build

```bash
cd lab7 && npm install && npm run build            # SCSS → css/style.css
cd lab8/tailwind && npm install && npm run build   # Tailwind → dist/output.css
```

Лаб 9–12 нь ES module ашигладаг тул VS Code Live Server (эсвэл GitHub Pages)-ээр нээнэ.

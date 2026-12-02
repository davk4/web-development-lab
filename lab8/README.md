# Лаб 8. Bootstrap ба Tailwind CSS: нэг хуудас, хоёр арга

Лаб 6-ийн фото цомгийн хуудсыг хоёр framework-оор бүтээв.

| Хавтас | Арга |
|---|---|
| `bootstrap/` | Bootstrap 5.3.3 CDN (SRI hash-тай), navbar, `row-cols-lg-3` card grid, `.needs-validation` form, `data-bs-theme` dark mode, `.btn-brand` (Bootstrap-ийн `--bs-btn-*` CSS variable-уудаар) |
| `tailwind/` | Tailwind CSS 4, `@tailwindcss/cli`-аар build (`npm run build` → `dist/output.css`), `@custom-variant dark`, `@theme { --color-brand }` |

## Tailwind build

```bash
cd lab8/tailwind
npm install
npm run build      # dist/output.css (minify)
```

## Хэмжилт

Lighthouse 12 (desktop биш, анхдагч mobile горим, headless Chrome, локал сервер). Bootstrap-ийн хэмжилтэд CDN-ий оронд яг ижил 5.3.3 файлуудыг локалоор өгсөн.

| Үзүүлэлт | Bootstrap | Tailwind |
|---|---|---|
| CSS файлын хэмжээ (minified) | 232 803 B (227 KB) | 13 255 B (12.9 KB) |
| CSS gzip | 31 079 B | 3 502 B |
| JS (framework) | 80 721 B bundle (gzip 23 765 B) | 0 B (өөрийн жижиг script) |
| HTML | 8 547 B | 9 677 B |
| Нэг card-ын class тоо | 13 | 24 |
| Lighthouse — Performance | 94 | 100 |
| Lighthouse — Accessibility | 100 | 100 |
| Lighthouse — Best Practices | 96 | 96 |
| Lighthouse — SEO | 100 | 100 |

## Дүгнэлт

Bootstrap бэлэн компонент (navbar collapse, form validation-ий хэв маяг) ихтэй тул HTML цэвэрхэн, нэг card-д ердөө 13 class хэрэглэж, хурдан эхлүүлэхэд тохиромжтой боловч ашиглаагүй ч бүх CSS (227 KB) ба 80 KB JS-ийг татдаг тул Performance оноо (94) бага зэрэг доогуур гарлаа. Tailwind нь зөвхөн хэрэглэсэн utility-гаа build хийж 13 KB CSS гаргасан, Performance 100 авсан ч card бүрт 24 class бичих шаардлагатай болж HTML урт, давтагдсан харагддаг. Тиймээс жижиг, хурдан прототипэд Bootstrap, гүйцэтгэл ба өвөрмөц дизайн чухал төсөлд Tailwind илүү тохиромжтой гэж дүгнэв.

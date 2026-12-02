# Лаб 7. Sass/SCSS — Лаб 6-ийн refactor

```bash
cd lab7
npm install
npm run build       # scss/main.scss → css/style.css (compressed)
npm run build:dev   # уншихад хялбар expanded хувилбар
npm run watch
```

## Бүтэц

```
scss/
├── abstracts/   _tokens.scss (өнгө, радиус, breakpoint map), _functions.scss (rem, contrast), _mixins.scss (respond, flex-center, focus-ring), _index.scss
├── base/        _root.scss (:root custom property-уудыг map-аас @each-ээр), _base.scss
├── layout/      _header.scss, _main.scss
├── components/  _button.scss, _gallery.scss, _flip.scss, _media.scss  (BEM: block__element--modifier)
├── utilities/   _utilities.scss (@each-ээр .u-text-*, .u-radius-*, .u-mt-*, .u-mb-*)
└── main.scss
```

- `rem(24px)` → `1.5rem`; px биш утга өгвөл `@error`.
- `contrast($bg)` — WCAG luminance тооцоолж, дэвсгэр дээр уншигдах текстийн өнгө буцаана (`--color-primary-contrast`).
- `respond(md)` → `@media (min-width: 768px)`, `flex-center(inline-flex)` нь `.btn`, `.flip__back`-д давтагдсан кодыг сольсон.

## Харьцуулалт

Лаб 6 ба Лаб 7-г headless Chrome-оор (1280px ба 390px) зураг авч пиксел харьцуулахад ялгаа гарсан цорын ганц хэсэг нь видео ачаалж буй spinner (72×72 px, хөдөлгөөнт) байсан — хуудасны харагдац ижил.

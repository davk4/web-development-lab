# Лаб 14. Node серверийг PHP-ээр солих (frontend өөрчлөлтгүй)

Frontend (`public/index.html`, `public/js/app.js`) нь өмнөх Node API-тай ижил замуудыг (`/api/photos`, `/api/photos/{id}`, `/api/photos/{id}/like`) дууддаг тул backend-ийг PHP-ээр сольсон ч JS код өөрчлөгдөөгүй.

## Ажиллуулах

```bash
cd lab14
php -S localhost:8000 -t public public/router.php
# → http://localhost:8000/index.html , http://localhost:8000/submit.php
```

XAMPP/Apache дээр `public/.htaccess` нь `/api/*`-г `api.php` руу чиглүүлнэ. Өгөгдөл `data/photos.json`-д (анх `photos.seed.json`-оос хуулагдана) хадгалагдана.

## Бүтэц

| Файл | Агуулга |
|---|---|
| `lib/functions.php` | Бүх функц (доорх) |
| `lib/bootstrap.php` | Өгөгдлийн файлын зам (`PHOTO_STORE` орчны хувьсагчаар солигдоно) |
| `public/api.php` | JSON API нэвтрэх цэг → `route_api()` |
| `public/router.php` | `php -S`-д зориулсан router |
| `public/submit.php` | Санал хүсэлтийн form: сервер талын шалгалт, sticky form, PRG (303 redirect), `e()`-ээр XSS хамгаалалт, CSRF token, CSP толгой |

## Тест

```bash
php tests/run-tests.php
```

| Даалгавар | Функц | Тест |
|---|---|---|
| 1 | `e`, `input_string`, `input_int`, `norm_text`, `mn_compare`, `filter_photos`, `paginate` | 57/57 |
| 2 | `validate_submission`, `submit.php` (sticky, PRG, XSS) | 33/33 |
| 3 | `list_photos`, `like_photo`, `create_photo` | 31/31 + 14/14 жинхэнэ HTTP тест (`php -S` асааж) |
| 4 | `cors_headers`, `route_api` — preflight 204, 405 + `Allow` | 21/21 |

## Даалгавар 5 — зэрэг like, flock-ийн нөлөө

```bash
php tests/concurrency.php 8 50   # 8 процесс тус бүр 50 like
```

| Горим | Үр дүн (хүлээгдэж буй 400) | Алдагдсан like | Хугацаа |
|---|---|---|---|
| flock-гүй | 150 / 171 (2 удаа ажиллуулсан) | 250 / 229 | ≈ 77 мс |
| `flock(LOCK_EX)` | 400 / 400 | 0 | ≈ 90 мс |

**Дүгнэлт:** flock-гүй үед хэд хэдэн процесс файлыг зэрэг уншиж (жишээ нь likes = 10), тус бүр 11 болгож бичдэг тул нэг нь нөгөөгийнхөө өөрчлөлтийг дарж бичиж, like-ийн талаас илүү нь алдагдлаа (race condition, «lost update»). Зарим үед хагас бичигдсэн JSON уншигдаж файл эвдрэх эрсдэлтэй. `flock(LOCK_EX)` нь унших–өөрчлөх–бичих үйлдлийг нэг процесс дуустал бусдыг хүлээлгэдэг тул бүх 400 like хадгалагдсан, үнэ нь ≈15% удаашрал. Бодит системд энэ асуудлыг өгөгдлийн сангийн транзакц эсвэл `UPDATE photos SET likes = likes + 1` шиг атомик үйлдлээр шийддэг.

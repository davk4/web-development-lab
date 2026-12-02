<?php
declare(strict_types=1);

// =====================================================================
// Даалгавар 1. Цэвэр функцууд
// =====================================================================

/** HTML escape — XSS-ээс хамгаална. */
function e(mixed $value): string
{
    return htmlspecialchars((string)($value ?? ''), ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
}

/** Массиваас (жишээ нь $_GET/$_POST) string утга авна: trim, урт хязгаар, хяналтын тэмдэгт хасна. */
function input_string(array $src, string $key, string $default = '', int $maxLen = 500): string
{
    $v = $src[$key] ?? $default;
    if (is_array($v) || is_object($v)) return $default;
    $v = (string)$v;
    if (!mb_check_encoding($v, 'UTF-8')) return $default;
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
    $v = trim($v);
    return mb_substr($v, 0, $maxLen);
}

/** Бүхэл тоо авна; буруу эсвэл хязгаараас гарвал default/хавчина. */
function input_int(array $src, string $key, int $default = 0, ?int $min = null, ?int $max = null): int
{
    $v = $src[$key] ?? null;
    if (is_int($v)) {
        $n = $v;
    } elseif (is_string($v) && preg_match('/^\s*[+-]?\d+\s*$/', $v)) {
        $n = (int)trim($v);
    } else {
        return $default;
    }
    if ($min !== null && $n < $min) $n = $min;
    if ($max !== null && $n > $max) $n = $max;
    return $n;
}

/** Хайлтад зориулсан хэвийн хэлбэр: жижиг үсэг, илүү зай хасна, ё→е. */
function norm_text(string $s): string
{
    $s = mb_strtolower(trim($s), 'UTF-8');
    $s = preg_replace('/\s+/u', ' ', $s) ?? '';
    return strtr($s, ['ё' => 'е']);
}

/** Монгол цагаан толгойн дараалал (Ө нь О-ийн дараа, Ү нь У-ийн дараа). */
function mn_compare(string $a, string $b): int
{
    static $order = null;
    if ($order === null) {
        $alpha = 'абвгдеёжзийклмноөпрстуүфхцчшщъыьэюя';
        $order = [];
        foreach (mb_str_split($alpha) as $i => $ch) $order[$ch] = $i;
    }
    $ca = mb_str_split(mb_strtolower($a, 'UTF-8'));
    $cb = mb_str_split(mb_strtolower($b, 'UTF-8'));
    $n = min(count($ca), count($cb));
    for ($i = 0; $i < $n; $i++) {
        if ($ca[$i] === $cb[$i]) continue;
        $oa = $order[$ca[$i]] ?? null;
        $ob = $order[$cb[$i]] ?? null;
        if ($oa !== null && $ob !== null) return $oa <=> $ob;
        if ($oa !== null) return 1;   // латин/тоо кирилл үсгийн өмнө
        if ($ob !== null) return -1;
        return strcmp($ca[$i], $cb[$i]);
    }
    return count($ca) <=> count($cb);
}

/** q (гарчиг/газар), tag-аар шүүж sort-оор эрэмбэлнэ. Оролтыг өөрчлөхгүй. */
function filter_photos(array $photos, string $q = '', string $tag = '', string $sort = ''): array
{
    $nq = norm_text($q);
    $out = array_values(array_filter($photos, function (array $p) use ($nq, $tag): bool {
        if ($tag !== '' && !in_array($tag, $p['tags'] ?? [], true)) return false;
        if ($nq === '') return true;
        return str_contains(norm_text($p['title'] ?? ''), $nq)
            || str_contains(norm_text($p['place'] ?? ''), $nq);
    }));
    if ($sort === 'likes') {
        usort($out, fn($a, $b) => [$b['likes'], $a['id']] <=> [$a['likes'], $b['id']]);
    } elseif ($sort === 'title') {
        usort($out, fn($a, $b) => mn_compare($a['title'], $b['title']) ?: $a['id'] <=> $b['id']);
    }
    return $out;
}

/** Хуудаслалт. page-ийг [1, pages]-д хавчина. */
function paginate(array $items, int $page = 1, int $perPage = 6): array
{
    $perPage = max(1, $perPage);
    $total = count($items);
    $pages = max(1, (int)ceil($total / $perPage));
    $page = min(max(1, $page), $pages);
    return [
        'items' => array_slice(array_values($items), ($page - 1) * $perPage, $perPage),
        'page' => $page,
        'per_page' => $perPage,
        'total' => $total,
        'pages' => $pages,
        'has_prev' => $page > 1,
        'has_next' => $page < $pages,
    ];
}

// =====================================================================
// Даалгавар 2. Form шалгалт
// =====================================================================

/** Лаб 9-ийн дүрмүүд. ['data' => цэвэрлэсэн, 'errors' => [талбар => мессеж]] */
function validate_submission(array $post): array
{
    $data = [
        'name' => input_string($post, 'name', '', 100),
        'email' => input_string($post, 'email', '', 200),
        'message' => input_string($post, 'message', '', 1000),
        'rating' => input_int($post, 'rating', 0),
    ];
    $errors = [];

    $len = mb_strlen($data['name']);
    if ($data['name'] === '') $errors['name'] = 'Нэрээ оруулна уу.';
    elseif ($len < 2 || $len > 50) $errors['name'] = 'Нэр 2–50 тэмдэгт байна.';
    elseif (preg_match('/\d/u', $data['name'])) $errors['name'] = 'Нэрэнд тоо оруулж болохгүй.';

    if ($data['email'] === '') $errors['email'] = 'И-мэйлээ оруулна уу.';
    elseif (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u', $data['email']))
        $errors['email'] = 'И-мэйл нэр@домэйн.өргөтгөл хэлбэртэй байна.';

    $mlen = mb_strlen($data['message']);
    if ($mlen < 10) $errors['message'] = 'Мессеж дор хаяж 10 тэмдэгт байна.';
    elseif ($mlen > 500) $errors['message'] = 'Мессеж 500 тэмдэгтээс хэтрэхгүй.';

    if ($data['rating'] < 1 || $data['rating'] > 5) $errors['rating'] = 'Үнэлгээ 1–5 байна.';

    return ['data' => $data, 'errors' => $errors];
}

// =====================================================================
// Даалгавар 3. Өгөгдөл (JSON файл + flock)
// =====================================================================

/** Файлыг түгжиж уншаад, $fn-ээр өөрчилж, буцааж бичнэ. $lock=false бол түгжихгүй (туршилтад). */
function with_store(string $path, callable $fn, bool $lock = true): mixed
{
    $fh = fopen($path, 'c+');
    if ($fh === false) throw new RuntimeException('Өгөгдлийн файл нээгдсэнгүй');
    try {
        if ($lock && !flock($fh, LOCK_EX)) throw new RuntimeException('Түгжиж чадсангүй');
        $raw = stream_get_contents($fh);
        $photos = $raw ? json_decode($raw, true, 512, JSON_THROW_ON_ERROR) : [];
        [$photos2, $result] = $fn($photos);
        if ($photos2 !== null) {
            ftruncate($fh, 0);
            rewind($fh);
            fwrite($fh, json_encode($photos2, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
            fflush($fh);
        }
        return $result;
    } finally {
        if ($lock) flock($fh, LOCK_UN);
        fclose($fh);
    }
}

function read_photos(string $path): array
{
    return with_store($path, fn($p) => [null, $p]);
}

/** GET /api/photos?q=&tag=&sort=&page=&per_page= */
function list_photos(string $path, array $query): array
{
    $photos = read_photos($path);
    $filtered = filter_photos(
        $photos,
        input_string($query, 'q', '', 100),
        input_string($query, 'tag', '', 50),
        input_string($query, 'sort', '', 10),
    );
    return paginate($filtered, input_int($query, 'page', 1, 1), input_int($query, 'per_page', 6, 1, 50));
}

/** POST /api/photos/{id}/like — шинэ like тоо, байхгүй бол null. */
function like_photo(string $path, int $id, bool $lock = true): ?int
{
    return with_store($path, function (array $photos) use ($id) {
        foreach ($photos as $i => $p) {
            if ($p['id'] === $id) {
                $photos[$i]['likes']++;
                return [$photos, $photos[$i]['likes']];
            }
        }
        return [null, null];
    }, $lock);
}

/** POST /api/photos — ['photo' => ...] эсвэл ['errors' => ...] */
function create_photo(string $path, array $body): array
{
    $title = input_string($body, 'title', '', 100);
    $place = input_string($body, 'place', '', 100);
    $date = input_string($body, 'date', '', 10);
    $tags = $body['tags'] ?? [];
    $errors = [];
    $tl = mb_strlen($title);
    if ($tl < 2 || $tl > 60) $errors['title'] = 'Гарчиг 2–60 тэмдэгт байна.';
    $pl = mb_strlen($place);
    if ($pl < 2 || $pl > 60) $errors['place'] = 'Газар 2–60 тэмдэгт байна.';
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
    if (!$d || $d->format('Y-m-d') !== $date) $errors['date'] = 'Огноо YYYY-MM-DD хэлбэртэй байна.';
    if (!is_array($tags) || count($tags) > 5) $errors['tags'] = 'Tag 5-аас ихгүй массив байна.';
    if ($errors) return ['errors' => $errors];

    $tags = array_values(array_unique(array_filter(array_map(
        fn($t) => is_string($t) ? mb_substr(norm_text($t), 0, 20) : '',
        $tags
    ), fn($t) => $t !== '')));

    return with_store($path, function (array $photos) use ($title, $place, $date, $tags) {
        $id = array_reduce($photos, fn($m, $p) => max($m, $p['id']), 0) + 1;
        $photo = ['id' => $id, 'title' => $title, 'place' => $place, 'date' => $date,
                  'likes' => 0, 'tags' => $tags, 'src' => 'img/photo' . ((($id - 1) % 6) + 1) . '.jpg'];
        $photos[] = $photo;
        return [$photos, ['photo' => $photo]];
    });
}

// =====================================================================
// Даалгавар 4. CORS ба router
// =====================================================================

const ALLOWED_ORIGINS = ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:8000'];

/** CORS толгойнууд (массив хэлбэрээр — тестлэгдэнэ). Зөвшөөрөгдөөгүй origin-д ACAO өгөхгүй. */
function cors_headers(?string $origin, array $allowed = ALLOWED_ORIGINS): array
{
    $h = ['Vary' => 'Origin'];
    if ($origin !== null && in_array($origin, $allowed, true)) {
        $h['Access-Control-Allow-Origin'] = $origin;
        $h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
        $h['Access-Control-Allow-Headers'] = 'Content-Type';
        $h['Access-Control-Max-Age'] = '600';
    }
    return $h;
}

/**
 * Цэвэр router: [status, headers, body(массив|null)] буцаана.
 * $body — JSON decode хийсэн хүсэлтийн бие (эсвэл null).
 */
function route_api(string $method, string $uri, array $query, ?array $body, ?string $origin, string $store): array
{
    $path = rtrim(parse_url($uri, PHP_URL_PATH) ?? '/', '/') ?: '/';
    $path = preg_replace('#^.*?(?=/api/)#', '', $path) ?? $path;   // дэд хавтаст байрласан ч ажиллана
    $headers = cors_headers($origin) + ['Content-Type' => 'application/json; charset=utf-8'];
    $method = strtoupper($method);

    $routes = [
        '#^/api/photos$#' => ['GET', 'POST'],
        '#^/api/photos/(\d+)$#' => ['GET'],
        '#^/api/photos/(\d+)/like$#' => ['POST'],
    ];

    foreach ($routes as $re => $methods) {
        if (!preg_match($re, $path, $m)) continue;

        if ($method === 'OPTIONS') {                       // Preflight
            return [204, $headers + ['Allow' => implode(', ', [...$methods, 'OPTIONS'])], null];
        }
        if (!in_array($method, $methods, true)) {
            return [405, $headers + ['Allow' => implode(', ', [...$methods, 'OPTIONS'])],
                ['error' => 'Method Not Allowed']];
        }

        $id = isset($m[1]) ? (int)$m[1] : null;
        try {
            if ($path === '/api/photos' && $method === 'GET') {
                return [200, $headers, list_photos($store, $query)];
            }
            if ($path === '/api/photos' && $method === 'POST') {
                if (!is_array($body)) return [400, $headers, ['error' => 'JSON бие буруу']];
                $r = create_photo($store, $body);
                return isset($r['errors']) ? [422, $headers, $r] : [201, $headers, $r['photo']];
            }
            if ($method === 'GET') {
                foreach (read_photos($store) as $p) if ($p['id'] === $id) return [200, $headers, $p];
                return [404, $headers, ['error' => 'Зураг олдсонгүй']];
            }
            $likes = like_photo($store, $id);
            return $likes === null
                ? [404, $headers, ['error' => 'Зураг олдсонгүй']]
                : [200, $headers, ['id' => $id, 'likes' => $likes]];
        } catch (Throwable $ex) {
            return [500, $headers, ['error' => 'Серверийн алдаа']];
        }
    }
    return [404, $headers, ['error' => 'Хуудас олдсонгүй']];
}

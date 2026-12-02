<?php
// php tests/run-tests.php
declare(strict_types=1);
require_once __DIR__ . '/../lib/functions.php';

$groups = [];
$cur = '';
function group(string $g): void { global $cur, $groups; $cur = $g; $groups[$g] ??= [0, 0]; }
function t(string $name, mixed $actual, mixed $expected): void
{
    global $cur, $groups;
    $groups[$cur][1]++;
    if ($actual === $expected) { $groups[$cur][0]++; return; }
    echo "✗ [$cur] $name\n   хүлээсэн: " . json_encode($expected, JSON_UNESCAPED_UNICODE) . "\n   гарсан:   " . json_encode($actual, JSON_UNESCAPED_UNICODE) . "\n";
}
function fresh_store(): string
{
    $p = tempnam(sys_get_temp_dir(), 'ph');
    copy(__DIR__ . '/../data/photos.seed.json', $p);
    return $p;
}
$seed = json_decode(file_get_contents(__DIR__ . '/../data/photos.seed.json'), true);
$ids = fn(array $list) => array_column($list, 'id');

// ================= 1. Цэвэр функцууд =================
group('1. цэвэр функцууд');
// e — 10
t('e <', e('<b>'), '&lt;b&gt;');
t('e &', e('a&b'), 'a&amp;b');
t('e "', e('"x"'), '&quot;x&quot;');
t("e '", e("'"), '&apos;');
t('e script', e('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
t('e кирилл', e('Монгол'), 'Монгол');
t('e null', e(null), '');
t('e тоо', e(42), '42');
t('e буруу UTF-8', e("\xff"), "\u{FFFD}");
t('e attribute injection', e('" onmouseover="x'), '&quot; onmouseover=&quot;x');
// input_string — 9
t('is trim', input_string(['a' => '  hi  '], 'a'), 'hi');
t('is default', input_string([], 'a', 'd'), 'd');
t('is массив', input_string(['a' => ['x']], 'a', 'd'), 'd');
t('is урт', input_string(['a' => str_repeat('я', 10)], 'a', '', 3), 'яяя');
t('is control', input_string(['a' => "a\x00b\x07c"], 'a'), 'abc');
t('is мөр хадгална', input_string(['a' => "a\nb"], 'a'), "a\nb");
t('is тоо → string', input_string(['a' => 12], 'a'), '12');
t('is буруу UTF-8', input_string(['a' => "\xc3\x28"], 'a', 'd'), 'd');
t('is хоосон', input_string(['a' => '   '], 'a', 'd'), '');
// input_int — 10
t('ii string', input_int(['p' => '5'], 'p'), 5);
t('ii int', input_int(['p' => 7], 'p'), 7);
t('ii зай', input_int(['p' => ' 3 '], 'p'), 3);
t('ii сөрөг', input_int(['p' => '-2'], 'p'), -2);
t('ii бутархай', input_int(['p' => '2.5'], 'p', 1), 1);
t('ii үсэг', input_int(['p' => '3abc'], 'p', 1), 1);
t('ii байхгүй', input_int([], 'p', 9), 9);
t('ii min', input_int(['p' => '0'], 'p', 1, 1), 1);
t('ii max', input_int(['p' => '999'], 'p', 1, 1, 50), 50);
t('ii массив', input_int(['p' => ['1']], 'p', 4), 4);
// norm_text — 6
t('nt жижиг', norm_text('МОНГОЛ'), 'монгол');
t('nt Ө Ү', norm_text('ӨВӨРХАНГАЙ Үүр'), 'өвөрхангай үүр');
t('nt зай', norm_text("  a   b \t c "), 'a b c');
t('nt ё', norm_text('Ёлын ам'), 'елын ам');
t('nt хоосон', norm_text('   '), '');
t('nt латин', norm_text('Hello World'), 'hello world');
// mn_compare — 8
t('mc а<б', mn_compare('а', 'б') < 0, true);
t('mc о<ө<п', [mn_compare('о', 'ө') < 0, mn_compare('ө', 'п') < 0], [true, true]);
t('mc у<ү<ф', [mn_compare('у', 'ү') < 0, mn_compare('ү', 'ф') < 0], [true, true]);
t('mc тэнцүү', mn_compare('Нуур', 'нуур'), 0);
t('mc угтвар', mn_compare('нуур', 'нуурууд') < 0, true);
t('mc латин эхэнд', mn_compare('A', 'а') < 0, true);
$arr = ['Үүр', 'Өндөр', 'Ой', 'Ус', 'Цас', 'Алт'];
usort($arr, 'mn_compare');
t('mc эрэмбэ', $arr, ['Алт', 'Ой', 'Өндөр', 'Ус', 'Үүр', 'Цас']);
t('mc ё', mn_compare('е', 'ё') < 0, true);
// filter_photos — 9
t('fp бүгд', count(filter_photos($seed)), 8);
t('fp q газар', $ids(filter_photos($seed, 'өвөрхангай')), [5, 6]);
t('fp q гарчиг том', $ids(filter_photos($seed, 'ХӨВСГӨЛ')), [1]);
t('fp q ё/е', $ids(filter_photos($seed, 'елын')), [7]);
t('fp tag', $ids(filter_photos($seed, '', 'түүх')), [6, 8]);
t('fp q+tag', $ids(filter_photos($seed, 'өмнөговь', 'уул')), [7]);
t('fp likes', $ids(filter_photos($seed, '', '', 'likes'))[0], 4);
t('fp title', array_column(filter_photos($seed, '', '', 'title'), 'title')[0], 'Алтай Таван Богд');
t('fp олдохгүй', filter_photos($seed, 'zzz'), []);
// paginate — 5
$p = paginate(range(1, 20), 2, 6);
t('pg items', $p['items'], [7, 8, 9, 10, 11, 12]);
t('pg meta', [$p['page'], $p['pages'], $p['total'], $p['has_prev'], $p['has_next']], [2, 4, 20, true, true]);
t('pg хэт их page', paginate(range(1, 20), 99, 6)['page'], 4);
t('pg хоосон', [paginate([], 1)['pages'], paginate([], 1)['items']], [1, []]);
t('pg per_page 0', paginate([1, 2], 1, 0)['per_page'], 1);

// ================= 2. validate_submission + submit =================
group('2. validate_submission');
$ok = ['name' => 'Бат', 'email' => 'bat@example.mn', 'message' => 'Маш сайхан цомог!', 'rating' => '5'];
$v = validate_submission($ok);
t('зөв алдаагүй', $v['errors'], []);
t('зөв rating int', $v['data']['rating'], 5);
t('trim', validate_submission(['name' => '  Бат '] + $ok)['data']['name'], 'Бат');
$cases = [
    ['name', '', true], ['name', 'Б', true], ['name', 'Бат1', true], ['name', str_repeat('а', 51), true],
    ['name', str_repeat('а', 50), false], ['name', 'Анх-Эрдэнэ', false], ['name', 'Өлзий Үүрээ', false], ['name', ['x'], true],
    ['email', '', true], ['email', 'bat', true], ['email', 'bat@x', true], ['email', 'b at@x.mn', true],
    ['email', 'bat@@x.mn', true], ['email', 'a.b+c@mail.co', false],
    ['message', 'богино', true], ['message', '   0123456789   ', false], ['message', str_repeat('а', 501), true],
    ['message', str_repeat('а', 500), false],
    ['rating', '0', true], ['rating', '6', true], ['rating', 'abc', true], ['rating', '3', false], ['rating', '', true],
];
foreach ($cases as [$f, $val, $bad]) {
    t("$f=" . json_encode($val, JSON_UNESCAPED_UNICODE), isset(validate_submission([$f => $val] + $ok)['errors'][$f]), $bad);
}
t('хоосон POST 4 алдаа', count(validate_submission([])['errors']), 4);
t('бусад талбар үл тооно', array_keys(validate_submission($ok + ['admin' => '1'])['data']), ['name', 'email', 'message', 'rating']);
t('XSS утга хадгалагдана (escape нь гаралт дээр)', validate_submission(['name' => '<b>Бат</b>'] + $ok)['data']['name'], '<b>Бат</b>');
t('sticky value escape', e(validate_submission(['name' => '"><script>'] + $ok)['data']['name']), '&quot;&gt;&lt;script&gt;');
// submit.php-ийн HTML гаралт (sticky + escape) — CLI-аар ажиллуулж шалгана
$cmd = 'php -d session.save_path=' . escapeshellarg(sys_get_temp_dir()) . ' -r ' . escapeshellarg(
    '$_SERVER["REQUEST_METHOD"]="POST"; $_POST=["csrf"=>"x","name"=>"<img src=x onerror=alert(1)>","email"=>"bad","message"=>"short","rating"=>"9"];'
    . 'session_id("t' . getmypid() . '"); session_start(); $_SESSION["csrf"]="x"; session_write_close();'
    . 'ob_start(); include "' . __DIR__ . '/../public/submit.php"; echo ob_get_clean();');
$html = shell_exec($cmd . ' 2>/dev/null') ?? '';
t('submit: XSS escape хийгдсэн', str_contains($html, '&lt;img src=x onerror=alert(1)&gt;') && !str_contains($html, '<img src=x'), true);
t('submit: sticky утга', str_contains($html, 'value="bad"'), true);
t('submit: алдааны мессеж', substr_count($html, 'class="error" id=') === 4 && str_contains($html, 'Мессеж дор хаяж'), true);

// ================= 3. list/like/create =================
group('3. list/like/create');
$s = fresh_store();
$l = list_photos($s, []);
t('list анхдагч', [$l['total'], count($l['items']), $l['pages']], [8, 6, 2]);
t('list page 2', $ids(list_photos($s, ['page' => '2'])['items']), [7, 8]);
t('list per_page', count(list_photos($s, ['per_page' => '3'])['items']), 3);
t('list per_page max', list_photos($s, ['per_page' => '999'])['per_page'], 50);
t('list q', $ids(list_photos($s, ['q' => 'хархорин'])['items']), [6]);
t('list tag', $ids(list_photos($s, ['tag' => 'зун'])['items']), [1, 3, 5]);
t('list sort', $ids(list_photos($s, ['sort' => 'likes', 'per_page' => '2'])['items']), [4, 1]);
t('list sort title', list_photos($s, ['sort' => 'title'])['items'][1]['title'], 'Амарбаясгалант хийд');
t('list буруу page', list_photos($s, ['page' => 'abc'])['page'], 1);
t('list массив q', list_photos($s, ['q' => ['x']])['total'], 8);
t('list олдохгүй', list_photos($s, ['q' => 'zzz'])['items'], []);
t('like', like_photo($s, 3), 19);
t('like дахин', like_photo($s, 3), 20);
t('like хадгалагдсан', read_photos($s)[2]['likes'], 20);
t('like байхгүй', like_photo($s, 999), null);
t('like байхгүй файл өөрчлөхгүй', count(read_photos($s)), 8);
$c = create_photo($s, ['title' => 'Шинэ газар', 'place' => 'Дорнод', 'date' => '2025-10-01', 'tags' => ['Тал', ' тал ', '']]);
t('create id', $c['photo']['id'], 9);
t('create likes 0', $c['photo']['likes'], 0);
t('create tags norm + unique', $c['photo']['tags'], ['тал']);
t('create хадгалагдсан', count(read_photos($s)), 9);
t('create trim', create_photo($s, ['title' => '  ABC ', 'place' => 'Дорнод', 'date' => '2025-10-01'])['photo']['title'], 'ABC');
t('create гарчиг богино', isset(create_photo($s, ['title' => 'A', 'place' => 'Дорнод', 'date' => '2025-10-01'])['errors']['title']), true);
t('create газаргүй', isset(create_photo($s, ['title' => 'AB', 'date' => '2025-10-01'])['errors']['place']), true);
t('create огноо буруу', isset(create_photo($s, ['title' => 'AB', 'place' => 'CD', 'date' => '2025-02-30'])['errors']['date']), true);
t('create огноо формат', isset(create_photo($s, ['title' => 'AB', 'place' => 'CD', 'date' => '01/02/2025'])['errors']['date']), true);
t('create tags string', isset(create_photo($s, ['title' => 'AB', 'place' => 'CD', 'date' => '2025-01-01', 'tags' => 'x'])['errors']['tags']), true);
t('create tags 6', isset(create_photo($s, ['title' => 'AB', 'place' => 'CD', 'date' => '2025-01-01', 'tags' => ['1','2','3','4','5','6']])['errors']['tags']), true);
t('create алдаатай бол хадгалахгүй', count(read_photos($s)), 10);
t('create XSS хадгална, JSON-оор буцаана', create_photo($s, ['title' => '<script>x</script>', 'place' => 'CD', 'date' => '2025-01-01'])['photo']['title'], '<script>x</script>');
t('create id давхардахгүй', count(array_unique($ids(read_photos($s)))), 11);
t('seed файл өөрчлөгдөөгүй', json_decode(file_get_contents(__DIR__ . '/../data/photos.seed.json'), true), $seed);
unlink($s);

// ================= 4. CORS + router =================
group('4. cors/route_api');
$h = cors_headers('http://localhost:5500');
t('cors зөвшөөрсөн origin', $h['Access-Control-Allow-Origin'] ?? null, 'http://localhost:5500');
t('cors methods', $h['Access-Control-Allow-Methods'] ?? null, 'GET, POST, OPTIONS');
t('cors headers', $h['Access-Control-Allow-Headers'] ?? null, 'Content-Type');
t('cors Vary', $h['Vary'], 'Origin');
t('cors хориотой origin', isset(cors_headers('https://evil.example')['Access-Control-Allow-Origin']), false);
t('cors origin-гүй', array_keys(cors_headers(null)), ['Vary']);
t('cors * биш', in_array('*', cors_headers('http://localhost:5500'), true), false);
$s = fresh_store();
$r = fn(string $m, string $u, array $q = [], ?array $b = null, ?string $o = null) => route_api($m, $u, $q, $b, $o, $s);
t('GET list 200', $r('GET', '/api/photos')[0], 200);
t('GET list trailing /', $r('GET', '/api/photos/')[0], 200);
t('GET дэд хавтас', $r('GET', '/lab14/public/api/photos?x=1')[0], 200);
t('GET one', $r('GET', '/api/photos/4')[2]['title'], 'Алтай Таван Богд');
t('GET one 404', $r('GET', '/api/photos/999')[0], 404);
t('POST like 200', $r('POST', '/api/photos/1/like')[2], ['id' => 1, 'likes' => 43]);
t('POST create 201', $r('POST', '/api/photos', [], ['title' => 'Шинэ', 'place' => 'УБ', 'date' => '2025-01-01'])[0], 201);
t('POST create 422', $r('POST', '/api/photos', [], ['title' => ''])[0], 422);
t('POST create JSON-гүй 400', $r('POST', '/api/photos', [], null)[0], 400);
$o = $r('OPTIONS', '/api/photos/1/like', [], null, 'http://localhost:5500');
t('preflight 204 + Allow', [$o[0], $o[1]['Allow'], $o[1]['Access-Control-Allow-Origin']], [204, 'POST, OPTIONS', 'http://localhost:5500']);
$x = $r('DELETE', '/api/photos');
t('405 + Allow', [$x[0], $x[1]['Allow']], [405, 'GET, POST, OPTIONS']);
t('405 GET like', [$r('GET', '/api/photos/1/like')[0], $r('GET', '/api/photos/1/like')[1]['Allow']], [405, 'POST, OPTIONS']);
t('404 route', $r('GET', '/api/users')[0], 404);
t('Content-Type JSON', $r('GET', '/api/photos')[1]['Content-Type'], 'application/json; charset=utf-8');
unlink($s);

// ================= 3b. Жинхэнэ HTTP тест (php -S) =================
group('3. жинхэнэ HTTP');
$store = fresh_store();
$port = 18000 + random_int(0, 999);
$root = realpath(__DIR__ . '/../public');
$proc = proc_open(['php', '-S', "127.0.0.1:$port", '-t', $root, "$root/router.php"], [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes, null, ['PHOTO_STORE' => $store] + getenv());
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) usleep(100000);
function http(string $method, string $path, ?string $body = null, array $hdr = []): array
{
    global $port;
    $ctx = stream_context_create(['http' => ['method' => $method, 'content' => $body ?? '', 'ignore_errors' => true,
        'follow_location' => 0, 'header' => implode("\r\n", array_merge(['Content-Type: application/json'], $hdr))]]);
    $res = @file_get_contents("http://127.0.0.1:$port$path", false, $ctx);
    $headers = [];
    $status = 0;
    foreach ($http_response_header ?? [] as $line) {
        if (preg_match('#^HTTP/\S+ (\d+)#', $line, $m)) $status = (int)$m[1];
        elseif (str_contains($line, ':')) { [$k, $v] = explode(':', $line, 2); $headers[strtolower(trim($k))] = trim($v); }
    }
    return [$status, $headers, $res === false ? '' : $res];
}
[$st, $hd, $bd] = http('GET', '/api/photos?per_page=3');
t('HTTP GET 200', $st, 200);
t('HTTP JSON толгой', $hd['content-type'] ?? '', 'application/json; charset=utf-8');
t('HTTP nosniff', $hd['x-content-type-options'] ?? '', 'nosniff');
t('HTTP items 3', count(json_decode($bd, true)['items'] ?? []), 3);
t('HTTP unicode', str_contains($bd, 'Хөвсгөл'), true);
t('HTTP like', json_decode(http('POST', '/api/photos/2/like')[2], true), ['id' => 2, 'likes' => 36]);
t('HTTP create 201', http('POST', '/api/photos', json_encode(['title' => 'HTTP тест', 'place' => 'УБ', 'date' => '2025-01-01']))[0], 201);
t('HTTP create буруу JSON 400', http('POST', '/api/photos', '{bad json')[0], 400);
$pf = http('OPTIONS', '/api/photos', null, ['Origin: http://localhost:5500', 'Access-Control-Request-Method: POST']);
t('HTTP preflight 204', $pf[0], 204);
t('HTTP preflight ACAO', $pf[1]['access-control-allow-origin'] ?? '', 'http://localhost:5500');
$nf = http('PUT', '/api/photos/1');
t('HTTP 405 Allow', [$nf[0], $nf[1]['allow'] ?? ''], [405, 'GET, OPTIONS']);
t('HTTP 404', http('GET', '/api/nothing')[0], 404);
t('HTTP static index.html', str_contains(http('GET', '/index.html')[2], 'js/app.js'), true);
$sub = http('GET', '/submit.php');
t('HTTP submit.php form + CSP', [$sub[0], str_contains($sub[2], 'name="csrf"'), isset($sub[1]['content-security-policy'])], [200, true, true]);
proc_terminate($proc);
unlink($store);

// ================= Дүн =================
echo "\n";
$p = $n = 0;
foreach ($groups as $g => [$ok, $tot]) { printf("%s: %d/%d\n", $g, $ok, $tot); $p += $ok; $n += $tot; }
echo "\nНийт: $p / $n тест амжилттай\n";
exit($p === $n ? 0 : 1);

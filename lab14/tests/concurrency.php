<?php
// Даалгавар 5: зэрэг like-ийн туршилт. flock-тэй ба flock-гүй үед алдагдсан like-ийг тоолно.
// php tests/concurrency.php [процесс=8] [процесс бүрийн like=50]
declare(strict_types=1);
require_once __DIR__ . '/../lib/functions.php';

$procs = (int)($argv[1] ?? 8);
$per = (int)($argv[2] ?? 50);

if (($argv[3] ?? '') === 'worker') {            // хүүхэд процесс
    [$store, $lock] = [$argv[4], $argv[5] === '1'];
    for ($i = 0; $i < $per; $i++) like_photo($store, 1, $lock);
    exit(0);
}

function run(int $procs, int $per, bool $lock): array
{
    $store = tempnam(sys_get_temp_dir(), 'cc');
    file_put_contents($store, json_encode([['id' => 1, 'title' => 'T', 'place' => 'P', 'date' => '2025-01-01', 'likes' => 0, 'tags' => []]]));
    $t0 = microtime(true);
    $ps = [];
    for ($i = 0; $i < $procs; $i++) {
        $ps[] = proc_open(['php', __FILE__, (string)$procs, (string)$per, 'worker', $store, $lock ? '1' : '0'], [], $pipes);
    }
    $crashed = 0;
    foreach ($ps as $p) { if (proc_close($p) !== 0) $crashed++; }
    $ms = (int)round((microtime(true) - $t0) * 1000);
    $data = json_decode((string)file_get_contents($store), true);
    unlink($store);
    $likes = is_array($data) ? $data[0]['likes'] : 'эвдэрсэн JSON';
    return [$likes, $ms, $crashed];
}

$expected = $procs * $per;
printf("%d процесс × %d like = хүлээгдэж буй %d\n\n", $procs, $per, $expected);
printf("%-10s %-12s %-12s %-10s %s\n", 'Горим', 'Үр дүн', 'Алдагдсан', 'Хугацаа', 'Унасан процесс');
foreach ([false, true] as $lock) {
    [$likes, $ms, $crashed] = run($procs, $per, $lock);
    $lost = is_int($likes) ? $expected - $likes : '?';
    printf("%-10s %-12s %-12s %-10s %d\n", $lock ? 'flock' : 'flock-гүй', (string)$likes, (string)$lost, "$ms мс", $crashed);
}

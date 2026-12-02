<?php
// API-ийн нэвтрэх цэг: /api/* хүсэлтүүд энд ирнэ (router.php эсвэл .htaccess)
declare(strict_types=1);
require_once __DIR__ . '/../lib/bootstrap.php';

$raw = file_get_contents('php://input');
$body = null;
if ($raw !== '' && $raw !== false) {
    try { $body = json_decode($raw, true, 32, JSON_THROW_ON_ERROR); } catch (JsonException) { $body = null; }
    if (!is_array($body)) $body = null;
}

[$status, $headers, $payload] = route_api(
    $_SERVER['REQUEST_METHOD'] ?? 'GET',
    $_SERVER['REQUEST_URI'] ?? '/',
    $_GET,
    $body,
    $_SERVER['HTTP_ORIGIN'] ?? null,
    store_path(),
);

http_response_code($status);
header('X-Content-Type-Options: nosniff');
foreach ($headers as $k => $v) header("$k: $v");
if ($payload !== null) echo json_encode($payload, JSON_UNESCAPED_UNICODE);

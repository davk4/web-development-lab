<?php
declare(strict_types=1);
require_once __DIR__ . '/functions.php';

const DATA_DIR = __DIR__ . '/../data';

/** Өгөгдлийн файл: орчны хувьсагчаар солигдоно (тестэд) */
function store_path(): string
{
    $p = getenv('PHOTO_STORE') ?: DATA_DIR . '/photos.json';
    if (!is_file($p)) copy(DATA_DIR . '/photos.seed.json', $p);
    return $p;
}

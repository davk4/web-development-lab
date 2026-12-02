<?php
// Санал хүсэлтийн form: сервер талын шалгалт, sticky form, PRG, XSS хамгаалалт, CSRF
declare(strict_types=1);
require_once __DIR__ . '/../lib/bootstrap.php';

session_start();
$_SESSION['csrf'] ??= bin2hex(random_bytes(16));

$values = ['name' => '', 'email' => '', 'message' => '', 'rating' => 0];
$errors = [];

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!hash_equals($_SESSION['csrf'], (string)($_POST['csrf'] ?? ''))) {
        http_response_code(400);
        $errors['form'] = 'Хүсэлтийн хугацаа дууссан. Дахин оролдоно уу.';
    } else {
        $r = validate_submission($_POST);
        $values = $r['data'];
        $errors = $r['errors'];
        if (!$errors) {
            $file = DATA_DIR . '/feedback.json';
            $fh = fopen($file, 'c+');
            flock($fh, LOCK_EX);
            $list = json_decode(stream_get_contents($fh) ?: '[]', true) ?: [];
            $list[] = $values + ['at' => date('c')];
            ftruncate($fh, 0); rewind($fh);
            fwrite($fh, json_encode($list, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
            flock($fh, LOCK_UN); fclose($fh);

            $_SESSION['flash'] = 'Баярлалаа, ' . $values['name'] . '! Таны санал хүлээн авлаа.';
            // PRG: Post → Redirect → Get (F5 дарахад давхар илгээхгүй)
            header('Location: submit.php', true, 303);
            exit;
        }
        http_response_code(422);
    }
}

$flash = $_SESSION['flash'] ?? null;
unset($_SESSION['flash']);
header('Content-Security-Policy: default-src \'self\'; img-src \'self\'; style-src \'self\'');
?>
<!DOCTYPE html>
<html lang="mn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Санал хүсэлт — Лаб 14</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="header"><a href="index.html">← Цомог</a><strong>📷 Монгол Цомог · PHP</strong></header>
  <main class="main narrow">
    <h1>Санал хүсэлт</h1>
    <?php if ($flash): ?><p class="flash" role="status"><?= e($flash) ?></p><?php endif; ?>
    <?php if (isset($errors['form'])): ?><p class="error" role="alert"><?= e($errors['form']) ?></p><?php endif; ?>

    <form method="post" action="submit.php" class="form" novalidate>
      <input type="hidden" name="csrf" value="<?= e($_SESSION['csrf']) ?>">

      <label for="name">Нэр</label>
      <input id="name" name="name" value="<?= e($values['name']) ?>" aria-invalid="<?= isset($errors['name']) ? 'true' : 'false' ?>" aria-describedby="name-err">
      <p class="error" id="name-err"><?= e($errors['name'] ?? '') ?></p>

      <label for="email">И-мэйл</label>
      <input id="email" name="email" type="email" value="<?= e($values['email']) ?>" aria-invalid="<?= isset($errors['email']) ? 'true' : 'false' ?>" aria-describedby="email-err">
      <p class="error" id="email-err"><?= e($errors['email'] ?? '') ?></p>

      <label for="rating">Үнэлгээ</label>
      <select id="rating" name="rating" aria-describedby="rating-err">
        <option value="">— Сонгох —</option>
        <?php for ($i = 5; $i >= 1; $i--): ?>
          <option value="<?= $i ?>" <?= $values['rating'] === $i ? 'selected' : '' ?>><?= str_repeat('★', $i) ?></option>
        <?php endfor; ?>
      </select>
      <p class="error" id="rating-err"><?= e($errors['rating'] ?? '') ?></p>

      <label for="message">Мессеж</label>
      <textarea id="message" name="message" rows="5" aria-invalid="<?= isset($errors['message']) ? 'true' : 'false' ?>" aria-describedby="message-err"><?= e($values['message']) ?></textarea>
      <p class="error" id="message-err"><?= e($errors['message'] ?? '') ?></p>

      <button type="submit">Илгээх</button>
    </form>
  </main>
</body>
</html>

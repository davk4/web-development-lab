// Лаб 9 — Validator-ууд. Алдаа бол мессеж, зөв бол хоосон мөр ('') буцаана.

export function validateName(value) {
  const v = String(value ?? '').trim();
  if (v === '') return 'Нэрээ оруулна уу.';
  if (v.length < 2 || v.length > 50) return 'Нэр 2–50 тэмдэгт байна.';
  if (/\d/.test(v)) return 'Нэрэнд тоо оруулж болохгүй.';
  return '';
}

export function validateEmail(value) {
  const v = String(value ?? '');
  if (v.trim() === '') return 'И-мэйлээ оруулна уу.';
  if (/\s/.test(v)) return 'И-мэйлд зай байж болохгүй.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'И-мэйл нэр@домэйн.өргөтгөл хэлбэртэй байна.';
  return '';
}

export function validatePassword(value) {
  const v = String(value ?? '');
  if (v.length < 8) return 'Нууц үг дор хаяж 8 тэмдэгт байна.';
  if (/\s/.test(v)) return 'Нууц үгэнд зай байж болохгүй.';
  if (!/[A-Za-zА-Яа-яЁёӨөҮү]/.test(v)) return 'Нууц үг үсэг агуулна.';
  if (!/\d/.test(v)) return 'Нууц үг тоо агуулна.';
  return '';
}

export function validateMessage(value) {
  const v = String(value ?? '').trim();
  if (v.length < 10) return 'Мессеж дор хаяж 10 тэмдэгт байна.';
  if (v.length > 500) return 'Мессеж 500 тэмдэгтээс хэтрэхгүй.';
  return '';
}

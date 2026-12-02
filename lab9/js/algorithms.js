// Лаб 9 — Алгоритмууд. Бэлэн функц (Math.max, reverse, includes, ...) хэрэглэхгүй.

/** 1..n хүртэлх тоонуудын нийлбэр. n < 1 бол 0. */
export function sumTo(n) {
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += i;
  return sum;
}

/** n! — 0! = 1. Сөрөг тоонд NaN. */
export function factorial(n) {
  if (n < 0) return NaN;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

/** Анхны тоо эсэх. */
export function isPrime(n) {
  if (n < 2 || n % 1 !== 0) return false;
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return false;
  }
  return true;
}

/** 1..n хүртэл FizzBuzz массив. */
export function fizzBuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out[out.length] = 'FizzBuzz';
    else if (i % 3 === 0) out[out.length] = 'Fizz';
    else if (i % 5 === 0) out[out.length] = 'Buzz';
    else out[out.length] = i;
  }
  return out;
}

const VOWELS = 'aeiouAEIOUаэиоуөүеёюяыАЭИОУӨҮЕЁЮЯЫ';

/** Эгшгийн тоо (латин ба кирилл). */
export function countVowels(str) {
  let count = 0;
  for (let i = 0; i < str.length; i++) {
    for (let j = 0; j < VOWELS.length; j++) {
      if (str[i] === VOWELS[j]) { count++; break; }
    }
  }
  return count;
}

function lower(ch) {
  const code = ch.charCodeAt(0);
  if (code >= 65 && code <= 90) return String.fromCharCode(code + 32);        // A-Z
  if (code >= 0x410 && code <= 0x42f) return String.fromCharCode(code + 32);  // А-Я
  if (ch === 'Ө') return 'ө';
  if (ch === 'Ү') return 'ү';
  if (ch === 'Ё') return 'ё';
  return ch;
}

function isLetterOrDigit(ch) {
  const l = lower(ch);
  return (l >= 'a' && l <= 'z') || (l >= '0' && l <= '9') ||
         (l >= 'а' && l <= 'я') || l === 'ө' || l === 'ү' || l === 'ё';
}

/** Палиндром эсэх — том жижиг үсэг, зай, цэг таслалыг үл хэрэгсэнэ. */
export function isPalindrome(str) {
  let i = 0;
  let j = str.length - 1;
  while (i < j) {
    if (!isLetterOrDigit(str[i])) { i++; continue; }
    if (!isLetterOrDigit(str[j])) { j--; continue; }
    if (lower(str[i]) !== lower(str[j])) return false;
    i++; j--;
  }
  return true;
}

/** Массивын хамгийн их утга. Хоосон бол undefined. */
export function maxOf(arr) {
  if (arr.length === 0) return undefined;
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) max = arr[i];
  }
  return max;
}

/** Цифрүүдийн нийлбэр. 1234 → 10. Сөрөг тоонд абсолют утга. */
export function digitSum(n) {
  if (n < 0) n = -n;
  let sum = 0;
  while (n > 0) {
    sum += n % 10;
    n = (n - (n % 10)) / 10;
  }
  return sum;
}

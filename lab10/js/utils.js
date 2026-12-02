// Лаб 10 — Даалгавар 1: бүгд arrow функц

/** n-ийг [min, max] завсарт хавчина. */
export const clamp = (n, min, max) => (n < min ? min : n > max ? max : n);

/** Дундаж. Аргументгүй бол 0. */
export const average = (...nums) =>
  nums.length === 0 ? 0 : nums.reduce((sum, x) => sum + x, 0) / nums.length;

/** Анхдагч параметртэй мэндчилгээ. */
export const greet = (name = 'Зочин') => `Сайн байна уу, ${name}!`;

/** Closure — дотоод count-ийг гаднаас шууд өөрчлөх боломжгүй. */
export const makeCounter = (start = 0) => {
  let count = start;
  return {
    inc: () => ++count,
    dec: () => --count,
    reset: () => (count = start),
    value: () => count,
  };
};

/** fn-ийг x дээр n удаа давтан хэрэглэнэ: fn(fn(...fn(x))) */
export const applyN = (fn, n, x) =>
  Array.from({ length: n }).reduce((acc) => fn(acc), x);

/** compose(f, g)(x) === f(g(x)) */
export const compose = (f, g) => (x) => f(g(x));

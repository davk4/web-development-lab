# Лаб 9. JavaScript validation — санал хүсэлтийн form

```bash
cd lab9 && node tests/run-tests.js   # 46 тест
```

- `js/experiments.js` — Даалгавар 1: `console.table`, `typeof`, хөрвүүлэлт (`'5' + 3`, `Number('12px')`…), `0.1 + 0.2 !== 0.3` ба `Number.EPSILON`-оор зөв харьцуулах. Хуудсыг нээгээд F12 → Console.
- `js/algorithms.js` — `sumTo, factorial, isPrime, fizzBuzz, countVowels, isPalindrome, maxOf, digitSum` (бэлэн функцгүй, кирилл үсэг дэмжинэ).
- `js/validators.js` — `validateName, validateEmail, validatePassword, validateMessage`; алдаатай бол мессеж, зөв бол `''` буцаана.
- `js/main.js` — form-той холбосон: `blur` үед шалгана, алдааг `aria-invalid` + `aria-live`-аар зарлана, илгээхэд эхний алдаатай талбарт focus.

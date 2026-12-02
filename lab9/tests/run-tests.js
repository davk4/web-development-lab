// node tests/run-tests.js
import * as A from '../js/algorithms.js';
import * as V from '../js/validators.js';

let pass = 0, fail = 0;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b) || (Number.isNaN(a) && Number.isNaN(b));
function t(name, actual, expected) {
  if (eq(actual, expected)) { pass++; }
  else { fail++; console.log(`✗ ${name}: хүлээсэн ${JSON.stringify(expected)}, гарсан ${JSON.stringify(actual)}`); }
}
const ok = (name, msg) => t(name, msg === '', true);
const bad = (name, msg) => t(name, typeof msg === 'string' && msg.length > 0, true);

t('sumTo(10)', A.sumTo(10), 55); t('sumTo(0)', A.sumTo(0), 0); t('sumTo(1)', A.sumTo(1), 1);
t('factorial(0)', A.factorial(0), 1); t('factorial(5)', A.factorial(5), 120); t('factorial(-1)', A.factorial(-1), NaN);
t('isPrime(2)', A.isPrime(2), true); t('isPrime(1)', A.isPrime(1), false); t('isPrime(97)', A.isPrime(97), true); t('isPrime(91)', A.isPrime(91), false);
t('fizzBuzz(15)', A.fizzBuzz(15), [1, 2, 'Fizz', 4, 'Buzz', 'Fizz', 7, 8, 'Fizz', 'Buzz', 11, 'Fizz', 13, 14, 'FizzBuzz']);
t('fizzBuzz(0)', A.fizzBuzz(0), []);
t('countVowels(hello)', A.countVowels('hello'), 2); t('countVowels(Монгол)', A.countVowels('Монгол'), 2); t('countVowels("")', A.countVowels(''), 0);
t('isPalindrome(Тэрэт)', A.isPalindrome('Тэрэт'), true); t('isPalindrome(A man, a plan…)', A.isPalindrome('A man, a plan, a canal: Panama'), true);
t('isPalindrome(abc)', A.isPalindrome('abc'), false); t('isPalindrome("")', A.isPalindrome(''), true);
t('maxOf([3,9,2])', A.maxOf([3, 9, 2]), 9); t('maxOf([-5,-2])', A.maxOf([-5, -2]), -2); t('maxOf([])', A.maxOf([]), undefined);
t('digitSum(1234)', A.digitSum(1234), 10); t('digitSum(0)', A.digitSum(0), 0); t('digitSum(-99)', A.digitSum(-99), 18);

ok('name Бат', V.validateName('  Бат  ')); bad('name хоосон', V.validateName('   ')); bad('name 1 үсэг', V.validateName('Б'));
bad('name тоотой', V.validateName('Бат1')); bad('name 51', V.validateName('а'.repeat(51))); ok('name 50', V.validateName('а'.repeat(50)));
ok('email', V.validateEmail('bat@example.mn')); bad('email хоосон', V.validateEmail('')); bad('email @ үгүй', V.validateEmail('bat.example.mn'));
bad('email зайтай', V.validateEmail('bat @example.mn')); bad('email өргөтгөлгүй', V.validateEmail('bat@example'));
ok('pw', V.validatePassword('abcd1234')); ok('pw кирилл', V.validatePassword('нууцүг2025')); bad('pw богино', V.validatePassword('ab12'));
bad('pw зайтай', V.validatePassword('abcd 1234')); bad('pw тоогүй', V.validatePassword('abcdefgh')); bad('pw үсэггүй', V.validatePassword('12345678'));
ok('msg', V.validateMessage('Маш сайхан цомог байна!')); bad('msg богино', V.validateMessage('  сайн  ')); bad('msg урт', V.validateMessage('a'.repeat(501)));
ok('msg 10 (trim)', V.validateMessage('   0123456789   '));

console.log(`\n${pass} / ${pass + fail} тест амжилттай`);
process.exit(fail ? 1 : 0);

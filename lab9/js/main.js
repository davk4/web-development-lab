import { validateName, validateEmail, validatePassword, validateMessage } from './validators.js';
import { runExperiments } from './experiments.js';
import * as alg from './algorithms.js';

runExperiments();
console.table({
  'sumTo(10)': alg.sumTo(10), 'factorial(5)': alg.factorial(5), 'isPrime(97)': alg.isPrime(97),
  'countVowels("Монгол")': alg.countVowels('Монгол'), 'isPalindrome("Тэрэт")': alg.isPalindrome('Тэрэт'),
  'maxOf([3,9,2])': alg.maxOf([3, 9, 2]), 'digitSum(1234)': alg.digitSum(1234),
});

const form = document.getElementById('feedback');
const rules = {
  name: validateName,
  email: validateEmail,
  password: validatePassword,
  message: validateMessage,
};

function check(field) {
  const msg = rules[field.name](field.value);
  const err = document.getElementById(`${field.id}-error`);
  err.textContent = msg;
  field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  field.classList.toggle('is-invalid', Boolean(msg));
  field.classList.toggle('is-valid', !msg);
  return !msg;
}

for (const name of Object.keys(rules)) {
  const field = form.elements[name];
  field.addEventListener('blur', () => check(field));
  field.addEventListener('input', () => { if (field.classList.contains('is-invalid')) check(field); });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = Object.keys(rules).map((n) => form.elements[n]);
  const results = fields.map(check);
  const status = document.getElementById('status');
  if (results.every(Boolean)) {
    status.textContent = `Баярлалаа, ${form.elements.name.value.trim()}! Таны санал илгээгдлээ.`;
    status.className = 'status status--ok';
    form.reset();
    fields.forEach((f) => f.classList.remove('is-valid'));
  } else {
    status.textContent = 'Алдаатай талбаруудыг засна уу.';
    status.className = 'status status--error';
    fields[results.indexOf(false)].focus();
  }
});

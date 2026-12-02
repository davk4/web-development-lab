// Лаб 9 — Даалгавар 1: хувьсагч, төрөл, хөрвүүлэлт
export function runExperiments(log = console) {
  const values = [42, 3.14, 'Сайн уу', true, null, undefined, [1, 2], { a: 1 }, () => {}, 10n, Symbol('x')];
  log.table(values.map((v) => ({ value: String(typeof v === 'symbol' ? v.toString() : v), typeof: typeof v })));

  log.table([
    { expr: "'5' + 3", result: String('5' + 3) },
    { expr: "'5' - 3", result: String('5' - 3) },
    { expr: "Number('12px')", result: String(Number('12px')) },
    { expr: "parseInt('12px')", result: String(parseInt('12px', 10)) },
    { expr: "Boolean('')", result: String(Boolean('')) },
    { expr: "Boolean('0')", result: String(Boolean('0')) },
    { expr: 'null == undefined', result: String(null == undefined) },
    { expr: 'null === undefined', result: String(null === undefined) },
    { expr: 'NaN === NaN', result: String(NaN === NaN) },
  ]);

  const sum = 0.1 + 0.2;
  log.log('0.1 + 0.2 =', sum, '→ === 0.3 ?', sum === 0.3);
  log.log('Зөв харьцуулалт: Math.abs(sum - 0.3) < Number.EPSILON →', Math.abs(sum - 0.3) < Number.EPSILON);
  log.log('toFixed(2):', sum.toFixed(2));

  let a = 1; const b = { n: 1 }; const c = b; c.n = 2;
  log.log('let/const, reference:', { a, bn: b.n });
}

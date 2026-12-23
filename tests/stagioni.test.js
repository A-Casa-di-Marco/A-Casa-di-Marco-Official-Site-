const test = require('node:test');
const assert = require('node:assert');
const { pasqua, temaDelGiorno } = require('../stagioni.js');
const g = (a, m, d) => temaDelGiorno(new Date(a, m - 1, d));

test('data di Pasqua', () => {
  for (const [a, m, d] of [[2024, 3, 31], [2025, 4, 20], [2026, 4, 5], [2027, 3, 28], [2038, 4, 25]])
    assert.deepStrictEqual(pasqua(a), new Date(a, m - 1, d));
});
test('cambio dei temi nell’anno', () => {
  const attesi = [[11, 30, 'autunno'], [12, 1, 'natale'], [1, 6, 'natale'], [1, 7, 'inverno'], [2, 9, 'inverno'], [2, 10, 'sanvalentino'], [2, 14, 'sanvalentino'],
    [2, 15, 'inverno'], [3, 13, 'inverno'], [3, 14, 'pasqua'], [3, 29, 'pasqua'], [3, 30, 'primavera'], [5, 31, 'primavera'], [6, 1, 'estate'], [9, 21, 'estate'],
    [9, 22, 'autunno'], [10, 23, 'autunno'], [10, 24, 'halloween'], [11, 1, 'halloween'], [11, 2, 'autunno']];
  for (const [m, d, t] of attesi) assert.strictEqual(g(2027, m, d), t, `${d}/${m}`);
});

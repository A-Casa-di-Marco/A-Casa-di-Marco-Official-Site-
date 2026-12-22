// node --test tests/preventivo.test.js
const test = require('node:test');
const assert = require('node:assert');
const { calcolaPreventivo } = require('../preventivo.js');

const giorni = {};
for (let i = 0; i < 40; i++) giorni[new Date(Date.UTC(2027, 2, 10 + i)).toISOString().slice(0, 10)] = { airbnb: 140, sito: 126, min: 2 };
const prezzi = {
  aggiornato: '2027-03-01T03:00:00Z', sconto: 0.15, giorni,
  regole: {
    ospiti_inclusi: 2, ospite_extra_notte: { airbnb: 20, sito: 18 }, notti_soggiorno_breve: 2,
    pulizie_soggiorno_breve: { airbnb: 20, sito: 18 }, pulizie: { airbnb: 40, sito: 36 },
    sconto_settimanale: 0.08, notti_massime: 27
  }
};
const ora = new Date('2027-03-02T10:00:00Z');
const calcola = (a, p, adulti = 2, eta = [], colazione = false, quando = ora) => calcolaPreventivo(prezzi, a, p, adulti, eta, colazione, quando);

test('3 notti, 2 adulti', () => {
  const r = calcola('2027-03-10', '2027-03-13');
  assert.deepEqual([r.piattaforme, r.soggiorno, r.risparmio, r.tassa, r.totale], [460, 391, 69, 18, 409]);
});
test('15% esatto sul totale, esclusa la tassa, anche con prezzi non tondi', () => {
  const p = structuredClone(prezzi);
  Object.values(p.giorni).forEach((g) => { g.airbnb = 126; g.sito = 113; });
  const r = calcolaPreventivo(p, '2027-03-10', '2027-03-13', 4, [], false, ora);
  assert.deepEqual([r.piattaforme, r.soggiorno, r.totale], [538, 457.3, 493.3]);
});
test('colazione: 20% sulla base per 2 ospiti, +10 €/notte dal 4° ospite', () => {
  const supplemento = (adulti, eta) => calcola('2027-03-10', '2027-03-13', adulti, eta, true).colazione;
  assert.deepEqual([supplemento(1), supplemento(2), supplemento(3), supplemento(4), supplemento(5)], [92, 92, 92, 122, 152]);
  assert.equal(supplemento(3, [1]), 92); // sotto i 2 anni non conta
  const r = calcola('2027-03-10', '2027-03-13', 2, [], true);
  assert.deepEqual([r.piattaforme, r.soggiorno, r.tassa, r.totale], [552, 469.2, 18, 487.2]);
});
test('2 notti: pulizie ridotte', () => assert.equal(calcola('2027-03-10', '2027-03-12').piattaforme, 300));
test('ospiti extra e tassa per età: 1, 5 e 14 anni', () => {
  const r = calcola('2027-03-10', '2027-03-13', 2, [1, 5, 14]);
  assert.equal(r.piattaforme, 460 + 2 * 3 * 20);
  assert.equal(r.tassa, 3 * 3 * 3);
});
test('sconto settimanale solo sulle notti', () => assert.equal(calcola('2027-03-10', '2027-03-17', 4).piattaforme, 1221.6)); // 980 - 8% + 280 + 40
test('cambio ora legale a fine marzo', () => assert.equal(calcola('2027-03-27', '2027-03-30').notti, 3));
test('sotto il minimo', () => assert.deepEqual(calcola('2027-03-10', '2027-03-11'), { stato: 'minimo', minimo: 2 }));
test('senza prezzo: date lontane, a cavallo, mensili, dati vecchi o assenti', () => {
  assert.equal(calcola('2028-01-01', '2028-01-05').stato, 'nd');
  assert.equal(calcola('2027-04-16', '2027-04-22').stato, 'nd');
  assert.equal(calcola('2027-03-10', '2027-04-10').stato, 'nd');
  assert.equal(calcola('2027-03-10', '2027-03-13', 2, [], false, new Date('2027-03-09T10:00:00Z')).stato, 'nd');
  assert.equal(calcolaPreventivo(null, '2027-03-10', '2027-03-13', 2, []).stato, 'nd');
});

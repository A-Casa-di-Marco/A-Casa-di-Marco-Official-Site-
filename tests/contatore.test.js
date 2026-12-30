// Il servizio Google provato con una memoria finta: node --test tests/contatore.test.js
const test = require('node:test');
const assert = require('node:assert');
const { servizio } = require('./servizio-finto.js');

test('numeri in ordine, stesso dispositivo stesso numero, stop a 100', () => {
  const { chiama } = servizio();
  assert.deepEqual(chiama({ chiave: 'stato' }), { totale: 100, rimaste: 100 });
  for (let i = 1; i <= 100; i++) assert.equal(chiama({ chiave: 'prendi', id: 'dispositivo-' + i }).numero, i);
  assert.equal(chiama({ chiave: 'prendi', id: 'dispositivo-7' }).numero, 7);
  assert.equal(chiama({ chiave: 'prendi', id: 'dispositivo-101' }).numero, null);
  assert.deepEqual(chiama({ chiave: 'stato' }), { totale: 100, rimaste: 0 });
});
test('identificativi non validi e callback pericolose', () => {
  const { chiama, grezza } = servizio();
  for (const id of [undefined, '', 'corto', 'a b c d e f g h', 'x'.repeat(65)]) assert.deepEqual(chiama({ chiave: 'prendi', id }), { errore: true });
  assert.equal(chiama({ chiave: 'stato' }).rimaste, 100);
  assert.match(grezza({ chiave: 'stato', callback: 'alert(1);x' }), /^handleChiave\(/);
});
test('azzeraChiavi riparte da 1; il calendario risponde come prima', () => {
  const { chiama, contesto } = servizio();
  chiama({ chiave: 'prendi', id: 'dispositivo-1' });
  contesto.azzeraChiavi();
  assert.equal(chiama({ chiave: 'prendi', id: 'dispositivo-2' }).numero, 1);
  assert.deepEqual(chiama({ callback: 'x' }).occupied, ['2027-01-10', '2027-01-11']);
});

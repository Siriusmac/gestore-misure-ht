const { test } = require('node:test');
const assert = require('node:assert/strict');
const { decodeRecording } = require('../src/decoder.js');
const { rangeSeries, decimal, groupKey, timeWindow } = require('../src/comparison.js');
const { fixture } = require('./fixtures.cjs');
const { initialRanges, measure, description } = require('../src/comparative.js');

test('il confronto tra periodi conserva campioni, durate e marcatori con intervalli diversi', () => {
  const { hed, per, put } = fixture(12);
  put(0, 0, 200);
  put(1, 0, -1);
  put(2, 0, 220);
  put(11, 0, -1);
  const recording = decodeRecording({ hed, per });
  const field = recording.channel('V1').fields[0];
  assert.deepEqual(initialRanges(12), [{ first: 0, last: 2 }, { first: 9, last: 11 }]);
  assert.deepEqual(initialRanges(1), [{ first: 0, last: 0 }, { first: 0, last: 0 }]);
  assert.deepEqual(measure(recording, field, { first: 0, last: 2 }),
    { values: [200, null, 220], min: 200, max: 220, mean: 210, valid: 2, excluded: 1 });
  const last = { first: 11, last: 11 };
  assert.deepEqual(measure(recording, field, last),
    { values: [null], min: null, max: null, mean: null, valid: 0, excluded: 1 });
  assert.equal(description(recording, last), '2031-04-08 23:59:55 – 2031-04-09 00:00:00 · 5 s · 1 record');
});

test('confronto usa la statistica selezionata e valuta solo i record visibili e disponibili', () => {
  const { hed, per, put } = fixture(5);
  put(1, 1, 127);
  put(2, 1, -1);
  put(3, 1, 126);
  put(4, 1, 140);
  const rec = decodeRecording({ hed, per });
  const [avg, max] = rec.channel('V1').fields;
  const limit = decimal('126,0');
  assert.deepEqual(rangeSeries(rec, max, 1, 3, limit, 'above'), {
    values: [127, null, 126], hits: [true, false, false], count: 1, missing: 1
  });
  assert.equal(rangeSeries(rec, avg, 1, 3, limit, 'above').count, 0);
  assert.equal(rangeSeries(rec, max, 1, 3, 128, 'below').count, 2);
  assert.equal(rangeSeries(rec, max, 1, 3, decimal(''), 'above').count, 0);
});

test('solo unità note coincidenti condividono la scala', () => {
  const { hed, per } = fixture();
  const rec = decodeRecording({ hed, per });
  assert.equal(groupKey(rec.channel('V1')), groupKey(rec.channel('V2')));
  assert.notEqual(groupKey(rec.channel('V1')), groupKey(rec.channel('I1')));
  assert.notEqual(groupKey(rec.channel('V_bat')), groupKey(rec.channel('I_bat')));
  assert.equal(rec.channel('Pt+').unit, 'W');
  assert.equal(rec.channel('Qti+').unit, 'VAR');
  assert.equal(rec.channel('St+').unit, 'VA');
  assert.equal(rec.channel('u2').unit, '%');
  assert.equal(rec.channel('u0').unit, null);
  for (const input of ['Infinity', '1e500', '1,2.3', '0x10', 'foo']) assert.equal(decimal(input), null);
});

test('l’uguaglianza con una soglia decimale non genera falsi superamenti', () => {
  const { hed, per, put } = fixture(2);
  put(0, 0, 3, -1);
  put(1, 0, 31, -2);
  const rec = decodeRecording({ hed, per });
  assert.deepEqual(rangeSeries(rec, rec.channel('V1').fields[0], 0, 1, decimal('0,3'), 'above').hits, [false, true]);
});

test('intervallo civile comune seleziona solo i timestamp compresi, anche a cavallo di mezzanotte', () => {
  const { hed, per } = fixture(20);
  const rec = decodeRecording({ hed, per });
  assert.deepEqual(timeWindow(rec, '2031-04-08T23:59:58', '2031-04-09T00:00:11'), { first: 12, last: 14 });
  assert.deepEqual(timeWindow(rec, '2031-04-09T00:00:05', '2031-04-09T00:00:05'), { first: 13, last: 13 });
  assert.equal(timeWindow(rec, '2031-04-09T00:00:01', '2031-04-09T00:00:04'), null);
  assert.equal(timeWindow(rec, '2031-04-08T23:58:59', '2031-04-09T00:00:05'), null);
});

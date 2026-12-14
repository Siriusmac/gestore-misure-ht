const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fixture } = require('./fixtures.cjs');
const { decodeRecording } = require('../src/decoder.js');
const { analyze } = require('../src/ant.js');
const { eventRows } = require('../src/export.js');
const { reportPages } = require('../src/assisted.js');

test('ANT valuta criteri mirati per fase, scarta marcatori e carichi bassi, conserva cause concomitanti', () => {
  const { hed, per, put } = fixture(7);
  const rec = decodeRecording({ hed, per });
  const putChannel = (r, code, number, exponent) => put(r, rec.channel(code).fields[0].index, number, exponent);
  for (let r = 0; r < 7; r++) {
    for (const phase of [1, 2, 3]) {
      putChannel(r, 'V' + phase, 230);
      putChannel(r, 'thdV' + phase, 3);
      putChannel(r, 'thdI' + phase, 9);
      putChannel(r, 'S' + phase + '+', 500);
    }
  }
  putChannel(0, 'V1', 255); // Fuori finestra.
  putChannel(1, 'V2', 254);
  putChannel(1, 'thdV3', 9);
  putChannel(2, 'V1', 207);
  putChannel(2, 'V2', 253);
  putChannel(2, 'thdV1', 8);
  putChannel(2, 'thdI1', 40); // Sotto carico minimo.
  putChannel(3, 'S1+', 1200);
  putChannel(3, 'thdI1', 23);
  putChannel(3, 'Q1i+', 430);
  putChannel(3, 'Pf1i+', 85, -2);
  putChannel(4, 'V1', 0); // Non reinterpretare uno zero come buco breve.
  putChannel(4, 'thdV2', -1);
  putChannel(5, 'S1+', 1200);
  putChannel(5, 'Q1i+', 430);
  putChannel(5, 'Pf1i+', 123, -2);
  putChannel(6, 'V3', 199);

  const result = analyze(rec, { first: 1, last: 6 });
  assert.deepEqual(result.hits, [true, false, true, false, false, true]);
  assert.deepEqual(result.records, [1, 3, 6]);
  assert.equal(result.partial, 2);
  assert.deepEqual(result.matches.get(1).map(item => item.channel.code), ['V2', 'thdV3']);
  assert.deepEqual(result.matches.get(3).map(item => item.channel.code), ['thdI1', 'Pf1i+']);
  assert.equal(result.matches.get(6)[0].direction, 'below');
  const [voltage, voltageThd, currentThd, pf] = result.summaries;
  assert.deepEqual(voltage.rows.map(row => [row.phase, row.evaluated, row.excluded, row.outside]), [
    ['L1', 5, 1, 0], ['L2', 6, 0, 1], ['L3', 6, 0, 1]
  ]);
  assert.equal(voltageThd.rows[1].evaluated, 5);
  assert.equal(voltageThd.rows[0].percent, 100); // Il valore esattamente sul limite è in fascia.
  assert.deepEqual(currentThd.rows.map(row => [row.evaluated, row.excluded, row.percent]), [[2, 4, 50], [0, 6, null], [0, 6, null]]);
  assert.deepEqual(pf.rows.map(row => [row.evaluated, row.excluded, row.percent]), [[1, 5, 0], [0, 6, null], [0, 6, null]]);
  const rows = eventRows(rec, result, new Set([3]));
  assert.deepEqual(rows.slice(1).map(row => [row[0], row[4], row[8], row[10]]),
    [[2, 'V2', 254, 'No'], [2, 'thdV3', 9, 'No'], [4, 'thdI1', 23, 'Sì'], [4, 'Pf1i+', .85, 'Sì'], [7, 'V3', 199, 'No']]);
  const pages = Array.from(reportPages(rec, result, [1], String));
  assert.deepEqual(pages.slice(0, 4).map(page => page.lines[1].text), result.summaries.map(group => group.title));
  assert.ok(pages[3].lines.some(line => line.text === '>= 0.9 adimensionale'));
  const pdfLines = pages.slice(4).flat().map(line => line.text);
  assert.ok(pdfLines.includes('Analisi ANT PQA820 · Record 2'));
  assert.ok(pdfLines.some(text => text.includes('V2: 254 > 253 V') && text.includes('thdV3: 9 > 8 %')));
  assert.ok(!pdfLines.some(text => text.includes('PQA820 · Record 4')));
});

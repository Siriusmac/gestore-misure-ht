const { test } = require('node:test');
const assert = require('node:assert/strict');
const { decodeRecording } = require('../src/decoder.js');
const { fixture } = require('./fixtures.cjs');
const { isolate, timestamp, analysis } = require('../src/manual-events.js');
const { eventWindow, filterAnalysis } = require('../src/assisted-overview.js');
const { eventRows } = require('../src/export.js');
const { reportPages } = require('../src/assisted.js');

test('isola intervalli frazionari senza inventare misure e rispetta la fine esclusiva del record', () => {
  const { header } = decodeRecording(fixture(3));
  assert.deepEqual(isolate(header, 1, '-0,1', '0,1', '0.1'),
    { start: 4900, end: 5000, resolution: 100, first: 0, last: 0 });
  assert.deepEqual(isolate(header, 1, '-0,1', '0,2', '0.1'),
    { start: 4900, end: 5100, resolution: 100, first: 0, last: 1 });
  assert.equal(timestamp(header, 4900), '2031-04-08T23:59:04.900');
  assert.equal(isolate(header, 2, '0', '5', '1').last, 2);
  assert.throws(() => isolate(header, 0, '-0,01', '1', '0.01'), /copertura/);
  assert.throws(() => isolate(header, 2, '0', '5,01', '0.01'), /copertura/);
  assert.throws(() => isolate(header, 1, '0,01', '1', '0.1'), /granularità/);
  assert.throws(() => isolate(header, 1, '0', '0', '1'), /durata positiva/);
});

test('gli eventi sovrapposti mantengono record comuni e sono esportati con estremi e inclusione indipendenti', () => {
  const rec = decodeRecording(fixture(4));
  const events = new Map([
    [1, isolate(rec.header, 1, '0.5', '6', '0.1')],
    [2, isolate(rec.header, 1, '-0.25', '5', '0.01')]
  ]);
  const result = analysis(rec.header, events);
  assert.deepEqual(result.records, [2, 1]);
  const filtered = filterAnalysis(result, new Set([1]));
  assert.deepEqual(filtered.bands, [[.95, 1.95]]);
  assert.deepEqual([...filtered.excludedSamples], [2]);
  const rows = eventRows(rec, result, new Set([1]));
  assert.equal(rows[1][1], '2031-04-08T23:59:04.750');
  assert.deepEqual(rows.slice(1).map(row => [row[0], row[3], row[5], row[6], row[10]]),
    [[2, 5, 1, 2, 'No'], [1, 6, 2, 3, 'Sì']]);
  const chart = { image: {}, lines: [] };
  const calls = [];
  const pages = Array.from(reportPages(rec, result, filtered.records, String, (index, id, event) => {
    calls.push({ index, id, event });
    return chart;
  }));
  assert.deepEqual(calls, [{ index: 0, id: 2, event: events.get(2) }]);
  assert.equal(pages[0], chart);
  assert.equal(pages.filter(page => !Array.isArray(page)).length, 1);
  const lines = pages.filter(Array.isArray).flat().map(line => line.text);
  assert.ok(lines.includes('Evento isolato 2 · Record 1'));
  assert.ok(lines.includes('Evento isolato 2 · Record 2'));
  assert.ok(!lines.some(text => text.startsWith('Evento isolato 1')));
});

test('il grafico di dettaglio mantiene i limiti del PER e distingue il cursore dalla fascia annotata', () => {
  const { header } = decodeRecording(fixture(20));
  assert.deepEqual(eventWindow(header, 0), {
    first: 0, last: 5, sampleCount: 6, cursor: 0, bands: [[0, 1]], endOfCoverage: '2031-04-08T23:59:30.000'
  });
  const event = isolate(header, 13, '-0.5', '7', '0.1');
  const focus = eventWindow(header, 14, event);
  assert.deepEqual([focus.first, focus.last, focus.cursor], [7, 19, 7]);
  assert.ok(Math.abs(focus.bands[0][0] - 5.9) < 1e-10);
  assert.ok(Math.abs(focus.bands[0][1] - 7.3) < 1e-10);
  assert.equal(focus.endOfCoverage, '2031-04-09T00:00:40.000');
});

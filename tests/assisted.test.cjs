const { test } = require('node:test');
const assert = require('node:assert/strict');
const { decodeRecording } = require('../src/decoder.js');
const { scan, recordFamilies, groupEpisodes, reportPages } = require('../src/assisted.js');
const { fixture } = require('./fixtures.cjs');
const { relatedChannels, summarize } = require('../src/phase-summary.js');

test('analisi assistita restituisce gli indici assoluti dei soli record oltre soglia nella finestra', () => {
  const { hed, per, put } = fixture(7);
  [240, 216, 215, 210, 220, 207, 240].forEach((value, i) => put(i, 2, value));
  put(3, 2, -1);
  const rec = decodeRecording({ hed, per });
  const result = scan(rec, rec.channel('V1').fields[2], { first: 1, last: 5 }, 216, 'below');
  assert.deepEqual(result.records, [2, 5]);
  assert.equal(result.missing, 1);
  assert.deepEqual(result.values, [216, 215, null, 220, 207]);
  assert.equal(rec.timestamp(result.records[1]), '2031-04-08T23:59:25');
});

test('riepilogo confronta canali omogenei, usa assi comuni e preserva il conteggio in ogni classe', () => {
  const { hed, per, put } = fixture(4);
  const recording = decodeRecording({ hed, per });
  const related = code => relatedChannels(recording, recording.channel(code)).map(({ phase, channel }) => [phase, channel.code]);
  assert.deepEqual(related('V2'), [['L1', 'V1'], ['L2', 'V2'], ['L3', 'V3']]);
  assert.deepEqual(related('V31'), [['L1–L2', 'V12'], ['L2–L3', 'V23'], ['L3–L1', 'V31']]);
  assert.deepEqual(related('har09I3').map(pair => pair[1]), ['har09I1', 'har09I2', 'har09I3']);
  assert.deepEqual(related('Pf2i-').map(pair => pair[1]), ['Pf1i-', 'Pf2i-', 'Pf3i-']);
  assert.deepEqual(related('In'), [['Neutro', 'In']]);
  assert.deepEqual(related('freq'), [['Generale', 'freq']]);
  const rows = relatedChannels(recording, recording.channel('V2'));
  const samples = [[220, 207, 206, -1], [207, 207, 207, 207], [-1, -1, -1, -1]];
  const series = rows.map((row, i) => {
    const field = row.channel.fields[0];
    samples[i].forEach((value, j) => put(j, field.index, value));
    return { ...row, ...scan(recording, field, { first: 1, last: 3 }, 207, 'below') };
  });
  const result = summarize(series, 3);
  assert.equal(result.edges[0], 206);
  assert.equal(result.edges.at(-1), 207);
  assert.equal(result.peak, 3);
  assert.deepEqual(result.rows.map(row => [row.evaluated, row.excluded, row.percent]), [[2, 1, 50], [3, 0, 100], [0, 3, null]]);
  assert.deepEqual(result.rows[0].bins[0], { inside: 0, outside: 1 });
  assert.deepEqual(result.rows[0].bins.at(-1), { inside: 1, outside: 0 });
  assert.deepEqual(summarize([series[1]], 3).rows[0].bins, [{ inside: 3, outside: 0 }]);
  assert.deepEqual(summarize([series[2]], 3).edges, []);
});

test('ispezione allinea tutti i canali allo stesso record e conserva marcatori ed estremi', () => {
  const { hed, per, put } = fixture(3);
  put(1, 0, 240);
  put(1, 1, 235);
  put(1, 24, 42);
  const rec = decodeRecording({ hed, per });
  const groups = recordFamilies(rec, 1);
  const find = (family, code) => groups.get(family).find(row => row.channel.code === code);
  assert.equal([...groups.values()].flat().length, rec.channels.length);
  assert.equal(groups.size, new Set(rec.channels.map(channel => channel.family)).size);
  assert.equal(find('Tensioni', 'V1').samples[0].value, 240);
  assert.equal(find('Tensioni', 'V1').incoherent, true);
  assert.equal(find('Correnti', 'I1').samples[0].value, 42);
  assert.equal(find('Ausiliari', 'V_bat').samples[0].status, 'marcatore_candidato_FFFF00');
});

test('il report include tutti i canali dei soli record selezionati', () => {
  const { hed, per, put } = fixture(4);
  put(0, 2, 230);
  put(1, 2, 214);
  put(2, 2, 213);
  put(3, 2, 230);
  const rec = decodeRecording({ hed, per });
  const channel = rec.channel('V1'), field = channel.fields[2];
  const analysis = { ...scan(rec, field, { first: 0, last: 3 }, 216, 'below'), channel, field,
    threshold: 216, direction: 'below' };
  const pages = Array.from(reportPages(rec, analysis, [1], String));
  const texts = pages.flat().map(line => line.text);
  assert.deepEqual(analysis.records, [1, 2]);
  assert.equal(pages.length, Math.ceil(rec.channels.length / 32));
  assert.ok(texts.includes('Analisi assistita PQA820 · Record 2'));
  assert.ok(!texts.some(text => text.includes('· Record 3')));
  assert.ok(texts.includes('V_bat'));
  assert.ok(texts.includes('-1*'));
  assert.ok(rec.channels.every(channel => texts.includes(channel.code)));
});

test('gli episodi separano i record non valutabili e coprono l’ultimo periodo per intero', () => {
  const { hed, per, put } = fixture(5);
  [201, 202, -1, 200, 190].forEach((value, i) => put(i, 0, value));
  const recording = decodeRecording({ hed, per });
  const channel = recording.channel('V1'), field = channel.fields[0];
  const result = scan(recording, field, { first: 1, last: 4 }, 207, 'below');
  const episodes = groupEpisodes(result.records, recording.header.periodSeconds);
  assert.deepEqual([...episodes], [
    [1, { first: 1, last: 1, start: 5_000, end: 10_000 }],
    [3, { first: 3, last: 4, start: 15_000, end: 25_000 }]
  ]);
  const { eventWindow, filterAnalysis, curves } = require('../src/assisted-overview.js');
  const focus = eventWindow(recording.header, 4, episodes.get(3));
  assert.deepEqual(focus.bands, [[3, 5]]);
  assert.equal(focus.cursor, 4);
  assert.equal(focus.endOfCoverage, '2031-04-08T23:59:25.000');
  const analysis = { ...result, episodes, channel, field, direction: 'below', threshold: 207 };
  assert.deepEqual(filterAnalysis(analysis, new Set([4])).records, [1, 3, 4]);
  const filtered = filterAnalysis(analysis, new Set([3, 4]));
  assert.deepEqual(filtered.records, [1]);
  assert.deepEqual(filtered.hits, [true, false, false, false]);
  assert.deepEqual([...filtered.excluded], [3, 4]);
  const [curve] = curves(recording, filtered, [{ channel, field, color: '#000' }]);
  assert.deepEqual(curve.values, [202, null, null, null]);
  const { eventRows } = require('../src/export.js');
  const rows = eventRows(recording, analysis, filtered.excluded);
  assert.deepEqual(rows.slice(2).map(row => row.slice(-5)), [
    ['Sì', 4, '2031-04-08T23:59:15', '2031-04-08T23:59:25.000', 10],
    ['Sì', 4, '2031-04-08T23:59:15', '2031-04-08T23:59:25.000', 10]
  ]);
  const chart = { image: true };
  const phaseImage = { histogram: true };
  const charts = [];
  analysis.summaries = [{ title: 'Tensioni · Media (Avg)', rows: [
    { phase: 'L1', channel, lower: 207, upper: null, evaluated: 3, excluded: 1, percent: 0 },
    { phase: 'L2', channel: recording.channel('V2'), lower: 207, upper: null, evaluated: 0, excluded: 4, percent: null }
  ] }];
  const pages = Array.from(reportPages(recording, analysis, [3], String, (record, id, event) => {
    charts.push([record, id, event.last]);
    return chart;
  }, () => phaseImage));
  assert.deepEqual(charts, [[3, 3, 4]]);
  assert.equal(pages[0].image, phaseImage);
  assert.equal(pages[0].lines[0].text, 'Riepilogo per fase · Assistita');
  assert.deepEqual(pages[0].lines.slice(-13, -1).map(line => line.text),
    ['L1', 'V1', '>= 207 V', '3', '1', '0%', 'L2', 'V2', '>= 207 V', '0', '4', '—']);
  assert.equal(pages[1], chart);
  const titles = pages.slice(2).map(lines => lines[0].text);
  assert.ok(titles.includes('Episodio dal record 4 · Record 4'));
  assert.ok(titles.includes('Episodio dal record 4 · Record 5'));
  assert.ok(titles.every(title => title.startsWith('Episodio dal record 4')));
  const noEpisodes = Array.from(reportPages(recording, analysis, [], String, () => {
    assert.fail('Gli episodi esclusi non producono pagine di dettaglio');
  }, () => phaseImage));
  assert.deepEqual(noEpisodes, [pages[0]]);
});

test('il riepilogo usa solo le curve richieste nella finestra di analisi', () => {
  const { curves } = require('../src/assisted-overview.js');
  const { hed, per, put } = fixture(4);
  put(1, 24, 42);
  put(2, 24, -1);
  const rec = decodeRecording({ hed, per });
  const channel = rec.channel('I1');
  const series = curves(rec, { first: 1, last: 2 }, [{ channel, field: channel.fields[0], color: '#000' }]);
  assert.deepEqual(series.map(entry => entry.channel.code), ['I1']);
  assert.deepEqual(series[0].values, [42, null]);
});

test('tutti i record rilevati sono inclusi per default e Ignora toglie fasce e campioni senza cambiare la griglia', () => {
  const { curves, filterAnalysis } = require('../src/assisted-overview.js');
  const { hed, per, put } = fixture(5);
  [220, 212, 214, 218, 215].forEach((value, i) => put(i, 2, value));
  const rec = decodeRecording({ hed, per });
  const channel = rec.channel('V1'), field = channel.fields[2];
  const scanResult = scan(rec, field, { first: 1, last: 4 }, 216, 'below');
  assert.deepEqual(filterAnalysis(scanResult, new Set()).records, [1, 2, 4]);
  const filtered = filterAnalysis(scanResult, new Set([2, 3]));
  assert.deepEqual([...filtered.excluded], [2]);
  assert.deepEqual(filtered.records, [1, 4]);
  assert.deepEqual(filtered.hits, [true, false, false, true]);
  assert.equal(filtered.first, 1);
  assert.equal(filtered.last, 4);
  const [series] = curves(rec, filtered, [{ channel, field, color: '#000' }]);
  assert.deepEqual(series.values, [212, null, 218, 215]);
  assert.deepEqual(scanResult.records, [1, 2, 4]);
});

test('CSV e XLSX esportano tutti gli eventi della finestra con la regola e il flag Ignora', async () => {
  const { eventRows, tableCSV } = require('../src/export.js');
  const { eventsWorkbook } = require('../src/xlsx.js');
  const { hed, per, put } = fixture(5);
  [200, 212, -1, 214, 216].forEach((value, i) => put(i, 2, value));
  const rec = decodeRecording({ hed, per });
  const channel = rec.channel('V1'), field = channel.fields[2];
  const threshold = 215.5, direction = 'below';
  const analysis = { ...scan(rec, field, { first: 1, last: 4 }, threshold, direction), channel, field,
    threshold, direction };
  const rows = eventRows(rec, analysis, new Set([1]));
  assert.deepEqual(rows.slice(1), [
    [2, rec.timestamp(1), 5, 'Tensioni', 'V1', 'Min', 'Sotto', 215.5, 212, 'V', 'Sì'],
    [4, rec.timestamp(3), 5, 'Tensioni', 'V1', 'Min', 'Sotto', 215.5, 214, 'V', 'No']
  ]);
  assert.match(tableCSV(rows), /^\ufeffRecord;[^\r]+\r\n2;[^\r]+;215,5;212;V;Sì\r\n4;[^\r]+;215,5;214;V;No$/);
  const blob = eventsWorkbook(rows);
  assert.equal(blob.type, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  const archive = Buffer.from(await blob.arrayBuffer());
  assert.equal(archive.readUInt32LE(0), 0x04034b50);
  assert.match(archive.toString(), /<c r="H2"><v>215\.5<\/v><\/c>/);
  assert.match(archive.toString(), /<c r="K2" t="inlineStr"><is><t>Sì<\/t>/);
});

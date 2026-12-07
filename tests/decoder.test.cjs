const { test } = require('node:test');
const assert = require('node:assert/strict');
const model = require('../src/channels.js');
const decoder = require('../src/decoder.js');
const exporter = require('../src/export.js');
const { fixture } = require('./fixtures.cjs');
const open = f => decoder.decodeRecording(f);

test('profilo generato: 77 triple, 306 singoli e due ausiliari, senza sovrapposizioni', () => {
  assert.equal(model.channels.length, 385); assert.equal(model.fieldCount, 539); assert.equal(model.stride, 1617);
  assert.equal(model.channels.filter(c => c.fields.length === 3).length, 77);
  assert.deepEqual(model.fields.map(field => field.index), Array.from({ length: 539 }, (_, i) => i));
  assert.equal(new Set(model.fields.map(field => field.code)).size, 539);
  const positions = { In_Avg: 21, I1_Avg: 24, 'Pt+_Avg': 33, u2_Avg: 225, thdV1_Avg: 231,
    har01V1_Avg: 233, thdI3_Avg: 486, har49I3_Avg: 536, V_bat: 537, I_bat: 538 };
  for (const [code, index] of Object.entries(positions)) assert.equal(model.fields[index].code, code);
});

test('mantissa ed esponente signed; nessun taglio arbitrario a ±12', () => {
  const f = fixture(1); f.put(0, 237, -1122, -2); f.put(0, 538, 1, 13);
  const r = open(f);
  assert.equal(r.fieldSample(0, 237).value, -11.22);
  assert.equal(r.fieldSample(0, 538).value, 1e13);
  assert.equal(r.samples(0, 'V1')[0].value, 123.4);
});

test('FFFF00 è segnalato senza cancellare -1, FFFF con altro esponente è conservato', () => {
  const r = open(fixture());
  assert.equal(r.samples(0, 'V_bat')[0].value, -1);
  assert.equal(r.samples(0, 'V_bat')[0].status, 'marcatore_candidato_FFFF00');
  assert.equal(decoder.usable(r.samples(0, 'V_bat')[0]), false);
  assert.equal(decoder.usable(r.samples(0, 'V_bat')[0], true), true);
  assert.equal(r.samples(0, 'I_bat')[0].value, -.1);
  assert.equal(r.samples(0, 'I_bat')[0].status, 'decodificato_non_certificato');
});

test('timestamp senza fuso, rollover civile, ultimo record distinto dalla fine esclusiva', () => {
  const f = fixture(13), r = open(f);
  assert.equal(r.header.start, '2031-04-08T23:59:00');
  assert.equal(r.timestamp(12), '2031-04-09T00:00:00');
  assert.equal(r.header.endExclusive, '2031-04-09T00:00:05');
  assert.equal(r.header.timezone, null);
  assert.throws(() => r.timestamp(13), RangeError);
  assert.throws(() => r.fieldSample(0, 539), RangeError);
});

test('rifiuta date impossibili, modello e DataType sconosciuti, periodo o conteggio nulli', () => {
  for (const [offset, value] of [[0, 17], [13, 0], [57, 13], [58, 32], [59, 24], [60, 60], [76, 0], [82, 0]]) {
    const f = fixture(); f.hed[offset] = value;
    assert.throws(() => open(f));
  }
  const f = fixture(); assert.throws(() => decoder.parseHeader(f.hed.slice(0, 194)), /Intestazione/);
});

test('rifiuta altre maschere e sistemi senza assegnare canali plausibili', () => {
  const f = fixture(); f.hed[110] ^= 1;
  assert.throws(() => open(f), /Configurazione non ancora validata/);
  const g = fixture(); g.hed[50] = 0x23;
  assert.throws(() => open(g), /Configurazione non ancora validata/);
});

test('conteggio HED e lunghezza PER devono coincidere, coda FF obbligatoria', () => {
  const f = fixture(); f.hed[82] = 3;
  assert.throws(() => open(f), /PER non coerente/);
  const g = fixture(); g.per[g.per.length - 1] = 0;
  assert.throws(() => open(g), /PER non coerente/);
  const h = fixture(); h.per = h.per.slice(0, -1);
  assert.throws(() => open(h), /PER non coerente/);
});

test('rileva estremi incoerenti senza riordinarli o respingere la registrazione', () => {
  const f = fixture(); f.put(0, 18, 4998, -2); f.put(0, 19, 4999, -2); f.put(0, 20, 4999, -2);
  const r = open(f); assert.equal(r.quality('freq').orderViolations, 1);
  assert.equal(r.samples(0, 'freq')[2].value, 49.99);
  assert.equal(r.quality('har05V1').single, true);
});

test('controllo THD indipendente sul segno del coefficiente armonico', () => {
  const r = open(fixture(1));
  const fundamental = r.samples(0, 'har01V1')[0].value;
  const sum = Array.from({ length: 48 }, (_, i) => r.samples(0, 'har' + String(i + 2).padStart(2, '0') + 'V1')[0].value ** 2).reduce((a, b) => a + b, 0);
  assert.equal(100 * Math.sqrt(sum) / fundamental, r.samples(0, 'thdV1')[0].value);
});

test('ANO: conteggio e ordine separano residui; una variante ignota resta grezza', () => {
  const r = open(fixture()); assert.equal(r.ano.blocks.length, 2); assert.equal(r.ano.residualCount, 1);
  assert.equal(r.ano.blocks[0].timestamp, '2031-04-08T23:59:00.350');
  assert.equal(r.ano.blocks[1].timestamp, null);
  const f = fixture(); f.ano[2] = 9;
  assert.equal(open(f).ano.blocks[0].timestamp, null);
  f.ano = new Uint8Array(17).fill(10);
  assert.equal(open(f).ano.structured, false); assert.equal(open(f).ano.blocks.length, 2);
});

test('buffer con offset e ANO assente sono gestiti senza leggere byte esterni', () => {
  const f = fixture(1); const padded = new Uint8Array(f.per.length + 20); padded.set(f.per, 10);
  f.per = padded.subarray(10, -10); delete f.ano;
  assert.equal(open(f).ano, null); assert.equal(open(f).header.count, 1);
});

test('CSV del singolo canale: signed, tempo senza fuso, stato e nessun estremo fittizio', () => {
  const r = open(fixture(101)), csv = exporter.selectedCSV(r, 'har05V1');
  assert.ok(csv.startsWith('\ufeff')); assert.equal(csv.split('\r\n').length, 102);
  assert.match(csv, /2031-04-08T23:59:00;5;strutturale_non_certificata;har05V1;V;-10;/);
  assert.doesNotMatch(csv.split('\r\n')[0], /Max|Min/);
  const marker = exporter.selectedCSV(r, 'V_bat');
  assert.match(marker, /;-1;marcatore_candidato_FFFF00/);
  assert.doesNotMatch(csv, /SECRET01|SYNTHETIC_CLIENT_PRIVATE|Z;/);
});

test('CSV completo: esattamente 539 valori e stati, senza etichette min/max delle armoniche', () => {
  const csv = exporter.allCSV(open(fixture(2))), lines = csv.split('\r\n');
  assert.equal(lines.length, 3); assert.equal(lines[0].split(';').length, 4 + 539 * 2);
  assert.equal(lines[1].split(';').length, 4 + 539 * 2);
  assert.match(lines[0], /har05V1_Avg\[V\]/); assert.doesNotMatch(lines[0], /har05V1_Max/);
});

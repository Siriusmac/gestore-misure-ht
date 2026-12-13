const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const decoder = require('../src/decoder.js');
const exporter = require('../src/export.js');
const { fixture } = require('./fixtures.cjs');
const source = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');
function app() {
  const elements = new Map(), pdfLabels = [];
  const canvas = new Proxy({}, { get: () => () => {} });
  const pdfCanvas = new Proxy({ fillText: label => pdfLabels.push(label) }, {
    get: (target, key) => target[key] || canvas[key]
  });
  function element(tag = '') {
    let value = '', text = '', files = [];
    return { tag, hidden: true, checked: false, children: [], clientWidth: 1000, style: {},
      focus() {}, setAttribute() {}, cloneNode() { return element(tag); },
      get value() { return tag === 'select' && !this.children.some(child => child.value === value) ? this.children[0]?.value || '' : value; },
      set value(v) { value = String(v); if (tag.startsWith('file-') && !value) files = []; },
      get files() { return files; }, set files(v) { files = v; }, get textContent() { return text; }, set textContent(v) { text = String(v); },
      append(x) { this.children.push(x); }, replaceChildren(...children) { this.children = children; value = ''; },
      click() {}, remove() {}, getContext() { return this.width === 2240 ? pdfCanvas : canvas; } };
  }
  const get = id => { if (!elements.has(id)) elements.set(id, element(['family', 'channel'].includes(id) ? 'select' : id)); return elements.get(id); };
  let exported, filename;
  const body = element('body');
  body.append = anchor => { filename = anchor.download; };
  const context = vm.createContext({ document: { getElementById: get, createElement: element, body },
    window: { addEventListener() {}, devicePixelRatio: 1, getComputedStyle: () => ({ color: 'black' }) }, getComputedStyle: () => ({ color: 'black' }),
    HTDecoder: decoder, HTExport: exporter, HTComparison: require('../src/comparison.js'), HTAssisted: require('../src/assisted.js'),
    HTPdf: { landscape: () => new Blob([], { type: 'application/pdf' }) }, Blob, TextEncoder, setTimeout() {},
    URL: { createObjectURL(blob) { exported = blob; return 'blob:synthetic'; }, revokeObjectURL() {} } });
  vm.runInContext(source, context);
  return { get, pdfLabels, exported: () => exported, filename: () => filename, async load(files) {
    for (const ext of ['hed', 'per', 'ano']) get('file-' + ext).files =
      files.filter(file => file.name.toLowerCase().endsWith('.' + ext));
    await get('file-per').onchange();
  } };
}

test('UI importa, espone i riferimenti temporali e non mostra identificativi HED', async () => {
  const a = app(); await a.load(fixture(101).files);
  assert.equal(a.get('data').hidden, false); assert.equal(a.get('channel').children.length, 385);
  assert.match(a.get('meta').textContent, /Periodo di integrazione letto nell’HED: 5 s/);
  assert.match(a.get('meta').textContent, /2031-04-08 23:59:00/);
  assert.doesNotMatch(a.get('meta').textContent, /SECRET01|SYNTHETIC_CLIENT_PRIVATE/);
});

test('dopo ogni import la scelta della modalità è esplicita e i pannelli sono esclusivi', async () => {
  const a = app(); await a.load(fixture().files);
  assert.equal(a.get('manual-mode').hidden, true);
  assert.equal(a.get('assisted-mode').hidden, true);
  a.get('mode-manual').onclick();
  assert.equal(a.get('manual-mode').hidden, false);
  assert.equal(a.get('assisted-mode').hidden, true);
  a.get('mode-assisted').onclick();
  assert.equal(a.get('manual-mode').hidden, true);
  assert.equal(a.get('assisted-mode').hidden, false);
  await a.load(fixture(3, 'second').files);
  assert.equal(a.get('manual-mode').hidden, true);
  assert.equal(a.get('assisted-mode').hidden, true);
});

test('UI espone il periodo prima di scegliere la famiglia e conserva il segno nel CSV', async () => {
  const a = app(); await a.load(fixture().files);
  assert.equal(a.get('compare-window').hidden, false);
  a.get('family').value = 'Armoniche e DC'; a.get('family').onchange();
  assert.equal(a.get('compare-window').hidden, false);
  assert.equal(a.get('channel').children.length, 300);
  a.get('channel').value = 'har05V1';
  a.get('csv').onclick();
  assert.match(await a.exported().text(), /;-10;decodificato_non_certificato/);
});

test('CSV del periodo conserva il marcatore e il suo valore anche senza il box di dettaglio', async () => {
  const a = app(); await a.load(fixture().files);
  a.get('channel').value = 'V_bat';
  a.get('csv').onclick();
  assert.match(await a.exported().text(), /;-1;marcatore_candidato_FFFF00/);
});

test('i nomi dei file esportati usano il cliente corrente e ripiegano sul nome della registrazione', async () => {
  const a = app();
  a.get('client-name').value = '  Società / Esempio  ';
  await a.load(fixture(2, 'sintetico').files);
  a.get('csv').onclick();
  assert.equal(a.filename(), 'Società _ Esempio_periodo_selezionato.csv');
  a.get('client-name').value = '   ';
  a.get('all').onclick();
  assert.equal(a.filename(), 'sintetico_completo.csv');
});

test('i due CSV distinguono il periodo dal rilievo intero e segnalano un filtro senza famiglie', async () => {
  const a = app();
  await a.load(fixture(4).files);
  a.get('compare-first').value = '2031-04-08T23:59:05';
  a.get('compare-last').value = '2031-04-08T23:59:10';
  a.get('csv').onclick();
  const period = (await a.exported().text()).split('\r\n');
  assert.deepEqual(period.slice(1).map(row => row.split(';')[0]), ['2', '3']);
  assert.match(period[0], /V_bat_stato/);
  a.get('all').onclick();
  assert.equal((await a.exported().text()).split('\r\n').length, 5);
  const before = a.exported();
  a.get('csv-selected-families').checked = true;
  a.get('all').onclick();
  assert.equal(a.exported(), before);
  assert.match(a.get('csv-status').textContent, /Aggiungi almeno una famiglia/);
});

test('UI esporta PDF con scale e intervalli indipendenti dalla vista corrente', async () => {
  const a = app(), f = fixture(4);
  for (let record = 0; record < 4; record++) f.put(record, 0, 100 + record * 10);
  await a.load(f.files);
  a.get('family').value = 'Tensioni';
  a.get('family').onchange();
  a.get('channel').value = 'V1';
  a.get('compare-add').onclick();
  a.get('compare-last').value = '2031-04-08T23:59:05';
  a.get('compare-window').onsubmit({ preventDefault() {} });
  const cursor = a.get('compare-time').textContent;
  a.get('compare-first').value = '2031-04-08T23:59:10';
  a.get('compare-last').value = '2031-04-08T23:59:15';
  a.get('pdf').onclick();
  assert.equal(a.filename(), 'synthetic_periodo_selezionato.pdf');
  const selected = a.pdfLabels.splice(0);
  assert.match(selected[1], /23:59:10 – 2031-04-08 23:59:15/);
  assert.ok(selected.includes('120') && selected.includes('130'));
  assert.ok(!selected.includes('100'));
  a.get('pdf-all').onclick();
  assert.equal(a.filename(), 'synthetic_completo.pdf');
  const full = a.pdfLabels.splice(0);
  assert.match(full[1], /23:59:00 – 2031-04-08 23:59:15/);
  assert.ok(full.includes('100') && full.includes('130'));
  assert.equal(a.get('compare-time').textContent, cursor);
  assert.equal(a.get('compare-first').value, '2031-04-08T23:59:10');
});

test('UI errori: input incompleto, nomi diversi e PER invalido azzerano i dati', async () => {
  const f = fixture();
  for (const files of [[], [f.files[0]], [fixture(2, 'a').files[0], fixture(2, 'b').files[1]],
    [f.files[0], f.file('PER', f.per.slice(0, -1))]]) {
    const a = app(); await a.load(f.files); await a.load(files);
    assert.equal(a.get('data').hidden, true); assert.equal(a.get('compare-window').hidden, true);
    assert.equal(a.get('compare-series').children.length, 0); assert.equal(a.get('meta').textContent, '');
    assert.doesNotMatch(a.get('status').textContent, /File aperti/);
  }
});

test('i tre campi rifiutano il file con estensione errata prima di leggerlo', async () => {
  const a = app(), f = fixture();
  for (const ext of ['per', 'hed', 'ano']) {
    await a.load(f.files);
    const input = a.get('file-' + ext);
    let read = false;
    input.files = [{ name: 'synthetic.csv', async arrayBuffer() { read = true; return f.per.buffer; } }];
    await input.onchange();
    assert.match(a.get('status').textContent, new RegExp('file \\.' + ext.toUpperCase()));
    assert.equal(input.files.length, 0);
    assert.equal(read, false);
    assert.equal(a.get('data').hidden, true);
  }
  await a.load(f.files);
  a.get('file-ano').files = [f.file('ANO', f.ano)];
  await a.get('file-ano').onchange();
  assert.equal(a.get('clear-ano').hidden, false);
  await a.get('clear-ano').onclick();
  assert.equal(a.get('file-ano').files.length, 0);
  assert.equal(a.get('data').hidden, false);
});

test('UI mantiene l’importazione recente anche se la precedente termina o fallisce tardi', async () => {
  for (const fail of [false, true]) {
    const a = app(), f = fixture(2, 'old'); let release, reject;
    f.files[0].arrayBuffer = () => new Promise((ok, no) => { release = ok; reject = no; });
    const old = a.load(f.files); await a.load(fixture(2, 'new').files);
    if (fail) reject(new Error('synthetic failure')); else release(f.hed.buffer);
    await old; assert.equal(a.get('data').hidden, false); assert.match(a.get('meta').textContent, /File: new/);
  }
});

test('HTML usa moduli locali separati, nessuna dipendenza remota o API di upload', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.match(html, /src="src\/decoder.js"/); assert.doesNotMatch(html, /<script>/);
  for (const file of ['index.html', ...fs.readdirSync(path.join(__dirname, '../src')).map(name => 'src/' + name)]) {
    let source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    if (file === 'src/xlsx.js') {
      // Gli URI nel file XLSX identificano gli spazi dei nomi XML.
      source = source.replaceAll(/http:\/\/schemas\.openxmlformats\.org\/(spreadsheetml\/2006\/main|officeDocument\/2006\/relationships|package\/2006\/)'/g, "'");
    }
    assert.doesNotMatch(source, /https?:\/\/|\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/);
  }
});

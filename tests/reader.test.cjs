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
  const elements = new Map(), canvas = new Proxy({}, { get: () => () => {} });
  function element(tag = '') {
    let value = '', text = '';
    return { tag, hidden: true, checked: false, children: [], clientWidth: 1000,
      get value() { return tag === 'select' && !this.children.some(child => child.value === value) ? this.children[0]?.value || '' : value; },
      set value(v) { value = String(v); }, get textContent() { return text; }, set textContent(v) { text = String(v); },
      append(x) { this.children.push(x); }, replaceChildren(...children) { this.children = children; value = ''; },
      click() {}, remove() {}, getContext() { return canvas; } };
  }
  const get = id => { if (!elements.has(id)) elements.set(id, element(['family', 'channel'].includes(id) ? 'select' : id)); return elements.get(id); };
  let exported;
  const context = vm.createContext({ document: { getElementById: get, createElement: element, body: element('body') },
    window: { addEventListener() {}, devicePixelRatio: 1 }, getComputedStyle: () => ({ color: 'black' }),
    HTDecoder: decoder, HTExport: exporter, HTComparison: require('../src/comparison.js'), Blob, setTimeout() {},
    URL: { createObjectURL(blob) { exported = blob; return 'blob:synthetic'; }, revokeObjectURL() {} } });
  vm.runInContext(source, context);
  return { get, exported: () => exported, async load(files) { get('files').files = files; await get('files').onchange(); } };
}

test('UI importa, espone i riferimenti temporali e non mostra identificativi HED', async () => {
  const a = app(); await a.load(fixture(101).files);
  assert.equal(a.get('data').hidden, false); assert.equal(a.get('channel').children.length, 385);
  assert.equal(a.get('rows').children.length, 100);
  assert.match(a.get('meta').textContent, /Periodo di integrazione letto nell’HED: 5 s/);
  assert.match(a.get('meta').textContent, /2031-04-08 23:59:00/);
  assert.doesNotMatch(a.get('meta').textContent, /SECRET01|SYNTHETIC_CLIENT_PRIVATE/);
});

test('UI distingue canali singoli da triple, filtra famiglie e preserva il segno', async () => {
  const a = app(); await a.load(fixture().files);
  a.get('family').value = 'Armoniche e DC'; a.get('family').onchange();
  assert.equal(a.get('channel').children.length, 300);
  a.get('channel').value = 'har05V1'; a.get('channel').onchange();
  assert.equal(a.get('columns').children[0].children.length, 3);
  assert.equal(a.get('rows').children[0].children[2].textContent, '-10');
  assert.match(a.get('channel-info').textContent, /con segno conservato/);
});

test('UI segnala candidato, esclude da statistiche e consente ispezione senza perdere valore', async () => {
  const a = app(); await a.load(fixture().files);
  a.get('channel').value = 'V_bat'; a.get('channel').onchange();
  assert.match(a.get('stats').textContent, /Nessun valore incluso/);
  assert.match(a.get('rows').children[0].children[2].textContent, /-1 · marcatore candidato/);
  a.get('candidates').checked = true; a.get('candidates').onchange();
  assert.match(a.get('stats').textContent, /Media dei valori singoli: -1/);
  a.get('csv').onclick(); assert.match(await a.exported().text(), /;-1;marcatore_candidato_FFFF00/);
});

test('UI segnala residui ANO e degrada a grezzo per varianti ignote', async () => {
  const a = app(), f = fixture(); await a.load([...f.files, f.file('ANO', f.ano)]);
  assert.equal(a.get('anomaly').hidden, false); assert.match(a.get('ano-summary').textContent, /Aggiuntivi non attribuiti: 1/);
  assert.equal(a.get('ano-rows').children[1].children[2].textContent, 'Non attribuito');
  await a.load([...f.files, f.file('ANO', new Uint8Array(17).fill(10))]);
  assert.equal(a.get('data').hidden, false); assert.match(a.get('ano-warning').textContent, /Variante ANO non validata/);
});

test('UI errori: input incompleto, nomi diversi, duplicati e PER invalido azzerano i dati', async () => {
  const f = fixture();
  for (const files of [[], [f.files[0]], [fixture(2, 'a').files[0], fixture(2, 'b').files[1]],
    [...f.files, f.files[0]], [f.files[0], f.file('PER', f.per.slice(0, -1))]]) {
    const a = app(); await a.load(f.files); await a.load(files);
    assert.equal(a.get('data').hidden, true); assert.equal(a.get('anomaly').hidden, true);
    assert.equal(a.get('rows').children.length, 0); assert.equal(a.get('meta').textContent, '');
    assert.doesNotMatch(a.get('status').textContent, /File aperti/);
  }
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
    assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), /https?:\/\/|\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/);
  }
});

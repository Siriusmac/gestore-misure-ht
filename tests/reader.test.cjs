const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

// Dati interamente sintetici; nessuna fixture derivata da registrazioni reali.
function fixture(name = 'synthetic', records = 2) {
  const hed = new Uint8Array(195);
  hed.set(new TextEncoder().encode('PQA820'), 13);
  const per = new Uint8Array(records * 1617 + 40);
  const view = new DataView(per.buffer);
  for (let r = 0; r < records; r++) {
    for (let g = 0; g < 179; g++) {
      [1234, 1250, 1200].forEach((m, k) => {
        const o = r * 1617 + g * 9 + k * 3;
        view.setUint16(o, m, false);
        view.setInt8(o + 2, -1);
      });
    }
  }
  per.fill(255, records * 1617);
  const file = (extension, bytes) => ({ name: `${name}.${extension}`, arrayBuffer: async () => bytes.slice().buffer });
  return { hed, per, files: [file('HED', hed), file('PER', per)], file };
}

function app() {
  const elements = new Map();
  const canvas = new Proxy({}, { get: () => () => {} });
  function element() {
    return { hidden: true, checked: false, value: '', textContent: '', children: [], clientWidth: 1000,
      append(x) { this.children.push(x); }, replaceChildren() { this.children = []; }, click() {},
      getContext() { return canvas; } };
  }
  const get = id => { if (!elements.has(id)) elements.set(id, element()); return elements.get(id); };
  let exported;
  const context = vm.createContext({ document: { getElementById: get, createElement: element },
    window: { addEventListener() {} }, devicePixelRatio: 1,
    getComputedStyle: () => ({ color: 'black' }), TextDecoder, Blob, DataView,
    URL: { createObjectURL(blob) { exported = blob; return 'blob:synthetic'; }, revokeObjectURL() {} },
    setTimeout() {} });
  vm.runInContext(script, context);
  return { get, context, exported: () => exported,
    async load(files) { get('files').files = files; await get('files').onchange(); } };
}

test('importa HED/PER sintetici e ANO facoltativo, preservando la scala', async () => {
  const a = app(), f = fixture();
  await a.load(f.files);
  assert.equal(a.get('data').hidden, false);
  assert.equal(a.get('anomaly').hidden, true);
  assert.equal(a.get('channel').children.length, 7);
  assert.equal(a.get('rows').children[0].children[1].textContent, '123,4'.replace(',', '.'));
  assert.match(a.get('meta').textContent, /Record PER: 2/);
});

test('richiede HED e PER e rifiuta nomi differenti o estensioni duplicate', async () => {
  for (const files of [[fixture().files[0]], [fixture('a').files[0], fixture('b').files[1]],
    [fixture().files[0], fixture().files[0], fixture().files[1]]]) {
    const a = app(); await a.load(files);
    assert.equal(a.get('data').hidden, true);
    assert.doesNotMatch(a.get('status').textContent, /superati/);
  }
});

test('rifiuta HED con modello o dimensione incompatibili', async () => {
  for (const bytes of [new Uint8Array(195), new Uint8Array(12)]) {
    const a = app(), f = fixture();
    await a.load([f.file('HED', bytes), f.files[1]]);
    assert.match(a.get('status').textContent, /Intestazione non compatibile/);
  }
});

test('rifiuta PER troncato, vuoto o con coda diversa', async () => {
  const f = fixture(); const broken = f.per.slice(); broken[broken.length - 1] = 0;
  for (const bytes of [f.per.slice(0, -1), new Uint8Array(40), broken]) {
    const a = app(); await a.load([f.files[0], f.file('PER', bytes)]);
    assert.match(a.get('status').textContent, /Struttura PER diversa/);
  }
});

test('controllo di plausibilità del primo gruppo', async () => {
  const a = app(), f = fixture();
  const v = new DataView(f.per.buffer);
  for (let r = 0; r < 2; r++) v.setUint16(r * 1617 + 3, 1, false);
  await a.load([f.files[0], f.file('PER', f.per)]);
  assert.match(a.get('status').textContent, /Controllo strutturale non superato/);
});

test('mostra 179 gruppi su richiesta e limita la tabella a 100 record', async () => {
  const a = app(); await a.load(fixture('synthetic', 101).files);
  a.get('raw').checked = true; a.get('raw').onchange();
  assert.equal(a.get('channel').children.length, 179);
  a.get('channel').value = '178'; a.get('channel').onchange();
  assert.equal(a.get('rows').children.length, 100);
  a.get('raw').checked = false; a.get('raw').onchange();
  assert.equal(a.get('channel').value, 6);
});

test('CSV include tutti i record, intestazioni e virgola decimale', async () => {
  const a = app(); await a.load(fixture('synthetic', 101).files);
  a.get('csv').onclick();
  const bytes = new Uint8Array(await a.exported().arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 3)], [239, 187, 191]);
  const csv = await a.exported().text();
  assert.match(csv, /record;G1_centrale;G1_massimo_presunto;G1_minimo_presunto/);
  assert.match(csv, /1;123,4;125;120/);
  assert.equal(csv.split('\r\n').length, 102);
  a.get('all').onclick();
  const all = await a.exported().text();
  assert.equal(all.split('\r\n')[0].split(';').length, 538);
  assert.match(all, /G179_minimo_presunto/);
});

test('documenta le euristiche null senza trasformarle in zeri CSV', async () => {
  const a = app(), f = fixture();
  const v = new DataView(f.per.buffer);
  v.setUint16(9, 65535, false); v.setInt8(20, 13);
  await a.load([f.files[0], f.file('PER', f.per)]);
  assert.equal(vm.runInContext('val(0,1,0)', a.context), null);
  assert.equal(vm.runInContext('val(0,2,0)', a.context), null);
  a.get('all').onclick();
  assert.match((await a.exported().text()).split('\r\n')[1], /^1;123,4;125;120;;125;120;;/);
});

test('ANO è esadecimale grezzo e può avere un blocco parziale', async () => {
  const a = app(), f = fixture();
  await a.load([...f.files, f.file('ANO', new Uint8Array(17).fill(10))]);
  assert.equal(a.get('anomaly').hidden, false);
  assert.match(a.get('ano').textContent, /002  0a$/);
  await a.load([]);
  assert.equal(a.get('data').hidden, true);
  assert.equal(a.get('anomaly').hidden, true);
});

test('una lettura vecchia non sovrascrive una nuova selezione', async () => {
  const a = app(), f = fixture('old'); let release;
  f.files[0].arrayBuffer = () => new Promise(resolve => { release = resolve; });
  const previous = a.load(f.files);
  await a.load(fixture('new').files);
  release(f.hed.buffer); await previous;
  assert.match(a.get('meta').textContent, /File: new/);
});

test('errore tardivo di una lettura vecchia non annulla la nuova selezione', async () => {
  const a = app(), f = fixture('old'); let reject;
  f.files[0].arrayBuffer = () => new Promise((_, no) => { reject = no; });
  const previous = a.load(f.files);
  await a.load(fixture('new').files);
  reject(new Error('synthetic failure')); await previous;
  assert.equal(a.get('data').hidden, false);
  assert.match(a.get('meta').textContent, /File: new/);
});

test('nessuna dipendenza remota o API di upload nel prototipo', () => {
  assert.doesNotMatch(html, /https?:\/\/|\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/);
});

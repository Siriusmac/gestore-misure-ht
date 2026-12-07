/* Decoder puro, senza DOM, rete o dipendenze da software Windows. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./channels.js'));
  else root.HTDecoder = factory(root.HTChannels);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (model) {
  'use strict';
  const { channels, fields, stride } = model;
  function bytes(input) {
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    throw new Error('Dati binari non validi.');
  }
  function ascii(data) { return Array.from(data, x => String.fromCharCode(x)).join('').replace(/[\0 ]+$/g, ''); }
  // UTC usato esclusivamente come coordinata aritmetica per un orario civile senza fuso.
  function civilTime(ms) {
    const date = new Date(ms);
    if (!Number.isFinite(date.getTime())) throw new Error('Intervallo temporale non rappresentabile.');
    return date.toISOString().slice(0, 19);
  }
  function parseHeader(input) {
    const data = bytes(input), view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    if (data.length !== 195 || data[0] !== 0x2f || ascii(data.slice(13, 21)) !== 'PQA820') {
      throw new Error('Intestazione non supportata: richiesti PQA820, DataType 0x2F e 195 byte.');
    }
    if (data[50] !== 0x22 || !model.profileMask.every((value, i) => value === data[110 + i])) {
      throw new Error('Configurazione non ancora validata: supportato il profilo trifase completo esaminato. Nessuna mappatura applicata.');
    }
    const year = data[56] + (data[56] < 80 ? 2000 : 1900);
    const parts = [year, data[57], data[58], data[59], data[60]];
    const startCivilMs = Date.UTC(year, parts[1] - 1, parts[2], parts[3], parts[4]);
    const date = new Date(startCivilMs);
    if ([date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), date.getUTCHours(), date.getUTCMinutes()]
      .some((value, i) => value !== parts[i])) throw new Error('Data iniziale HED non valida.');
    const periodSeconds = view.getUint16(75, false), count = view.getUint32(79, false);
    if (!periodSeconds || !count) throw new Error('Periodo di integrazione o conteggio record nullo.');
    const endCivilMs = startCivilMs + count * periodSeconds * 1000;
    return Object.freeze({ model: 'PQA820', dataType: data[0], orderNumber: view.getUint16(1, false),
      system: data[50] & 15, frequencyHz: data[51], periodSeconds, count, startCivilMs,
      start: civilTime(startCivilMs), last: civilTime(endCivilMs - periodSeconds * 1000),
      endExclusive: civilTime(endCivilMs), durationSeconds: count * periodSeconds,
      declaredAnomalies: view.getUint32(140, false), timezone: null });
  }
  function decodeNumber(view, offset) {
    const mantissa = view.getInt16(offset, false), exponent = view.getInt8(offset + 2);
    return Object.freeze({ value: mantissa * 10 ** exponent, mantissa, exponent,
      status: mantissa === -1 && exponent === 0 ? 'marcatore_candidato_FFFF00' : 'decodificato_non_certificato' });
  }
  function usable(sample, includeCandidates = false) {
    return Number.isFinite(sample.value) && (includeCandidates || sample.status !== 'marcatore_candidato_FFFF00');
  }
  function parseAno(input, header) {
    if (input == null) return null;
    const data = bytes(input), blocks = [];
    const structured = data.length > 0 && data.length % 16 === 0 && data.every((value, i) => i % 16 !== 0 || (value & 128));
    const warnings = [];
    if (!structured) warnings.push('Variante ANO non validata: disponibile soltanto la vista grezza.');
    if (structured && data.length / 16 < header.declaredAnomalies) warnings.push('ANO più corto del conteggio dichiarato nell’HED.');
    for (let i = 0; i < Math.ceil(data.length / 16); i++) {
      const raw = data.slice(i * 16, (i + 1) * 16);
      const block = { index: i + 1, rawHex: Array.from(raw, x => x.toString(16).padStart(2, '0')).join(' '),
        declared: structured && i < header.declaredAnomalies, timestamp: null, orderNumber: null, matchesOrder: false };
      if (structured) {
        const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
        block.orderNumber = view.getUint16(1, false);
        block.matchesOrder = block.orderNumber === header.orderNumber;
        if (block.declared && block.matchesOrder && header.frequencyHz === 50) {
          // Il periodo ANO è di mezzo ciclo: 10 ms a 50 Hz. Non confonderlo con il passo PER.
          block.timestamp = new Date(header.startCivilMs + view.getUint32(3, false) * 10).toISOString().slice(0, -1);
        }
      }
      blocks.push(Object.freeze(block));
    }
    const residualCount = structured ? Math.max(0, blocks.length - header.declaredAnomalies) : 0;
    if (residualCount) warnings.push(residualCount + ' blocchi aggiuntivi non attribuiti alla registrazione.');
    if (blocks.some(block => block.declared && !block.matchesOrder)) warnings.push('Numero d’ordine diverso dall’HED in blocchi dichiarati: nessun timestamp attribuito a tali blocchi.');
    return Object.freeze({ structured, blocks: Object.freeze(blocks), residualCount, warnings: Object.freeze(warnings) });
  }
  function decodeRecording({ hed, per, ano = null }) {
    const header = parseHeader(hed), data = bytes(per);
    const expected = header.count * stride + 40;
    if (data.length !== expected || !data.slice(-40).every(x => x === 255)) {
      throw new Error('PER non coerente con conteggio HED, 539 valori per record e coda FF.');
    }
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const channelMap = new Map(channels.map(channel => [channel.code, channel]));
    function fieldSample(record, fieldIndex) {
      if (!Number.isInteger(record) || record < 0 || record >= header.count || !Number.isInteger(fieldIndex) || fieldIndex < 0 || fieldIndex >= fields.length) {
        throw new RangeError('Indice di record o campo fuori intervallo.');
      }
      return decodeNumber(view, record * stride + fieldIndex * 3);
    }
    function timestamp(record) {
      if (!Number.isInteger(record) || record < 0 || record >= header.count) throw new RangeError('Record fuori intervallo.');
      return civilTime(header.startCivilMs + record * header.periodSeconds * 1000);
    }
    function channel(code) {
      const found = channelMap.get(code);
      if (!found) throw new RangeError('Canale sconosciuto.');
      return found;
    }
    function samples(record, code) { return channel(code).fields.map(field => fieldSample(record, field.index)); }
    function quality(code) {
      const descriptor = channel(code);
      let orderViolations = 0, comparable = 0, candidates = 0;
      for (let record = 0; record < header.count; record++) {
        const values = samples(record, code);
        candidates += values.filter(sample => sample.status === 'marcatore_candidato_FFFF00').length;
        if (values.length === 3 && values.every(sample => usable(sample))) {
          comparable++;
          if (!(values[2].value <= values[0].value && values[0].value <= values[1].value)) orderViolations++;
        }
      }
      return { orderViolations, comparable, candidates, single: descriptor.fields.length === 1 };
    }
    return Object.freeze({ header, channels, fields, channel, fieldSample, timestamp, samples, quality,
      ano: parseAno(ano, header), stride });
  }
  return Object.freeze({ parseHeader, decodeNumber, decodeRecording, usable, civilTime });
});

/* Modello indipendente costruito dalle famiglie del formato osservate.
 * Nessuna tabella, risorsa o libreria TopView incorporata. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTChannels = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const channels = [];
  let index = 0;
  function add(code, label, family, unit, triple, note = '') {
    const fields = (triple ? ['Avg', 'Max', 'Min'] : ['Avg']).map(suffix => ({
      code: code === 'V_bat' || code === 'I_bat' ? code : code + '_' + suffix,
      index: index++, role: triple ? suffix : 'Value'
    }));
    const compared = !['u0', 'V_bat', 'I_bat'].includes(code);
    channels.push({ code, label, family, unit, fields,
      evidence: compared ? 'Valori coincidenti con il CSV TopView nel campione verificato.' :
        'Mappatura strutturale. Campo assente dal CSV TopView confrontato.',
      note: note || (unit ? 'Unità riportata nel CSV TopView del campione; accuratezza metrologica da validare.' : 'Unità, scala o convenzioni da validare.') });
  }
  ['V1', 'V2', 'V3'].forEach((code, i) => add(code, 'Tensione di fase L' + (i + 1), 'Tensioni', 'V', true));
  ['V12', 'V23', 'V31'].forEach(code => add(code, 'Tensione concatenata ' + code.slice(1), 'Tensioni', 'V', true));
  add('freq', 'Frequenza', 'Frequenza', 'Hz', true, 'Nel campione sono presenti eccezioni nell’ordine Avg/Max/Min.');
  add('In', 'Corrente di neutro · In', 'Correnti', 'A', true);
  ['I1', 'I2', 'I3'].forEach((code, i) => add(code, 'Corrente di fase L' + (i + 1), 'Correnti', 'A', true));
  // P, Q, S e fattori: mantenere i codici di polarità. Le unità P/Q/S provengono dal CSV del campione.
  for (const sign of ['+', '-']) {
    for (const base of ['Pt', 'P1', 'P2', 'P3']) add(base + sign, 'Potenza attiva · ' + base + sign, 'Potenze', 'W', true);
    for (const kind of ['i', 'c']) for (const phase of ['t', '1', '2', '3']) {
      const code = 'Q' + phase + kind + sign;
      add(code, 'Potenza reattiva · ' + code, 'Potenze', 'VAR', true);
    }
    for (const base of ['St', 'S1', 'S2', 'S3']) add(base + sign, 'Potenza apparente · ' + base + sign, 'Potenze', 'VA', true);
    for (const prefix of ['Pf', 'dpf']) for (const phase of ['t', '1', '2', '3']) for (const kind of ['i', 'c']) {
      const code = prefix + phase + kind + sign;
      add(code, (prefix === 'Pf' ? 'Fattore di potenza' : 'Fattore di spostamento') + ' · ' + code,
        'Fattori di potenza', null, true, 'Convenzioni di segno e scala da validare; possibili eccezioni nell’ordine degli estremi.');
    }
  }
  for (const code of ['u2', 'u0']) add(code, 'Squilibrio · ' + code, 'Squilibri', code === 'u2' ? '%' : null, true);
  for (const phase of ['V1', 'V2', 'V3', 'I1', 'I2', 'I3']) {
    add('thd' + phase, 'THD · ' + phase, 'THD', '%', false, 'Unità percentuale sostenuta dal confronto indipendente con le armoniche; differenze residue da spiegare.');
    add('dc' + phase, 'Componente DC · ' + phase, 'Armoniche e DC', phase[0] === 'V' ? 'V' : 'A', false);
    for (let harmonic = 1; harmonic <= 49; harmonic++) {
      const code = 'har' + String(harmonic).padStart(2, '0') + phase;
      add(code, 'Armonica ' + harmonic + ' · ' + phase, 'Armoniche e DC', phase[0] === 'V' ? 'V' : 'A', false,
        'Coefficiente con segno conservato. Significato del segno e calcolo interno dello strumento ancora da validare.');
    }
  }
  for (const code of ['V_bat', 'I_bat']) add(code, 'Campo ausiliario · ' + code, 'Ausiliari', null, false,
    'Etichetta osservata nei metadati; unità e significato operativo sconosciuti.');
  const requiredBits = [...Array(35).keys(), 36, 52,
    ...Array.from({ length: 51 }, (_, i) => 56 + i),
    ...Array.from({ length: 51 }, (_, i) => 112 + i), 166, 167];
  const profileMask = new Uint8Array(26);
  for (const bit of requiredBits) profileMask[bit >> 3] |= 1 << (bit & 7);
  const fields = channels.flatMap(channel => channel.fields.map(field => ({ ...field, channelCode: channel.code, unit: channel.unit })));
  for (const channel of channels) {
    channel.fields.forEach(Object.freeze);
    Object.freeze(channel.fields);
    Object.freeze(channel);
  }
  return Object.freeze({ channels: Object.freeze(channels), fields: Object.freeze(fields.map(Object.freeze)),
    fieldCount: index, stride: index * 3, profileMask: Object.freeze(Array.from(profileMask)) });
});

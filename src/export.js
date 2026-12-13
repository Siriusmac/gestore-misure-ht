(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTExport = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const formatNumber = value => Number(value.toPrecision(12)).toString().replace('.', ',');
  const cell = value => /[;"\r\n]/.test(String(value)) ? '"' + String(value).replace(/"/g, '""') + '"' : String(value);
  const line = values => values.map(cell).join(';');
  const contextHeaders = ['record', 'tempo_strumento_senza_fuso', 'periodo_integrazione_s', 'validazione'];
  const context = (recording, r) => [r + 1, recording.timestamp(r), recording.header.periodSeconds, 'strutturale_non_certificata'];
  function selectedCSV(recording, code) {
    const channel = recording.channel(code);
    const columns = channel.fields.flatMap(field => [field.role === 'Value' ? 'valore' : field.role, 'stato_' + field.role]);
    const out = [line([...contextHeaders, 'canale', 'unita', ...columns, 'ordine_estremi'])];
    for (let r = 0; r < recording.header.count; r++) {
      const samples = recording.samples(r, code);
      const comparable = samples.every(sample => sample.status !== 'marcatore_candidato_FFFF00');
      const order = samples.length === 1 ? 'non_applicabile' : !comparable ? 'non_confrontabile' :
        samples[2].value <= samples[0].value && samples[0].value <= samples[1].value ? 'coerente' : 'eccezione';
      out.push(line([...context(recording, r), code, channel.unit || 'non_validata',
        ...samples.flatMap(sample => [formatNumber(sample.value), sample.status]), order]));
    }
    return '\ufeff' + out.join('\r\n');
  }
  function allCSV(recording) {
    const out = [line([...contextHeaders, ...recording.fields.flatMap(field =>
      [field.code + '[' + (field.unit || 'unita_non_validata') + ']', field.code + '_stato'])])];
    for (let r = 0; r < recording.header.count; r++) {
      const values = [];
      for (const field of recording.fields) {
        const sample = recording.fieldSample(r, field.index);
        values.push(formatNumber(sample.value), sample.status);
      }
      out.push(line([...context(recording, r), ...values]));
    }
    return '\ufeff' + out.join('\r\n');
  }
  function eventRows(recording, analysis, ignoredRecords) {
    if (analysis.matches) {
      return [['Record', 'Data e ora strumento (senza fuso)', 'Periodo integrazione (s)', 'Criterio ANT',
        'Canale', 'Statistica', 'Direzione', 'Soglia', 'Valore', 'Unità e condizioni', 'Ignorato nel report'],
      ...analysis.records.flatMap(index => analysis.matches.get(index).map(reason => [
        index + 1, recording.timestamp(index), recording.header.periodSeconds, reason.label, reason.channel.code,
        reason.field.role, reason.direction === 'below' ? 'Sotto' : 'Sopra', reason.threshold, reason.value,
        [reason.channel.unit || 'adimensionale', reason.context].filter(Boolean).join(' · '),
        ignoredRecords.has(index) ? 'Sì' : 'No'
      ]))];
    }
    const { channel, field, direction, threshold, first, records, values } = analysis;
    const columns = ['Record', 'Data e ora strumento (senza fuso)', 'Periodo integrazione (s)', 'Famiglia',
      'Canale', 'Statistica', 'Direzione', 'Soglia', 'Valore', 'Unità', 'Ignorato nel report'];
    const rows = records.map(index => [
      index + 1, recording.timestamp(index), recording.header.periodSeconds, channel.family, channel.code, field.role,
      direction === 'below' ? 'Sotto' : 'Sopra', threshold, values[index - first], channel.unit || 'da validare',
      ignoredRecords.has(index) ? 'Sì' : 'No'
    ]);
    return [columns, ...rows];
  }
  function tableCSV(rows) {
    return '\ufeff' + rows.map(row => line(row.map(value =>
      typeof value === 'number' ? String(value).replace('.', ',') : value))).join('\r\n');
  }
  return Object.freeze({ selectedCSV, allCSV, eventRows, tableCSV });
});

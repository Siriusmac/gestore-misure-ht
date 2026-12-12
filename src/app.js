(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const decoder = HTDecoder;
  let recording = null, base = '', version = 0;
  const fmt = value => Number(value.toPrecision(10)).toString();
  const timeLabel = value => value.replace('T', ' ');
  const roleLabel = role => ({ Avg: 'Media (Avg)', Max: 'Massimo (Max)', Min: 'Minimo (Min)', Value: 'Valore' })[role];
  const comparison = HTComparison.create(document, window, () => $('channel').value, fmt);
  function reset() {
    comparison.setRecording(null);
    recording = null;
    for (const id of ['data', 'anomaly']) $(id).hidden = true;
    for (const id of ['meta', 'quality', 'stats', 'channel-info', 'ano-summary', 'ano-warning']) $(id).textContent = '';
    for (const id of ['rows', 'columns', 'ano-rows', 'channel']) $(id).replaceChildren();
  }
  function row(values, tag = 'td') {
    const tr = document.createElement('tr');
    for (const value of values) {
      const td = document.createElement(tag); td.textContent = value; tr.append(td);
    }
    return tr;
  }
  function options() {
    const previous = $('channel').value;
    $('channel').replaceChildren();
    for (const channel of recording.channels) {
      if ($('family').value && channel.family !== $('family').value) continue;
      const option = document.createElement('option'); option.value = channel.code;
      option.textContent = channel.label + (channel.unit ? ' (' + channel.unit + ')' : ' (unità da validare)');
      $('channel').append(option);
    }
    if (Array.from($('channel').children).some(option => option.value === previous)) $('channel').value = previous;
  }
  $('files').onchange = async () => {
    const currentVersion = ++version;
    reset(); $('status').textContent = 'Lettura locale in corso…';
    try {
      const files = Array.from($('files').files), by = {};
      for (const file of files) {
        const ext = file.name.split('.').pop().toUpperCase();
        if (!['HED', 'PER', 'ANO'].includes(ext) || by[ext]) throw new Error('Selezionare un solo file per ciascuna estensione.');
        by[ext] = file;
      }
      if (!by.HED || !by.PER) throw new Error('Sono necessari almeno HED e PER.');
      const fileBase = by.PER.name.replace(/\.PER$/i, '');
      if (files.some(file => file.name.replace(/\.[^.]+$/, '') !== fileBase)) throw new Error('I nomi base dei file non coincidono.');
      const [hed, per, ano] = await Promise.all([by.HED.arrayBuffer(), by.PER.arrayBuffer(), by.ANO ? by.ANO.arrayBuffer() : null]);
      if (currentVersion !== version) return;
      const next = decoder.decodeRecording({ hed, per, ano });
      if (currentVersion !== version) return;
      recording = next; base = fileBase;
      const h = recording.header;
      $('meta').textContent = 'Modello: PQA820 · Profilo trifase completo\nRecord PER: ' + h.count + ' × ' + recording.stride + ' byte + 40 byte finali\n' +
        'Periodo di integrazione letto nell’HED: ' + h.periodSeconds + ' s\nInizio: ' + timeLabel(h.start) + '\nUltimo timestamp: ' + timeLabel(h.last) +
        '\nFine di copertura (esclusiva): ' + timeLabel(h.endExclusive) + '\nOra dello strumento, fuso non codificato.\nFile: ' + base;
      $('family').replaceChildren();
      for (const family of ['', ...new Set(recording.channels.map(channel => channel.family))]) {
        const option = document.createElement('option'); option.value = family; option.textContent = family || 'Tutte le famiglie'; $('family').append(option);
      }
      $('family').value = ''; $('candidates').checked = false;
      options(); $('data').hidden = false;
      comparison.setRecording(recording);
      draw(); drawAno();
      $('status').textContent = 'File aperti; struttura verificata. ' + recording.channels.length + ' canali · ' + recording.fields.length + ' campi fisici. Interpretazione sperimentale.';
    } catch (error) {
      if (currentVersion !== version) return;
      reset(); $('status').textContent = error.message;
    }
  };
  function draw() {
    if (!recording) return;
    const channel = recording.channel($('channel').value), include = $('candidates').checked;
    const quality = recording.quality(channel.code);
    $('channel-info').textContent = channel.label + ' · Codice: ' + channel.code + ' · ' +
      (channel.unit ? 'Unità supportata: ' + channel.unit : 'Unità non validata') + '. ' + channel.evidence + ' ' + channel.note;
    const warnings = [];
    if (quality.orderViolations) warnings.push(quality.orderViolations + ' eccezioni nell’ordine degli estremi su ' + quality.comparable + ' record confrontabili. Valori conservati senza riordino.');
    if (quality.candidates) warnings.push(quality.candidates + ' valori FFFF00: marcatori candidati, ' + (include ? 'inclusi' : 'esclusi') + ' da grafico e statistiche.');
    if (channel.family === 'Ausiliari') warnings.push('Significato operativo e scala dei campi ausiliari sconosciuti.');
    $('quality').textContent = warnings.join(' ');
    const series = channel.fields.map(field => Array.from({ length: recording.header.count }, (_, r) => {
      const sample = recording.fieldSample(r, field.index); return decoder.usable(sample, include) ? sample.value : null;
    }));
    let min = Infinity, max = -Infinity, sum = 0, centralCount = 0;
    for (let k = 0; k < series.length; k++) for (const value of series[k]) {
      if (value === null) continue;
      min = Math.min(min, value); max = Math.max(max, value);
      if (k === 0) { sum += value; centralCount++; }
    }
    $('stats').textContent = min === Infinity ? 'Nessun valore incluso nelle statistiche.' :
      'Min numerico: ' + fmt(min) + ' · Max numerico: ' + fmt(max) + ' · Media dei valori ' + (series.length === 1 ? 'singoli' : 'Avg') + ': ' + (centralCount ? fmt(sum / centralCount) : 'non disponibile') + ' · Record inclusi: ' + centralCount;
    $('legend').textContent = series.length === 1 ? 'Blu: valore singolo. Asse orizzontale: tempo dello strumento ricostruito, senza fuso.' :
      'Blu: Avg · Arancione: Max · Verde: Min. Etichette ricavate dai metadati; eventuali eccezioni sono segnalate. Asse temporale senza fuso.';
    plot(series, min, max);
    $('columns').replaceChildren(row(['Record', 'Tempo strumento (senza fuso)', ...channel.fields.map(field => roleLabel(field.role))], 'th'));
    $('rows').replaceChildren();
    for (let r = 0; r < Math.min(100, recording.header.count); r++) {
      const values = recording.samples(r, channel.code).map(sample => fmt(sample.value) + (sample.status === 'marcatore_candidato_FFFF00' ? ' · marcatore candidato' : ''));
      $('rows').append(row([r + 1, timeLabel(recording.timestamp(r)), ...values]));
    }
  }
  function plot(series, min, max) {
    const canvas = $('plot'), ratio = window.devicePixelRatio || 1, width = canvas.clientWidth, height = 330;
    canvas.width = width * ratio; canvas.height = height * ratio;
    const ctx = canvas.getContext('2d'); ctx.scale(ratio, ratio);
    if (min === Infinity) return;
    if (min === max) { const delta = Math.max(1, Math.abs(min) * .01); min -= delta; max += delta; }
    const left = Math.min(88, width * .25), right = width - 18, top = 18, bottom = height - 48;
    ctx.font = '11px system-ui'; ctx.fillStyle = getComputedStyle(document.body).color;
    for (let i = 0; i <= 5; i++) {
      const y = top + (bottom - top) * i / 5;
      ctx.fillText(fmt(max - (max - min) * i / 5), 2, y + 4, left - 8);
      ctx.strokeStyle = '#8884'; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
    }
    const ticks = width < 550 ? 2 : 4;
    for (let i = 0; i <= ticks; i++) {
      const r = Math.round((recording.header.count - 1) * i / ticks);
      const label = recording.timestamp(r).slice(11);
      ctx.textAlign = i === 0 ? 'left' : i === ticks ? 'right' : 'center';
      ctx.fillText(label, left + (right - left) * i / ticks, height - 18);
    }
    ctx.textAlign = 'left';
    series.forEach((values, k) => {
      ctx.strokeStyle = ['#3478f6', '#d17b14', '#24946e'][k]; ctx.lineWidth = 1.25; ctx.beginPath();
      let started = false;
      values.forEach((value, i) => {
        if (value === null) { started = false; return; }
        const x = left + (right - left) * i / Math.max(1, values.length - 1), y = bottom - (value - min) / (max - min) * (bottom - top);
        if (started) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        started = true;
        if (values.length === 1) { ctx.moveTo(x - 2, y); ctx.lineTo(x + 2, y); }
      });
      ctx.stroke();
    });
  }
  function drawAno() {
    const ano = recording.ano;
    if (!ano) return;
    $('anomaly').hidden = false;
    $('ano-summary').textContent = 'Blocchi fisici: ' + ano.blocks.length + ' · Dichiarati nell’HED: ' + recording.header.declaredAnomalies +
      (ano.structured ? ' · Aggiuntivi non attribuiti: ' + ano.residualCount : ' · Formato non validato');
    $('ano-warning').textContent = ano.warnings.join(' ');
    for (const block of ano.blocks) {
      const attribution = !ano.structured ? 'Grezzo, non interpretato' : !block.declared ? 'Aggiuntivo, non attribuito' :
        !block.matchesOrder ? 'Dichiarato, ordine diverso' : 'Dichiarato, ordine coerente';
      $('ano-rows').append(row([block.index, attribution, block.timestamp ? timeLabel(block.timestamp) + ' (ricostruito)' : 'Non attribuito', block.rawHex]));
    }
  }
  function download(all) {
    if (!recording) return;
    const code = $('channel').value;
    const csv = all ? HTExport.allCSV(recording) : HTExport.selectedCSV(recording, code);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url;
    anchor.download = base + (all ? '_campi_signed_sperimentali' : '_' + code) + '.csv';
    document.body.append(anchor); anchor.click(); anchor.remove();
    // Lascia tempo anche alla conferma del download da parte del browser.
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  $('family').onchange = () => { options(); draw(); };
  $('channel').onchange = draw; $('candidates').onchange = draw;
  $('csv').onclick = () => download(false); $('all').onclick = () => download(true);
  window.addEventListener('resize', draw);
})();

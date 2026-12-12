(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const decoder = HTDecoder;
  let recording = null, base = '', version = 0;
  const fmt = value => Number(value.toPrecision(10)).toString();
  const timeLabel = value => value.replace('T', ' ');
  const comparison = HTComparison.create(document, window, () => $('channel').value, fmt);
  function reset() {
    comparison.setRecording(null);
    recording = null;
    $('data').hidden = true;
    $('meta').textContent = '';
    $('channel').replaceChildren();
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
      $('family').value = '';
      options(); $('data').hidden = false;
      comparison.setRecording(recording);
      $('status').textContent = 'File aperti; struttura verificata. ' + recording.channels.length + ' canali · ' + recording.fields.length + ' campi fisici. Interpretazione sperimentale.';
    } catch (error) {
      if (currentVersion !== version) return;
      reset(); $('status').textContent = error.message;
    }
  };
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
  $('family').onchange = () => {
    options();
    if ($('family').value) comparison.showWindow();
  };
  $('csv').onclick = () => download(false); $('all').onclick = () => download(true);
})();

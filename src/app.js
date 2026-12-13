(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const decoder = HTDecoder;
  let recording = null, base = '', version = 0;
  const fmt = value => Number(value.toPrecision(10)).toString();
  const timeLabel = value => value.replace('T', ' ');
  const clientName = () => $('client-name').value.trim().normalize('NFC');
  const antPanel = $('assisted-mode').cloneNode(true);
  let ant;
  const comparison = HTComparison.create(document, window, () => $('channel').value, fmt);
  const assisted = HTAssisted.create(document, window, fmt, (canvas, pages) =>
    download(HTPdf.landscape(canvas, pages, clientName()), '_report_assistito.pdf'), downloadEvents);
  function mountAnt() {
    const references = ['for', 'aria-labelledby', 'aria-describedby'];
    for (const node of [antPanel, ...antPanel.querySelectorAll('[id], [for], [aria-labelledby], [aria-describedby]')]) {
      if (node.id) node.id = 'ant-' + node.id;
      for (const attribute of references) {
        const ids = node.getAttribute(attribute);
        if (ids) node.setAttribute(attribute, ids.split(' ').map(id => 'ant-' + id).join(' '));
      }
    }
    antPanel.classList.add('ant-analysis');
    antPanel.querySelector('#ant-assisted-title').textContent = 'Analisi ANT';
    antPanel.querySelector('.assist-ant-criteria').hidden = false;
    $('assisted-mode').after(antPanel);
    ant = HTAssisted.create(document, window, fmt, (canvas, pages) =>
      download(HTPdf.landscape(canvas, pages, clientName()), '_report_ant.pdf'), downloadEvents, true);
    ant.setRecording(recording);
  }
  function chooseMode(mode) {
    for (const name of ['manual', 'assisted']) {
      const active = name === mode;
      $(name + '-mode').hidden = !active;
      $('mode-' + name).setAttribute('aria-pressed', String(active));
    }
    $('mode-ant').setAttribute('aria-pressed', String(mode === 'ant'));
    if (mode === 'ant' && !ant) mountAnt();
    antPanel.hidden = mode !== 'ant';
    $('mode-hint').hidden = !!mode;
    if (mode === 'manual') comparison.redraw();
    if (mode === 'assisted') assisted.activate();
    if (mode === 'ant') ant.activate();
  }
  $('mode-manual').onclick = () => chooseMode('manual');
  $('mode-assisted').onclick = () => chooseMode('assisted');
  $('mode-ant').onclick = () => chooseMode('ant');
  function reset() {
    chooseMode(null);
    assisted.setRecording(null);
    ant?.setRecording(null);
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
  const slots = ['per', 'hed', 'ano'];
  async function importFiles() {
    const currentVersion = ++version;
    reset(); $('status').textContent = 'Lettura locale in corso…';
    try {
      const by = {};
      for (const ext of slots) {
        const input = $('file-' + ext);
        const file = input.files[0];
        if (!file) continue;
        if (!file.name.toLowerCase().endsWith('.' + ext)) {
          input.value = '';
          if (ext === 'ano') $('clear-ano').hidden = true;
          throw new Error('Nel campo ' + ext.toUpperCase() + ' scegli un file .' + ext.toUpperCase() + '.');
        }
        by[ext] = file;
      }
      $('clear-ano').hidden = !by.ano;
      if (!by.hed || !by.per) {
        $('status').textContent = 'Seleziona un file HED e un file PER per aprire la registrazione.';
        return;
      }
      const fileBase = by.per.name.replace(/\.per$/i, '');
      if (Object.values(by).some(file => file.name.replace(/\.[^.]+$/, '') !== fileBase)) {
        throw new Error('HED, PER e ANO devono appartenere alla stessa registrazione: i nomi base non coincidono.');
      }
      const [hed, per, ano] = await Promise.all([by.hed.arrayBuffer(), by.per.arrayBuffer(), by.ano ? by.ano.arrayBuffer() : null]);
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
      assisted.setRecording(recording);
      ant?.setRecording(recording);
      $('status').textContent = 'File aperti; struttura verificata. ' + recording.channels.length + ' canali · ' + recording.fields.length + ' campi fisici. Interpretazione sperimentale.';
    } catch (error) {
      if (currentVersion !== version) return;
      reset(); $('status').textContent = error.message;
    }
  }
  for (const ext of slots) $('file-' + ext).onchange = importFiles;
  $('clear-ano').onclick = () => {
    $('file-ano').value = '';
    return importFiles();
  };
  function downloadCsv(all) {
    if (!recording) return;
    const code = $('channel').value;
    const csv = all ? HTExport.allCSV(recording) : HTExport.selectedCSV(recording, code);
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      (all ? '_campi_signed_sperimentali' : '_' + code) + '.csv');
  }
  function downloadEvents(analysis, ignoredRecords, format) {
    const rows = HTExport.eventRows(recording, analysis, ignoredRecords);
    const blob = format === 'csv' ? new Blob([HTExport.tableCSV(rows)], { type: 'text/csv;charset=utf-8' }) :
      HTXlsx.eventsWorkbook(rows);
    download(blob, (analysis.matches ? '_eventi_ant.' : '_eventi.') + format);
  }
  function download(blob, suffix) {
    const clientStem = clientName().replace(/[<>:"/\\|?*\p{Cc}]/gu, '_').replace(/^\.+|[. ]+$/g, '').trim();
    const { read } = new TextEncoder().encodeInto(clientStem, new Uint8Array(180));
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = (clientStem.slice(0, read) || base) + suffix;
    document.body.append(anchor); anchor.click(); anchor.remove();
    // Lascia tempo anche alla conferma del download da parte del browser.
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  $('family').onchange = () => {
    options();
    if ($('family').value) comparison.showWindow();
  };
  $('csv').onclick = () => downloadCsv(false);
  $('all').onclick = () => downloadCsv(true);
  $('pdf').onclick = () => {
    $('pdf-status').textContent = '';
    try {
      const canvas = comparison.summaryImage();
      if (canvas) download(HTPdf.landscape(canvas, [], clientName()), '_riepilogo.pdf');
    } catch (error) {
      $('pdf-status').textContent = 'Impossibile generare il PDF del riepilogo.';
    }
  };
})();

(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const decoder = HTDecoder;
  let recording = null, base = '', version = 0;
  const fmt = value => Number(value.toPrecision(10)).toString();
  const timeLabel = value => value.replace('T', ' ');
  const clientName = () => $('client-name').value.trim().normalize('NFC');
  const antPanel = $('assisted-mode').cloneNode(true);
  const isolatedPanel = $('assisted-mode').cloneNode(true);
  let ant, isolated, comparative;
  const comparison = HTComparison.create(document, window, () => $('channel').value, fmt);
  const assisted = HTAssisted.create(document, window, fmt, (canvas, pages) =>
    download(HTPdf.landscape(canvas, pages, clientName()), '_report_assistito.pdf'), downloadEvents);
  function preparePanel(panel, prefix, title) {
    const references = ['for', 'aria-labelledby', 'aria-describedby'];
    for (const node of [panel, ...panel.querySelectorAll('[id], [for], [aria-labelledby], [aria-describedby]')]) {
      if (node.id) node.id = prefix + '-' + node.id;
      for (const attribute of references) {
        const ids = node.getAttribute(attribute);
        if (ids) node.setAttribute(attribute, ids.split(' ').map(id => prefix + '-' + id).join(' '));
      }
    }
    panel.querySelector('#' + prefix + '-assisted-title').textContent = title;
  }
  function mountAnt() {
    preparePanel(antPanel, 'ant', 'Analisi ANT');
    antPanel.classList.add('ant-analysis');
    antPanel.querySelector('.assist-ant-criteria').hidden = false;
    $('ant-mode-panel').append(antPanel);
    ant = HTAssisted.create(document, window, fmt, (canvas, pages) =>
      download(HTPdf.landscape(canvas, pages, clientName()), '_report_ant.pdf'), downloadEvents, 'ant');
    ant.setRecording(recording);
  }
  function chooseMode(mode) {
    for (const name of ['manual', 'assisted', 'comparative']) {
      const active = name === mode;
      $(name + '-mode').hidden = !active;
      $('mode-' + name).setAttribute('aria-pressed', String(active));
    }
    $('mode-ant').setAttribute('aria-pressed', String(mode === 'ant'));
    if (mode === 'ant' && !ant) mountAnt();
    antPanel.hidden = mode !== 'ant';
    if (mode === 'manual') {
      comparison.redraw();
      isolated?.activate();
    }
    if (mode === 'assisted') assisted.activate();
    if (mode === 'ant') ant.activate();
    if (mode === 'comparative') {
      if (!comparative) {
        comparative = HTComparative.create(document, window, fmt, (canvas, pages) =>
          download(HTPdf.landscape(canvas, pages, clientName()), '_report_comparativo.pdf'));
        comparative.setRecording(recording);
      }
      comparative.draw();
    }
  }
  $('mode-manual').onclick = () => chooseMode('manual');
  $('mode-assisted').onclick = () => chooseMode('assisted');
  $('mode-ant').onclick = () => chooseMode('ant');
  $('mode-comparative').onclick = () => chooseMode('comparative');
  function reset() {
    chooseMode(null);
    assisted.setRecording(null);
    ant?.setRecording(null);
    isolated?.setRecording(null);
    comparative?.setRecording(null);
    isolatedPanel.hidden = true;
    $('manual-event-message').textContent = '';
    comparison.setRecording(null);
    $('csv-selected-families').checked = false;
    $('csv-status').textContent = '';
    recording = null;
    $('data').hidden = true;
    $('meta').textContent = '';
    $('recording-meta').hidden = true;
    $('recording-meta').open = false;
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
  function importStatus(message, state) {
    const status = $('status');
    status.setAttribute('data-state', state);
    status.textContent = message;
  }
  async function importFiles() {
    const currentVersion = ++version;
    reset();
    importStatus('Lettura locale in corso…', 'pending');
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
        importStatus('Seleziona un file HED e un file PER per aprire la registrazione.', 'pending');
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
      $('manual-event-step').value = '1';
      $('manual-event-offset').value = '0';
      $('manual-event-duration').value = String(h.periodSeconds);
      $('manual-event-period').textContent = 'Misure integrate ogni ' + h.periodSeconds +
        ' s. Le frazioni di secondo definiscono l’annotazione temporale.';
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
      isolated?.setRecording(recording);
      comparative?.setRecording(recording);
      $('recording-meta').hidden = false;
      importStatus('File aperti; struttura verificata. ' + recording.channels.length + ' canali · ' +
        recording.fields.length + ' campi fisici. Interpretazione sperimentale.', 'success');
    } catch (error) {
      if (currentVersion !== version) return;
      reset();
      importStatus(error.message, 'error');
    }
  }
  for (const ext of slots) $('file-' + ext).onchange = importFiles;
  $('clear-ano').onclick = () => {
    $('file-ano').value = '';
    return importFiles();
  };
  $('manual-isolate').onsubmit = submission => {
    submission.preventDefault();
    const selection = comparison.selection();
    if (!recording || !selection) return;
    const feedback = $('manual-event-message');
    let event;
    try {
      event = HTManualEvents.isolate(recording.header, selection.position, $('manual-event-offset').value,
        $('manual-event-duration').value, $('manual-event-step').value);
    } catch (error) {
      feedback.textContent = error.message;
      return;
    }
    if (!isolated) {
      preparePanel(isolatedPanel, 'isolated', 'Eventi isolati');
      isolatedPanel.classList.add('isolated-analysis');
      $('manual-events').append(isolatedPanel);
      isolated = HTAssisted.create(document, window, fmt, (canvas, pages) =>
        download(HTPdf.landscape(canvas, pages, clientName()), '_report_isolati.pdf'), downloadEvents, 'isolated');
      isolated.setRecording(recording);
    }
    isolatedPanel.hidden = false;
    feedback.textContent = isolated.addEvent(event, selection.curves) ? 'Evento isolato.' : 'Questo intervallo è già presente.';
  };
  function downloadCsv(all) {
    if (!recording) return;
    const status = $('csv-status');
    status.textContent = '';
    const families = $('csv-selected-families').checked ? comparison.activeFamilies() : null;
    if (families?.size === 0) {
      status.textContent = 'Aggiungi almeno una famiglia al confronto oppure togli la spunta.';
      return;
    }
    const bounds = all ? {} : comparison.selectedPeriod();
    if (!bounds) {
      status.textContent = 'Scegli un periodo che contenga almeno un record della registrazione.';
      return;
    }
    const csv = HTExport.allCSV(recording, { ...bounds, families });
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      (all ? '_completo' : '_periodo_selezionato') + '.csv');
  }
  function downloadEvents(analysis, ignoredRecords, format) {
    const rows = HTExport.eventRows(recording, analysis, ignoredRecords);
    const blob = format === 'csv' ? new Blob([HTExport.tableCSV(rows)], { type: 'text/csv;charset=utf-8' }) :
      HTXlsx.eventsWorkbook(rows);
    const suffix = analysis.manual ? '_eventi_isolati.' : analysis.matches ? '_eventi_ant.' : '_eventi.';
    download(blob, suffix + format);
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
  $('family').onchange = options;
  $('csv-selected-families').onchange = () => { $('csv-status').textContent = ''; };
  $('csv').onclick = () => downloadCsv(false);
  $('all').onclick = () => downloadCsv(true);
  function downloadSummaryPdf(all) {
    if (!recording) return;
    const status = $('pdf-status');
    status.textContent = '';
    const bounds = all ? { first: 0, last: recording.header.count - 1 } : comparison.selectedPeriod();
    if (!bounds) {
      status.textContent = 'Scegli un periodo che contenga almeno un record della registrazione.';
      return;
    }
    try {
      const canvas = comparison.summaryImage(bounds);
      if (!canvas) {
        status.textContent = 'Aggiungi almeno un canale al confronto per esportare il PDF.';
        return;
      }
      download(HTPdf.landscape(canvas, [], clientName()), (all ? '_completo' : '_periodo_selezionato') + '.pdf');
    } catch (error) {
      status.textContent = 'Impossibile generare il PDF del riepilogo.';
    }
  }
  $('pdf').onclick = () => downloadSummaryPdf(false);
  $('pdf-all').onclick = () => downloadSummaryPdf(true);
})();

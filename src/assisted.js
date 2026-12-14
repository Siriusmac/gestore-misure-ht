/* Ricerca per soglia e consultazione dei canali sul medesimo record PER. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./comparison.js'), require('./assisted-overview.js'), require('./ant.js'), require('./manual-events.js'), require('./phase-summary.js'));
  else root.HTAssisted = factory(root.HTComparison, root.HTAssistedOverview, root.HTAnt, root.HTManualEvents, root.HTPhaseSummary);
})(globalThis, function (comparison, overview, antSearch, manualEvents, phaseSummary) {
  'use strict';
  const pageSize = 25;
  const roles = { Avg: 'Media (Avg)', Max: 'Massimo (Max)', Min: 'Minimo (Min)', Value: 'Valore' };
  const time = (recording, index) => recording.timestamp(index).replace('T', ' ');
  const unit = channel => channel.unit ||
    (channel.family === 'Fattori di potenza' ? 'adimensionale' : 'unità da validare');
  const candidate = sample => sample.status === 'marcatore_candidato_FFFF00';
  const percentFormat = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 });
  const phaseColumns = ['Fase', 'Canale', 'Soglia', 'Valutati', 'Esclusi', 'In fascia'];
  const sampleCountLabel = count => count === 1 ? '1 campione' : count + ' campioni';

  function phaseCells(row, fmt) {
    const threshold = row.lower === null ? '≤ ' + fmt(row.upper) :
      row.upper === null ? '≥ ' + fmt(row.lower) : fmt(row.lower) + '–' + fmt(row.upper);
    return [row.phase, row.channel.code, threshold + ' ' + unit(row.channel), row.evaluated, row.excluded,
      row.percent === null ? '—' : percentFormat.format(row.percent) + '%'];
  }

  function scan(recording, field, bounds, limit, direction) {
    const data = comparison.rangeSeries(recording, field, bounds.first, bounds.last, limit, direction);
    const records = [];
    data.hits.forEach((hit, offset) => {
      if (hit) records.push(bounds.first + offset);
    });
    return { ...data, records, ...bounds };
  }

  function groupEpisodes(records, periodSeconds) {
    const episodes = new Map(), period = periodSeconds * 1000;
    let episode;
    for (const index of records) {
      if (!episode || index !== episode.last + 1) {
        episode = { first: index, last: index, start: index * period, end: (index + 1) * period };
        episodes.set(index, episode);
      } else {
        episode.last = index;
        episode.end = (index + 1) * period;
      }
    }
    return episodes;
  }
  const episodeTitle = id => 'Episodio dal record ' + (id + 1);
  function eventDescription(recording, event, fmt) {
    const end = manualEvents.timestamp(recording.header, event.end).slice(0, 19).replace('T', ' ');
    return time(recording, event.first) + ' – ' + end + ' · ' + fmt((event.end - event.start) / 1000) +
      ' s · ' + (event.last - event.first + 1) + ' record';
  }

  function recordFamilies(recording, index) {
    const groups = new Map();
    for (const channel of recording.channels) {
      const samples = recording.samples(index, channel.code);
      const [avg, max, min] = samples;
      const incoherent = !!min && samples.every(sample => !candidate(sample)) &&
        !(min.value <= avg.value && avg.value <= max.value);
      if (!groups.has(channel.family)) groups.set(channel.family, []);
      groups.get(channel.family).push({ channel, samples, incoherent });
    }
    return groups;
  }

  function* reportSelection(analysis, selectedRecords) {
    for (const id of selectedRecords) {
      const event = (analysis.manual || analysis.episodes)?.get(id);
      if (!event) yield { index: id, id };
      else for (let index = event.first; index <= event.last; index++) yield { index, id, event };
    }
  }

  function phaseReportLines(recording, analysis, { title, rows }, fmt) {
    const lines = [];
    const text = (value, x, y, size, bold) => lines.push({ text: value, x, y, size, bold });
    const mode = analysis.matches ? 'ANT' : 'Assistita';
    text('Riepilogo per fase · ' + mode, 27, 559, 17, true);
    text(title, 27, 534, 13, true);
    text(time(recording, analysis.first) + ' – ' + time(recording, analysis.last) +
      ' · timestamp del primo e ultimo record · ora dello strumento', 27, 512, 10);
    text('Percentuale sui campioni valutati. Conteggi prima della gestione degli episodi.', 27, 493, 10);
    if (analysis.matches) {
      text('Gli esclusi comprendono i dati non validi e i campioni fuori dalle condizioni del criterio.', 27, 477, 10);
    }
    const columns = [27, 130, 230, 482, 584, 686];
    phaseColumns.forEach((label, i) => text(label, columns[i], 451, 11, true));
    rows.forEach((row, i) => phaseCells(row, fmt).forEach((value, j) =>
      text(String(value).replace('≤', '<=').replace('≥', '>='), columns[j], 428 - i * 22, 11, j === 0)));
    text('Istogrammi · campioni in fascia (verde) e fuori fascia (arancione) · scale comuni', 27, 350, 10, true);
    return lines;
  }

  function* reportPages(recording, analysis, selectedRecords, fmt, eventChart, phaseChart) {
    const direction = analysis.direction === 'below' ? '<' : '>';
    const automatic = !!analysis.matches;
    const pageRows = automatic ? 30 : 32;
    for (const group of analysis.summaries || []) {
      yield { lines: phaseReportLines(recording, analysis, group, fmt), image: phaseChart?.(group) };
    }
    for (const { index, id, event } of reportSelection(analysis, selectedRecords)) {
      if (eventChart && (!event || index === event.first)) yield eventChart(index, id, event);
      const rows = [...recordFamilies(recording, index).values()].flat();
      for (let offset = 0; offset < rows.length; offset += pageRows) {
        const lines = [];
        const text = (value, x, y, size, bold) => lines.push({ text: value, x, y, size, bold });
        const title = analysis.manual ? 'Evento isolato ' + id : event ? episodeTitle(id) :
          (automatic ? 'Analisi ANT' : 'Analisi assistita') + ' PQA820';
        text(title + ' · Record ' + (index + 1), 27, 559, 17, true);
        text(time(recording, index) + ' · ora dello strumento · ' + recording.header.periodSeconds + ' s per record', 27, 537, 10);
        if (analysis.manual) {
          text('Intervallo annotato: ' + manualEvents.description(recording.header, event, fmt), 27, 520, 10);
        } else if (automatic) {
          const reasons = analysis.matches.get(index);
          for (let i = 0; i < reasons.length; i += 4) {
            text(reasons.slice(i, i + 4).map(reason => reason.channel.code + ': ' +
              fmt(reason.value) + ' ' + (reason.direction === 'below' ? '<' : '>') + ' ' +
              fmt(reason.threshold) + ' ' + unit(reason.channel)).join('  ·  '), 27, 520 - i * 3, 10);
          }
          text('Compatibilità potenziale. La misura da sola non dimostra l’intervento di ANT.', 27, 17, 9);
        } else {
          text(analysis.channel.code + ' · ' + roles[analysis.field.role] + ' · valore ' +
            fmt(analysis.values[index - analysis.first]) + ' ' + unit(analysis.channel) + ' · regola ' +
            direction + ' ' + fmt(analysis.threshold), 27, 520, 10);
        }
        const shift = automatic ? 24 : 0;
        text('Canali ' + (offset + 1) + '–' + Math.min(offset + pageRows, rows.length) + ' di ' + rows.length, 27, 503 - shift, 9);
        const columns = [27, 140, 230, 320, 420, 520, 620, 713];
        ['Famiglia', 'Canale', 'Unità', 'Avg', 'Max', 'Min', 'Valore', 'Qualità'].forEach((label, i) => text(label, columns[i], 479 - shift, 9, true));
        rows.slice(offset, offset + pageRows).forEach(({ channel, samples, incoherent }, i) => {
          const values = { Avg: '', Max: '', Min: '', Value: '' };
          samples.forEach((sample, j) => {
            values[channel.fields[j].role] = fmt(sample.value) + (candidate(sample) ? '*' : '');
          });
          const cells = [channel.family, channel.code, unit(channel), values.Avg, values.Max, values.Min, values.Value,
            incoherent ? 'Estremi incoerenti' : ''];
          cells.forEach((cell, j) => text(cell, columns[j], 461 - shift - i * 13, 9));
        });
        text('* FFFF00: marcatore candidato. I valori costituiscono misure integrate nel record indicato.', 27, 30, 9);
        yield lines;
      }
    }
  }

  function create(document, window, fmt, downloadReport, downloadEvents, mode = '') {
    const automatic = mode === 'ant', manual = mode === 'isolated';
    const $ = id => document.getElementById((mode ? mode + '-' : '') + id);
    const family = $('assist-family'), channel = $('assist-channel'), role = $('assist-role');
    const limit = $('assist-limit'), direction = $('assist-direction');
    const first = $('assist-first'), last = $('assist-last');
    const detail = $('assist-detail'), result = $('assist-result'), canvas = $('assist-plot');
    const pdfButton = $('assist-pdf'), pdfStatus = $('assist-pdf-status'), reportCount = $('assist-report-count');
    const reportUnavailable = manual ? 'Isola un evento dal grafico per esportarlo.' : pdfStatus.textContent;
    const csvButton = $('assist-event-csv'), xlsxButton = $('assist-event-xlsx'), eventStatus = $('assist-event-status');
    const ignoredRecords = new Set(), deletedRecords = new Set(), curveOptions = new Map(), events = new Map();
    const deleteDialog = $('assist-delete-dialog');
    const overviewCanvas = $('assist-overview-plot');
    const detailCanvas = $('assist-detail-plot');
    let recording = null, analysis = null, page = 0, selected = null, timer, summaryAnalysis = null, visibleCurves = [];
    let curvesTouched = false;
    let measurement = null, nextEventId = 1, pendingDelete = null;
    let eventIds = [];
    const eventAt = id => (manual ? events : analysis.episodes).get(id);
    function element(tag, text) {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      return node;
    }
    function options(select, choices) {
      const nodes = choices.map(([value, label]) => {
        const node = element('option', label);
        node.value = value;
        return node;
      });
      select.replaceChildren(...nodes);
    }
    function resetResult(message) {
      pendingDelete = null;
      if (deleteDialog.open) deleteDialog.close();
      analysis = summaryAnalysis = null;
      eventIds = [];
      selected = null;
      page = 0;
      result.hidden = detail.hidden = $('assist-overview').hidden = true;
      $('assist-phase-summary').hidden = true;
      $('assist-phase-groups').replaceChildren();
      pdfButton.disabled = true;
      csvButton.disabled = xlsxButton.disabled = true;
      eventStatus.textContent = '';
      reportCount.hidden = true;
      reportCount.textContent = '';
      pdfStatus.textContent = reportUnavailable;
      $('assist-records').replaceChildren();
      $('assist-families').replaceChildren();
      $('assist-status').textContent = message;
    }
    function fullWindow() {
      first.value = recording.header.start;
      last.value = recording.header.last;
    }
    function setRecording(next) {
      clearTimeout(timer);
      recording = next;
      ignoredRecords.clear();
      deletedRecords.clear();
      events.clear();
      nextEventId = 1;
      curveOptions.clear();
      visibleCurves = [];
      curvesTouched = false;
      $('assist-curves').replaceChildren();
      options(family, [['', 'Scegli una famiglia'], ...Array.from(new Set(next?.channels.map(c => c.family)), name => [name, name])]);
      channel.replaceChildren();
      channel.disabled = true;
      $('assist-rule').hidden = !automatic;
      limit.value = '';
      limit.setAttribute('aria-invalid', 'false');
      direction.value = 'above';
      if (next) {
        first.min = last.min = next.header.start;
        first.max = last.max = next.header.last;
        fullWindow();
      }
      resetResult(automatic || manual ? '' : 'Scegli una famiglia di misure.');
      if (next) makeCurveOptions();
    }
    function addEvent(event, curves) {
      for (const existing of events.values()) {
        if (existing.start === event.start && existing.end === event.end) return false;
      }
      const id = nextEventId++;
      events.set(id, event);
      analysis = manualEvents.analysis(recording.header, events);
      setDefaultCurves(curves);
      showResults();
      inspect(id);
      return true;
    }
    function channelChanged() {
      clearTimeout(timer);
      $('assist-rule').hidden = !channel.value;
      limit.value = '';
      limit.setAttribute('aria-invalid', 'false');
      if (channel.value) {
        const current = recording.channel(channel.value);
        options(role, current.fields.map(field => [field.role, roles[field.role]]));
        $('assist-limit-label').textContent = 'Soglia · ' + unit(current);
      }
      resetResult(channel.value ? 'Inserisci una soglia per avviare l’analisi.' : 'Scegli una famiglia di misure.');
    }
    function run() {
      resetResult('');
      if (!recording) return;
      if (automatic) {
        runAnt();
        return;
      }
      if (!channel.value) return;
      const threshold = comparison.decimal(limit.value);
      limit.setAttribute('aria-invalid', String(threshold === null && !!limit.value.trim()));
      if (threshold === null) {
        $('assist-status').textContent = limit.value.trim() ? 'Inserisci una soglia numerica valida.' : 'Inserisci una soglia per avviare l’analisi.';
        return;
      }
      const bounds = comparison.timeWindow(recording, first.value, last.value);
      if (!bounds) {
        $('assist-status').textContent = 'Scegli un intervallo che contenga almeno un timestamp della registrazione.';
        return;
      }
      const current = recording.channel(channel.value);
      const field = current.fields.find(field => field.role === role.value);
      if (!field) return;
      analysis = { ...scan(recording, field, bounds, threshold, direction.value), channel: current, field, threshold, direction: direction.value };
      const lower = analysis.direction === 'below' ? threshold : null;
      const upper = analysis.direction === 'above' ? threshold : null;
      const series = phaseSummary.relatedChannels(recording, current).map(({ phase, channel }) => {
        const peerField = channel.fields.find(peer => peer.role === field.role);
        const { values, hits } = channel === current ? analysis :
          comparison.rangeSeries(recording, peerField, bounds.first, bounds.last, threshold, analysis.direction);
        return { phase, channel, field: peerField, lower, upper, values, hits };
      });
      analysis.summaries = [{ title: current.family + ' · ' + roles[field.role],
        ...phaseSummary.summarize(series, bounds.last - bounds.first + 1) }];
      renderPhaseSummary();
      setDefaultCurves([[current.code, field.role]]);
      showResults();
    }
    function runAnt() {
      const bounds = comparison.timeWindow(recording, first.value, last.value);
      if (!bounds) {
        $('assist-status').textContent = 'Scegli un intervallo che contenga almeno un timestamp della registrazione.';
        return;
      }
      analysis = antSearch.analyze(recording, bounds);
      renderPhaseSummary();
      const causes = analysis.matches.get(analysis.records[0]) || [];
      setDefaultCurves([['V1', 'Avg'], ['I1', 'Avg'], ['thdV1', 'Value'], ['P1+', 'Avg'], ['Pf1i+', 'Avg'],
        ...causes.map(({ channel, field }) => [channel.code, field.role])]);
      showResults();
    }
    function renderPhaseSummary() {
      $('assist-phase-hint').textContent = 'Analisi dal ' + time(recording, analysis.first) + ' al ' +
        time(recording, analysis.last) + ' (timestamp del primo e ultimo record). ' +
        'La percentuale usa solo i campioni valutati. ' +
        (automatic ? 'Gli esclusi comprendono i dati non validi e i campioni fuori dalle condizioni del criterio. ' :
          'La soglia è applicata alle fasi equivalenti del canale scelto. ') +
        'I conteggi si riferiscono alla ricerca prima della gestione degli episodi.';
      const container = $('assist-phase-groups');
      container.replaceChildren();
      analysis.summaries.forEach(({ title, rows, edges, peak }, index) => {
        const group = element('details');
        group.className = 'phase-group';
        group.open = index === 0;
        group.append(element('summary', title));
        const scroll = element('div');
        scroll.className = 'assist-table';
        scroll.tabIndex = 0;
        scroll.setAttribute('role', 'region');
        scroll.setAttribute('aria-label', 'Tabella per fase · ' + title);
        const table = element('table');
        table.setAttribute('aria-label', title);
        const header = table.createTHead().insertRow();
        for (const label of phaseColumns) {
          const cell = element('th', label);
          cell.scope = 'col';
          header.append(cell);
        }
        const body = table.createTBody();
        for (const row of rows) {
          const [name, ...values] = phaseCells(row, fmt);
          const line = body.insertRow(), phase = element('th', name);
          phase.scope = 'row';
          line.append(phase);
          for (const value of values) line.append(element('td', String(value)));
        }
        scroll.append(table);
        group.append(scroll);
        const legend = element('p', 'Istogrammi · campioni in fascia (verde) e fuori fascia (arancione).');
        legend.className = 'muted';
        group.append(legend);
        const plots = element('div');
        plots.className = 'phase-histograms';
        for (const row of rows) plots.append(histogram(row, edges, peak));
        group.append(plots);
        container.append(group);
      });
      $('assist-phase-summary').hidden = false;
    }
    function histogram(row, edges, peak) {
      const figure = element('figure');
      figure.append(element('figcaption', row.phase + ' · ' + row.channel.code));
      if (!row.evaluated) {
        figure.append(element('p', 'Nessun campione valutabile.'));
        return figure;
      }
      const axis = element('div', sampleCountLabel(peak));
      axis.className = 'phase-hist-axis';
      const plot = element('div');
      plot.className = 'phase-hist-plot';
      plot.setAttribute('role', 'img');
      const bins = [];
      row.bins.forEach(({ inside, outside }, i) => {
        const start = fmt(edges[i]), end = fmt(edges[i + 1]);
        const range = start === end ? start : start + '–' + end;
        const bin = element('div');
        bin.title = range + ': ' + inside + ' in fascia, ' + outside + ' fuori fascia';
        if (inside || outside) bins.push(bin.title);
        for (const [kind, count] of [['outside', outside], ['inside', inside]]) {
          const bar = element('span');
          bar.className = 'phase-hist-' + kind;
          bar.style.height = (count * 100 / peak) + '%';
          bin.append(bar);
        }
        plot.append(bin);
      });
      plot.setAttribute('aria-label', 'Distribuzione di ' + row.channel.code + '. ' + bins.join('. '));
      const marks = element('div');
      marks.className = 'phase-hist-axis';
      if (row.bins.length === 1) {
        marks.append(element('span', fmt(edges[0]) + ' ' + unit(row.channel)));
      } else {
        marks.append(element('span', fmt(edges[0])));
        marks.append(element('span', unit(row.channel)));
        marks.append(element('span', fmt(edges[edges.length - 1])));
      }
      figure.append(axis, plot, marks);
      return figure;
    }
    function setDefaultCurves(defaults) {
      if (curvesTouched) return;
      const byFamily = new Map(defaults.map(([code, statistic]) => [recording.channel(code).family, { code, statistic }]));
      for (const [name, entry] of curveOptions) {
        const choice = byFamily.get(name);
        entry.flag.checked = !!choice;
        entry.controls.hidden = !choice;
        if (!choice) continue;
        entry.channel.value = choice.code;
        chooseCurveField(entry);
        entry.role.value = choice.statistic;
      }
    }
    function showResults() {
      if (!manual && deletedRecords.size) {
        analysis.records = analysis.records.filter(index => !deletedRecords.has(index));
        analysis.hits = analysis.hits.map((hit, offset) => hit && !deletedRecords.has(analysis.first + offset));
      }
      if (!manual) analysis.episodes = groupEpisodes(analysis.records, recording.header.periodSeconds);
      eventIds = manual ? analysis.records : [...analysis.episodes.keys()];
      updateResultStatus();
      updateCurves();
      csvButton.disabled = xlsxButton.disabled = analysis.records.length === 0;
      result.hidden = $('assist-overview').hidden = false;
      updateReportCount();
      renderPage();
      draw();
    }
    function updateResultStatus() {
      const count = analysis.records.length;
      const status = $('assist-status');
      const episodes = eventIds.length + (eventIds.length === 1 ? ' episodio' : ' episodi');
      if (manual) {
        status.textContent = count + (count === 1 ? ' evento isolato.' : ' eventi isolati.');
      } else if (automatic) {
        status.textContent = (count ? episodes + ' · ' + count + ' record ANT da esaminare.' : 'Nessun rilevamento con questi criteri.') +
          ' Record senza dati valutabili: ' + analysis.missing + ' · copertura parziale: ' + analysis.partial + '.';
      } else {
        const evaluated = analysis.values.length - analysis.missing;
        const outcome = evaluated === 0 ? 'Nessun record valutabile.' :
          count === 0 ? 'Nessun superamento.' : episodes + ' · ' + count + ' record oltre soglia.';
        status.textContent = outcome + ' Record valutati: ' + evaluated + ' su ' + analysis.values.length +
          '. Record esclusi: ' + analysis.missing + '.';
      }
    }
    function renderPage() {
      const records = $('assist-records');
      records.replaceChildren();
      records.start = page * pageSize + 1;
      const lastPage = Math.max(0, Math.ceil(eventIds.length / pageSize) - 1);
      $('assist-pages').hidden = lastPage === 0;
      $('assist-prev').disabled = page === 0;
      $('assist-next').disabled = page >= lastPage;
      $('assist-page').textContent = 'Pagina ' + (page + 1) + ' di ' + (lastPage + 1);
      for (const index of eventIds.slice(page * pageSize, (page + 1) * pageSize)) {
        const item = element('li');
        const event = eventAt(index);
        const title = manual ? 'Evento ' + index : episodeTitle(index);
        const description = manual ? manualEvents.description(recording.header, event, fmt) :
          eventDescription(recording, event, fmt);
        const button = element('button', title + ' · ' + description);
        button.type = 'button';
        button.setAttribute('aria-pressed', String(index === selected));
        button.onclick = () => inspect(index);
        const row = element('div');
        row.className = 'assist-record-item';
        const ignore = element('input');
        ignore.type = 'checkbox';
        ignore.checked = summaryAnalysis.excluded.has(index);
        ignore.setAttribute('aria-label', 'Ignora nel report · ' + title);
        ignore.onchange = () => {
          const firstIndex = manual ? index : event.first, lastIndex = manual ? index : event.last;
          for (let record = firstIndex; record <= lastIndex; record++) {
            if (ignore.checked) ignoredRecords.add(record);
            else ignoredRecords.delete(record);
          }
          updateCurves();
          updateReportCount();
          if (selected === index) describeRecord();
          drawOverview();
        };
        const label = element('label');
        label.append(ignore);
        label.append(element('span', 'Ignora nel report'));
        row.append(button);
        row.append(label);
        item.append(row);
        records.append(item);
      }
    }
    function makeCurveOptions() {
      const families = new Map();
      for (const item of recording.channels) {
        if (!families.has(item.family)) families.set(item.family, []);
        families.get(item.family).push(item);
      }
      let colorIndex = 0;
      for (const [name, channels] of families) {
        const card = element('div'), label = element('label');
        card.className = 'assist-curve';
        label.className = 'assist-curve-toggle';
        const flag = element('input');
        flag.type = 'checkbox';
        flag.setAttribute('aria-label', 'Mostra famiglia ' + name);
        label.append(flag);
        label.append(element('span', name));
        const select = element('select'), statistic = element('select');
        select.setAttribute('aria-label', 'Curva ' + name);
        statistic.setAttribute('aria-label', 'Statistica curva ' + name);
        options(select, channels.map(c => [c.code, c.label + ' · ' + unit(c)]));
        const controls = element('div');
        controls.className = 'controls assist-curve-options';
        controls.hidden = true;
        controls.append(select);
        controls.append(statistic);
        const entry = { flag, channel: select, role: statistic, controls, color: overview.colors[colorIndex++] };
        curveOptions.set(name, entry);
        chooseCurveField(entry);
        flag.onchange = () => {
          controls.hidden = !flag.checked;
          refreshCurves();
        };
        select.onchange = () => { chooseCurveField(entry); refreshCurves(); };
        statistic.onchange = refreshCurves;
        card.append(label);
        card.append(controls);
        $('assist-curves').append(card);
      }
    }
    function chooseCurveField(entry) {
      const current = recording.channel(entry.channel.value);
      options(entry.role, current.fields.map(field => [field.role, roles[field.role]]));
    }
    function refreshCurves() {
      curvesTouched = true;
      if (!analysis) return;
      updateCurves();
      drawOverview();
      drawDetailChart();
    }
    function updateCurves() {
      const choices = [];
      for (const entry of curveOptions.values()) {
        if (!entry.flag.checked) continue;
        const item = recording.channel(entry.channel.value);
        choices.push({ channel: item, field: item.fields.find(field => field.role === entry.role.value), color: entry.color });
      }
      summaryAnalysis = overview.filterAnalysis(analysis, ignoredRecords);
      visibleCurves = overview.curves(recording, summaryAnalysis, choices);
    }
    function drawOverview() {
      if (!analysis) return;
      overviewCanvas.setAttribute('aria-label', (manual ? 'Riepilogo con fasce degli eventi isolati. Curve: ' : 'Riepilogo con fasce degli episodi inclusi nel report. Curve: ') +
        (visibleCurves.map(entry => entry.channel.code).join(', ') || 'nessuna'));
      drawChart(overviewCanvas, summaryAnalysis, visibleCurves);
    }
    function drawDetailChart() {
      if (!analysis || selected === null || detail.hidden || !detailCanvas.clientWidth) return;
      const current = measurement;
      const focus = overview.eventWindow(recording.header, current, eventAt(selected));
      const curves = overview.curves(recording, focus, visibleCurves);
      const context = 'Da ' + time(recording, focus.first) + ' a ' + focus.endOfCoverage.slice(0, 19).replace('T', ' ') +
        ' · record al cursore ' + (current + 1) + ' · ' + time(recording, current) + ' · integrazione ' +
        recording.header.periodSeconds + ' s.';
      $('assist-detail-chart-context').textContent = context;
      detailCanvas.setAttribute('aria-label', 'Grafico attorno all’evento. ' + context);
      const key = $('assist-detail-chart-key');
      key.replaceChildren(...curves.map(curve => {
        const label = element('li', detailCurveLabel(curve, focus.cursor));
        label.style.borderLeft = '4px solid ' + curve.color;
        return label;
      }));
      drawChart(detailCanvas, focus, curves, 120);
    }
    function detailCurveLabel({ channel, field, values }, cursor) {
      const value = values[cursor];
      return channel.code + ' · ' + roles[field.role] + ' · ' +
        (value === null ? 'valore escluso' : fmt(value) + ' ' + unit(channel));
    }
    function drawChart(canvas, chartAnalysis, curves, plotWidth = 280) {
      canvas.style.minWidth = (curves.length * 65 + plotWidth) + 'px';
      const width = canvas.clientWidth, height = canvas.clientHeight, ratio = window.devicePixelRatio || 1;
      if (!width || !height) return;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext('2d');
      ctx.scale(ratio, ratio);
      overview.draw(ctx, width, height, recording, chartAnalysis, curves, fmt, unit, window.getComputedStyle(document.body).color);
    }
    function canExportReport() {
      return !!summaryAnalysis && (!manual || summaryAnalysis.records.length > 0);
    }
    function updateReportCount() {
      const ignored = eventIds.filter(id => summaryAnalysis.excluded.has(id)).length;
      const included = eventIds.length - ignored;
      reportCount.hidden = false;
      reportCount.textContent = (manual ? 'Eventi nel PDF: ' : 'Episodi nel PDF: ') + included + ' · Ignorati: ' + ignored;
      pdfButton.disabled = !canExportReport();
      pdfStatus.textContent = included ? '' : manual ?
        'Togli la spunta «Ignora nel report» da almeno un evento per esportare il PDF.' :
        'Il PDF contiene il riepilogo per fase e il grafico finale.';
    }
    function reportCanvas(height) {
      const canvas = element('canvas'), width = 1120;
      canvas.width = width * 2;
      canvas.height = height * 2;
      const ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#172234';
      return { canvas, width, ctx };
    }
    function reportPlot(ctx, width, height, position, focus, curves, label) {
      ctx.font = '14px system-ui';
      curves.forEach((curve, i) => {
        const x = 22 + (i % 3) * 365, y = position + Math.floor(i / 3) * 21;
        ctx.fillStyle = curve.color;
        ctx.fillRect(x, y - 10, 12, 4);
        ctx.fillStyle = '#172234';
        ctx.fillText(label(curve), x + 20, y, 335);
      });
      const top = position + 14 + Math.ceil(curves.length / 3) * 21;
      ctx.translate(22, top);
      overview.draw(ctx, width - 44, height - top - 27, recording, focus, curves, fmt, unit, '#172234');
    }
    function phaseChart({ rows, edges, peak }) {
      const { canvas, width, ctx } = reportCanvas(360);
      const panelWidth = width / rows.length;
      const top = 72, bottom = 309;
      rows.forEach((row, i) => {
        const left = i * panelWidth + 18, right = (i + 1) * panelWidth - 18;
        const plotLeft = left + 37, plotWidth = right - plotLeft;
        ctx.fillStyle = '#172234';
        ctx.font = 'bold 19px system-ui';
        ctx.fillText(row.phase + ' · ' + row.channel.code, left, 28, right - left);
        ctx.font = '15px system-ui';
        if (!row.evaluated) {
          ctx.fillText('Nessun campione valutabile.', left, top + 8, right - left);
          return;
        }
        ctx.strokeStyle = '#c2d4df';
        for (const y of [top, bottom]) line(ctx, plotLeft, y, right, y);
        ctx.fillText(sampleCountLabel(peak), plotLeft, top - 12);
        ctx.fillText('0', plotLeft - 16, bottom);
        const binWidth = plotWidth / row.bins.length;
        row.bins.forEach(({ inside, outside }, bin) => {
          const x = plotLeft + bin * binWidth + 1;
          const inHeight = inside * (bottom - top) / peak, outHeight = outside * (bottom - top) / peak;
          ctx.fillStyle = '#258f7e';
          ctx.fillRect(x, bottom - inHeight, binWidth - 2, inHeight);
          ctx.fillStyle = '#d17435';
          ctx.fillRect(x, bottom - inHeight - outHeight, binWidth - 2, outHeight);
        });
        ctx.fillStyle = '#172234';
        const measure = unit(row.channel);
        if (row.bins.length === 1) {
          ctx.fillText(fmt(edges[0]) + ' ' + measure, plotLeft, bottom + 24);
        } else {
          ctx.fillText(fmt(edges[0]), plotLeft, bottom + 24, plotWidth / 3);
          ctx.textAlign = 'center';
          ctx.fillText(measure, plotLeft + plotWidth / 2, bottom + 24, plotWidth / 3);
          ctx.textAlign = 'right';
          ctx.fillText(fmt(edges[edges.length - 1]), right, bottom + 24, plotWidth / 3);
          ctx.textAlign = 'left';
        }
      });
      return canvas;
    }
    function eventChart(index, id, event) {
      const focus = overview.eventWindow(recording.header, index, event);
      const curves = overview.curves(recording, focus, visibleCurves);
      const height = 480, { canvas, width, ctx } = reportCanvas(height);
      reportPlot(ctx, width, height, 24, focus, curves, curve => detailCurveLabel(curve, focus.cursor));
      const identity = manual ? 'Evento isolato ' + id : episodeTitle(id);
      return {
        image: canvas,
        lines: [
          { text: 'Grafico di dettaglio · ' + identity, x: 27, y: 559, size: 17, bold: true },
          { text: manual ? manualEvents.description(recording.header, event, fmt) : eventDescription(recording, event, fmt),
            x: 27, y: 537, size: 11 },
          { text: 'Fascia dell’evento e cursore sul record ' + (index + 1) + ' · integrazione ' +
              recording.header.periodSeconds + ' s · ora dello strumento', x: 27, y: 518, size: 10 }
        ]
      };
    }
    function reportImage() {
      const height = 720, { canvas, width, ctx } = reportCanvas(height);
      ctx.font = 'bold 25px system-ui';
      ctx.fillText('Grafico riepilogativo · ' + (automatic ? 'ANT · ' : manual ? 'Eventi isolati · ' : '') + 'PQA820', 22, 38);
      ctx.font = '14px system-ui';
      const end = manual ? analysis.endOfCoverage.replace('T', ' ') : time(recording, analysis.last);
      ctx.fillText(time(recording, analysis.first) + ' – ' + end + ' · ora dello strumento', 22, 64);
      const direction = analysis.direction === 'below' ? '<' : '>';
      const rule = manual ? 'Intervalli annotati · valori integrati ogni ' + recording.header.periodSeconds + ' s' : automatic ? 'Criteri automatici ANT (compatibilità potenziale)' :
        'Regola: ' + analysis.channel.code + ' · ' + roles[analysis.field.role] + ' ' + direction + ' ' +
        fmt(analysis.threshold) + ' ' + unit(analysis.channel);
      ctx.fillText(rule + ' · ' + reportCount.textContent, 22, 87, width - 44);
      reportPlot(ctx, width, height, 116, summaryAnalysis, visibleCurves,
        ({ channel, field }) => channel.family + ' · ' + channel.code + ' · ' + roles[field.role]);
      return canvas;
    }
    pdfButton.onclick = () => {
      if (!canExportReport()) return;
      updateReportCount();
      try {
        const included = eventIds.filter(id => !summaryAnalysis.excluded.has(id));
        downloadReport(reportImage(), reportPages(recording, analysis, included, fmt, eventChart, phaseChart));
      } catch {
        pdfStatus.textContent = 'Impossibile generare il PDF del report.';
      }
    };
    function exportEvents(format) {
      if (!analysis?.records.length) return;
      eventStatus.textContent = '';
      try {
        downloadEvents(analysis, summaryAnalysis.excluded, format);
      } catch (error) {
        eventStatus.textContent = error instanceof RangeError ?
          'Il foglio Excel supera il limite di righe. Usa Esporta eventi in CSV.' :
          'Impossibile esportare gli eventi in ' + (format === 'csv' ? 'CSV.' : 'Excel.');
      }
    }
    csvButton.onclick = () => exportEvents('csv');
    xlsxButton.onclick = () => exportEvents('xlsx');
    function table(rows) {
      const wrapper = element('div'), node = element('table'), body = element('tbody'), head = element('thead');
      wrapper.className = 'assist-table';
      wrapper.tabIndex = 0;
      wrapper.setAttribute('aria-label', 'Dati della famiglia selezionata');
      const labels = element('tr');
      for (const title of ['Canale', 'Unità', 'Valori nel record', 'Qualità']) {
        const th = element('th', title);
        th.scope = 'col';
        labels.append(th);
      }
      head.append(labels);
      for (const { channel: item, samples, incoherent } of rows) {
        const row = element('tr');
        const values = samples.map((sample, i) => item.fields[i].role + ' ' + fmt(sample.value) +
          (candidate(sample) ? ' (FFFF00)' : '')).join(' · ');
        const quality = [samples.some(candidate) ? 'Marcatore candidato' : '', incoherent ? 'Estremi incoerenti' : '']
          .filter(Boolean).join(' · ');
        for (const text of [item.label + ' (' + item.code + ')', unit(item), values, quality || '—']) row.append(element('td', text));
        body.append(row);
      }
      node.append(head);
      node.append(body);
      wrapper.append(node);
      return wrapper;
    }
    function describeRecord() {
      const event = eventAt(selected);
      const ignored = summaryAnalysis.excluded.has(selected);
      if (manual) {
        $('assist-detail-reason').textContent = manualEvents.description(recording.header, event, fmt) + ' · ' +
          (event.last - event.first + 1) + ' record da ' + recording.header.periodSeconds + ' s. Granularità annotazione: ' +
          fmt(event.resolution / 1000) + ' s.' + (ignored ? ' Evento ignorato nel report e nel riepilogo.' : '');
        return;
      }
      const reasons = automatic ? analysis.matches.get(measurement) : [{
        channel: analysis.channel, field: analysis.field, value: analysis.values[measurement - analysis.first],
        direction: analysis.direction, threshold: analysis.threshold
      }];
      $('assist-detail-reason').textContent = eventDescription(recording, event, fmt) + '. ' +
        (ignored ? 'Episodio ignorato nel report e nel riepilogo. ' : '') + 'Record ' + (measurement + 1) + ' · ' +
        reasons.map(reason =>
        (reason.label ? reason.label + ' · ' : '') + reason.channel.code + ' · ' + roles[reason.field.role] +
        ' · ' + fmt(reason.value) + ' ' + unit(reason.channel) +
        (reason.direction === 'below' ? ' sotto ' : ' sopra ') + fmt(reason.threshold) +
        (reason.context ? ' (' + reason.context + ')' : '') + '.').join(' ');
    }
    function inspect(index, focusTitle = true) {
      const current = eventIds.indexOf(index);
      if (current < 0) return;
      selected = index;
      page = Math.floor(current / pageSize);
      renderPage();
      detail.hidden = false;
      const event = eventAt(index), recordSelect = $('assist-measure-record');
      measurement = event.first;
      $('assist-detail-title').textContent = manual ? 'Evento isolato ' + index : episodeTitle(index);
      $('assist-detail-prev').disabled = current === 0;
      $('assist-detail-next').disabled = current === eventIds.length - 1;
      describeRecord();
      const matchedFamilies = manual ? ['Tensioni'] : automatic ?
        analysis.matches.get(index).map(reason => reason.channel.family) : [analysis.channel.family];
      const expanded = focusTitle ? new Set(matchedFamilies) : openFamilies();
      recordSelect.replaceChildren();
      for (let at = event.first; at <= event.last; at++) {
        const option = element('option', 'Record ' + (at + 1) + ' · ' + time(recording, at));
        option.value = String(at);
        recordSelect.append(option);
      }
      $('assist-measure-controls').hidden = false;
      recordSelect.onchange = () => {
        measurement = Number(recordSelect.value);
        describeRecord();
        const open = openFamilies();
        if (automatic) for (const reason of analysis.matches.get(measurement)) open.add(reason.channel.family);
        renderFamilies(measurement, open);
        draw();
      };
      renderFamilies(measurement, expanded);
      draw();
      if (focusTitle || document.activeElement?.disabled) $('assist-detail-title').focus();
    }
    function openFamilies() {
      return new Set(Array.from($('assist-families').children).filter(group => group.open).map(group => group.dataset.family));
    }
    function renderFamilies(index, expanded) {
      const families = $('assist-families');
      families.replaceChildren();
      for (const [name, rows] of recordFamilies(recording, index)) {
        const group = element('details');
        group.dataset.family = name;
        group.append(element('summary', name + ' · ' + rows.length + ' canali'));
        group.open = expanded.has(name);
        let populated = false;
        const show = () => {
          if (!group.open || populated) return;
          group.append(table(rows));
          populated = true;
        };
        group.ontoggle = show;
        show();
        families.append(group);
      }
    }
    function navigateDetail(step) {
      if (!analysis || selected === null) return;
      const next = eventIds[eventIds.indexOf(selected) + step];
      if (next !== undefined) inspect(next, false);
    }
    $('assist-detail-prev').onclick = () => navigateDetail(-1);
    $('assist-detail-next').onclick = () => navigateDetail(1);
    $('assist-delete').onclick = () => {
      if (selected === null) return;
      pendingDelete = selected;
      const description = manual ? 'L’evento isolato verrà rimosso.' :
        'Tutti i record dell’episodio verranno rimossi dai risultati di questa modalità fino alla prossima importazione.';
      $('assist-delete-description').textContent = $('assist-detail-title').textContent + '. ' + description +
        ' I file della registrazione restano disponibili.';
      deleteDialog.returnValue = '';
      deleteDialog.showModal();
    };
    deleteDialog.onclose = () => {
      const id = pendingDelete;
      pendingDelete = null;
      if (deleteDialog.returnValue !== 'delete' || id === null || !analysis) return;
      const current = eventIds.indexOf(id);
      if (current < 0) return;
      const next = eventIds[current + 1] ?? eventIds[current - 1];
      if (manual) {
        ignoredRecords.delete(id);
        events.delete(id);
        if (!events.size) {
          resetResult('Nessun evento isolato.');
          $('assist-status').focus();
          return;
        }
        analysis = manualEvents.analysis(recording.header, events);
      } else {
        const event = eventAt(id);
        for (let index = event.first; index <= event.last; index++) {
          deletedRecords.add(index);
          ignoredRecords.delete(index);
        }
      }
      selected = null;
      detail.hidden = true;
      page = 0;
      showResults();
      if (next !== undefined) inspect(next);
      else $('assist-status').focus();
    };
    function line(ctx, x1, y1, x2, y2) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    function draw() {
      drawOverview();
      drawDetailChart();
      if (automatic || manual || !analysis || !canvas.clientWidth) return;
      const width = canvas.clientWidth, height = 245, ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext('2d');
      ctx.scale(ratio, ratio);
      const ink = window.getComputedStyle(document.body).color;
      const left = Math.min(74, width * .26), right = width - 12, top = 23, bottom = 212;
      const { values, hits, threshold } = analysis;
      let min = threshold, max = threshold;
      for (const value of values) {
        if (value === null) continue;
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
      if (min === max) {
        const padding = Math.max(.01, Math.abs(min) * .01);
        const low = min - padding, high = max + padding;
        min = Number.isFinite(low) ? low : min;
        max = Number.isFinite(high) ? high : max;
      }
      const x = i => left + (right - left) * (values.length === 1 ? .5 : i / (values.length - 1));
      const span = max - min;
      const y = v => bottom - (Number.isFinite(span) ? (v - min) / span :
        (v / 2 - min / 2) / (max / 2 - min / 2)) * (bottom - top);
      canvas.setAttribute('aria-label', analysis.channel.code + ' · ' + roles[analysis.field.role] +
        ' · ' + unit(analysis.channel) + ' · soglia ' + fmt(threshold));
      ctx.fillStyle = ink;
      ctx.font = '12px system-ui';
      ctx.fillText(unit(analysis.channel), 4, 15, width - 8);
      for (let i = 0; i <= 4; i++) {
        const value = min * (1 - i / 4) + max * i / 4;
        ctx.fillText(fmt(value), 4, y(value) + 4, left - 8);
        ctx.strokeStyle = '#8885';
        line(ctx, left, y(value), right, y(value));
      }
      ctx.fillText(recording.timestamp(analysis.first).slice(11), left, height - 7);
      if (analysis.first !== analysis.last) {
        ctx.textAlign = 'right';
        ctx.fillText(recording.timestamp(analysis.last).slice(11), right, height - 7);
        ctx.textAlign = 'left';
      }
      ctx.strokeStyle = '#bd6634';
      ctx.setLineDash([5, 4]);
      line(ctx, left, y(threshold), right, y(threshold));
      ctx.setLineDash([]);
      ctx.strokeStyle = '#3478df';
      ctx.beginPath();
      let previous = false;
      values.forEach((value, i) => {
        if (value !== null) {
          if (previous) ctx.lineTo(x(i), y(value));
          else ctx.moveTo(x(i), y(value));
        }
        previous = value !== null;
      });
      ctx.stroke();
      values.forEach((value, i) => {
        if (value === null) return;
        const isolated = (i === 0 || values[i - 1] === null) && (i === values.length - 1 || values[i + 1] === null);
        if (!hits[i] && !isolated) return;
        ctx.fillStyle = hits[i] ? '#d2552e' : '#3478df';
        const size = hits[i] ? 6 : 3;
        ctx.fillRect(x(i) - size / 2, y(value) - size / 2, size, size);
      });
      if (selected !== null) {
        ctx.strokeStyle = ink;
        line(ctx, x(measurement - analysis.first), top, x(measurement - analysis.first), bottom);
      }
    }
    family.onchange = () => {
      const channels = family.value ? recording.channels.filter(c => c.family === family.value) : [];
      options(channel, channels.map(c => [c.code, c.label + ' · ' + unit(c)]));
      channel.disabled = !channels.length;
      channelChanged();
    };
    channel.onchange = channelChanged;
    for (const input of [role, direction, first, last]) input.onchange = () => { clearTimeout(timer); run(); };
    limit.oninput = () => {
      clearTimeout(timer);
      resetResult('Analisi in corso…');
      timer = setTimeout(run, 120);
    };
    $('assist-full').onclick = () => { clearTimeout(timer); fullWindow(); run(); };
    $('assist-prev').onclick = () => { if (page > 0) { page--; renderPage(); } };
    $('assist-next').onclick = () => { if ((page + 1) * pageSize < eventIds.length) { page++; renderPage(); } };
    window.addEventListener('resize', draw);
    if (manual) {
      $('assist-records-title').textContent = 'Elenco degli eventi isolati';
      $('assist-detail-prev').setAttribute('aria-label', 'Evento isolato precedente');
      $('assist-detail-next').setAttribute('aria-label', 'Evento isolato successivo');
      $('assist-overview-hint').textContent = 'Le fasce indicano gli intervalli annotati. Le curve mostrano i record integrati disponibili.';
    } else if (automatic) {
      $('assist-records-title').textContent = 'Episodi rilevati · ANT';
      $('assist-criteria').replaceChildren(...antSearch.criteria.map(text => element('li', text)));
    }
    function activate() {
      if (automatic && !analysis) run();
      else draw();
    }
    return { setRecording, activate, addEvent };
  }
  return { create, scan, groupEpisodes, recordFamilies, reportPages };
});

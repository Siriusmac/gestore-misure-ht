/* Confronto di due intervalli della stessa registrazione. */
(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./decoder.js') : root.HTDecoder);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTComparative = api;
})(globalThis, function (decoder) {
  'use strict';
  const colors = ['#3478df', '#bc601e'];
  const roles = { Avg: 'Media (Avg)', Max: 'Massimo (Max)', Min: 'Minimo (Min)', Value: 'Valore' };
  const time = stamp => stamp.replace('T', ' ');
  const unit = channel => channel.unit || (channel.family === 'Fattori di potenza' ? 'adimensionale' : 'unità da validare');
  const duration = (recording, { first, last }) => (last - first + 1) * recording.header.periodSeconds;

  function initialRanges(count) {
    const length = Math.max(1, Math.floor(count / 4));
    return [{ first: 0, last: length - 1 }, { first: count - length, last: count - 1 }];
  }

  function measure(recording, field, { first, last }) {
    const values = [];
    let min = Infinity, max = -Infinity, mean = 0, valid = 0;
    for (let index = first; index <= last; index++) {
      const sample = recording.fieldSample(index, field.index);
      const value = decoder.usable(sample) ? sample.value : null;
      values.push(value);
      if (value === null) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
      mean += (value - mean) / ++valid;
    }
    return { values, valid, excluded: values.length - valid,
      min: valid ? min : null, max: valid ? max : null, mean: valid ? mean : null };
  }

  function description(recording, range) {
    const { startCivilMs, periodSeconds } = recording.header;
    const end = decoder.civilTime(startCivilMs + (range.last + 1) * periodSeconds * 1000);
    return time(recording.timestamp(range.first)) + ' – ' + time(end) + ' · ' + duration(recording, range) +
      ' s · ' + (range.last - range.first + 1) + ' record';
  }

  function frame(width, count) {
    const left = 64, right = width - 18;
    const x = index => count === 1 ? (left + right) / 2 : left + (right - left) * index / (count - 1);
    return { left, right, x };
  }

  function plot(ctx, width, height, series, options) {
    const { fmt, ink, axis, shade, count, label } = options;
    const { left, right, x } = frame(width, count);
    const top = 29, bottom = height - 33;
    if (shade) shade(left, right, x, top, bottom);
    const available = series.filter(item => item.valid);
    let min = Math.min(...available.map(item => item.min));
    let max = Math.max(...available.map(item => item.max));
    ctx.font = '12px system-ui';
    ctx.fillStyle = ink;
    ctx.fillText(axis, 8, 17, Math.max(0, width - 16));
    ctx.fillText(label(0), left, height - 9, (right - left) / 2);
    if (count > 1) {
      ctx.textAlign = 'right';
      ctx.fillText(label(count - 1), right, height - 9, (right - left) / 2);
      ctx.textAlign = 'left';
    }
    if (!available.length) {
      ctx.fillText('Nessun campione valutabile', left, 55, right - left);
      return;
    }
    if (min === max) {
      const padding = Math.max(.01, Math.abs(min) * .01);
      min -= padding;
      max += padding;
    }
    const y = value => bottom - (value - min) / (max - min) * (bottom - top);
    for (let tick = 0; tick <= 4; tick++) {
      const value = min + (max - min) * tick / 4;
      const at = bottom - (bottom - top) * tick / 4;
      ctx.fillText(fmt(value), 5, at + 4, left - 12);
      ctx.fillStyle = '#8885';
      ctx.fillRect(left, at, right - left, 1);
      ctx.fillStyle = ink;
    }
    series.forEach(({ values, color, dashed }) => {
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash(dashed ? [6, 4] : []);
      ctx.beginPath();
      let previous = false;
      values.forEach((value, i) => {
        if (value === null) { previous = false; return; }
        if (previous) ctx.lineTo(x(i), y(value));
        else ctx.moveTo(x(i), y(value));
        if (!previous && (i === values.length - 1 || values[i + 1] === null)) ctx.fillRect(x(i) - 2, y(value) - 2, 4, 4);
        previous = true;
      });
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  function create(document, window, fmt, downloadReport) {
    const $ = id => document.getElementById('comparative-' + id);
    const preview = $('preview'), source = $('source'), families = $('families'), status = $('status');
    const sliders = ['a-first', 'a-last', 'b-first', 'b-last'].map($);
    let recording = null, ranges = [], entries = [], reference = null, compared = false, drag = null;

    function element(tag, label) {
      const node = document.createElement(tag);
      if (label !== undefined) node.textContent = label;
      return node;
    }
    function fillOptions(select, choices) {
      select.replaceChildren();
      for (const [value, label] of choices) {
        const option = element('option', label);
        option.value = value;
        select.append(option);
      }
    }
    function labeled(container, label, input) {
      const wrapper = element('label', label);
      wrapper.append(input);
      container.append(wrapper);
    }
    function setRecording(next) {
      recording = next;
      entries = [];
      compared = false;
      drag = null;
      reference = null;
      status.textContent = '';
      $('results').hidden = $('pdf').disabled = true;
      families.replaceChildren();
      source.replaceChildren();
      if (!next) return;
      ranges = initialRanges(next.header.count);
      for (const slider of sliders) {
        slider.min = '0';
        slider.max = String(next.header.count - 1);
        slider.step = '1';
        slider.disabled = next.header.count === 1;
      }
      const groups = new Map();
      for (const channel of next.channels) {
        if (!groups.has(channel.family)) groups.set(channel.family, []);
        groups.get(channel.family).push(channel);
      }
      fillOptions(source, next.channels.map(channel => [channel.code, channel.code + ' · ' + channel.label]));
      source.value = 'V1';
      entries = Array.from(groups, ([name, channels], index) => familyPanel(name, channels, index === 0));
      setReference();
      reflectRanges();
    }
    function setReference() {
      const channel = recording.channel(source.value);
      reference = { channel, ...measure(recording, channel.fields[0], { first: 0, last: recording.header.count - 1 }) };
    }
    function reflectRanges() {
      sliders.forEach((slider, endpoint) => {
        const range = ranges[endpoint >> 1];
        const index = endpoint % 2 ? range.last : range.first;
        slider.value = String(index);
        slider.setAttribute('aria-valuetext', time(recording.timestamp(index)));
      });
      ranges.forEach((range, i) => {
        $(i ? 'b-label' : 'a-label').textContent = description(recording, range) + ' · fine esclusa';
      });
    }
    function setEndpoint(endpoint, index) {
      const range = ranges[endpoint >> 1], key = endpoint % 2 ? 'last' : 'first';
      const next = endpoint % 2 ? Math.max(range.first, index) : Math.min(range.last, index);
      if (range[key] === next) {
        sliders[endpoint].value = String(next);
        return;
      }
      range[key] = next;
      if (compared) status.textContent = 'Intervalli modificati. Premi «Confronta intervalli» per aggiornare i risultati.';
      compared = false;
      $('results').hidden = $('pdf').disabled = true;
      reflectRanges();
      drawPreview();
    }
    function endpointAt(x, width) {
      const { x: at } = frame(width, recording.header.count);
      const indices = ranges.flatMap(range => [range.first, range.last]);
      return indices.reduce((closest, index, endpoint) =>
        Math.abs(at(index) - x) < Math.abs(at(indices[closest]) - x) ? endpoint : closest, 0);
    }
    function movePointer(event) {
      const bounds = preview.getBoundingClientRect();
      const { left, right } = frame(bounds.width, recording.header.count);
      const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left - left) / (right - left)));
      const index = Math.round(fraction * (recording.header.count - 1));
      const range = ranges[drag.endpoint >> 1];
      if (drag.ambiguous && index !== range.first) {
        drag.endpoint = (drag.endpoint & ~1) + Number(index > range.first);
        drag.ambiguous = false;
      }
      setEndpoint(drag.endpoint, index);
    }
    preview.onpointerdown = event => {
      if (!recording || event.button !== 0 || drag !== null || recording.header.count === 1) return;
      const bounds = preview.getBoundingClientRect();
      const endpoint = endpointAt(event.clientX - bounds.left, bounds.width);
      const range = ranges[endpoint >> 1];
      drag = { id: event.pointerId, endpoint, ambiguous: range.first === range.last };
      preview.setPointerCapture(event.pointerId);
      movePointer(event);
    };
    preview.onpointermove = event => {
      if (event.pointerId === drag?.id) movePointer(event);
    };
    preview.onlostpointercapture = () => { drag = null; };
    sliders.forEach((slider, endpoint) => { slider.oninput = () => setEndpoint(endpoint, Number(slider.value)); });
    source.onchange = () => { setReference(); drawPreview(); };

    function drawPreview(canvas = preview, pdf = false) {
      if (!reference) return;
      const count = recording.header.count;
      const label = i => recording.timestamp(i).slice(11);
      const shade = (left, right, x, top, bottom) => {
        const half = count > 1 ? (right - left) / (count - 1) / 2 : (right - left) / 2;
        ranges.forEach(({ first, last }, i) => {
          const from = Math.max(left, x(first) - half), to = Math.min(right, x(last) + half);
          ctx.fillStyle = i ? '#bc601e25' : '#3478df25';
          ctx.fillRect(from, top, to - from, bottom - top);
          ctx.strokeStyle = colors[i];
          ctx.lineWidth = 2;
          ctx.setLineDash(i ? [6, 4] : []);
          for (const index of new Set([first, last])) {
            ctx.beginPath(); ctx.moveTo(x(index), top); ctx.lineTo(x(index), bottom); ctx.stroke();
          }
          ctx.setLineDash([]);
        });
      };
      const ink = pdf ? '#172234' : window.getComputedStyle(document.body).color;
      const { ctx, width, height } = canvasFrame(canvas, pdf);
      if (!width) return;
      const axis = reference.channel.code + ' · ' + roles[reference.channel.fields[0].role] + ' · ' + unit(reference.channel) +
        (pdf ? ' · Intervalli sulla registrazione · A blu, B arancione' : '');
      canvas.setAttribute('aria-label', 'Grafico di selezione. ' + axis);
      plot(ctx, width, height, [{ ...reference, color: ink }], { fmt, ink, axis, shade, count, label });
    }
    function canvasFrame(canvas, pdf) {
      const width = pdf ? 1120 : canvas.clientWidth, height = pdf ? 355 : 245;
      if (!width) return { width };
      const ratio = pdf ? 2 : window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext('2d');
      ctx.scale(ratio, ratio);
      if (pdf) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
      }
      return { ctx, width, height };
    }
    function familyPanel(name, channels, open) {
      const panel = element('details');
      panel.className = 'comparative-family';
      panel.open = open;
      panel.append(element('summary', name));
      const controls = element('div'), channel = element('select'), stat = element('select');
      controls.className = 'controls';
      labeled(controls, 'Canale · ' + name, channel);
      labeled(controls, 'Statistica · ' + name, stat);
      panel.append(controls);
      const canvas = element('canvas'), stats = element('p');
      canvas.className = 'comparative-plot';
      canvas.setAttribute('role', 'img');
      panel.append(canvas, stats);
      families.append(panel);
      fillOptions(channel, channels.map(item => [item.code, item.code + ' · ' + item.label]));
      const entry = { name, panel, channel, stat, canvas, stats, data: null };
      const channelChanged = () => {
        const selected = recording.channel(channel.value);
        fillOptions(stat, selected.fields.map(field => [field.role, roles[field.role]]));
        stat.onchange();
      };
      stat.onchange = () => {
        entry.data = null;
        if (compared && panel.open) drawFamily(entry);
      };
      channel.onchange = channelChanged;
      panel.ontoggle = () => { if (panel.open && compared) drawFamily(entry); };
      channelChanged();
      return entry;
    }
    function dataFor(entry) {
      if (entry.data) return entry.data;
      const channel = recording.channel(entry.channel.value);
      const field = channel.fields.find(item => item.role === entry.stat.value);
      const series = ranges.map((range, i) => ({ ...measure(recording, field, range), color: colors[i], dashed: !!i }));
      const [a, b] = series;
      const delta = a.valid && b.valid ? b.mean - a.mean : null;
      return entry.data = { channel, field, series, delta };
    }
    const number = value => value === null ? '—' : fmt(value);
    function drawFamily(entry, canvas = entry.canvas, pdf = false) {
      const { channel, field, series, delta } = dataFor(entry);
      const axis = channel.code + ' · ' + roles[field.role] + ' · ' + unit(channel);
      const count = Math.max(...series.map(item => item.values.length));
      const label = index => index * recording.header.periodSeconds + ' s';
      const ink = pdf ? '#172234' : window.getComputedStyle(document.body).color;
      const { ctx, width, height } = canvasFrame(canvas, pdf);
      if (!width) return;
      canvas.setAttribute('aria-label', entry.name + '. ' + axis + '. Curve A e B sul tempo trascorso.');
      plot(ctx, width, height, series, { fmt, ink, axis, count, label });
      if (!pdf) {
        const rows = series.map(({ mean, min, max, valid, excluded }, i) =>
          (i ? 'B' : 'A') + ' · media ' + number(mean) + ' · min ' + number(min) + ' · max ' + number(max) +
          ' · ' + valid + ' validi, ' + excluded + ' esclusi');
        entry.stats.textContent = rows.join(' | ') + ' | Differenza tra medie (B − A) ' + number(delta) + ' · ' + unit(channel);
      }
    }
    function draw() {
      if (!recording || $('mode').hidden) return;
      drawPreview();
      if (compared) for (const entry of entries) if (entry.panel.open) drawFamily(entry);
    }
    function compare() {
      compared = true;
      $('results').hidden = $('pdf').disabled = false;
      const overlap = Math.min(ranges[0].last, ranges[1].last) - Math.max(ranges[0].first, ranges[1].first) + 1;
      status.textContent = 'Confronto pronto. A blu, linea continua · B arancione, tratteggio.' +
        (overlap > 0 ? ' Gli intervalli condividono ' + overlap + ' record.' : '');
      for (const entry of entries) {
        entry.data = null;
        if (entry.panel.open) drawFamily(entry);
      }
    }
    function reportPages() {
      const overview = [];
      const line = (text, x, y, size = 10, bold = false) => ({ text, x, y, size, bold });
      overview.push(line('Confronto tra intervalli · PQA820', 27, 559, 17, true));
      for (const [i, range] of ranges.entries()) {
        overview.push(line((i ? 'B' : 'A') + ' · ' + description(recording, range), 27, 531 - i * 19, 12));
      }
      overview.push(line('Ora dello strumento senza fuso · fine esclusa · periodo di integrazione ' +
        recording.header.periodSeconds + ' s.', 27, 489));
      overview.push(line('Le curve partono da 0 s. A blu, linea continua. B arancione, linea tratteggiata.', 27, 470));
      overview.push(line('Le statistiche usano i campioni valutabili del canale e della statistica scelti per famiglia.', 27, 451));
      overview.push(line('Il grafico della registrazione con gli intervalli A e B è in ultima pagina.', 27, 432));
      overview.push(line('FFFF00 è escluso dai calcoli. La differenza fra medie è B meno A.', 27, 413));
      const pages = [overview];
      for (const entry of entries) {
        const { channel, field, series, delta } = dataFor(entry);
        const image = element('canvas');
        drawFamily(entry, image, true);
        const lines = [
          line(entry.name, 27, 559, 17, true),
          line(channel.code + ' · ' + roles[field.role] + ' · ' + unit(channel), 27, 533, 12),
          line('Tempo trascorso dal primo record · A blu, linea continua · B arancione, tratteggio', 27, 512)
        ];
        for (const [i, { mean, min, max, valid, excluded }] of series.entries()) {
          lines.push(line((i ? 'B' : 'A') + ' · Media ' + number(mean) + ' · Min ' + number(min) + ' · Max ' + number(max) +
            ' · ' + valid + ' validi, ' + excluded + ' esclusi', 27, 489 - i * 18));
        }
        lines.push(line('Differenza tra medie (B meno A) ' + number(delta), 27, 450, 11, true));
        pages.push({ lines, image });
      }
      return pages;
    }
    $('run').onclick = () => { if (recording) compare(); };
    $('pdf').onclick = () => {
      if (!compared) return;
      try {
        const canvas = element('canvas');
        drawPreview(canvas, true);
        downloadReport(canvas, reportPages());
      } catch {
        status.textContent = 'Impossibile generare il report comparativo.';
      }
    };
    window.addEventListener('resize', draw);
    return { setRecording, draw };
  }
  return { create, initialRanges, measure, description };
});

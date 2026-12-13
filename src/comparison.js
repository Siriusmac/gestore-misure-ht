/* Soglie e confronto temporale sul modello del decoder. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTComparison = api;
})(globalThis, function () {
  'use strict';
  const colors = ['#3478df', '#c26717', '#16816b', '#a348b9', '#c14864', '#087d9a', '#8a6d12', '#696fdb'];
  const roleNames = { Avg: 'Media (Avg)', Max: 'Massimo (Max)', Min: 'Minimo (Min)', Value: 'Valore' };
  const decimal = value => {
    const text = value.trim().replace(',', '.');
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text) && Number.isFinite(Number(text))
      ? Number(text) : null;
  };
  const exceeds = (value, limit, direction) => Number.isFinite(value) && Number.isFinite(limit) &&
    (direction === 'below' ? value < limit : value > limit);
  const unitLabel = channel => channel.unit || (channel.family === 'Fattori di potenza' ? 'adimensionale' : 'unità da validare');
  const groupKey = channel => channel.unit || (channel.family === 'Fattori di potenza' ? 'fattori' : channel.code);
  function rangeSeries(recording, field, first, last, limit, direction) {
    const values = [], hits = [];
    let count = 0, missing = 0;
    for (let r = first; r <= last; r++) {
      const sample = recording.fieldSample(r, field.index);
      const value = Number.isFinite(sample.value) && sample.status !== 'marcatore_candidato_FFFF00' ? sample.value : null;
      // Converti una sola volta dal decimale esatto, come avviene per la soglia digitata.
      const comparable = value === null ? null : Number(sample.mantissa + 'e' + sample.exponent);
      const hit = exceeds(comparable, limit, direction);
      values.push(value);
      hits.push(hit);
      if (value === null) missing++;
      if (hit) count++;
    }
    return { values, hits, count, missing };
  }

  function timeWindow(recording, from, to) {
    // UTC è usato solo per sottrarre due orari civili sulla stessa griglia.
    const start = Date.parse(from + 'Z'), end = Date.parse(to + 'Z');
    const { startCivilMs, periodSeconds, count } = recording.header;
    const step = periodSeconds * 1000;
    const first = Math.ceil((start - startCivilMs) / step);
    const last = Math.floor((end - startCivilMs) / step);
    if (!Number.isFinite(first) || !Number.isFinite(last) || start < startCivilMs ||
        end > startCivilMs + (count - 1) * step || first > last) return null;
    return { first, last };
  }

  function scale(entries) {
    let min = Infinity, max = -Infinity;
    for (const { data } of entries) {
      for (const value of data.values) {
        if (value === null) continue;
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
    if (min === Infinity) return null;
    for (const { threshold } of entries) {
      if (threshold === null) continue;
      min = Math.min(min, threshold);
      max = Math.max(max, threshold);
    }
    if (min === max) {
      const delta = Math.max(.01, Math.abs(min) * .01);
      min -= delta;
      max += delta;
    }
    return { min, max };
  }

  function create(document, window, selectedCode, fmt) {
    const $ = id => document.getElementById(id);
    const controls = $('compare-controls'), series = $('compare-series'), form = $('compare-window');
    const plots = $('compare-plots'), cursor = $('compare-cursor'), firstInput = $('compare-first'), lastInput = $('compare-last');
    const entries = new Map(), families = new Map();
    const message = text => { $('compare-message').textContent = text; };
    let recording = null, first = 0, last = 0, position = 0, panels = [];
    function element(tag, label) {
      const node = document.createElement(tag);
      if (label !== undefined) node.textContent = label;
      return node;
    }
    function select(options) {
      const node = element('select');
      for (const [value, label] of options) {
        const option = element('option', label);
        option.value = value;
        node.append(option);
      }
      return node;
    }
    function labeled(container, label, input) {
      const wrapper = element('label', label);
      wrapper.append(input);
      container.append(wrapper);
    }
    function setRecording(next) {
      recording = next;
      entries.clear();
      families.clear();
      position = 0;
      panels = [];
      for (const id of ['compare-series', 'compare-plots', 'compare-values']) $(id).replaceChildren();
      for (const id of ['compare-message', 'compare-time', 'compare-window-label', 'pdf-status']) $(id).textContent = '';
      controls.hidden = form.hidden = $('compare-window-label').hidden = true;
      if (next) {
        firstInput.min = lastInput.min = next.header.start;
        firstInput.max = lastInput.max = next.header.last;
        setWindow(0, next.header.count - 1);
      }
    }
    function showWindow() {
      if (!recording) return;
      form.hidden = $('compare-window-label').hidden = false;
    }
    function setWindow(start, end) {
      first = start;
      last = end;
      position = Math.min(last, Math.max(first, position));
      firstInput.value = recording.timestamp(first);
      lastInput.value = recording.timestamp(last);
      cursor.min = String(first + 1);
      cursor.max = String(last + 1);
      cursor.value = String(position + 1);
      $('compare-window-label').textContent = 'Da ' + recording.timestamp(first).replace('T', ' ') +
        ' a ' + recording.timestamp(last).replace('T', ' ') + ' · ' + (last - first + 1) + ' record';
      render();
    }
    function removeEntries(family, codes, feedback) {
      for (const code of codes) {
        entries.get(code).box.remove();
        entries.delete(code);
        family.codes.delete(code);
      }
      if (!family.codes.size) {
        family.module.remove();
        families.delete(family.name);
      }
      controls.hidden = entries.size === 0;
      message(feedback);
      render();
      if (!families.has(family.name)) $('compare-add').focus();
    }
    function familyModule(name) {
      if (families.has(name)) return families.get(name);
      const module = element('section');
      module.className = 'measure-module compare-family';
      module.setAttribute('aria-label', name);
      const header = element('div');
      header.className = 'module-heading';
      header.append(element('h3', name));
      const remove = element('button', 'Elimina');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Elimina famiglia ' + name);
      header.append(remove);
      const settings = element('div'), charts = element('div');
      const details = element('details');
      details.className = 'family-chart-toggle';
      details.append(element('summary', 'Visualizza grafico'));
      charts.className = 'family-charts';
      details.append(charts);
      details.ontoggle = () => { if (details.open) drawCursor(); };
      module.append(header);
      module.append(settings);
      module.append(details);
      const family = { name, module, settings, charts, codes: new Set() };
      remove.onclick = () => removeEntries(family, [...family.codes], name + ' eliminata dal confronto.');
      families.set(name, family);
      series.append(module);
      return family;
    }
    function addSeries() {
      if (!recording) return;
      const channel = recording.channel(selectedCode());
      if (entries.has(channel.code)) {
        message(channel.code + ' è già nel confronto.');
        return;
      }
      const colorsInUse = new Set(Array.from(entries.values(), entry => entry.color));
      const color = colors.find(color => !colorsInUse.has(color));
      if (!color) {
        message('Puoi confrontare fino a otto canali.');
        return;
      }
      const family = familyModule(channel.family);
      const box = element('fieldset');
      box.className = 'compare-series';
      const legend = element('legend', channel.label + ' · ' + unitLabel(channel));
      legend.style.borderLeft = '4px solid ' + color;
      box.append(legend);
      const fields = element('div');
      fields.className = 'controls';
      const role = select(channel.fields.map(field => [field.role, roleNames[field.role]]));
      const direction = select([['above', 'Sopra'], ['below', 'Sotto']]);
      const limit = element('input');
      limit.type = 'text';
      limit.inputMode = 'decimal';
      limit.placeholder = 'Facoltativa';
      const remove = element('button', 'Rimuovi canale');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Rimuovi ' + channel.code + ' dal confronto');
      labeled(fields, 'Statistica', role);
      labeled(fields, 'Evidenzia valori', direction);
      labeled(fields, 'Soglia · ' + unitLabel(channel), limit);
      fields.append(remove);
      box.append(fields);
      const summary = element('p');
      summary.setAttribute('aria-live', 'polite');
      box.append(summary);
      entries.set(channel.code, { channel, color, role, direction, limit, summary, box, data: null, threshold: null });
      family.codes.add(channel.code);
      family.settings.append(box);
      controls.hidden = false;
      showWindow();
      message(channel.code + ' aggiunto al confronto.');
      role.onchange = direction.onchange = render;
      limit.oninput = render;
      remove.onclick = () => {
        removeEntries(family, [channel.code], channel.code + ' rimosso dal confronto.');
        if (families.has(family.name)) $('compare-add').focus();
      };
      render();
    }

    function chart(container, group, individualAxes) {
      const canvas = element('canvas'), scroll = element('div');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', (individualAxes ? 'Riepilogo sovrapposto di ' : 'Grafico sincronizzato di ') +
        group.map(e => e.channel.code).join(', '));
      const legend = element('ul');
      legend.className = 'compare-key';
      for (const entry of group) {
        const label = element('li', entry.channel.code + ' · ' + roleNames[entry.role.value] + ' · ' + unitLabel(entry.channel));
        label.style.borderLeft = '4px solid ' + entry.color;
        legend.append(label);
      }
      container.append(legend);
      scroll.className = 'chart-scroll';
      const grouped = new Map();
      for (const entry of group) {
        const key = individualAxes ? entry.channel.code : groupKey(entry.channel);
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(entry);
      }
      const axes = Array.from(grouped.values(), sameScale => ({
        entries: sameScale,
        color: individualAxes ? sameScale[0].color : null,
        title: individualAxes ? sameScale[0].channel.code : unitLabel(sameScale[0].channel),
        limits: scale(sameScale)
      }));
      if (axes.length > 1) {
        canvas.style.minWidth = (axes.length * 68 + 260) + 'px';
        scroll.tabIndex = 0;
        scroll.setAttribute('aria-label', 'Grafico con scale Y, scorribile orizzontalmente sui display stretti');
      }
      scroll.append(canvas);
      container.append(scroll);
      canvas.onclick = event => {
        const { left, right } = frame(canvas.clientWidth, axes.length);
        const fraction = Math.max(0, Math.min(1, (event.clientX - canvas.getBoundingClientRect().left - left) / (right - left)));
        position = first + Math.round(fraction * (last - first));
        cursor.value = String(position + 1);
        drawCursor();
      };
      return { canvas, axes };
    }
    function render() {
      plots.replaceChildren();
      panels = [];
      if (!recording || !entries.size) {
        $('compare-values').replaceChildren();
        $('compare-time').textContent = '';
        return;
      }
      for (const entry of entries.values()) {
        const field = entry.channel.fields.find(field => field.role === entry.role.value);
        entry.threshold = decimal(entry.limit.value);
        entry.data = rangeSeries(recording, field, first, last, entry.threshold, entry.direction.value);
        const invalid = !!entry.limit.value.trim() && entry.threshold === null;
        entry.limit.setAttribute('aria-invalid', String(invalid));
        const countLabel = invalid ? 'Inserisci un numero valido.' : entry.threshold === null ? 'Soglia non impostata.' :
          entry.data.count + ' record oltre soglia su ' + (last - first + 1 - entry.data.missing) + ' valutabili.';
        entry.summary.textContent = countLabel + (entry.data.missing ? ' Valori esclusi: ' + entry.data.missing + '.' : '');
      }
      for (const family of families.values()) {
        family.charts.replaceChildren();
        const group = Array.from(family.codes, code => entries.get(code));
        panels.push(chart(family.charts, group, false));
      }
      panels.push(chart(plots, [...entries.values()], true));
      drawCursor();
    }

    function frame(width, count) {
      const spacing = count > 1 ? 68 : Math.min(76, width * .28);
      const leftCount = Math.ceil(count / 2);
      const left = spacing * leftCount;
      const right = Math.max(left + 1, width - spacing * (count - leftCount) - 12);
      return { left, right, spacing, leftCount };
    }
    function paint(panel) {
      const { canvas, axes } = panel;
      const width = canvas.clientWidth, height = 254, ratio = window.devicePixelRatio || 1;
      if (!width) return;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext('2d');
      ctx.scale(ratio, ratio);
      drawChart(ctx, axes, width, height, window.getComputedStyle(document.body).color, true);
    }
    function drawChart(ctx, axes, width, height, ink, withCursor) {
      const { left, right, spacing, leftCount } = frame(width, axes.length), top = 29, bottom = height - 35;
      const x = r => left + (right - left) * (last === first ? .5 : (r - first) / (last - first));
      ctx.fillStyle = ink;
      ctx.font = '11px system-ui';
      ctx.fillText(recording.timestamp(first).slice(11), left, height - 12);
      if (first !== last) {
        ctx.textAlign = 'right';
        ctx.fillText(recording.timestamp(last).slice(11), right, height - 12);
        ctx.textAlign = 'left';
      }
      for (let tick = 0; tick <= 4; tick++) {
        const yTick = top + (bottom - top) * tick / 4;
        ctx.strokeStyle = '#8885';
        line(ctx, left, yTick, right, yTick);
      }
      axes.forEach(({ entries, title, limits, color }, axis) => {
        const onLeft = axis < leftCount;
        const axisX = onLeft ? spacing * (axis + 1) - 5 : right + 5 + spacing * (axis - leftCount);
        const labelX = onLeft ? axisX - spacing + 7 : axisX + 5;
        ctx.fillStyle = ctx.strokeStyle = color || ink;
        ctx.fillText(title, labelX, 16, spacing - 10);
        line(ctx, axisX, top, axisX, bottom);
        if (!limits) {
          ctx.fillText('—', labelX, (top + bottom) / 2);
          return;
        }
        const { min, max } = limits;
        const span = max - min;
        const normalized = value => Number.isFinite(span) ? (value - min) / span :
          (value / 2 - min / 2) / (max / 2 - min / 2);
        const y = value => bottom - normalized(value) * (bottom - top);
        for (let tick = 0; tick <= 4; tick++) {
          const value = min * (1 - tick / 4) + max * (tick / 4);
          ctx.fillText(fmt(value), labelX, y(value) + 4, spacing - 10);
          line(ctx, axisX, y(value), axisX + (onLeft ? -3 : 3), y(value));
        }
        for (const entry of entries) paintSeries(ctx, entry, x, y, left, right);
      });
      if (axes.every(axis => axis.limits === null)) {
        ctx.fillStyle = ink;
        ctx.fillText('Nessun valore valutabile', left + 6, 48);
      }
      if (withCursor) {
        const at = x(position);
        ctx.save();
        ctx.strokeStyle = '#101b2c';
        ctx.lineWidth = 5;
        line(ctx, at, top, at, bottom);
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 3;
        line(ctx, at, top, at, bottom);
        ctx.restore();
      }
    }
    function summaryImage() {
      if (!recording || !entries.size) return null;
      const canvas = element('canvas');
      const width = 1120, height = 720;
      canvas.width = width * 2;
      canvas.height = height * 2;
      const ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#172234';
      ctx.font = 'bold 25px system-ui';
      ctx.fillText('Riepilogo delle misure · PQA820', 22, 38);
      ctx.font = '14px system-ui';
      ctx.fillText(recording.timestamp(first).replace('T', ' ') + ' – ' +
        recording.timestamp(last).replace('T', ' ') + ' · ora dello strumento senza fuso · ' +
        recording.header.periodSeconds + ' s per record', 22, 64);
      const group = [...entries.values()];
      group.forEach((entry, i) => {
        const x = 22 + (i % 2) * 544, y = 93 + Math.floor(i / 2) * 22;
        ctx.fillStyle = entry.color;
        ctx.fillRect(x, y - 10, 12, 4);
        ctx.fillStyle = '#172234';
        const threshold = entry.threshold === null ? '' :
          ' · soglia ' + (entry.direction.value === 'below' ? '< ' : '> ') + fmt(entry.threshold);
        ctx.fillText(entry.channel.code + ' · ' + roleNames[entry.role.value] + ' · ' +
          unitLabel(entry.channel) + threshold, x + 20, y, 506);
      });
      const chartTop = 107 + Math.ceil(group.length / 2) * 22;
      ctx.save();
      ctx.translate(22, chartTop);
      const overview = panels[panels.length - 1];
      drawChart(ctx, overview.axes, width - 44, height - chartTop - 49, '#172234', false);
      ctx.restore();
      ctx.fillStyle = '#334154';
      ctx.font = '13px system-ui';
      ctx.fillText('Scale Y indipendenti · Linee tratteggiate: soglie · Punti evidenziati: superamenti · FFFF00 esclusi', 22, height - 23);
      return canvas;
    }
    function paintSeries(ctx, entry, x, y, left, right) {
      ctx.strokeStyle = ctx.fillStyle = entry.color;
      if (entry.threshold !== null) {
        ctx.setLineDash([5, 4]);
        line(ctx, left, y(entry.threshold), right, y(entry.threshold));
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      let connected = false;
      entry.data.values.forEach((value, i) => {
        if (value === null) {
          connected = false;
          return;
        }
        if (connected) ctx.lineTo(x(i + first), y(value));
        else ctx.moveTo(x(i + first), y(value));
        connected = true;
      });
      ctx.stroke();
      entry.data.values.forEach((value, i, values) => {
        if (value === null) return;
        const isolated = (i === 0 || values[i - 1] === null) && (i === values.length - 1 || values[i + 1] === null);
        if (isolated || entry.data.hits[i]) {
          const size = entry.data.hits[i] ? 6 : 3;
          ctx.fillRect(x(i + first) - size / 2, y(value) - size / 2, size, size);
        }
      });
    }
    function line(ctx, x1, y1, x2, y2) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    function drawCursor() {
      if (!recording || !entries.size) return;
      const offset = position - first;
      const together = Array.from(entries.values()).filter(e => e.data.hits[offset]).length;
      $('compare-time').textContent = 'Record ' + (position + 1) + ' · ' + recording.timestamp(position).replace('T', ' ') +
        ' · ' + together + ' canali oltre soglia nello stesso intervallo';
      cursor.setAttribute('aria-valuetext', $('compare-time').textContent);
      const values = $('compare-values');
      values.replaceChildren();
      for (const entry of entries.values()) {
        const value = entry.data.values[offset];
        const text = value === null ? 'valore escluso' : fmt(value) + ' ' + unitLabel(entry.channel);
        const [avg, max, min] = recording.samples(position, entry.channel.code);
        const incoherent = min && [avg, min, max].every(sample => sample.status !== 'marcatore_candidato_FFFF00') &&
          !(min.value <= avg.value && avg.value <= max.value);
        const label = element('li', entry.channel.code + ' · ' + roleNames[entry.role.value] + ' · ' + text +
          (entry.data.hits[offset] ? ' · oltre soglia' : '') + (incoherent ? ' · estremi incoerenti' : ''));
        label.style.borderLeft = '4px solid ' + entry.color;
        values.append(label);
      }
      for (const panel of panels) paint(panel);
    }
    $('compare-add').onclick = addSeries;
    cursor.oninput = () => {
      position = Number(cursor.value) - 1;
      drawCursor();
    };
    form.onsubmit = event => {
      event.preventDefault();
      if (!recording) return;
      const bounds = timeWindow(recording, firstInput.value, lastInput.value);
      if (!bounds) {
        message('L’intervallo deve contenere almeno un timestamp della registrazione.');
        return;
      }
      message('');
      setWindow(bounds.first, bounds.last);
    };
    $('compare-full').onclick = () => {
      if (!recording) return;
      message('');
      setWindow(0, recording.header.count - 1);
    };
    window.addEventListener('resize', drawCursor);
    function selection() {
      if (!recording || !entries.size) return null;
      return { position, curves: Array.from(entries.values(), entry => [entry.channel.code, entry.role.value]) };
    }
    return { setRecording, showWindow, summaryImage, selection, redraw: drawCursor };
  }
  return { create, rangeSeries, decimal, groupKey, timeWindow };
});

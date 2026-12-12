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

  function create(document, window, selectedCode, fmt) {
    const $ = id => document.getElementById(id);
    const add = $('compare-add'), controls = $('compare-controls'), series = $('compare-series');
    const plots = $('compare-plots'), cursor = $('compare-cursor'), firstInput = $('compare-first'), lastInput = $('compare-last');
    const entries = new Map();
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
      position = 0;
      panels = [];
      for (const id of ['compare-series', 'compare-plots', 'compare-values']) $(id).replaceChildren();
      for (const id of ['compare-message', 'compare-time', 'compare-window-label']) $(id).textContent = '';
      controls.hidden = true;
      if (next) {
        firstInput.max = lastInput.max = next.header.count;
        setWindow(0, next.header.count - 1);
      }
    }
    function setWindow(start, end) {
      first = start;
      last = end;
      position = Math.min(last, Math.max(first, position));
      firstInput.value = String(first + 1);
      lastInput.value = String(last + 1);
      cursor.min = String(first + 1);
      cursor.max = String(last + 1);
      cursor.value = String(position + 1);
      render();
    }
    function addSeries() {
      if (!recording) return;
      const channel = recording.channel(selectedCode());
      if (entries.has(channel.code)) {
        $('compare-message').textContent = channel.code + ' è già nel confronto.';
        return;
      }
      const color = colors.find(color => !Array.from(entries.values()).some(entry => entry.color === color));
      if (!color) {
        $('compare-message').textContent = 'Puoi confrontare fino a otto canali.';
        return;
      }
      const box = element('fieldset');
      box.className = 'compare-series';
      const legend = element('legend', channel.label + ' · ' + unitLabel(channel));
      box.append(legend);
      const fields = element('div');
      fields.className = 'controls';
      const role = select(channel.fields.map(field => [field.role, roleNames[field.role]]));
      const direction = select([['above', 'Sopra'], ['below', 'Sotto']]);
      const limit = element('input');
      limit.type = 'text';
      limit.inputMode = 'decimal';
      limit.placeholder = 'Facoltativa';
      const remove = element('button', 'Rimuovi');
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
      entries.set(channel.code, { channel, color, role, direction, limit, summary, data: null, threshold: null });
      series.append(box);
      controls.hidden = false;
      $('compare-message').textContent = channel.code + ' aggiunto al confronto.';
      role.onchange = direction.onchange = render;
      limit.oninput = render;
      remove.onclick = () => {
        entries.delete(channel.code);
        box.remove();
        controls.hidden = entries.size === 0;
        $('compare-message').textContent = channel.code + ' rimosso dal confronto.';
        render();
      };
      render();
    }
    function render() {
      if (!recording || !entries.size) {
        plots.replaceChildren();
        panels = [];
        return;
      }
      $('compare-window-label').textContent = 'Da ' + recording.timestamp(first).replace('T', ' ') +
        ' a ' + recording.timestamp(last).replace('T', ' ') + ' · ' + (last - first + 1) + ' record';
      const groups = new Map();
      for (const entry of entries.values()) {
        const field = entry.channel.fields.find(field => field.role === entry.role.value);
        entry.threshold = decimal(entry.limit.value);
        entry.data = rangeSeries(recording, field, first, last, entry.threshold, entry.direction.value);
        const invalid = !!entry.limit.value.trim() && entry.threshold === null;
        entry.limit.setAttribute('aria-invalid', String(invalid));
        const countLabel = invalid ? 'Inserisci un numero valido.' : entry.threshold === null ? 'Soglia non impostata.' :
          entry.data.count + ' record oltre soglia su ' + (last - first + 1 - entry.data.missing) + ' valutabili.';
        entry.summary.textContent = countLabel + (entry.data.missing ? ' Valori esclusi: ' + entry.data.missing + '.' : '');
        const key = groupKey(entry.channel);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(entry);
      }
      plots.replaceChildren();
      panels = Array.from(groups.values(), group => {
        const heading = element('h4', unitLabel(group[0].channel) + ' · ' + group.map(e => e.channel.code).join(', '));
        const canvas = element('canvas');
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', 'Grafico sincronizzato di ' + group.map(e => e.channel.code).join(', '));
        plots.append(heading);
        const legend = element('ul');
        legend.className = 'compare-key';
        for (const entry of group) {
          const label = element('li', entry.channel.code + ' · ' + roleNames[entry.role.value]);
          label.style.borderLeft = '4px solid ' + entry.color;
          legend.append(label);
        }
        plots.append(legend);
        plots.append(canvas);
        canvas.onclick = event => {
          const { left, right } = frame(canvas.clientWidth);
          const fraction = Math.max(0, Math.min(1, (event.clientX - canvas.getBoundingClientRect().left - left) / (right - left)));
          position = first + Math.round(fraction * (last - first));
          cursor.value = String(position + 1);
          drawCursor();
        };
        return { canvas, group };
      });
      drawCursor();
    }
    function frame(width) {
      const left = Math.min(76, width * .28);
      return { left, right: Math.max(left + 1, width - 12) };
    }
    function paint(canvas, group) {
      const width = canvas.clientWidth, height = 230, ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext('2d');
      ctx.scale(ratio, ratio);
      const { left, right } = frame(width), top = 14, bottom = 195;
      const x = r => left + (right - left) * (last === first ? .5 : (r - first) / (last - first));
      let min = Infinity, max = -Infinity;
      for (const entry of group) {
        if (entry.threshold !== null) {
          min = Math.min(min, entry.threshold);
          max = Math.max(max, entry.threshold);
        }
        for (const value of entry.data.values) {
          if (value === null) continue;
          min = Math.min(min, value);
          max = Math.max(max, value);
        }
      }
      ctx.fillStyle = window.getComputedStyle(document.body).color;
      ctx.font = '11px system-ui';
      if (min === Infinity) {
        ctx.fillText('Nessun valore valutabile nell’intervallo', left, 30);
        return;
      }
      if (min === max) {
        const delta = Math.max(.01, Math.abs(min) * .01);
        min -= delta;
        max += delta;
      }
      const y = value => bottom - (value - min) / (max - min) * (bottom - top);
      for (let tick = 0; tick <= 4; tick++) {
        const value = min + (max - min) * tick / 4;
        ctx.fillText(fmt(value), 2, y(value) + 4, left - 5);
        ctx.strokeStyle = '#8885';
        line(ctx, left, y(value), right, y(value));
      }
      ctx.fillText(recording.timestamp(first).slice(11), left, height - 12);
      if (first !== last) {
        ctx.textAlign = 'right';
        ctx.fillText(recording.timestamp(last).slice(11), right, height - 12);
        ctx.textAlign = 'left';
      }
      for (const entry of group) {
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
      ctx.strokeStyle = window.getComputedStyle(document.body).color;
      line(ctx, x(position), top, x(position), bottom);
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
        const li = element('li', entry.channel.code + ' · ' + roleNames[entry.role.value] + ' · ' + text +
          (entry.data.hits[offset] ? ' · oltre soglia' : '') + (incoherent ? ' · estremi incoerenti' : ''));
        li.style.borderLeft = '4px solid ' + entry.color;
        li.style.paddingLeft = '8px';
        values.append(li);
      }
      for (const { canvas, group } of panels) paint(canvas, group);
    }
    add.onclick = addSeries;
    cursor.oninput = () => {
      position = Number(cursor.value) - 1;
      drawCursor();
    };
    $('compare-window').onsubmit = event => {
      event.preventDefault();
      const start = Number(firstInput.value), end = Number(lastInput.value);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || start > end || end > recording.header.count) {
        $('compare-message').textContent = 'Imposta un intervallo valido con il primo record minore o uguale all’ultimo.';
        return;
      }
      $('compare-message').textContent = '';
      setWindow(start - 1, end - 1);
    };
    $('compare-full').onclick = () => {
      $('compare-message').textContent = '';
      setWindow(0, recording.header.count - 1);
    };
    window.addEventListener('resize', drawCursor);
    return { setRecording };
  }
  return { create, rangeSeries, decimal, groupKey };
});

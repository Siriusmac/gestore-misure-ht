/* Riepilogo assistito. Le fasce coprono i record, le scale appartengono alle curve. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./comparison.js'));
  else root.HTAssistedOverview = factory(root.HTComparison);
})(globalThis, function (comparison) {
  'use strict';
  const colors = ['#2865c8', '#a65313', '#138166', '#9638ac', '#bf3558', '#137a95', '#8a6c0b', '#6453c8', '#576630'];
  const band = 'rgba(204, 76, 52, .22)';
  function eventWindow(header, record, event) {
    const context = 5, period = header.periodSeconds * 1000;
    const first = Math.max(0, (event?.first ?? record) - context);
    const last = Math.min(header.count - 1, (event?.last ?? record) + context);
    const start = event ? event.start / period : record;
    const end = event ? event.end / period : record + 1;
    return {
      first, last, sampleCount: last - first + 1, cursor: record - first,
      bands: [[start - first, end - first]],
      endOfCoverage: new Date(header.startCivilMs + (last + 1) * period).toISOString().slice(0, -1)
    };
  }
  function filterAnalysis(analysis, ignoredRecords) {
    const excluded = new Set();
    if (analysis.episodes) {
      for (const { first, last } of analysis.episodes.values()) {
        let index = first;
        while (index <= last && ignoredRecords.has(index)) index++;
        if (index > last) for (index = first; index <= last; index++) excluded.add(index);
      }
    } else {
      for (const index of analysis.records) if (ignoredRecords.has(index)) excluded.add(index);
    }
    const records = analysis.records.filter(index => !excluded.has(index));
    if (analysis.manual) {
      const { first, last, period, manual } = analysis;
      const excludedSamples = new Set(), bands = [];
      const remaining = new Set();
      for (const id of records) {
        const event = manual.get(id);
        bands.push([event.start / period - first, event.end / period - first]);
        for (let i = event.first; i <= event.last; i++) remaining.add(i);
      }
      for (const id of excluded) {
        const event = manual.get(id);
        for (let i = event.first; i <= event.last; i++) {
          if (!remaining.has(i)) excludedSamples.add(i);
        }
      }
      return { ...analysis, records, excluded, excludedSamples, bands, sampleCount: last - first + 1 };
    }
    return {
      ...analysis,
      excluded,
      records,
      hits: analysis.hits.map((hit, offset) => hit && !excluded.has(analysis.first + offset))
    };
  }
  function curves(recording, analysis, choices) {
    const excluded = analysis.excludedSamples || analysis.excluded;
    return choices.map(({ channel, field, color }) => {
      const { values } = comparison.rangeSeries(recording, field, analysis.first, analysis.last, null, 'above');
      let min = Infinity, max = -Infinity;
      for (let offset = 0; offset < values.length; offset++) {
        if (excluded?.has(analysis.first + offset)) values[offset] = null;
        const value = values[offset];
        if (value === null) continue;
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
      if (min === max) { const delta = Math.max(.01, Math.abs(min) * .01); min -= delta; max += delta; }
      return { channel, field, color, values, min, max };
    });
  }
  function draw(ctx, width, height, recording, analysis, series, fmt, unit, ink) {
    const spacing = 65, leftCount = Math.ceil(series.length / 2);
    const left = Math.max(12, spacing * leftCount);
    const right = width - spacing * (series.length - leftCount) - 12;
    const top = 27, bottom = height - 31;
    const step = (right - left) / (analysis.sampleCount ?? analysis.hits.length);
    const x = i => left + (i + .5) * step;
    ctx.fillStyle = band;
    // Unisci fasce adiacenti per evitare righe di confine e sovrapposizioni.
    if (analysis.bands) {
      for (const [start, end] of analysis.bands) {
        ctx.fillRect(left + start * step, top, (end - start) * step, bottom - top);
      }
    } else {
      for (let i = 0; i < analysis.hits.length;) {
        if (!analysis.hits[i]) { i++; continue; }
        const start = i;
        while (i < analysis.hits.length && analysis.hits[i]) i++;
        ctx.fillRect(left + start * step, top, Math.max(1, (i - start) * step), bottom - top);
      }
    }
    function line(x1, y1, x2, y2) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.font = '12px system-ui';
    ctx.fillStyle = ink;
    ctx.fillText(recording.timestamp(analysis.first).slice(11), left, height - 7);
    if (analysis.endOfCoverage || analysis.first !== analysis.last) {
      ctx.textAlign = 'right';
      ctx.fillText((analysis.endOfCoverage || recording.timestamp(analysis.last)).slice(11, 19), right, height - 7);
      ctx.textAlign = 'left';
    }
    for (let i = 0; i <= 4; i++) {
      const at = top + (bottom - top) * i / 4;
      ctx.strokeStyle = '#8885';
      line(left, at, right, at);
    }
    if (analysis.cursor !== undefined) {
      ctx.strokeStyle = ink;
      ctx.setLineDash([4, 3]);
      line(x(analysis.cursor), top, x(analysis.cursor), bottom);
      ctx.setLineDash([]);
    }
    series.forEach(({ channel, color, min, max, values }, i) => {
      const isLeft = i < leftCount;
      const axis = isLeft ? (i + 1) * spacing - 4 : right + 4 + (i - leftCount) * spacing;
      const label = isLeft ? axis - spacing + 7 : axis + 5;
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.fillText(channel.code + ' ' + unit(channel), label, 15, spacing - 8);
      line(axis, top, axis, bottom);
      if (min === Infinity) {
        ctx.fillText('—', label, top + 20);
        return;
      }
      const y = value => bottom - (value - min) / (max - min) * (bottom - top);
      for (let tick = 0; tick <= 4; tick++) {
        const value = min + (max - min) * tick / 4;
        ctx.fillText(fmt(value), label, y(value) + 4, spacing - 8);
        line(axis, y(value), axis + (isLeft ? -3 : 3), y(value));
      }
      ctx.beginPath();
      let previous = false;
      values.forEach((value, j) => {
        if (value === null) { previous = false; return; }
        if (previous) ctx.lineTo(x(j), y(value)); else ctx.moveTo(x(j), y(value));
        previous = true;
        const isolated = (j === 0 || values[j - 1] === null) && (j + 1 === values.length || values[j + 1] === null);
        if (j === analysis.cursor || isolated) {
          ctx.fillRect(x(j) - 2, y(value) - 2, 4, 4);
        }
      });
      ctx.stroke();
    });
    if (!series.length) {
      ctx.fillStyle = ink;
      ctx.fillText('Nessuna curva selezionata', left + 6, top + 18);
    }
  }
  return { colors, curves, draw, eventWindow, filterAnalysis };
});

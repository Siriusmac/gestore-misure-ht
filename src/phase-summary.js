/* Distribuzioni di campioni valutati, con assi comuni tra fasi omogenee. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTPhaseSummary = api;
})(globalThis, function () {
  'use strict';

  function relatedChannels(recording, channel) {
    if (/^V(12|23|31)$/.test(channel.code)) {
      return ['12', '23', '31'].map(pair => ({ phase: 'L' + pair[0] + '–L' + pair[1], channel: recording.channel('V' + pair) }));
    }
    const match = /^(V|I|thd[VI]|dc[VI]|har\d{2}[VI]|P|Q|S|Pf|dpf)([123])([ic]?[+-])?$/.exec(channel.code);
    if (!match) return [{ phase: channel.code === 'In' ? 'Neutro' : 'Generale', channel }];
    return [1, 2, 3].map(phase => ({ phase: 'L' + phase, channel: recording.channel(match[1] + phase + (match[3] || '')) }));
  }

  function summarize(series, sampleCount) {
    let min = Infinity, max = -Infinity;
    for (const { values } of series) {
      for (const value of values) {
        if (value === null) continue;
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
    const binCount = min === Infinity ? 0 : min === max ? 1 : 12;
    const span = max - min;
    const edges = Array.from({ length: binCount ? binCount + 1 : 0 }, (_, i) =>
      Number.isFinite(span) ? min + span * (i / binCount) : min * (1 - i / binCount) + max * (i / binCount));
    if (binCount) edges[binCount] = max;
    let peak = 0;
    const rows = series.map(({ values, hits, ...rule }) => {
      const bins = Array.from({ length: binCount }, () => ({ inside: 0, outside: 0 }));
      let evaluated = 0, outside = 0;
      values.forEach((value, i) => {
        if (value === null) return;
        const position = span === 0 ? 0 : Number.isFinite(span) ? (value - min) / span :
          (value / 2 - min / 2) / (max / 2 - min / 2);
        const bin = bins[Math.min(binCount - 1, Math.floor(position * binCount))];
        if (hits[i]) { bin.outside++; outside++; }
        else bin.inside++;
        evaluated++;
        peak = Math.max(peak, bin.inside + bin.outside);
      });
      return { ...rule, bins, evaluated, excluded: sampleCount - evaluated, outside,
        percent: evaluated ? (evaluated - outside) * 100 / evaluated : null };
    });
    return { rows, edges, peak };
  }

  return { relatedChannels, summarize };
});

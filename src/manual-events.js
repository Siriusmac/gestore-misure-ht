/* Intervalli annotati sul tempo civile del PER. I record restano misure integrate. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTManualEvents = api;
})(globalThis, function () {
  'use strict';
  function milliseconds(text) {
    const value = text.trim().replace(',', '.');
    if (!/^[+-]?(?:\d+(?:\.\d{1,3})?|\.\d{1,3})$/.test(value)) return null;
    const ms = Math.round(Number(value) * 1000);
    return Number.isSafeInteger(ms) ? ms : null;
  }

  function isolate(header, cursor, offset, duration, step) {
    const startShift = milliseconds(offset), length = milliseconds(duration), resolution = milliseconds(step);
    if (!Number.isInteger(cursor) || cursor < 0 || cursor >= header.count) {
      throw new RangeError('Posiziona il cursore su un record.');
    }
    if (!resolution || startShift === null || length === null || length <= 0 ||
        startShift % resolution || length % resolution) {
      throw new RangeError('Inserisci uno scostamento e una durata positiva compatibili con la granularità scelta.');
    }
    const period = header.periodSeconds * 1000;
    const start = cursor * period + startShift, end = start + length;
    if (start < 0 || end > header.count * period) {
      throw new RangeError('L’intervallo deve rientrare nella copertura della registrazione.');
    }
    return { start, end, resolution, first: Math.floor(start / period), last: Math.ceil(end / period) - 1 };
  }

  function timestamp(header, offset) {
    return new Date(header.startCivilMs + offset).toISOString().slice(0, -1);
  }

  function description(header, event, fmt) {
    return timestamp(header, event.start).replace('T', ' ') + ' – ' +
      timestamp(header, event.end).replace('T', ' ') + ' · ' + fmt((event.end - event.start) / 1000) + ' s';
  }

  function analysis(header, events) {
    const records = [...events.keys()].sort((a, b) => events.get(a).start - events.get(b).start || a - b);
    const first = events.get(records[0]).first;
    const last = records.reduce((end, id) => Math.max(end, events.get(id).last), first);
    const period = header.periodSeconds * 1000;
    return { first, last, records, manual: events, period, endOfCoverage: timestamp(header, (last + 1) * period) };
  }

  return { isolate, timestamp, description, analysis };
});

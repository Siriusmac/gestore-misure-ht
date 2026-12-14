/* Ricerca esplorativa su misure PER. Le soglie servono al triage, non alla conformità. */
(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./phase-summary.js') : root.HTPhaseSummary);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTAnt = api;
})(globalThis, function (phaseSummary) {
  'use strict';
  const voltageLow = 207, voltageHigh = 253, thdVoltage = 8, thdCurrent = 20;
  const minLoad = 1000, lowPf = .90, minReactive = 300;
  const criteria = [
    'Tensione media di fase fuori dalla fascia ' + voltageLow + '–' + voltageHigh + ' V (riferimento 230 V).',
    'THD di tensione sopra ' + thdVoltage + '% oppure THD di corrente sopra ' + thdCurrent +
      '% con almeno ' + minLoad + ' VA assorbiti sulla fase.',
    'PF induttivo medio sotto 0,90 con almeno ' + minLoad + ' VA e ' + minReactive + ' var induttivi assorbiti sulla fase.'
  ];

  function analyze(recording, { first, last }) {
    function source(code, role) {
      const channel = recording.channel(code);
      const field = channel.fields.find(item => item.role === role);
      return { channel, field };
    }
    function rule(code, role, phase, label, lower, upper) {
      return { ...source(code, role), phase: 'L' + phase, label, lower, upper, values: [], hits: [] };
    }
    const phases = [1, 2, 3].map(phase => ({
      voltage: rule('V' + phase, 'Avg', phase, 'Tensione fuori fascia', voltageLow, voltageHigh),
      voltageThd: rule('thdV' + phase, 'Value', phase, 'Distorsione di tensione', null, thdVoltage),
      currentThd: rule('thdI' + phase, 'Value', phase, 'Distorsione di corrente', null, thdCurrent),
      load: source('S' + phase + '+', 'Avg'),
      reactive: source('Q' + phase + 'i+', 'Avg'),
      pf: rule('Pf' + phase + 'i+', 'Avg', phase, 'PF induttivo basso', lowPf, null)
    }));
    const records = [], hits = [], matches = new Map();
    let missing = 0, partial = 0;
    for (let index = first; index <= last; index++) {
      const reasons = [];
      let evaluated = 0;
      function read(source, valid = value => value >= 0) {
        const sample = recording.fieldSample(index, source.field.index);
        const value = Number(sample.mantissa + 'e' + sample.exponent);
        return sample.status !== 'marcatore_candidato_FFFF00' && Number.isFinite(value) && valid(value) ? value : null;
      }
      function check({ channel, field, lower, upper, label, values, hits }, value, context = '') {
        if (value === null) return;
        evaluated++;
        const low = lower !== null && value < lower;
        const high = upper !== null && value > upper;
        values.push(value);
        hits.push(low || high);
        if (low || high) {
          reasons.push({ channel, field, value, threshold: low ? lower : upper, direction: low ? 'below' : 'above', label, context });
        }
      }
      for (const phase of phases) {
        check(phase.voltage, read(phase.voltage, value => value > 0));
        check(phase.voltageThd, read(phase.voltageThd));
        const load = read(phase.load);
        if (load !== null && load < minLoad) {
          evaluated += 2;
        } else if (load !== null) {
          const loadText = load + ' VA assorbiti';
          check(phase.currentThd, read(phase.currentThd), loadText);
          const reactive = read(phase.reactive);
          if (reactive !== null && reactive < minReactive) evaluated++;
          else if (reactive !== null) {
            check(phase.pf, read(phase.pf, value => value > 0 && value <= 1), loadText + ', ' + reactive + ' var induttivi');
          }
        }
      }
      if (!evaluated) missing++;
      else if (evaluated < phases.length * 4) partial++;
      hits.push(reasons.length > 0);
      if (reasons.length) {
        records.push(index);
        matches.set(index, reasons);
      }
    }
    const summaries = [
      ['voltage', 'Tensione media'],
      ['voltageThd', 'THD di tensione'],
      ['currentThd', 'THD di corrente · almeno ' + minLoad + ' VA assorbiti'],
      ['pf', 'PF induttivo · almeno ' + minLoad + ' VA e ' + minReactive + ' var induttivi']
    ].map(([key, title]) => ({ title, ...phaseSummary.summarize(phases.map(phase => phase[key]), last - first + 1) }));
    return { first, last, records, hits, matches, missing, partial, summaries };
  }
  return { analyze, criteria };
});

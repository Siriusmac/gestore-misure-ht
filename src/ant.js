/* Ricerca esplorativa su misure PER. Le soglie servono al triage, non alla conformità. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTAnt = api;
})(globalThis, function () {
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
    const phases = [1, 2, 3].map(phase => ({
      voltage: source('V' + phase, 'Avg'),
      voltageThd: source('thdV' + phase, 'Value'),
      currentThd: source('thdI' + phase, 'Value'),
      load: source('S' + phase + '+', 'Avg'),
      reactive: source('Q' + phase + 'i+', 'Avg'),
      pf: source('Pf' + phase + 'i+', 'Avg')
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
      function check(source, value, threshold, direction, label, context = '') {
        if (value === null) return;
        evaluated++;
        if (direction === 'below' ? value < threshold : value > threshold) {
          reasons.push({ ...source, value, threshold, direction, label, context });
        }
      }
      for (const phase of phases) {
        const voltage = read(phase.voltage, value => value > 0);
        const low = voltage !== null && voltage < voltageLow;
        check(phase.voltage, voltage, low ? voltageLow : voltageHigh, low ? 'below' : 'above', 'Tensione fuori fascia');
        check(phase.voltageThd, read(phase.voltageThd), thdVoltage, 'above', 'Distorsione di tensione');
        const load = read(phase.load);
        if (load !== null && load < minLoad) {
          evaluated += 2;
        } else if (load !== null) {
          const loadText = load + ' VA assorbiti';
          check(phase.currentThd, read(phase.currentThd), thdCurrent, 'above', 'Distorsione di corrente', loadText);
          const reactive = read(phase.reactive);
          if (reactive !== null && reactive < minReactive) evaluated++;
          else if (reactive !== null) {
            check(phase.pf, read(phase.pf, value => value > 0 && value <= 1), lowPf, 'below',
              'PF induttivo basso', loadText + ', ' + reactive + ' var induttivi');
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
    return { first, last, records, hits, matches, missing, partial };
  }
  return { analyze, criteria };
});

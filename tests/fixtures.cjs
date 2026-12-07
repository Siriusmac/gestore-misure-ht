// Fixture generate in memoria: nessun dato derivato da registrazioni reali.
const mask = new Uint8Array(26);
for (const bit of [...Array(35).keys(), 36, 52, ...Array.from({ length: 51 }, (_, i) => 56 + i),
  ...Array.from({ length: 51 }, (_, i) => 112 + i), 166, 167]) mask[bit >> 3] |= 1 << (bit & 7);
function fixture(records = 2, base = 'synthetic') {
  const hed = new Uint8Array(195), h = new DataView(hed.buffer);
  hed[0] = 0x2f; h.setUint16(1, 2, false);
  hed.set(new TextEncoder().encode('PQA820'), 13);
  hed.set(new TextEncoder().encode('SECRET01'), 21); // Deve restare fuori da UI e CSV.
  hed[50] = 0x22; hed[51] = 50;
  hed.set([31, 4, 8, 23, 59], 56);
  h.setUint16(75, 5, false); hed[77] = 1; h.setUint32(79, records, false);
  hed.set(new TextEncoder().encode('SYNTHETIC_CLIENT_PRIVATE'), 83);
  hed.set(mask, 110); h.setUint32(140, 1, false);
  const per = new Uint8Array(records * 1617 + 40), p = new DataView(per.buffer);
  function put(record, field, mantissa, exponent = 0) {
    const offset = record * 1617 + field * 3;
    p.setInt16(offset, mantissa, false); p.setInt8(offset + 2, exponent);
  }
  for (let r = 0; r < records; r++) {
    for (let g = 0; g < 77; g++) [1234, 1250, 1200].forEach((value, k) => put(r, g * 3 + k, value, -1));
    put(r, 231, 10); put(r, 233, 100); put(r, 237, -10);
    put(r, 537, -1); put(r, 538, -1, -1);
  }
  per.fill(255, records * 1617);
  const ano = new Uint8Array(32), a = new DataView(ano.buffer);
  ano[0] = 0x81; a.setUint16(1, 2, false); a.setUint32(3, 35, false);
  ano[16] = 0x81; a.setUint16(17, 7, false); a.setUint32(19, 50, false);
  const file = (extension, bytes) => ({ name: base + '.' + extension, arrayBuffer: async () => bytes.slice().buffer });
  return { hed, per, ano, put, file, files: [file('HED', hed), file('PER', per)] };
}
module.exports = { fixture, mask };

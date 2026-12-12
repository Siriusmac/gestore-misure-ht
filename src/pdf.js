/* PDF A4 orizzontale, generato localmente da una singola immagine del grafico. */
(function (root) {
  'use strict';
  function landscape(canvas) {
    const jpeg = canvas.toDataURL('image/jpeg', .96);
    if (!jpeg.startsWith('data:image/jpeg;base64,')) throw new Error('Immagine PDF non disponibile.');
    const image = Uint8Array.from(atob(jpeg.slice(jpeg.indexOf(',') + 1)), char => char.charCodeAt(0));
    const pageWidth = 841.89, pageHeight = 595.28, margin = 24;
    const scale = Math.min((pageWidth - 2 * margin) / canvas.width, (pageHeight - 2 * margin) / canvas.height);
    const width = canvas.width * scale, height = canvas.height * scale;
    const left = (pageWidth - width) / 2, bottom = pageHeight - margin - height;
    const matrix = [width, 0, 0, height, left, bottom].map(n => n.toFixed(3)).join(' ');
    const commands = 'q\n' + matrix + ' cm\n/Chart Do\nQ\n';

    const chunks = [], offsets = [0], encoder = new TextEncoder();
    let length = 0;
    function write(value) {
      const bytes = typeof value === 'string' ? encoder.encode(value) : value;
      chunks.push(bytes);
      length += bytes.length;
    }
    function object(id, ...parts) {
      offsets[id] = length;
      write(id + ' 0 obj\n');
      for (const part of parts) write(part);
      write('\nendobj\n');
    }
    write('%PDF-1.4\n%âãÏÓ\n');
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    object(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageWidth + ' ' + pageHeight +
      '] /Resources << /XObject << /Chart 4 0 R >> >> /Contents 5 0 R >>');
    object(4, '<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode' +
      ' /Width ' + canvas.width + ' /Height ' + canvas.height + ' /Length ' + image.length + ' >>\nstream\n', image, '\nendstream');
    object(5, '<< /Length ' + commands.length + ' >>\nstream\n', commands, 'endstream');
    const xref = length;
    write('xref\n0 6\n0000000000 65535 f \n');
    for (const offset of offsets.slice(1)) write(String(offset).padStart(10, '0') + ' 00000 n \n');
    write('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(chunks, { type: 'application/pdf' });
  }
  root.HTPdf = { landscape };
})(globalThis);

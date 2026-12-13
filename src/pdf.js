/* PDF A4 orizzontale, generato nel browser con pagine di testo e grafico JPEG. */
(function (root) {
  'use strict';
  const pageWidth = 841.89, pageHeight = 595.28, margin = 24;
  function pdfText(value) {
    // Helvetica con WinAnsiEncoding. Escape ottale per i caratteri accentati.
    return '(' + String(value).replace(/[–—−]/g, '-').replaceAll('…', '...').replace(/[^\x20-\xff]/g, ' ')
      .replace(/[()\\\x7f-\xff]/g, c => '\\' + c.charCodeAt(0).toString(8).padStart(3, '0')) + ')';
  }
  function jpegBytes(canvas) {
    const jpeg = canvas.toDataURL('image/jpeg', .96);
    if (!jpeg.startsWith('data:image/jpeg;base64,')) throw new Error('Immagine PDF non disponibile.');
    return Uint8Array.from(atob(jpeg.slice(jpeg.indexOf(',') + 1)), char => char.charCodeAt(0));
  }
  function clientHeader(document, name) {
    const text = 'Cliente: ' + name;
    const width = pageWidth - 2 * margin, height = 18, bottom = pageHeight - height - 2;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width * 3);
    canvas.height = height * 3;
    const ctx = canvas.getContext('2d');
    ctx.scale(3, 3);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width + 1, height);
    ctx.fillStyle = '#101b2c';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(text, 0, 13, width);
    // Unicode per la copia, oltre all’immagine che conserva i caratteri fuori da WinAnsi.
    let actual = 'FEFF';
    for (let i = 0; i < text.length; i++) actual += text.charCodeAt(i).toString(16).padStart(4, '0');
    const content = 'q\n' + width + ' 0 0 ' + height + ' ' + margin + ' ' + bottom + ' cm\n/Client Do\nQ\n' +
      '/Span << /ActualText <' + actual + '> >> BDC\n' +
      'BT /Base 12 Tf 3 Tr ' + margin + ' ' + (bottom + 5) + ' Td (Cliente) Tj 0 Tr ET\nEMC\n';
    return { canvas, content };
  }
  function chartContent(canvas, top) {
    const scale = Math.min((pageWidth - 2 * margin) / canvas.width, (top - margin) / canvas.height);
    const width = canvas.width * scale, height = canvas.height * scale;
    const left = (pageWidth - width) / 2, bottom = top - height;
    const matrix = [width, 0, 0, height, left, bottom].map(n => n.toFixed(3)).join(' ');
    return 'q\n' + matrix + ' cm\n/Chart Do\nQ\n';
  }
  function landscape(canvas, pages = [], name = '') {
    const header = name ? clientHeader(canvas.ownerDocument, name) : null;
    const chunks = [], offsets = [0], encoder = new TextEncoder();
    const ids = [], fonts = '/Font << /Base 3 0 R /Bold 4 0 R >>';
    const headerImage = header ? ' /Client 5 0 R' : '';
    let length = 0, nextId = header ? 6 : 5;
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
    function stream(id, content) {
      object(id, '<< /Length ' + encoder.encode(content).length + ' >>\nstream\n', content, 'endstream');
    }
    function imageObject(id, canvas) {
      const image = jpegBytes(canvas);
      object(id, '<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode' +
        ' /Width ' + canvas.width + ' /Height ' + canvas.height + ' /Length ' + image.length + ' >>\nstream\n', image, '\nendstream');
    }
    function addPage(lines, image) {
      let chart = '', chartImage = '';
      if (image) {
        const chartId = nextId++;
        imageObject(chartId, image);
        const top = lines.length ? Math.min(...lines.map(line => line.y)) - 18 : pageHeight - margin;
        chart = chartContent(image, top);
        chartImage = ' /Chart ' + chartId + ' 0 R';
      }
      const id = nextId++, contentId = nextId++;
      ids.push(id);
      const images = headerImage + chartImage;
      const resources = '<< ' + fonts + (images ? ' /XObject <<' + images + ' >>' : '') + ' >>';
      const content = lines.map(({ text, x, y, size = 9, bold = false }) =>
        'BT /' + (bold ? 'Bold' : 'Base') + ' ' + size + ' Tf ' + x + ' ' + y + ' Td ' + pdfText(text) + ' Tj ET\n').join('');
      object(id, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageWidth + ' ' + pageHeight +
        '] /Resources ' + resources + ' /Contents ' + contentId + ' 0 R >>');
      stream(contentId, (header?.content || '') + content + chart);
    }
    write('%PDF-1.4\n%âãÏÓ\n');
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    object(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    if (header) imageObject(5, header.canvas);
    for (const page of pages) {
      if (Array.isArray(page)) addPage(page);
      else addPage(page.lines, page.image);
    }
    addPage([], canvas);
    object(2, '<< /Type /Pages /Kids [' + ids.map(id => id + ' 0 R').join(' ') + '] /Count ' + ids.length + ' >>');
    const xref = length;
    write('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
    for (const offset of offsets.slice(1)) write(String(offset).padStart(10, '0') + ' 00000 n \n');
    write('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(chunks, { type: 'application/pdf' });
  }
  root.HTPdf = { landscape };
})(globalThis);

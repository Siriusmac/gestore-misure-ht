/* Scrive un foglio XLSX locale con celle numeriche e testi inline, in un archivio ZIP senza compressione. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HTXlsx = api;
})(globalThis, function () {
  'use strict';
  const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const sheetNs = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const documentRel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const packageNs = 'http://schemas.openxmlformats.org/package/2006/';
  const xml = text => '<?xml version="1.0" encoding="UTF-8"?>' + text;
  const escape = value => String(value).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
    for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
    return value;
  });
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
    return (crc ^ 0xffffffff) >>> 0;
  }
  function zip(files) {
    const encoder = new TextEncoder();
    const localParts = [], directory = [];
    let offset = 0, directorySize = 0;
    for (const [path, content] of files) {
      const name = encoder.encode(path), bytes = encoder.encode(content), crc = crc32(bytes);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(12, 0x21, true); // 1 gennaio 1980, data minima DOS.
      local.setUint32(14, crc, true);
      local.setUint32(18, bytes.length, true);
      local.setUint32(22, bytes.length, true);
      local.setUint16(26, name.length, true);
      localParts.push(local.buffer, name, bytes);

      const entry = new DataView(new ArrayBuffer(46));
      entry.setUint32(0, 0x02014b50, true);
      entry.setUint16(4, 20, true);
      new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(local.buffer, 4, 26));
      entry.setUint32(42, offset, true);
      directory.push(entry.buffer, name);
      directorySize += entry.byteLength + name.length;
      offset += local.byteLength + name.length + bytes.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, offset, true);
    return new Blob([...localParts, ...directory, end.buffer], { type: mime });
  }
  function eventsWorkbook(rows) {
    if (rows.length > 1048576) throw new RangeError('Limite di righe Excel superato.');
    const ref = 'A1:K' + rows.length;
    const columns = [10, 34, 24, 21, 12, 12, 12, 14, 14, 15, 23].map((width, i) =>
      '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + width + '" customWidth="1"/>').join('');
    const data = rows.map((row, i) => {
      const number = i + 1;
      const cells = row.map((value, j) => {
        const cell = '<c r="' + 'ABCDEFGHIJK'[j] + number + '"';
        return typeof value === 'number' ? cell + '><v>' + value + '</v></c>' :
          cell + ' t="inlineStr"><is><t>' + escape(value) + '</t></is></c>';
      });
      return '<row r="' + number + '">' + cells.join('') + '</row>';
    }).join('');
    const rels = (type, target) => xml('<Relationships xmlns="' + packageNs + 'relationships">' +
      '<Relationship Id="rId1" Type="' + documentRel + '/' + type + '" Target="' + target + '"/></Relationships>');
    return zip([
      ['[Content_Types].xml', xml('<Types xmlns="' + packageNs + 'content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '</Types>')],
      ['_rels/.rels', rels('officeDocument', 'xl/workbook.xml')],
      ['xl/workbook.xml', xml('<workbook xmlns="' + sheetNs + '" xmlns:r="' + documentRel +
        '"><bookViews><workbookView/></bookViews>' +
        '<sheets><sheet name="Eventi" sheetId="1" r:id="rId1"/></sheets></workbook>')],
      ['xl/_rels/workbook.xml.rels', rels('worksheet', 'worksheets/sheet1.xml')],
      ['xl/worksheets/sheet1.xml', xml('<worksheet xmlns="' + sheetNs + '"><dimension ref="' + ref +
        '"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' +
        '</sheetView></sheetViews><cols>' + columns + '</cols><sheetData>' + data + '</sheetData><autoFilter ref="' +
        ref + '"/></worksheet>')]
    ]);
  }
  return Object.freeze({ eventsWorkbook });
});

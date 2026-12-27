/*
  Rekap nilai → PDF dan Word (.docx).
  Masukan: { judul, bacaan, tanggal, penguji, rinci, kolom: [judul kolom jenis], kelas: [{ nama, rows: [{ no, nama, kat: [angka|null per kolom], nilai, status, ket }] }] }
*/
const Ekspor = (() => {
  const baris = (r, rinci) => [String(r.no ?? ''), r.nama, ...r.kat.map(k => k === null ? '' : k ? '-' + k : '0'), r.nilai === null ? '' : String(r.nilai),
    ...(rinci ? [[r.status, r.ket].filter(Boolean).join('\n')] : [])];
  const kepala = d => ['No', 'Nama Peserta', ...d.kolom, 'Nilai', ...(d.rinci ? ['Keterangan'] : [])];

  // Huruf bawaan PDF hanya mengenal abjad Latin; teks berhuruf Arab memakai DejaVu
  const polosArab = s => s.replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670]/g, ''); // huruf PDF belum rapi untuk harakat
  const perluHuruf = s => /[^\x00-\xff–—‘’“”•…]/.test(s);
  async function pdf(d) {
    await Impor.muatSkrip('vendor/jspdf.umd.min.js'); await Impor.muatSkrip('vendor/jspdf.plugin.autotable.min.js');
    const doc = new jspdf.jsPDF({ orientation: d.rinci ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
    if (perluHuruf(JSON.stringify(d))) {
      const r = await fetch('vendor/dejavu-sub.ttf'); if (!r.ok) throw new Error('Huruf PDF gagal dimuat');
      const b = new Uint8Array(await r.arrayBuffer()); let s = '';
      for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
      doc.addFileToVFS('dejavu.ttf', btoa(s)); doc.addFont('dejavu.ttf', 'DejaVu', 'normal');
    }
    const nK = d.kolom.length, iN = nK + 2; // iN = letak kolom Nilai
    // jsPDF menyambung huruf Arab tetapi tidak membalik arahnya: sambungkan dulu, lalu balik tiap potongan Arab
    const arab = t => polosArab(String(t)).replace(/[\u0600-\u06ff]+(?: +[\u0600-\u06ff]+)*/g, m => {
      const b = [...doc.processArabic(m)].reverse().join(''); return b.length > 40 ? b : b.replace(/ /g, '\u00a0');
    });
    d = { ...d, judul: arab(d.judul), penguji: arab(d.penguji), kelas: d.kelas.map(k => ({ ...k, nama: arab(k.nama) })) };
    const huruf = (t, gaya) => perluHuruf(t) ? doc.setFont('DejaVu', 'normal') : doc.setFont('helvetica', gaya);
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 14;
    d.kelas.forEach((k, i) => {
      if (i) doc.addPage();
      let y = 16;
      doc.setFontSize(14); huruf(d.judul, 'bold');
      doc.splitTextToSize('Rekap Nilai ' + d.judul, W - 2 * M).forEach(t => { doc.text(t, W / 2, y, { align: 'center' }); y += 6; });
      doc.setFontSize(10); y += 1;
      [['Kelas', k.nama], ['Bacaan', d.bacaan], ['Tanggal', d.tanggal]].forEach(([a, b]) => {
        doc.setFont('helvetica', 'normal'); doc.text(a, M, y); doc.text(':', M + 17, y);
        huruf(b, 'normal'); doc.splitTextToSize(b, W - 2 * M - 20).forEach(t => { doc.text(t, M + 20, y); y += 5; });
      });
      const sempit = d.rinci ? 16 : 20, kol = { 0: { cellWidth: 10, halign: 'center' }, 1: { cellWidth: d.rinci ? 52 : 'auto' } };
      for (let c = 2; c <= iN; c++) kol[c] = { cellWidth: sempit, halign: 'center' };
      kol[iN].fontStyle = 'bold';
      doc.autoTable({
        startY: y + 1, margin: { left: M, right: M, bottom: 14 }, theme: 'grid', head: [kepala(d)], body: k.rows.map(r => baris(r, d.rinci).map(arab)),
        styles: { font: 'helvetica', fontSize: 9, cellPadding: 1.6, lineColor: 120, lineWidth: .15, textColor: 20, valign: 'middle' },
        headStyles: { fillColor: [15, 107, 92], textColor: 255, halign: 'center', fontSize: 8.5 }, columnStyles: kol, rowPageBreak: 'avoid',
        didParseCell: c => { if (perluHuruf(c.cell.text.join(''))) { c.cell.styles.font = 'DejaVu'; c.cell.styles.fontStyle = 'normal'; } },
      });
      y = doc.lastAutoTable.finalY + 12;
      if (y + 28 > H - 10) { doc.addPage(); y = 20; }
      doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.text('Penguji,', W - M - 55, y);
      const p = d.penguji || '................................'; huruf(p, 'bold'); doc.text(p, W - M - 55, y + 24);
    });
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.text(`Halaman ${i} dari ${n}`, W - M, H - 7, { align: 'right' }); }
    return doc.output('blob');
  }

  async function word(d) {
    await Impor.muatSkrip('vendor/fflate.js');
    const x = s => String(s ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const run = (t, o = {}) => String(t).split('\n').map((s, i) => `<w:r><w:rPr>${o.b ? '<w:b/><w:bCs/>' : ''}${o.w ? `<w:color w:val="${o.w}"/>` : ''}<w:sz w:val="${o.sz || 20}"/><w:szCs w:val="${o.sz || 20}"/></w:rPr>${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${x(s)}</w:t></w:r>`).join('');
    const p = (t, o = {}) => `<w:p><w:pPr>${o.pb ? '<w:pageBreakBefore/>' : ''}<w:spacing w:before="${o.sb || 0}" w:after="${o.sa || 0}"/>${o.ind ? `<w:ind w:left="${o.ind}"/>` : ''}<w:jc w:val="${o.jc || 'left'}"/></w:pPr>${run(t, o)}</w:p>`;
    const lebar = d.rinci ? 14570 : 9638;
    const kol = d.rinci ? [560, 2700, ...d.kolom.map(() => 980), 850, 10460 - 980 * d.kolom.length] : [600, 8138 - 1020 * d.kolom.length, ...d.kolom.map(() => 1020), 900];
    const sel = (t, i, o = {}) => `<w:tc><w:tcPr><w:tcW w:w="${kol[i]}" w:type="dxa"/>${o.isi ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.isi}"/>` : ''}<w:vAlign w:val="center"/></w:tcPr>${p(t, Object.assign({ jc: i === 1 || i === iN + 1 ? 'left' : 'center', sz: 19 }, o))}</w:tc>`;
    const iN = d.kolom.length + 2;
    const garis = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="808080"/>`).join('');
    const isi = d.kelas.map((k, i) => p('Rekap Nilai ' + d.judul, { b: 1, sz: 28, jc: 'center', sa: 120, pb: i > 0 })
      + p('Kelas: ' + k.nama) + p('Bacaan: ' + d.bacaan) + p('Tanggal: ' + d.tanggal, { sa: 120 })
      + `<w:tbl><w:tblPr><w:tblW w:w="${lebar}" w:type="dxa"/><w:tblBorders>${garis}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${kol.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
      + `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${kepala(d).map((t, c) => sel(t, c, { b: 1, w: 'FFFFFF', isi: '0F6B5C', jc: 'center', sz: 18 })).join('')}</w:tr>`
      + k.rows.map(r => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${baris(r, d.rinci).map((t, c) => sel(t, c, { b: c === iN })).join('')}</w:tr>`).join('') + '</w:tbl>'
      + p('Penguji,', { sb: 400, sa: 1000, ind: lebar - 3400 }) + p(d.penguji || '................................', { b: 1, ind: lebar - 3400 })).join('');
    const [pw, ph] = d.rinci ? [16838, 11906] : [11906, 16838];
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', u8 = fflate.strToU8;
    const zip = fflate.zipSync({
      '[Content_Types].xml': u8(H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'),
      '_rels/.rels': u8(H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
      'word/_rels/document.xml.rels': u8(H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'),
      'word/styles.xml': u8(H + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/><w:sz w:val="20"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>'),
      'word/document.xml': u8(H + `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${isi}<w:sectPr><w:pgSz w:w="${pw}" w:h="${ph}"${d.rinci ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="1000" w:right="1134" w:bottom="900" w:left="1134" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`),
    });
    return new Blob([zip], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  return { pdf, word };
})();

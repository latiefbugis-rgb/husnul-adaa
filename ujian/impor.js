/*
  Membaca daftar peserta dari foto, Word (.docx), Excel/CSV, atau teks tempelan.
  Semua diproses di perangkat penguji; file tidak dikirim ke mana pun.
  Hasil: [{ kelas, rows: [{ no, nama }] }]
*/
const Impor = (() => {
  const rapi = s => String(s ?? '').replace(/[\u200b-\u200f\u00a0\s]+/g, ' ').trim();
  const polos = s => rapi(s).toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/ +/g, ' ').trim();
  const adaHuruf = s => (String(s).match(/\p{L}/gu) || []).length >= 2;

  // ---------- Mengenali isi baris ----------
  const BUKAN_PESERTA = /\b(ortu|orang tua|wali|ayah|ibu|sekolah|madrasah|kelas|guru|ustadz|ustadzah|mapel|mata pelajaran|penguji|panggilan)\b/;
  const judulNama = c => { const p = polos(c); return /^(no )?(nama|name)( \p{L}+){0,3}$/u.test(p) && !BUKAN_PESERTA.test(p); };
  const judulNo = c => /^(no|nomor|absen|absensi|(no|nomor) (absen|urut|absensi))$/.test(polos(c));
  const judulKelas = c => /^(kelas|kls|rombel|halaqah|kelompok)$/.test(polos(c));
  const PENUTUP = /^(jumlah|total|mengetahui|wali kelas|kepala (sekolah|madrasah))\b/i;
  const KEPALA = /\b(daftar|absen|absensi|hadir|nama|tahun|semester|sekolah|madrasah|kelas|jumlah|total|mengetahui|kepala|wali|guru|bulan|tanggal|mata pelajaran|nip|nis|nisn)\b/i;

  // "DAFTAR HADIR KELAS VII A TAHUN 2026" → "VII A"
  function bacaKelas(teks) {
    const t = rapi(teks);
    if (t.length > 120) return '';
    const m = t.replace(/wali\s*kelas/gi, '').match(/\b(?:kelas|kls|rombel|halaqah)\b\s*[:.=-]*\s*([^|,;()]{1,40}?)(?=\s+(?:tahun|semester|t\.?\s?a\b|t\.?\s?p\b|bulan|wali|mata)|\s*[|,;()]|$)/i);
    const k = m ? rapi(m[1]).replace(/^[:.\s-]+/, '') : '';
    return /[\p{L}\p{N}]/u.test(k) ? k : '';
  }
  const bersihNama = s => rapi(String(s).replace(/^[^\p{L}\p{N}]*\d{1,3}\s*[.)]\s*/u, '').replace(/[|_*=~<>\[\]{}]+/g, ' ')).replace(/^[^\p{L}]+|[\s,;:–-]+$/gu, '');
  const angka = s => { const m = rapi(s).match(/^(\d{1,3})(?:\.0+)?[.)]?$/); return m ? +m[1] : null; };

  // Tabel (Excel / tabel Word): cari baris judul kolom, atau tebak kolomnya
  function dariTabel(rows, kelasAwal) {
    const out = []; let kol = null, kelas = kelasAwal || '';
    for (const r of rows) {
      const isi = r.filter(c => rapi(c));
      if (!isi.length) continue;
      const iN = r.findIndex(judulNama);
      if (iN >= 0) {
        const noAbsen = r.findIndex(c => judulNo(c) && /absen/.test(polos(c)));
        kol = { nama: iN, no: noAbsen >= 0 ? noAbsen : r.findIndex(judulNo), kelas: r.findIndex(judulKelas) };
        continue;
      }
      if (!kol || (isi.length <= 3 && kol.nama >= 0 && !rapi(r[kol.nama]))) { const k = bacaKelas(isi.join(' ')); if (k) kelas = k; if (!kol) continue; }
      const nama = bersihNama(r[kol.nama]);
      if (!adaHuruf(nama) || PENUTUP.test(nama)) continue;
      out.push({ no: kol.no >= 0 ? angka(r[kol.no]) : angka((rapi(r[kol.nama]).match(/^\d{1,3}(?=[.)])/) || [''])[0]), nama, kelas: (kol.kelas >= 0 && rapi(r[kol.kelas])) || kelas });
    }
    if (kol) return out;
    // Tanpa judul kolom: kolom nama = yang paling banyak berisi teks
    const lebar = rows.reduce((a, r) => Math.max(a, r.length), 0);
    if (lebar < 2) return dariTeks(rows.map(r => r[0]), kelasAwal);
    let iNama = 0, terbaik = -1, iNo = -1;
    for (let i = 0; i < lebar; i++) {
      const teks = rows.map(r => rapi(r[i])).filter(c => (c.match(/\p{L}/gu) || []).length >= 3);
      const skor = teks.reduce((a, c) => a + Math.min(c.length, 25), 0) * (new Set(teks).size / (teks.length || 1));
      if (skor > terbaik) { terbaik = skor; iNama = i; }
      if (iNo < 0 && rows.filter(r => angka(r[i]) !== null).length >= rows.length * .6) iNo = i;
    }
    for (const r of rows) {
      const isi = r.filter(c => rapi(c)), k = isi.length <= 2 && bacaKelas(isi.join(' '));
      if (k) { kelas = k; continue; }
      const nama = bersihNama(r[iNama]);
      if (adaHuruf(nama) && !PENUTUP.test(nama)) out.push({ no: iNo >= 0 ? angka(r[iNo]) : null, nama, kelas });
    }
    return out;
  }

  // Baris teks bebas (hasil baca foto, tempelan, paragraf Word)
  function dariTeks(baris, kelasAwal) {
    const out = []; let kelas = kelasAwal || '';
    baris = baris.map(rapi).filter(Boolean);
    const bernomor = b => b.match(/^[^\p{L}\p{N}]*(\d{1,3})(?!\d)\s*[.)\]|:,\-—]*\s*(.*)$/u);
    const kolomLP = baris.filter(b => bernomor(b) && /[\s|]+[LP]\W*$/.test(b)).length > baris.filter(bernomor).length * .6;
    for (let b of baris) {
      // Foto tabel: "¦" menandai jarak antarkolom. Ambil nomor dan kolom nama saja.
      if (b.includes('¦')) {
        const sel = b.split('¦').map(rapi), i = sel.findIndex(c => (c.match(/\p{L}/gu) || []).length >= 3);
        b = i >= 0 && bernomor(b) ? (bernomor(sel[i]) ? '' : bernomor(b)[1] + '. ') + sel[i] : sel.join(' ');
      }
      const m = bernomor(b);
      if (!m || !adaHuruf(m[2])) {
        const k = bacaKelas(b); if (k) { kelas = k; continue; }
        if (KEPALA.test(b)) continue;
      }
      let n = (m ? m[2] : b).replace(/\d[\d./-]*/g, ' ').replace(/[|_*=~<>\[\]{}"“”]+/g, ' ');
      if (kolomLP) n = n.replace(/[\s|]+[LP]\W*$/, '');
      n = rapi(n).replace(/^[^\p{L}]+|[^\p{L}.'’]+$/gu, '').replace(/\s\.$/, '');
      if (adaHuruf(n) && n.length <= 70) out.push({ no: m ? +m[1] : null, nama: n, kelas });
    }
    return out;
  }

  // Kelompokkan per kelas, buang kepala/kaki daftar yang tidak bernomor, isi nomor yang kosong
  function susun(list) {
    const grup = new Map();
    list.forEach(x => { const k = rapi(x.kelas), key = polos(k); if (!grup.has(key)) grup.set(key, { kelas: k, rows: [] }); grup.get(key).rows.push({ no: x.no, nama: x.nama }); });
    return [...grup.values()].map(g => {
      let r = g.rows;
      const ada = r.filter(x => x.no !== null).length;
      if (ada >= 2 && ada >= r.length * .5) {
        const a = r.findIndex(x => x.no !== null); let z = r.length - 1; while (r[z].no === null) z--;
        r = r.slice(Math.max(0, a - Math.max(0, r[a].no - 1)), z + 1);
      }
      const pakai = new Set(r.map(x => x.no).filter(Boolean));
      r.forEach((x, i) => {
        if (x.no) return;
        let n = i ? r[i - 1].no + 1 : 1; while (pakai.has(n)) n++;
        x.no = n; pakai.add(n);
      });
      return { kelas: g.kelas, rows: r };
    }).filter(g => g.rows.length);
  }

  // ---------- Pembaca file ----------
  const skrip = {};
  function muatSkrip(src) {
    return skrip[src] ||= new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.onload = res;
      s.onerror = () => { delete skrip[src]; s.remove(); rej(new Error('Komponen aplikasi gagal dimuat. Periksa internet lalu coba lagi.')); };
      document.head.appendChild(s);
    });
  }
  async function bacaExcel(file) {
    await muatSkrip('vendor/xlsx.full.min.js');
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', codepage: 65001 });
    const out = [];
    wb.SheetNames.forEach((n, i) => {
      if (((wb.Workbook || {}).Sheets || [])[i]?.Hidden) return;
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '' });
      out.push(...dariTabel(rows, /^(sheet|lembar|worksheet)\s*\d*$/i.test(n) || wb.SheetNames.length === 1 && !/\d|kelas/i.test(n) || /\.csv$/i.test(file.name) ? '' : n.replace(/^kelas\s+/i, '')));
    });
    return susun(out);
  }
  async function bacaWord(file) {
    await muatSkrip('vendor/fflate.js');
    let xml;
    try { xml = fflate.strFromU8(fflate.unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: f => f.name === 'word/document.xml' })['word/document.xml']); }
    catch (e) { throw new Error('File Word tidak bisa dibaca. Simpan sebagai .docx lalu coba lagi.'); }
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const doc = new DOMParser().parseFromString(xml, 'application/xml'), hitung = {};
    const anak = (el, n) => [...el.children].filter(c => c.localName === n);
    const teksP = p => {
      let t = '';
      [...p.getElementsByTagNameNS(W, '*')].forEach(e => { if (e.localName === 't') t += e.textContent; else if (e.localName === 'tab' && e.parentNode.localName === 'r') t += '\t'; else if (e.localName === 'br') t += '\n'; });
      // Penomoran otomatis Word tidak tertulis sebagai teks, jadi dihitung sendiri
      const num = p.getElementsByTagNameNS(W, 'numId')[0];
      if (num) { const id = num.getAttributeNS(W, 'val'); if (id !== '0') { hitung[id] = (hitung[id] || 0) + 1; t = hitung[id] + '. ' + t; } }
      return t;
    };
    const blok = [];
    const telusur = el => [...el.children].forEach(c => {
      if (c.localName === 'p') { if (!blok.length || blok[blok.length - 1].tabel) blok.push({ rows: [] }); blok[blok.length - 1].rows.push(...teksP(c).split('\n')); }
      else if (c.localName === 'tbl') blok.push({ tabel: true, rows: anak(c, 'tr').map(tr => anak(tr, 'tc').flatMap(tc => {
        const span = tc.getElementsByTagNameNS(W, 'gridSpan')[0];
        const t = [...tc.getElementsByTagNameNS(W, 'p')].map(teksP).join(' ');
        return [t, ...Array(Math.max(0, (span ? +span.getAttributeNS(W, 'val') : 1) - 1)).fill('')];
      })) });
      else if (c.localName === 'sdt') anak(c, 'sdtContent').forEach(telusur);
    });
    telusur(doc.getElementsByTagNameNS(W, 'body')[0]);
    let kelas = ''; const tabel = [];
    blok.forEach(b => {
      if (!b.tabel) { b.rows.forEach(t => { kelas = bacaKelas(t) || kelas; }); return; }
      const h = dariTabel(b.rows, kelas); tabel.push(...h);
    });
    if (tabel.length >= 2) return susun(tabel);
    return susun(dariTeks(blok.filter(b => !b.tabel).flatMap(b => b.rows)));
  }
  function bacaTeks(teks) {
    const b = String(teks).split(/\r?\n/), tab = b.filter(x => x.includes('\t')).length;
    return susun(tab >= 2 && tab >= b.filter(x => x.trim()).length / 2 ? dariTabel(b.map(x => x.split('\t'))) : dariTeks(b));
  }

  // ---------- Foto ----------
  // Hitam-putihkan (tahan bayangan) dan hapus garis tabel agar tulisannya lebih mudah dibaca
  async function siapkanFoto(file) {
    const url = URL.createObjectURL(file), img = new Image();
    try { await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('Foto ini tidak bisa dibuka. Pakai foto JPG atau PNG.')); img.src = url; }); }
    finally { URL.revokeObjectURL(url); }
    const sk = Math.min(2.5, 2600 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * sk), h = Math.round(img.naturalHeight * sk);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.imageSmoothingQuality = 'high'; cx.drawImage(img, 0, 0, w, h);
    const im = cx.getImageData(0, 0, w, h), d = im.data, g = new Uint8Array(w * h);
    for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8;
    const I = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
    const R = Math.round(Math.max(w, h) / 60), hit = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
      const rata = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      hit[y * w + x] = g[y * w + x] < rata * .82 ? 1 : 0;
    }
    const L = Math.round(Math.max(w, h) / 28), hapus = new Uint8Array(w * h);
    const jalur = (n, m, at) => { for (let a = 0; a < n; a++) for (let b = 0, s = 0; b <= m; b++) if (b === m || !hit[at(a, b)]) { if (b - s >= L) for (let k = s; k < b; k++) hapus[at(a, k)] = 1; s = b + 1; } };
    jalur(h, w, (y, x) => y * w + x); jalur(w, h, (x, y) => y * w + x);
    for (let i = 0; i < g.length; i++) { const v = hit[i] && !hapus[i] ? 0 : 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
    cx.putImageData(im, 0, 0);
    return cv;
  }
  async function bacaFoto(files, info) {
    info('Menyiapkan pembaca foto…');
    await muatSkrip('vendor/tesseract.min.js');
    const abs = f => new URL('vendor/' + f, location.href).href; let ke = '';
    const w = await Tesseract.createWorker('ind', 1, {
      workerPath: abs('tesseract-worker.min.js'), corePath: abs('tesseract-core-simd-lstm.wasm.js'), langPath: abs('').replace(/\/$/, ''),
      logger: m => info(m.status === 'recognizing text' ? `Membaca foto${ke}… ${Math.round(m.progress * 100)}%` : 'Menyiapkan pembaca foto…'),
    });
    try {
      await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '0' });
      const list = []; let kelas = '';
      for (let i = 0; i < files.length; i++) {
        ke = files.length > 1 ? ` ${i + 1}/${files.length}` : '';
        const { data } = await w.recognize(await siapkanFoto(files[i]), {}, { blocks: true });
        const garis = (data.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines)).map(l => l.words.map((k, j) => {
          const jarak = j ? k.bbox.x0 - l.words[j - 1].bbox.x1 : 0;
          return (j ? jarak > (l.bbox.y1 - l.bbox.y0) * 1.1 ? ' ¦ ' : ' ' : '') + k.text;
        }).join(''));
        const h = dariTeks(garis, kelas);
        list.push(...h); if (h.length) kelas = h[h.length - 1].kelas;
      }
      return susun(list);
    } finally { w.terminate(); }
  }
  async function bacaFile(file) {
    const n = file.name.toLowerCase();
    if (/\.docx$/.test(n)) return bacaWord(file);
    if (/\.doc$/.test(n)) throw new Error('File Word lama (.doc) belum bisa dibaca. Buka di Word lalu simpan sebagai .docx.');
    if (/\.(xlsx|xls|xlsm|csv|ods)$/.test(n)) return bacaExcel(file);
    if (/\.txt$/.test(n)) return bacaTeks(await file.text());
    throw new Error('Jenis file ini belum didukung. Pakai Word (.docx), Excel (.xlsx/.xls), atau CSV.');
  }
  return { bacaFile, bacaFoto, bacaTeks, polos, muatSkrip };
})();

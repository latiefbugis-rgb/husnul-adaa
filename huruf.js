// ===================== Fitur: Kualitas Huruf (makharijul huruf) =====================
// Untuk guru. Peserta & kelasnya terpisah dari murid tahsin.
// Firestore: hKelas/{id} {nama, dibuat}; hPeserta/{id} {nama, kelas, dibuat, h: {<idHuruf>: {s, k, p, c, t}}}
//   s = status huruf tunggal, k = status dalam kata (0 belum dinilai, 1 perlu latihan, 2 dikuasai),
//   p = kualitas penyebutan 0–100 (null bila belum diisi), c = catatan, t = waktu terakhir diubah.

const SIFAT = {
  jahr: ['Jahr', 'Napas tertahan saat huruf diucapkan, suaranya jelas dan kuat.'],
  hams: ['Hams', 'Napas mengalir saat huruf diucapkan (ada hembusan halus).'],
  syiddah: ['Syiddah', 'Suara tertahan, tidak mengalir.'],
  tawassuth: ['Tawassuth', 'Pertengahan: suara tidak sepenuhnya tertahan dan tidak sepenuhnya mengalir.'],
  rakhawah: ['Rakhawah', 'Suara mengalir.'],
  istila: ["Isti'la'", 'Pangkal lidah terangkat ke langit-langit, huruf dibaca tebal.'],
  istifal: ['Istifal', 'Lidah turun dari langit-langit, huruf dibaca tipis.'],
  ithbaq: ['Ithbaq', 'Lidah melekat ke langit-langit, huruf sangat tebal.'],
  infitah: ['Infitah', 'Lidah renggang dari langit-langit.'],
  idzlaq: ['Idzlaq', 'Ringan dan lancar diucapkan (dari ujung lidah atau bibir).'],
  ishmat: ['Ishmat', 'Lebih berat diucapkan, perlu kemantapan.'],
  qalqalah: ['Qalqalah', 'Memantul ketika berharakat sukun.'],
  shafir: ['Shafir', 'Bunyi desis seperti siulan.'],
  inhiraf: ['Inhiraf', 'Aliran suara condong/berbelok.'],
  takrir: ['Takrir', 'Lidah cenderung bergetar; dijaga cukup satu getaran.'],
  tafasysyi: ['Tafasysyi', 'Angin menyebar di dalam rongga mulut.'],
  istithalah: ['Istithalah', 'Suara memanjang di sepanjang tepi lidah.'],
  ghunnah: ['Ghunnah', 'Dengung yang keluar dari pangkal hidung (al-khaisyum).'],
  lin: ['Lin', 'Lunak, ketika berharakat sukun dan didahului fathah.'],
};
const MAKHRAJ = {
  halq: 'Al-Halq (tenggorokan)', lisan: 'Al-Lisan (lidah)', syafatain: 'Asy-Syafatain (dua bibir)',
};
// h: huruf; mk: kelompok makhraj; tm: tempat keluar; sf: sifat; tip: kesalahan yang sering terjadi; mirip: huruf yang sering tertukar
const HURUF = [
  { id: 'alif', h: 'ء', n: 'Alif / Hamzah', mk: 'halq', tm: 'Aqshal halq: pangkal tenggorokan, bagian yang paling dalam (dekat dada).', sf: ['jahr', 'syiddah', 'istifal', 'infitah', 'ishmat'], tip: 'Saluran suara di pangkal tenggorokan ditutup sejenak lalu dilepas dengan jelas. Jangan tercampur suara ع. Alif mad (huruf panjang) keluar dari rongga mulut (al-jauf).', mirip: ['ain'] },
  { id: 'ba', h: 'ب', n: "Ba'", mk: 'syafatain', tm: 'Kedua bibir (bagian dalam yang basah) dirapatkan lalu dilepas.', sf: ['jahr', 'syiddah', 'istifal', 'infitah', 'idzlaq', 'qalqalah'], tip: 'Rapatkan bibir dengan mantap. Ketika sukun dipantulkan (qalqalah). Jangan dibaca seperti "p".', mirip: ['fa'] },
  { id: 'ta', h: 'ت', n: "Ta'", mk: 'lisan', tm: 'Ujung lidah menyentuh pangkal gigi seri atas (gusi bagian dalam).', sf: ['hams', 'syiddah', 'istifal', 'infitah', 'ishmat'], tip: 'Suara tertahan lalu dilepas dengan sedikit hembusan napas. Tipis, jangan ditebalkan seperti ط.', mirip: ['tha'] },
  { id: 'tsa', h: 'ث', n: "Tsa'", mk: 'lisan', tm: 'Ujung lidah menyentuh ujung gigi seri atas (lidah sedikit keluar).', sf: ['hams', 'rakhawah', 'istifal', 'infitah', 'ishmat'], tip: 'Lidah sedikit menjulur di antara gigi dan napas mengalir. Jangan dibaca "s".', mirip: ['sin', 'shad'] },
  { id: 'jim', h: 'ج', n: 'Jim', mk: 'lisan', tm: 'Tengah lidah menempel ke langit-langit atas.', sf: ['jahr', 'syiddah', 'istifal', 'infitah', 'ishmat', 'qalqalah'], tip: 'Suara tertahan dan jelas, tidak lembek atau berdesis. Ketika sukun dipantulkan.', mirip: ['zai'] },
  { id: 'ha', h: 'ح', n: "Ha' (ح)", mk: 'halq', tm: 'Wasathul halq: tengah tenggorokan.', sf: ['hams', 'rakhawah', 'istifal', 'infitah', 'ishmat'], tip: 'Napas mengalir bersih dari tengah tenggorokan: tidak serak seperti خ dan tidak ringan seperti ه.', mirip: ['ha2', 'kha'] },
  { id: 'kha', h: 'خ', n: "Kha'", mk: 'halq', tm: 'Adnal halq: ujung tenggorokan (paling dekat ke mulut).', sf: ['hams', 'rakhawah', 'istila', 'infitah', 'ishmat'], tip: 'Tebal, napas mengalir dengan sedikit gesekan di ujung tenggorokan. Jangan dibaca "k".', mirip: ['ha', 'kaf'] },
  { id: 'dal', h: 'د', n: 'Dal', mk: 'lisan', tm: 'Ujung lidah menyentuh pangkal gigi seri atas (gusi bagian dalam).', sf: ['jahr', 'syiddah', 'istifal', 'infitah', 'ishmat', 'qalqalah'], tip: 'Tipis dan jelas; ketika sukun dipantulkan. Jangan ditebalkan seperti ض.', mirip: ['dhad'] },
  { id: 'dzal', h: 'ذ', n: 'Dzal', mk: 'lisan', tm: 'Ujung lidah menyentuh ujung gigi seri atas (lidah sedikit keluar).', sf: ['jahr', 'rakhawah', 'istifal', 'infitah', 'ishmat'], tip: 'Lidah sedikit keluar, suara mengalir dan jelas. Jangan dibaca "z" atau "d".', mirip: ['zai', 'zha', 'dal'] },
  { id: 'ra', h: 'ر', n: "Ra'", mk: 'lisan', tm: 'Ujung lidah (bagian punggungnya) menyentuh gusi gigi seri atas, sedikit lebih dalam dari makhraj nun.', sf: ['jahr', 'tawassuth', 'istifal', 'infitah', 'idzlaq', 'inhiraf', 'takrir'], tip: 'Getaran lidah cukup satu kali, jangan bergetar berulang. Tebal atau tipisnya mengikuti harakat (tafkhim/tarqiq).', mirip: ['lam', 'ghain'] },
  { id: 'zai', h: 'ز', n: 'Zai', mk: 'lisan', tm: 'Ujung lidah di dekat gigi seri bawah, dengan celah kecil terhadap gigi seri atas.', sf: ['jahr', 'rakhawah', 'istifal', 'infitah', 'ishmat', 'shafir'], tip: 'Desis yang bersuara. Jangan tertukar dengan ذ atau ج.', mirip: ['dzal', 'jim'] },
  { id: 'sin', h: 'س', n: 'Sin', mk: 'lisan', tm: 'Ujung lidah di dekat gigi seri bawah, dengan celah kecil terhadap gigi seri atas.', sf: ['hams', 'rakhawah', 'istifal', 'infitah', 'ishmat', 'shafir'], tip: 'Desis tipis dan jernih. Jangan tertukar dengan ص (tebal), ث, atau ش.', mirip: ['shad', 'tsa', 'syin'] },
  { id: 'syin', h: 'ش', n: 'Syin', mk: 'lisan', tm: 'Tengah lidah dengan langit-langit atas (sedikit renggang).', sf: ['hams', 'rakhawah', 'istifal', 'infitah', 'ishmat', 'tafasysyi'], tip: 'Angin menyebar di dalam mulut. Jangan tertukar dengan س.', mirip: ['sin'] },
  { id: 'shad', h: 'ص', n: 'Shad', mk: 'lisan', tm: 'Ujung lidah di dekat gigi seri bawah, dengan celah kecil terhadap gigi seri atas.', sf: ['hams', 'rakhawah', 'istila', 'ithbaq', 'ishmat', 'shafir'], tip: 'Tebal: pangkal lidah terangkat dan lidah melekat ke langit-langit, desisnya tebal. Jangan dibaca seperti س.', mirip: ['sin', 'tsa'] },
  { id: 'dhad', h: 'ض', n: 'Dhad', mk: 'lisan', tm: 'Salah satu atau kedua tepi lidah menempel pada gigi geraham atas.', sf: ['jahr', 'rakhawah', 'istila', 'ithbaq', 'ishmat', 'istithalah'], tip: 'Tebal, suaranya memanjang di tepi lidah sampai ke makhraj lam. Bukan "d" tebal dan bukan ظ.', mirip: ['dal', 'zha'] },
  { id: 'tha', h: 'ط', n: "Tha'", mk: 'lisan', tm: 'Ujung lidah menyentuh pangkal gigi seri atas (gusi bagian dalam).', sf: ['jahr', 'syiddah', 'istila', 'ithbaq', 'ishmat', 'qalqalah'], tip: 'Huruf paling tebal: lidah melekat ke langit-langit, suara tertahan; ketika sukun dipantulkan.', mirip: ['ta'] },
  { id: 'zha', h: 'ظ', n: "Zha'", mk: 'lisan', tm: 'Ujung lidah menyentuh ujung gigi seri atas (lidah sedikit keluar).', sf: ['jahr', 'rakhawah', 'istila', 'ithbaq', 'ishmat'], tip: 'Lidah sedikit keluar seperti ذ, tetapi tebal. Jangan dibaca "z".', mirip: ['dzal', 'dhad'] },
  { id: 'ain', h: 'ع', n: "'Ain", mk: 'halq', tm: 'Wasathul halq: tengah tenggorokan.', sf: ['jahr', 'tawassuth', 'istifal', 'infitah', 'ishmat'], tip: 'Suara dari tengah tenggorokan, ditekan tetapi tidak terputus seperti hamzah.', mirip: ['alif'] },
  { id: 'ghain', h: 'غ', n: 'Ghain', mk: 'halq', tm: 'Adnal halq: ujung tenggorokan (paling dekat ke mulut).', sf: ['jahr', 'rakhawah', 'istila', 'infitah', 'ishmat'], tip: 'Tebal dan bersuara, tanpa menggetarkan lidah (bukan "r").', mirip: ['ra', 'kha'] },
  { id: 'fa', h: 'ف', n: "Fa'", mk: 'syafatain', tm: 'Bagian dalam bibir bawah menyentuh ujung gigi seri atas.', sf: ['hams', 'rakhawah', 'istifal', 'infitah', 'idzlaq'], tip: 'Napas mengalir. Jangan dibaca "p" atau "v".', mirip: ['ba'] },
  { id: 'qaf', h: 'ق', n: 'Qaf', mk: 'lisan', tm: 'Pangkal lidah (paling dalam) dengan langit-langit lunak di atasnya.', sf: ['jahr', 'syiddah', 'istila', 'infitah', 'ishmat', 'qalqalah'], tip: 'Tebal dan lebih dalam dari ك; ketika sukun dipantulkan.', mirip: ['kaf'] },
  { id: 'kaf', h: 'ك', n: 'Kaf', mk: 'lisan', tm: 'Pangkal lidah, sedikit lebih ke depan dari makhraj qaf, dengan langit-langit atas.', sf: ['hams', 'syiddah', 'istifal', 'infitah', 'ishmat'], tip: 'Tipis, ada hembusan napas setelah suara tertahan.', mirip: ['qaf'] },
  { id: 'lam', h: 'ل', n: 'Lam', mk: 'lisan', tm: 'Tepi lidah bagian depan sampai ujung lidah menyentuh gusi gigi atas.', sf: ['jahr', 'tawassuth', 'istifal', 'infitah', 'idzlaq', 'inhiraf'], tip: 'Umumnya tipis; tebal hanya pada lafzul jalalah (اللّٰه) setelah fathah atau dhammah.', mirip: ['ra'] },
  { id: 'mim', h: 'م', n: 'Mim', mk: 'syafatain', tm: 'Kedua bibir dirapatkan (lebih ringan daripada ب).', sf: ['jahr', 'tawassuth', 'istifal', 'infitah', 'idzlaq', 'ghunnah'], tip: 'Bibir rapat dengan ringan; dengungnya keluar dari pangkal hidung.', mirip: ['nun'] },
  { id: 'nun', h: 'ن', n: 'Nun', mk: 'lisan', tm: 'Ujung lidah menyentuh gusi gigi seri atas, sedikit di bawah makhraj lam.', sf: ['jahr', 'tawassuth', 'istifal', 'infitah', 'idzlaq', 'ghunnah'], tip: 'Dengungnya keluar dari pangkal hidung (al-khaisyum).', mirip: ['mim'] },
  { id: 'wau', h: 'و', n: 'Wau', mk: 'syafatain', tm: 'Kedua bibir dimonyongkan (membulat, tidak rapat).', sf: ['jahr', 'rakhawah', 'istifal', 'infitah', 'ishmat', 'lin'], tip: 'Bibir membulat tanpa dirapatkan. Wau mad (huruf panjang) keluar dari rongga mulut (al-jauf).', mirip: [] },
  { id: 'ha2', h: 'ه', n: "Ha' (ه)", mk: 'halq', tm: 'Aqshal halq: pangkal tenggorokan.', sf: ['hams', 'rakhawah', 'istifal', 'infitah', 'ishmat'], tip: 'Ringan dengan hembusan napas dari pangkal tenggorokan. Jangan tertukar dengan ح.', mirip: ['ha'] },
  { id: 'ya', h: 'ي', n: "Ya'", mk: 'lisan', tm: 'Tengah lidah dengan langit-langit atas.', sf: ['jahr', 'rakhawah', 'istifal', 'infitah', 'ishmat', 'lin'], tip: 'Ya mad (huruf panjang) keluar dari rongga mulut (al-jauf).', mirip: [] },
];
const hurufId = id => HURUF.find(x => x.id === id);
const H_FATHAH = '\u064E', H_KASRAH = '\u0650', H_DHAMMAH = '\u064F', H_SUKUN = '\u0652', H_SYADDAH = '\u0651';
const H_TANWIN = ['\u064B', '\u064D', '\u064C'];
const STATUS_H = [['Belum dinilai', ''], ['Perlu latihan', 'wn'], ['Dikuasai', 'ok']];

// ---------- Latihan tahap 1 (huruf tunggal berharakat) ----------
function latihanHuruf(x) {
  const L = x.h, v = [H_FATHAH, H_KASRAH, H_DHAMMAH];
  if (x.id === 'alif') return [
    ['Harakat', ['أَ', 'إِ', 'أُ']], ['Tanwin', ['ءً', 'ءٍ', 'ءٌ']], ['Sukun (dengan huruf sebelumnya)', ['مَأْ', 'مِئْ', 'مُؤْ']],
    ['Panjang (mad)', ['آ', 'إِي', 'أُو']],
  ];
  const sukun = (x.id === 'wau' || x.id === 'ya') ? ['أَ' + L + H_SUKUN] : v.map((h, i) => ['أَ', 'إِ', 'أُ'][i] + L + H_SUKUN);
  const out = [
    ['Harakat', v.map(h => L + h)],
    ['Tanwin', H_TANWIN.map(h => L + h)],
    [x.id === 'wau' || x.id === 'ya' ? 'Sukun (huruf lin)' : x.sf.includes('qalqalah') ? 'Sukun: pantulkan (qalqalah)' : 'Sukun', sukun],
    ['Tasydid', ['أَ', 'إِ', 'أُ'].map((a, i) => a + L + H_SYADDAH + v[i])],
    ['Panjang (mad)', [L + H_FATHAH + 'ا', L + H_KASRAH + 'ي', L + H_DHAMMAH + 'و']],
  ];
  x.mirip.forEach(id => {
    const m = hurufId(id), M = id === 'alif' ? 'أ' : m.h;
    out.push([`Membedakan ${L} dan ${m.h}`, v.map(h => L + h + ' ' + M + h + ' ' + L + h + ' ' + M + h)]);
  });
  return out;
}

// ---------- Latihan tahap 2 (huruf dalam kata dari Al-Qur'an) ----------
const H_TANDA = /[\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2\u0640]/;
const H_HAMZAH = /[ءأإؤئآ]/;
let H_KATA = null;
function kataHuruf(x) {
  if (typeof Q === 'undefined' || !Q) return null;
  H_KATA = H_KATA || {};
  if (H_KATA[x.id]) return H_KATA[x.id];
  const cocok = ch => x.id === 'alif' ? H_HAMZAH.test(ch) : x.id === 'ta' ? (ch === 'ت' || ch === 'ة') : ch === x.h;
  const hasil = { awal: [], tengah: [], akhir: [] }, ada = new Set();
  const surah = [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];
  for (const s of surah) {
    Q[s - 1].verses.forEach(v => v.text.split(' ').forEach(w => {
      // huruf harus diikuti harakat/sukun/syaddah (bukan huruf yang tidak dibaca, bukan huruf mad)
      const huruf = [];
      for (let i = 0; i < w.length; i++) {
        if (H_TANDA.test(w[i])) continue;
        const tanda = (w.slice(i + 1).match(/^[\u064B-\u0652\u06E1\u08F0-\u08F2\u0670]*/) || [''])[0];
        huruf.push({ ch: w[i], dibaca: tanda.length > 0 || w[i] === 'آ' });
      }
      const n = huruf.length; if (n < 2 || n > 6) return;
      const kerangka = huruf.map(h => h.ch).join('');
      if (ada.has(kerangka)) return;
      const i = huruf.findIndex(h => cocok(h.ch) && h.dibaca); if (i < 0) return;
      const pos = i === 0 ? 'awal' : (i === n - 1 ? 'akhir' : 'tengah');
      if (hasil[pos].length >= 5) return;
      ada.add(kerangka); hasil[pos].push({ w, ref: `${s}:${v.id}`, n });
    }));
  }
  Object.values(hasil).forEach(a => a.sort((p, q) => p.n - q.n));
  return H_KATA[x.id] = hasil;
}

// ---------- Data & peran ----------
// Peran di kelas huruf: 'guru' (semua kelas), 'wakil' (perwakilan: hanya kelas yang diberikan guru, boleh menilai),
// 'peserta' (membaca kelasnya sendiri lewat kode kelas: nilai diri sendiri dan teman sekelas).
// Firestore tambahan: hKode/{kode} {kelas}; hAkses/{uid} {kode, kelas, pid, t}; hWakil/{email} {nama, kelas: [id]}
// Penilaian makhraj & sifat per huruf: h[id].m (makhraj) dan h[id].f = {sifat: nilai}; nilai 0 belum, 1 perlu latihan, 2 tepat.
let H_PID = null, H_KELAS = [], H_PESERTA = [], H_SUB = false, H_SIAP = false, H_KELAS_AKTIF = null, H_CEPAT = false;
let H_ROLE = 'guru', H_WAKIL = [], H_SAYA = null, H_LIS = {}, H_PENDING = null, H_AKSES = null, H_KODE_URL = null, H_VIEW = null, H_TOLAK = false;
const hBolehNilai = () => H_ROLE === 'guru' || H_ROLE === 'wakil';
const hUrut = a => a.sort((x, y) => (x.nama || '').localeCompare(y.nama || '', 'id'));
const hNormKode = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
const hDok = d => Object.assign({ id: d.id }, d.data());
function hGagal(e) {
  if (H_ROLE === 'peserta' && e && e.code && e.code.includes('permission')) {
    if (H_TOLAK) return; H_TOLAK = true; stopAll();
    return hViewGabung('Kode kelas sudah tidak berlaku. Masukkan kode yang baru dari ustadz/ustadzah.');
  }
  toast(e && e.code && e.code.includes('permission') ? (H_ROLE === 'guru' ? 'Aturan Firebase untuk kelas huruf belum dipasang (lihat halaman salin aturan).' : 'Akses ke kelas ini sudah tidak berlaku.') : errTeks(e));
}
function hSegar() { if (FITUR !== 'huruf') return; if (tab === 'hPeserta') hRender(); else if (tab === 'hRingkas') hViewRingkas(H_KELAS_AKTIF); }
function hReset() { Object.values(H_LIS).forEach(L => L.stop()); H_LIS = {}; H_SUB = false; H_SIAP = false; H_KELAS = []; H_PESERTA = []; H_WAKIL = []; H_PID = null; H_VIEW = null; }
function hMulaiData(ids) {
  if (H_SUB) return;
  H_SUB = true; H_SIAP = false; H_TOLAK = false;
  if (H_ROLE !== 'guru') { hSetKelas(ids || []); unsub.push(hReset); return; }
  const db = fb.db; let a = false, b = false;
  const siap = () => { if (a && b) { H_SIAP = true; hSegar(); } };
  const u1 = db.collection('hKelas').onSnapshot(s => { H_KELAS = hUrut(s.docs.map(hDok)); a = true; siap(); }, e => { a = true; siap(); hGagal(e); });
  const u2 = db.collection('hPeserta').onSnapshot(s => { H_PESERTA = hUrut(s.docs.map(hDok)); b = true; siap(); }, e => { b = true; siap(); hGagal(e); });
  const u3 = db.collection('hWakil').onSnapshot(s => { H_WAKIL = hUrut(s.docs.map(d => Object.assign({ email: d.id }, d.data()))); if (H_SIAP) hSegar(); }, () => { });
  unsub.push(() => { u1(); u2(); u3(); hReset(); });
}
// Perwakilan & peserta: dengarkan hanya kelas yang boleh dibuka (satu dokumen kelas + peserta kelas itu)
function hSetKelas(ids) {
  Object.keys(H_LIS).forEach(id => { if (!ids.includes(id)) { H_LIS[id].stop(); delete H_LIS[id]; } });
  ids.forEach(id => {
    if (H_LIS[id]) return;
    const L = H_LIS[id] = { k: null, ps: [], a: false, b: false, stop: () => { } };
    const gagal = e => { L.a = L.b = true; hGabung(); hGagal(e); };
    const u1 = fb.db.collection('hKelas').doc(id).onSnapshot(d => { L.k = d.exists ? hDok(d) : null; L.a = true; hGabung(); }, gagal);
    const u2 = fb.db.collection('hPeserta').where('kelas', '==', id).onSnapshot(s => { L.ps = s.docs.map(hDok); L.b = true; hGabung(); }, gagal);
    L.stop = () => { u1(); u2(); };
  });
  hGabung();
}
function hGabung() {
  const L = Object.values(H_LIS);
  H_KELAS = hUrut(L.filter(x => x.k).map(x => x.k));
  H_PESERTA = hUrut([].concat(...L.map(x => x.ps)));
  H_SIAP = L.every(x => x.a && x.b);
  if (H_SIAP) hSegar();
}
function hProgres(p) {
  const h = (p && p.h) || {}, isi = HURUF.map(x => h[x.id] || {});
  const huruf = isi.filter(x => x.s === 2).length, kata = isi.filter(x => x.k === 2).length;
  const ps = isi.map(x => x.p).filter(v => typeof v === 'number');
  return { huruf, kata, persen: Math.round((huruf + kata) * 100 / (HURUF.length * 2)), kualitas: ps.length ? Math.round(ps.reduce((s, v) => s + v, 0) / ps.length) : null, dinilai: isi.filter(x => x.s || x.k || typeof x.p === 'number').length };
}
const hBar = (v, w) => `<div class="rk-bar" style="${w ? 'width:' + w : ''}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`;
async function hSimpanHuruf(pid, idH, data) {
  const p = H_PESERTA.find(x => x.id === pid); if (!p) return;
  const h = Object.assign({}, p.h || {});
  h[idH] = Object.assign({}, h[idH] || {}, data, { t: Date.now() });
  p.h = h;
  await fb.db.collection('hPeserta').doc(pid).set({ h, diubah: Date.now() }, { merge: true });
  hMirror(p);
}

// ---------- Makhraj & sifat: penilaian, ringkasan, latihan ----------
const MAKHRAJ_KET = {
  halq: 'Tenggorokan: pangkalnya (ء ه), tengahnya (ع ح), dan ujungnya yang paling dekat ke mulut (غ خ).',
  lisan: 'Lidah: dari pangkal lidah (ق ك), tengah lidah (ج ش ي), tepi lidah (ض), sampai ujung lidah (ل ن ر, ط د ت, ظ ذ ث, ص ز س).',
  syafatain: 'Dua bibir: bibir bawah dengan ujung gigi seri atas (ف), dan kedua bibir (ب م و).',
};
const SIFAT_LAWAN = { jahr: 'hams', hams: 'jahr', syiddah: 'rakhawah', rakhawah: 'syiddah', istila: 'istifal', istifal: 'istila', ithbaq: 'infitah', infitah: 'ithbaq', idzlaq: 'ishmat', ishmat: 'idzlaq' };
// Pasangan huruf untuk melatih perbedaan sifat (huruf pertama bersifat kunci, huruf kedua bersifat lawannya)
const SIFAT_PASANGAN = {
  jahr: [['dal', 'ta'], ['zai', 'sin'], ['dzal', 'tsa'], ['ain', 'ha'], ['ghain', 'kha'], ['jim', 'syin']],
  syiddah: [['ta', 'sin'], ['dal', 'zai'], ['kaf', 'kha'], ['jim', 'syin'], ['ba', 'fa']],
  istila: [['shad', 'sin'], ['tha', 'ta'], ['zha', 'dzal'], ['dhad', 'dal'], ['qaf', 'kaf'], ['kha', 'ha'], ['ghain', 'ain']],
  ithbaq: [['shad', 'sin'], ['tha', 'ta'], ['zha', 'dzal'], ['dhad', 'dal']],
};
const SIFAT_LATIH = {
  jahr: ['Ucapkan huruf bersukun sambil meletakkan telapak tangan di depan mulut: tidak terasa hembusan napas, suaranya jelas dan kuat.'],
  hams: ['Letakkan telapak tangan di depan mulut: ketika huruf disukunkan terasa hembusan napas yang halus. Jangan berlebihan.'],
  syiddah: ['Ucapkan huruf bersukun: suara berhenti seketika dan tidak bisa dipanjangkan.'],
  rakhawah: ['Ucapkan huruf bersukun dan rasakan suaranya mengalir (bisa dipanjangkan) tanpa berubah bunyi.'],
  tawassuth: ['Huruf ل ن ع م ر: suara tidak tertahan penuh dan tidak mengalir penuh. Ucapkan sukunnya dengan wajar.'],
  istila: ['Angkat pangkal lidah ke langit-langit sehingga huruf terdengar tebal, juga ketika berharakat kasrah. Bandingkan dengan pasangan tipisnya.'],
  istifal: ['Jaga lidah tetap turun sehingga huruf tipis, terutama ketika berdampingan dengan huruf tebal.'],
  ithbaq: ['Lidah melekat ke langit-langit; inilah huruf yang paling tebal. Bandingkan dengan pasangan tipisnya.'],
  infitah: ['Lidah renggang dari langit-langit. Jangan menebalkan huruf-huruf ini.'],
  idzlaq: ['Huruf ringan dari ujung lidah dan bibir (ف ر م ن ل ب). Ucapkan dengan lancar.'],
  ishmat: ['Huruf selain huruf idzlaq: ucapkan dengan mantap dan jelas.'],
  qalqalah: ['Ketika sukun, pantulkan suara dengan ringan tanpa menambah harakat (bukan "qa" atau "qe"). Pantulan lebih kuat ketika berhenti (waqaf) di akhir kata.', ['الْفَلَقْ', 'أَحَدْ', 'يَجْعَلْ', 'الْبُرُوجْ']],
  shafir: ['Desis seperti siulan pada ص ز س. Jaga perbedaannya: ص tebal, س tipis berbisik, ز bersuara.', ['الصِّرَاطَ', 'النَّاسِ', 'زُلْزِلَتِ']],
  inhiraf: ['Pada ل dan ر aliran suara berbelok: ل ke tepi lidah, ر ke punggung lidah.', ['قُلْ', 'لَمْ', 'رَبِّ']],
  takrir: ['Ra cukup satu getaran, terutama ketika bertasydid atau bersukun. Tempelkan lidah dengan ringan.', ['رَبِّ', 'فَرَّ', 'خَيْرْ']],
  tafasysyi: ['Pada ش angin menyebar memenuhi rongga mulut.', ['شَيْءٍ', 'الشَّمْسُ']],
  istithalah: ['Pada ض suara memanjang di sepanjang tepi lidah sampai ke makhraj lam.', ['الضَّالِّينَ', 'ضُحَاهَا']],
  ghunnah: ['Dengung keluar dari pangkal hidung. Tahan sekitar dua harakat ketika نّ dan مّ bertasydid.', ['إِنَّ', 'ثُمَّ', 'النَّاسِ', 'أَمَّا']],
  lin: ['و dan ي bersukun yang didahului fathah dibaca lunak, tanpa dipanjangkan (kecuali ketika waqaf).', ['خَوْفٍ', 'بَيْتِ', 'قُرَيْشٍ']],
};
// Nilai makhraj/sifat sebuah huruf: tanda eksplisit, atau "tepat" bila hurufnya sudah dikuasai
const hNilaiMS = (d, k) => (k === 'm' ? d.m : (d.f || {})[k]) || (d.s === 2 ? 2 : 0);
function hAnalisis(list) {
  const mk = {}, sf = {};
  Object.keys(MAKHRAJ).forEach(g => mk[g] = { ok: 0, lat: 0, n: 0 });
  Object.keys(SIFAT).forEach(s => sf[s] = { ok: 0, lat: 0, n: 0 });
  list.forEach(p => HURUF.forEach(x => {
    const d = (p.h || {})[x.id] || {};
    const tambah = (t, v) => { t.n++; if (v === 2) t.ok++; else if (v === 1) t.lat++; };
    tambah(mk[x.mk], hNilaiMS(d, 'm'));
    x.sf.forEach(s => tambah(sf[s], hNilaiMS(d, s)));
  }));
  return { mk, sf };
}
function hBarisMS(jenis, key, nama, t, satuan) {
  const pOk = t.n ? Math.round(t.ok * 100 / t.n) : 0;
  return `<div class="row" data-ms="${jenis}:${key}" style="cursor:pointer"><div class="g"><b>${esc(nama)}</b><div class="mu">${t.ok} tepat${t.lat ? ` · <span style="color:var(--wn)">${t.lat} perlu latihan</span>` : ''} · dari ${t.n} ${satuan}</div>${hBar(pOk)}</div><b class="f0">${pOk}%</b></div>`;
}
function hKartuMS(list, satuan) {
  const a = hAnalisis(list), r = t => t.n ? t.ok / t.n : 0;
  const sfUrut = Object.keys(SIFAT).sort((x, y) => (a.sf[y].lat - a.sf[x].lat) || (r(a.sf[x]) - r(a.sf[y])));
  return `<div class="c"><h2>🎯 Penilaian per makhraj</h2><div class="mu">Dari penilaian makhraj setiap huruf; huruf yang sudah <b>dikuasai</b> dihitung tepat. Ketuk untuk melihat huruf dan latihannya.</div>
      ${Object.keys(MAKHRAJ).map(g => hBarisMS('mk', g, MAKHRAJ[g], a.mk[g], satuan)).join('')}</div>
    <div class="c"><h2>✨ Penilaian per sifat</h2><div class="mu">Diurutkan dari yang paling perlu latihan. Ketuk untuk melihat huruf dan latihannya.</div>
      ${sfUrut.map(s => hBarisMS('sf', s, SIFAT[s][0], a.sf[s], satuan)).join('')}</div>`;
}
const hPasangMS = ps => document.querySelectorAll('#app [data-ms]').forEach(r => r.onclick = () => { const [j, k] = r.dataset.ms.split(':'); hSheetGrup(j, k, ps); });
// Tanda makhraj & sifat (baca saja)
function hMSBaca(x, d) {
  const isi = [['m', '📍 Makhraj'], ...x.sf.map(s => [s, SIFAT[s][0]])].map(([k, n]) => [n, (k === 'm' ? d.m : (d.f || {})[k]) || 0]);
  if (!isi.some(([, v]) => v)) return '';
  return `<div style="margin-top:10px"><b>🎯 Makhraj & sifat</b><div class="chips" style="margin-top:4px">${isi.map(([n, v]) => `<span class="ms v${v}">${v === 2 ? '✓ ' : v === 1 ? '✗ ' : ''}${esc(n)}</span>`).join('')}</div></div>`;
}
const hMSKurang = (x, d) => [['m', 'makhraj'], ...x.sf.map(s => [s, SIFAT[s][0]])].filter(([k]) => ((k === 'm' ? d.m : (d.f || {})[k]) || 0) === 1).map(([, n]) => n);
function hFokusHtml(p) {
  const latih = HURUF.filter(x => (p.h || {})[x.id] && ((p.h[x.id].s === 1) || (p.h[x.id].k === 1)));
  return latih.length ? `<div class="c"><h2>🏋️ Fokus latihan</h2><div class="hgrid">${latih.map(x => `<button class="hk s1" data-h="${x.id}"><span class="ar">${x.h}</span><small>${esc(x.n)}</small></button>`).join('')}</div></div>` : '';
}
function hLatihanGrupHtml(jenis, key, huruf) {
  const v = [H_FATHAH, H_KASRAH, H_DHAMMAH], bentuk = x => x.id === 'alif' ? 'أ' : x.h;
  const sukun = x => x.id === 'alif' ? 'مَأْ' : 'أَ' + x.h + H_SUKUN;
  const baris = (j, list) => `<div class="mu" style="margin-top:8px">${esc(j)}</div><div class="hlat">${list.map(t => `<span class="ar">${esc(t)}</span>`).join('')}</div>`;
  let out = '';
  if (jenis === 'mk') {
    const sub = [];
    huruf.forEach(x => { let g = sub.find(s => s.tm === x.tm); if (!g) sub.push(g = { tm: x.tm, h: [] }); g.h.push(x); });
    out += '<div class="mu">Ucapkan per tempat keluar, rasakan posisinya, lalu bergantian dengan huruf yang berdekatan.</div>';
    sub.forEach(g => {
      out += `<div style="margin-top:12px"><b class="ar" style="font-size:22px">${g.h.map(x => x.h).join(' ')}</b><div class="mu">${esc(g.tm)}</div></div>`;
      out += baris('Fathah · kasrah · dhammah', v.map(h => g.h.map(x => bentuk(x) + h).join(' ')));
      out += baris('Sukun', [g.h.map(sukun).join(' ')]);
    });
    const pas = [];
    huruf.forEach(x => x.mirip.forEach(id => { const y = huruf.find(z => z.id === id); if (y && !pas.some(([a, b]) => a === y && b === x)) pas.push([x, y]); }));
    pas.forEach(([x, y]) => { out += baris(`Membedakan ${x.h} dan ${y.h}`, v.map(h => [x, y, x, y].map(z => bentuk(z) + h).join(' '))); });
    return out;
  }
  const lt = SIFAT_LATIH[key] || [];
  out += `<div style="background:var(--q);border:1px solid var(--bd);border-radius:10px;padding:10px">💡 ${esc(lt[0] || SIFAT[key][1])}</div>`;
  out += baris('Berharakat fathah', huruf.map(x => bentuk(x) + H_FATHAH));
  out += baris('Bersukun: rasakan sifatnya', huruf.map(sukun));
  const lawan = SIFAT_LAWAN[key];
  const pas = (SIFAT_PASANGAN[key] || []).map(([a, b]) => [a, b]).concat((lawan && SIFAT_PASANGAN[lawan] || []).map(([a, b]) => [b, a]));
  pas.forEach(([a, b]) => {
    const x = hurufId(a), y = hurufId(b);
    out += baris(`${x.h} (${SIFAT[key][0]}) dan ${y.h} (${SIFAT[lawan][0]})`, [sukun(x) + '  ' + sukun(y), v.map(h => bentuk(x) + h + ' ' + bentuk(y) + h).join('  ')]);
  });
  if (lt[1]) out += baris('Dalam kata', lt[1]);
  return out;
}
// Lembar satu makhraj / satu sifat: huruf-hurufnya (dengan status bila ada peserta) dan latihannya
function hSheetGrup(jenis, key, ps) {
  const huruf = jenis === 'mk' ? HURUF.filter(x => x.mk === key) : HURUF.filter(x => x.sf.includes(key));
  const kunci = jenis === 'mk' ? 'm' : key;
  ps = ps || [];
  const sel = x => {
    if (!ps.length) return [0, ''];
    const nilai = ps.map(p => hNilaiMS((p.h || {})[x.id] || {}, kunci)), ok = nilai.filter(v => v === 2).length, lat = nilai.filter(v => v === 1).length;
    if (ps.length === 1) return [nilai[0], nilai[0] === 2 ? '✓ tepat' : nilai[0] === 1 ? '✗ latihan' : '–'];
    return [lat ? 1 : ok === ps.length ? 2 : 0, ok || lat ? `✓${ok}${lat ? ' ✗' + lat : ''}` : '–'];
  };
  const lawan = jenis === 'sf' && SIFAT_LAWAN[key];
  sheet(`<h2>${jenis === 'mk' ? '📍 Makhraj ' + esc(MAKHRAJ[key]) : '✨ Sifat ' + esc(SIFAT[key][0])}</h2>
    <div>${esc(jenis === 'mk' ? MAKHRAJ_KET[key] : SIFAT[key][1])}</div>
    ${lawan ? `<div class="mu" style="margin-top:4px">Lawannya: <b>${esc(SIFAT[lawan][0])}</b>: ${esc(SIFAT[lawan][1])}</div>` : ''}
    <div class="mu" style="margin-top:10px">${huruf.length} huruf ${jenis === 'mk' ? 'dari makhraj ini' : 'bersifat ' + esc(SIFAT[key][0])}${ps.length ? (ps.length === 1 ? ' · penilaian ' + esc(ps[0].nama || '') : ` · ✓ tepat, ✗ perlu latihan (${ps.length} peserta)`) : ''}. Ketuk huruf untuk materi lengkapnya.</div>
    <div class="hgrid">${huruf.map(x => { const [c, t] = sel(x); return `<button class="hk s${c}" data-hg="${x.id}"><span class="ar">${x.h}</span><small>${ps.length ? t : esc(x.n)}</small></button>`; }).join('')}</div>
    <h2 style="margin-top:14px">🏋️ Latihan</h2>${hLatihanGrupHtml(jenis, key, huruf)}
    <button class="o w100" id="hgTutup" style="margin-top:12px">Tutup</button>`);
  document.querySelectorAll('[data-hg]').forEach(b => b.onclick = () => hSheetHuruf(b.dataset.hg, null));
  $('#hgTutup').onclick = tutupSheet;
}

// ---------- Link progres untuk peserta (tanpa login) ----------
// hProgres/{token}: salinan progres yang boleh dibaca siapa saja yang memegang link (token acak, tidak bisa ditebak)
function hTokenBaru() { const a = new Uint8Array(15); crypto.getRandomValues(a); return [...a].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); }
const hLinkProgres = t => BASE_URL + '?progres=' + t;
function hMirror(p) {
  if (!p || !p.token) return Promise.resolve();
  const k = H_KELAS.find(x => x.id === p.kelas);
  return fb.db.collection('hProgres').doc(p.token).set({ nama: p.nama, kelas: k ? k.nama : '', kelasId: p.kelas || '', h: p.h || {}, diubah: Date.now() })
    .catch(e => toast('Link progres belum diperbarui: ' + errTeks(e)));
}
const hHapusMirror = p => p && p.token ? fb.db.collection('hProgres').doc(p.token).delete().catch(() => {}) : Promise.resolve();
async function hSheetLink(pid) {
  const p = H_PESERTA.find(x => x.id === pid); if (!p) return;
  if (!p.token) {
    if (!confirm(`Buat link progres untuk ${p.nama}? Siapa pun yang memegang link ini bisa melihat progres dan catatan huruf ${p.nama} (tanpa login).`)) return;
    const token = hTokenBaru();
    try { await fb.db.collection('hPeserta').doc(pid).set({ token }, { merge: true }); p.token = token; await hMirror(p); }
    catch (e) { toast(errTeks(e)); return; }
  }
  const url = hLinkProgres(p.token);
  sheet(`<h2>🔗 Link progres ${esc(p.nama)}</h2>
    <div class="mu">Kirim link ini ke peserta. Halaman progres terbuka tanpa login dan ikut berubah setiap kali penilaian disimpan.</div>
    <input id="hlUrl" readonly value="${esc(url)}" style="margin-top:8px">
    <div class="r" style="margin-top:8px"><button class="o" id="hlSalin">📋 Salin</button><button id="hlWa">💬 Kirim via WhatsApp</button></div>
    <button class="o w100" id="hlBuka" style="margin-top:8px">👁️ Lihat halamannya</button>
    <button class="d w100" id="hlMati" style="margin-top:8px">Matikan link ini</button>
    <div class="mu" style="margin-top:6px">Bila link tersebar ke orang lain, matikan lalu buat link baru.</div>
    <button class="o w100" id="hlTutup" style="margin-top:8px">Tutup</button>`);
  $('#hlUrl').onclick = e => e.target.select();
  $('#hlSalin').onclick = async () => { try { await navigator.clipboard.writeText(url); toast('Link disalin'); } catch (e) { $('#hlUrl').select(); document.execCommand('copy'); toast('Link disalin'); } };
  $('#hlWa').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(`Assalamu'alaikum ${p.nama}. Berikut progres penyempurnaan huruf Anda (makhraj & sifat, catatan, dan latihan setiap huruf):\n${url}`), '_blank');
  $('#hlBuka').onclick = () => window.open(url, '_blank');
  $('#hlTutup').onclick = tutupSheet;
  $('#hlMati').onclick = async () => {
    if (!confirm('Matikan link ini? Link lama tidak bisa dibuka lagi.')) return;
    try { await hHapusMirror(p); await fb.db.collection('hPeserta').doc(pid).set({ token: null }, { merge: true }); p.token = null; tutupSheet(); toast('Link dimatikan'); }
    catch (e) { toast(errTeks(e)); }
  };
}
// Halaman progres untuk peserta (dibuka dari link, tanpa login)
async function hViewProgres(token) {
  const h1 = document.querySelector('header h1'); if (h1) h1.textContent = '🔤 Progres Huruf';
  $('#sub').textContent = 'Husnul Adaa · Kelas Penyempurnaan Huruf';
  say('Memuat progres…');
  let d;
  try { const snap = await fb.db.collection('hProgres').doc(token).get(); d = snap.exists ? snap.data() : null; } catch (e) { d = null; }
  if (!d) return say('<h2>Link tidak berlaku</h2><div class="mu">Link progres ini sudah dimatikan atau salah. Minta link terbaru ke ustadz/ustadzah.</div>');
  const p = { nama: d.nama, h: d.h || {} }, g = hProgres(p);
  $('#sub').textContent = `${d.kelas ? d.kelas + ' · ' : ''}${d.nama}`;
  $('#nav').style.display = 'none';
  $('#app').innerHTML = `<div class="c"><h2 style="margin:0">${esc(d.nama)}</h2>${d.kelas ? `<div class="mu">📁 ${esc(d.kelas)}</div>` : ''}
      <div class="stats" style="margin-top:8px"><div><b>${g.persen}%</b><span>progres</span></div><div><b>${g.huruf}/${HURUF.length}</b><span>huruf dikuasai</span></div><div><b>${g.kata}/${HURUF.length}</b><span>dalam kata</span></div></div>
      ${hBar(g.persen)}
      <div class="mu" style="margin-top:6px">${g.kualitas != null ? `Rata-rata kualitas penyebutan: <b>${g.kualitas}%</b> · ` : ''}diperbarui ${d.diubah ? fmtJam(d.diubah) : '-'}</div></div>
    <div class="c"><div class="mu">Ketuk huruf untuk melihat catatan ustadz/ustadzah, penjelasan makhraj & sifat, dan latihannya.</div>
      <div class="hgrid">${HURUF.map(x => { const e = p.h[x.id] || {}; return `<button class="hk s${e.s || 0}" data-h="${x.id}"><span class="ar">${x.h}</span>
        <small>${e.k === 2 ? '✓ kata' : e.k === 1 ? '… kata' : ''}${typeof e.p === 'number' ? `${e.k ? ' · ' : ''}${e.p}%` : ''}${e.c ? ' 📝' : ''}</small></button>`; }).join('')}</div>
      <div class="mu" style="margin-top:8px"><span class="hk-l s0"></span> belum dinilai <span class="hk-l s1"></span> perlu latihan <span class="hk-l s2"></span> dikuasai</div></div>
    ${hFokusHtml(p)}${hKartuMS([p], 'huruf')}`;
  document.querySelectorAll('#app [data-h]').forEach(b => b.onclick = () => hSheetProgres(p, b.dataset.h));
  hPasangMS([p]);
}
function hSheetProgres(p, idH) {
  const x = hurufId(idH), e = p.h[idH] || {};
  sheet(`<div class="r" style="align-items:center"><div class="ar f0" style="font-size:54px;line-height:2;min-width:76px;text-align:center;background:var(--q);border-radius:14px;border:1px solid var(--bd)">${x.h}</div>
      <div><h2 style="margin:0">${esc(x.n)}</h2><div class="mu">Huruf tunggal: <b>${STATUS_H[e.s || 0][0]}</b> · Dalam kata: <b>${STATUS_H[e.k || 0][0]}</b>${typeof e.p === 'number' ? ` · Kualitas: <b>${e.p}%</b>` : ''}</div></div></div>
    ${hMSBaca(x, e)}
    ${e.c ? `<div style="margin-top:10px;background:var(--wnb);border-radius:10px;padding:10px"><b>📝 Catatan ustadz/ustadzah</b><div style="margin-top:4px;white-space:pre-wrap">${esc(e.c)}</div></div>` : ''}
    <details open style="margin-top:12px"><summary><b>📖 Makhraj & sifat</b></summary>${hMateriHtml(x)}</details>
    <details open style="margin-top:10px"><summary><b>🏋️ Latihan</b></summary><div id="hsLat" class="mu">Memuat…</div></details>
    <button class="o w100" id="hpTutup" style="margin-top:12px">Tutup</button>`);
  hLatihanHtml(x).then(html => { if ($('#hsLat')) $('#hsLat').outerHTML = `<div id="hsLat">${html}</div>`; });
  $('#hpTutup').onclick = tutupSheet;
}

// ---------- Tampilan: daftar kelas & peserta ----------
// Gambar ulang tampilan yang sedang dibuka (daftar kelas/peserta, ringkasan kelas, atau satu peserta)
function hRender() {
  if (!H_SIAP) { $('#app').innerHTML = '<div class="c mu">Memuat data…</div>'; return; }
  if (H_VIEW === 'ringkas' && H_KELAS.some(k => k.id === H_KELAS_AKTIF)) return hViewRingkas(H_KELAS_AKTIF);
  if (H_PID && H_PESERTA.some(p => p.id === H_PID)) return hViewSatu(H_PID);
  hViewPeserta();
}
function hViewPeserta() {
  H_PID = null; H_VIEW = null;
  if (!H_SIAP) { $('#app').innerHTML = '<div class="c mu">Memuat data…</div>'; return; }
  const guru = H_ROLE === 'guru';
  if (!guru && H_KELAS.length === 1) H_KELAS_AKTIF = H_KELAS[0].id;
  const k = H_KELAS.find(x => x.id === H_KELAS_AKTIF);
  if (!k) {
    H_KELAS_AKTIF = null;
    if (H_ROLE === 'peserta') {
      $('#app').innerHTML = `<div class="c"><h2>Kelas tidak ditemukan</h2><div class="mu">Kelas ini sudah dihapus atau kodenya diganti. Minta kode kelas yang baru ke ustadz/ustadzah.</div><button class="w100" id="hgUlang" style="margin-top:10px">Masukkan kode kelas</button></div>`;
      $('#hgUlang').onclick = () => { stopAll(); hViewGabung(); }; return;
    }
    $('#app').innerHTML = `<div class="c"><div class="r" style="align-items:center"><h2 style="margin:0">📁 Kelas</h2>${guru ? '<button class="f0 sm" id="hkBaru">+ Kelas baru</button>' : ''}</div>
      <div class="mu" style="margin-top:6px">${guru ? 'Penilaian makhraj & sifat setiap huruf hijaiyah. Peserta di sini terpisah dari murid tahsin. Buat kelas (folder), lalu tambahkan peserta di dalamnya.' : 'Kelas yang Anda bantu nilai sebagai perwakilan.'}</div></div>
      <div class="c">${H_KELAS.length ? H_KELAS.map(k => {
        const ps = H_PESERTA.filter(p => p.kelas === k.id), rata = ps.length ? Math.round(ps.reduce((s, p) => s + hProgres(p).persen, 0) / ps.length) : 0;
        return `<div class="row" data-hk="${k.id}" style="cursor:pointer"><div class="g"><b>📁 ${esc(k.nama)}</b><div class="mu">${ps.length} peserta${ps.length ? ` · rata-rata progres ${rata}%` : ''}</div>${ps.length ? hBar(rata) : ''}</div><span class="mu f0">›</span></div>`;
      }).join('') : `<div class="empty">${guru ? 'Belum ada kelas. Ketuk <b>+ Kelas baru</b>.' : 'Belum ada kelas yang diberikan kepada Anda. Hubungi ustadz/ustadzah.'}</div>`}</div>`;
    if ($('#hkBaru')) $('#hkBaru').onclick = () => hFormKelas(null);
    document.querySelectorAll('[data-hk]').forEach(r => r.onclick = () => { H_KELAS_AKTIF = r.dataset.hk; hViewPeserta(); });
    return;
  }
  const ps = H_PESERTA.filter(p => p.kelas === k.id), saya = H_ROLE === 'peserta' ? ps.find(p => p.id === H_SAYA) : null;
  const daftar = saya ? [saya, ...ps.filter(p => p !== saya)] : ps;
  const rata = ps.length ? Math.round(ps.reduce((s, p) => s + hProgres(p).persen, 0) / ps.length) : 0;
  const wakil = H_WAKIL.filter(w => (w.kelas || []).includes(k.id));
  $('#app').innerHTML = `<div class="c">${guru || H_KELAS.length > 1 ? '<button class="o sm" id="hkKembali" style="margin-bottom:8px">‹ Semua kelas</button>' : ''}
      <div class="r" style="align-items:center"><h2 style="margin:0">📁 ${esc(k.nama)}</h2>${guru ? '<button class="o sm f0" id="hkUbah">Ubah</button>' : ''}</div>
      <div class="mu">${ps.length} peserta${ps.length ? ` · rata-rata progres ${rata}%` : ''}${H_ROLE === 'wakil' ? ' · Anda perwakilan di kelas ini' : ''}</div>
      ${hBolehNilai() ? hKodeHtml(k) : ''}
      ${guru ? `<div class="r" style="align-items:center;margin-top:8px"><div class="g mu">🧑‍🏫 Perwakilan: ${wakil.length ? esc(wakil.map(w => w.nama || w.email).join(', ')) : 'belum ada'}</div><button class="o sm f0" id="hkWakil">Atur</button></div>` : ''}
      <div class="r" style="margin-top:8px;flex-wrap:wrap">${guru ? '<button class="sm" id="hpBaru">+ Tambah peserta</button>' : ''}${ps.length ? '<button class="o sm" id="hkRingkas">📊 Ringkasan huruf</button>' : ''}${ps.length && hBolehNilai() ? '<button class="o sm" id="hkCsv">⬇️ Unduh rekap</button>' : ''}</div></div>
    <div class="c">${H_ROLE === 'peserta' ? '<div class="mu" style="margin-bottom:4px">Ketuk nama untuk melihat penilaian setiap huruf.</div>' : ''}${daftar.length ? daftar.map(p => { const g = hProgres(p), aku = saya && p === saya; return `<div class="row" data-hp="${p.id}" style="cursor:pointer${aku ? ';background:var(--sel);border-radius:10px;padding-left:8px;padding-right:8px' : ''}"><div class="g"><b>${esc(p.nama)}</b>${aku ? ' <span class="tag">Saya</span>' : ''}
        <div class="mu">Huruf ${g.huruf}/${HURUF.length} · Dalam kata ${g.kata}/${HURUF.length}${g.kualitas != null ? ` · kualitas ${g.kualitas}%` : ''}</div>${hBar(g.persen)}</div><b class="f0">${g.persen}%</b></div>`; }).join('')
      : `<div class="empty">${guru ? 'Belum ada peserta. Ketuk <b>+ Tambah peserta</b>.' : 'Belum ada peserta.'}</div>`}</div>`;
  if ($('#hkKembali')) $('#hkKembali').onclick = () => { H_KELAS_AKTIF = null; hViewPeserta(); };
  if ($('#hkUbah')) $('#hkUbah').onclick = () => hFormKelas(k);
  if ($('#hkWakil')) $('#hkWakil').onclick = () => hFormWakil(k);
  if ($('#hpBaru')) $('#hpBaru').onclick = () => hFormPeserta(null, k.id);
  if ($('#hkRingkas')) $('#hkRingkas').onclick = () => { if (H_ROLE === 'peserta') return keTab('hRingkas'); H_VIEW = 'ringkas'; hViewRingkas(k.id); };
  if ($('#hkCsv')) $('#hkCsv').onclick = () => hUnduhCsv(k, ps);
  if ($('#hkBagi')) $('#hkBagi').onclick = () => hBagiKode(k);
  if ($('#hkKode')) $('#hkKode').onclick = () => hGantiKode(k);
  document.querySelectorAll('[data-hp]').forEach(r => r.onclick = () => hViewSatu(r.dataset.hp));
}
// ---------- Kode kelas untuk peserta ----------
function hKodeHtml(k) {
  return `<div class="r" style="align-items:center;margin-top:8px;background:var(--q);border:1px solid var(--bd);border-radius:10px;padding:8px 10px"><div class="g">🔑 Kode kelas peserta: ${k.kode ? `<b style="letter-spacing:2px">${esc(k.kode)}</b>` : '<span class="mu">belum dibuat</span>'}</div>
    ${k.kode ? '<button class="o sm f0" id="hkBagi">Bagikan</button>' : ''}${H_ROLE === 'guru' ? `<button class="o sm f0" id="hkKode">${k.kode ? 'Ganti' : 'Buat kode'}</button>` : ''}</div>`;
}
async function hGantiKode(k) {
  if (k.kode && !confirm('Ganti kode kelas? Peserta yang sudah masuk dengan kode lama perlu memasukkan kode yang baru.')) return;
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint8Array(6); crypto.getRandomValues(r);
  const kode = [...r].map(b => A[b % 32]).join('');
  try {
    const b = fb.db.batch();
    b.set(fb.db.collection('hKode').doc(kode), { kelas: k.id, t: Date.now() });
    if (k.kode) b.delete(fb.db.collection('hKode').doc(k.kode));
    b.set(fb.db.collection('hKelas').doc(k.id), { kode }, { merge: true });
    await b.commit(); k.kode = kode; toast('Kode kelas: ' + kode); hViewPeserta();
  } catch (e) { toast(errTeks(e)); }
}
function hBagiKode(k) {
  const url = BASE_URL + '?huruf=' + k.kode;
  window.open('https://wa.me/?text=' + encodeURIComponent(`Assalamu'alaikum. Penilaian *Kelas Penyempurnaan Huruf ${k.nama}* bisa dilihat di aplikasi Husnul Adaa.\n\nBuka link ini:\n${url}\n\natau buka aplikasi → *Kelas Penyempurnaan Huruf* → *Saya peserta* → masukkan kode kelas: *${k.kode}*\n\nDi sana terlihat penilaian setiap huruf (Anda dan teman sekelas), ringkasan kelas, penjelasan makhraj & sifat, serta latihannya.`), '_blank');
}
// ---------- Perwakilan kelas (hanya guru yang mengatur) ----------
function hFormWakil(k) {
  const di = H_WAKIL.filter(w => (w.kelas || []).includes(k.id)), lain = H_WAKIL.filter(w => !(w.kelas || []).includes(k.id));
  sheet(`<h2>🧑‍🏫 Perwakilan · ${esc(k.nama)}</h2>
    <div class="mu">Perwakilan bisa melihat dan menilai peserta <b>hanya di kelas yang diberikan</b>; kelas lain tidak terlihat. Mereka masuk lewat <b>Kelas Penyempurnaan Huruf → Saya ustadz/ustadzah atau perwakilan</b> dengan email di bawah (Google, atau daftar akun baru lalu verifikasi email).</div>
    <div style="margin-top:8px">${di.length ? di.map(w => `<div class="row"><div class="g"><b>${esc(w.nama || '-')}</b><div class="mu">${esc(w.email)}${(w.kelas || []).length > 1 ? ` · juga di ${w.kelas.length - 1} kelas lain` : ''}</div></div><button class="d sm f0" data-wx="${esc(w.email)}">Hapus</button></div>`).join('') : '<div class="empty">Belum ada perwakilan di kelas ini.</div>'}</div>
    ${lain.length ? `<div class="mu" style="margin-top:10px">Tambahkan perwakilan yang sudah ada:</div><div class="chips" style="margin-top:4px">${lain.map(w => `<button class="o sm" data-wa="${esc(w.email)}">+ ${esc(w.nama || w.email)}</button>`).join('')}</div>` : ''}
    <h2 style="margin-top:14px">+ Perwakilan baru</h2>
    <label>Nama</label><input id="hwNama" placeholder="misal: Ust. Ahmad">
    <label>Email</label><input id="hwEmail" type="email" autocapitalize="none" autocomplete="off" placeholder="email untuk masuk">
    <button class="w100" id="hwOk" style="margin-top:10px">Tambah ke kelas ini</button>
    <button class="o w100" id="hwTutup" style="margin-top:8px">Tutup</button>`);
  const simpan = async (email, nama, kelas) => {
    const ref = fb.db.collection('hWakil').doc(email);
    if (kelas.length) await ref.set({ nama, kelas }); else await ref.delete();
    const w = H_WAKIL.find(x => x.email === email);
    if (!kelas.length) H_WAKIL = H_WAKIL.filter(x => x.email !== email);
    else if (w) Object.assign(w, { nama, kelas }); else H_WAKIL = hUrut([...H_WAKIL, { email, nama, kelas }]);
    hFormWakil(k); if (tab === 'hPeserta') hRender();
  };
  document.querySelectorAll('[data-wx]').forEach(b => b.onclick = async () => {
    const w = H_WAKIL.find(x => x.email === b.dataset.wx); if (!w || !confirm(`Hapus ${w.nama || w.email} dari perwakilan kelas ${k.nama}?`)) return;
    try { await simpan(w.email, w.nama || '', (w.kelas || []).filter(id => id !== k.id)); toast('Perwakilan dihapus dari kelas ini'); } catch (e) { toast(errTeks(e)); }
  });
  document.querySelectorAll('[data-wa]').forEach(b => b.onclick = async () => {
    const w = H_WAKIL.find(x => x.email === b.dataset.wa); if (!w) return;
    try { await simpan(w.email, w.nama || '', [...(w.kelas || []), k.id]); toast('Perwakilan ditambahkan'); } catch (e) { toast(errTeks(e)); }
  });
  $('#hwOk').onclick = async () => {
    const nama = $('#hwNama').value.trim().slice(0, 60), email = $('#hwEmail').value.trim().toLowerCase();
    if (!nama) { toast('Isi nama perwakilan'); return; }
    if (!/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email)) { toast('Email tidak valid'); return; }
    const w = H_WAKIL.find(x => x.email === email);
    try { await simpan(email, nama, [...new Set([...((w && w.kelas) || []), k.id])]); toast('Perwakilan ditambahkan'); } catch (e) { toast(errTeks(e)); }
  };
  $('#hwTutup').onclick = tutupSheet;
}
function hFormKelas(k) {
  sheet(`<h2>${k ? 'Ubah kelas' : 'Kelas baru'}</h2><label>Nama kelas</label><input id="hkNama" value="${esc(k ? k.nama : '')}" placeholder="misal: Tahsin Ahad Pagi">
    <div class="r" style="margin-top:14px">${k ? '<button class="d f0" id="hkDel">Hapus</button>' : ''}<button class="o f0" id="hkBatal">Batal</button><button id="hkOk">Simpan</button></div>`);
  setTimeout(() => $('#hkNama') && $('#hkNama').focus(), 50);
  $('#hkBatal').onclick = tutupSheet;
  $('#hkOk').onclick = async () => {
    const nama = $('#hkNama').value.trim().slice(0, 60); if (!nama) { toast('Isi nama kelas'); return; }
    try {
      if (k) { await fb.db.collection('hKelas').doc(k.id).set({ nama }, { merge: true }); k.nama = nama; H_PESERTA.filter(p => p.kelas === k.id).forEach(hMirror); }
      else { const ref = fb.db.collection('hKelas').doc(); await ref.set({ nama, dibuat: Date.now() }); H_KELAS_AKTIF = ref.id; }
      tutupSheet(); toast('Kelas disimpan');
    } catch (e) { toast(errTeks(e)); }
  };
  if (k) $('#hkDel').onclick = async () => {
    const ps = H_PESERTA.filter(p => p.kelas === k.id);
    if (!confirm(`Hapus kelas ${k.nama}${ps.length ? ` beserta ${ps.length} peserta dan penilaiannya` : ''}? Tidak bisa dibatalkan.`)) return;
    try {
      for (const p of ps) { await hHapusMirror(p); await fb.db.collection('hPeserta').doc(p.id).delete(); }
      if (k.kode) await fb.db.collection('hKode').doc(k.kode).delete();
      for (const w of H_WAKIL.filter(w => (w.kelas || []).includes(k.id))) { const sisa = w.kelas.filter(id => id !== k.id); const ref = fb.db.collection('hWakil').doc(w.email); if (sisa.length) await ref.set({ nama: w.nama || '', kelas: sisa }); else await ref.delete(); }
      await fb.db.collection('hKelas').doc(k.id).delete(); H_KELAS_AKTIF = null; tutupSheet(); toast('Kelas dihapus');
    } catch (e) { toast(errTeks(e)); }
  };
}
function hFormPeserta(p, kelas) {
  sheet(`<h2>${p ? 'Ubah peserta' : 'Tambah peserta'}</h2>
    <label>${p ? 'Nama peserta' : 'Nama peserta (satu nama per baris untuk menambah banyak)'}</label>
    ${p ? `<input id="hpNama" value="${esc(p.nama)}">` : '<textarea id="hpNama" style="min-height:120px" placeholder="satu nama per baris"></textarea>'}
    <label>Kelas</label><select id="hpKelas">${H_KELAS.map(k => `<option value="${k.id}"${k.id === (p ? p.kelas : kelas) ? ' selected' : ''}>${esc(k.nama)}</option>`).join('')}</select>
    <div class="r" style="margin-top:14px">${p ? '<button class="d f0" id="hpDel">Hapus</button>' : ''}<button class="o f0" id="hpBatal">Batal</button><button id="hpOk">Simpan</button></div>`);
  setTimeout(() => $('#hpNama') && $('#hpNama').focus(), 50);
  $('#hpBatal').onclick = tutupSheet;
  $('#hpOk').onclick = async () => {
    const nama = $('#hpNama').value.split('\n').map(x => x.trim().slice(0, 60)).filter(Boolean), kel = $('#hpKelas').value;
    if (!nama.length) { toast('Isi nama peserta'); return; }
    try {
      if (p) { await fb.db.collection('hPeserta').doc(p.id).set({ nama: nama[0], kelas: kel }, { merge: true }); Object.assign(p, { nama: nama[0], kelas: kel }); hMirror(p); }
      else { const b = fb.db.batch(); nama.forEach(n => b.set(fb.db.collection('hPeserta').doc(), { nama: n, kelas: kel, dibuat: Date.now(), h: {} })); await b.commit(); }
      tutupSheet(); toast(nama.length > 1 ? `${nama.length} peserta ditambahkan` : 'Peserta disimpan');
      if (p && tab === 'hPeserta' && $('#hsNama')) hViewSatu(p.id);
    } catch (e) { toast(errTeks(e)); }
  };
  if (p) $('#hpDel').onclick = async () => {
    if (!confirm(`Hapus ${p.nama} beserta seluruh penilaian hurufnya?`)) return;
    try { await hHapusMirror(p); await fb.db.collection('hPeserta').doc(p.id).delete(); tutupSheet(); toast('Peserta dihapus'); hViewPeserta(); } catch (e) { toast(errTeks(e)); }
  };
}
function hUnduhCsv(k, ps) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"', st = n => ['', 'latihan', 'dikuasai'][n || 0];
  const ms = (x, d) => [['m', 'Makhraj'], ...x.sf.map(s => [s, SIFAT[s][0]])].map(([kk, n]) => { const v = (kk === 'm' ? d.m : (d.f || {})[kk]) || 0; return v ? `${n} ${v === 2 ? '✓' : '✗'}` : ''; }).filter(Boolean).join(', ');
  const rows = [['Nama', 'Progres (%)', 'Huruf dikuasai', 'Dalam kata dikuasai', 'Rata-rata kualitas (%)', ...HURUF.flatMap(x => [`${x.n} (huruf)`, `${x.n} (kata)`, `${x.n} (%)`, `${x.n} (makhraj & sifat)`, `${x.n} (catatan)`])]];
  ps.forEach(p => { const g = hProgres(p), h = p.h || {}; rows.push([p.nama, g.persen, g.huruf, g.kata, g.kualitas ?? '', ...HURUF.flatMap(x => { const d = h[x.id] || {}; return [st(d.s), st(d.k), d.p ?? '', ms(x, d), d.c || '']; })]); });
  unduh('\ufeff' + rows.map(r => r.map(q).join(';')).join('\r\n'), `kualitas-huruf-${k.nama.replace(/[^\w-]+/g, '-')}-${today()}.csv`, 'text/csv;charset=utf-8');
}

// ---------- Tampilan: ringkasan kelas per huruf ----------
function hRingkasHuruf(ps, idH) {
  const r = { ok: 0, lat: 0, k2: 0, p: [] };
  ps.forEach(p => { const d = (p.h || {})[idH] || {}; if (d.s === 2) r.ok++; else if (d.s === 1) r.lat++; if (d.k === 2) r.k2++; if (typeof d.p === 'number') r.p.push(d.p); });
  r.belum = ps.length - r.ok - r.lat; r.rata = r.p.length ? Math.round(r.p.reduce((s, v) => s + v, 0) / r.p.length) : null;
  return r;
}
function hViewRingkas(kid) {
  if (!H_SIAP) { $('#app').innerHTML = '<div class="c mu">Memuat data…</div>'; return; }
  const k = H_KELAS.find(x => x.id === kid); if (!k) return hViewPeserta();
  const ps = H_PESERTA.filter(p => p.kelas === k.id), n = ps.length, diTab = tab === 'hPeserta';
  const R = HURUF.map(x => Object.assign({ x }, hRingkasHuruf(ps, x.id)));
  const latih = R.filter(r => r.lat).sort((a, b) => b.lat - a.lat).slice(0, 6);
  const rata = n ? Math.round(ps.reduce((s, p) => s + hProgres(p).persen, 0) / n) : 0;
  const semua = R.filter(r => n && r.ok === n).length;
  $('#app').innerHTML = `<div class="c">${diTab ? `<button class="o sm" id="hrKembali" style="margin-bottom:8px">‹ ${esc(k.nama)}</button>` : ''}
      <h2 style="margin:0">📊 Ringkasan huruf · ${esc(k.nama)}</h2>
      <div class="stats" style="margin-top:8px"><div><b>${n}</b><span>peserta</span></div><div><b>${rata}%</b><span>rata-rata progres</span></div><div><b>${semua}/${HURUF.length}</b><span>huruf dikuasai semua</span></div></div></div>
    ${latih.length ? `<div class="c"><h2>⚠️ Paling perlu latihan</h2>${latih.map(r => `<div class="row" data-rh="${r.x.id}" style="cursor:pointer"><span class="ar f0" style="font-size:30px;min-width:46px;text-align:center">${r.x.h}</span><div class="g"><b>${esc(r.x.n)}</b> <span class="mu">· ${r.lat} dari ${n} peserta</span><div class="mu">${esc(ps.filter(p => ((p.h || {})[r.x.id] || {}).s === 1).map(p => p.nama).join(', '))}</div></div><span class="mu f0">›</span></div>`).join('')}</div>` : ''}
    <div class="c"><h2>🔤 Setiap huruf</h2><div class="mu">✓ jumlah peserta yang sudah menguasai, ✗ yang perlu latihan. Ketuk huruf untuk rincian per peserta.</div>
      <div class="hgrid">${R.map(r => `<button class="hk s${r.lat && r.lat >= r.ok ? 1 : r.ok ? 2 : 0}" data-rh="${r.x.id}"><span class="ar">${r.x.h}</span><small>${r.ok || r.lat ? `✓${r.ok}${r.lat ? ' ✗' + r.lat : ''}` : '–'}</small></button>`).join('')}</div>
      <div class="mu" style="margin-top:8px"><span class="hk-l s2"></span> banyak yang menguasai <span class="hk-l s1"></span> banyak yang perlu latihan <span class="hk-l s0"></span> belum dinilai</div></div>
    ${n ? hKartuMS(ps, 'penilaian') : ''}`;
  if ($('#hrKembali')) $('#hrKembali').onclick = () => { H_VIEW = null; hViewPeserta(); };
  document.querySelectorAll('[data-rh]').forEach(b => b.onclick = () => hSheetRingkasHuruf(k.id, b.dataset.rh));
  hPasangMS(ps);
}
function hSheetRingkasHuruf(kid, idH) {
  const x = hurufId(idH), ps = H_PESERTA.filter(p => p.kelas === kid), r = hRingkasHuruf(ps, idH);
  const grup = [[1, '🏋️ Perlu latihan'], [2, '✅ Dikuasai'], [0, '⏳ Belum dinilai']];
  sheet(`<div class="r" style="align-items:center"><div class="ar f0" style="font-size:54px;line-height:2;min-width:76px;text-align:center;background:var(--q);border-radius:14px;border:1px solid var(--bd)">${x.h}</div>
      <div><h2 style="margin:0">${esc(x.n)}</h2><div class="mu">${r.ok} dikuasai · ${r.lat} perlu latihan · ${r.belum} belum dinilai${r.k2 ? ` · ${r.k2} dikuasai dalam kata` : ''}${r.rata != null ? ` · rata-rata kualitas ${r.rata}%` : ''}</div></div></div>
    ${grup.map(([st, j]) => { const L = ps.filter(p => ((((p.h || {})[idH]) || {}).s || 0) === st); return L.length ? `<div style="margin-top:12px"><b>${j} (${L.length})</b>${L.map(p => { const d = (p.h || {})[idH] || {}, kurang = hMSKurang(x, d); return `<div class="row" data-hp2="${p.id}" style="cursor:pointer"><div class="g"><b>${esc(p.nama)}</b>${p.id === H_SAYA ? ' <span class="tag">Saya</span>' : ''}
        <div class="mu">${[d.k ? 'dalam kata: ' + STATUS_H[d.k][0].toLowerCase() : '', typeof d.p === 'number' ? 'kualitas ' + d.p + '%' : '', kurang.length ? '✗ ' + kurang.join(', ') : ''].filter(Boolean).map(esc).join(' · ')}</div>${d.c ? `<div style="font-size:14px;margin-top:2px">📝 ${esc(d.c)}</div>` : ''}</div><span class="mu f0">›</span></div>`; }).join('')}</div>` : ''; }).join('')}
    <details style="margin-top:12px"><summary><b>📖 Makhraj & sifat</b></summary>${hMateriHtml(x)}</details>
    <details style="margin-top:10px"><summary><b>🏋️ Latihan</b></summary><div id="hsLat" class="mu">Memuat…</div></details>
    <button class="o w100" id="hrTutup" style="margin-top:12px">Tutup</button>`);
  hLatihanHtml(x).then(html => { if ($('#hsLat')) $('#hsLat').outerHTML = `<div id="hsLat">${html}</div>`; });
  $('#hrTutup').onclick = tutupSheet;
  document.querySelectorAll('[data-hp2]').forEach(b => b.onclick = () => { tutupSheet(); H_VIEW = null; if (tab !== 'hPeserta') keTab('hPeserta'); hViewSatu(b.dataset.hp2); });
}

// ---------- Tampilan: satu peserta (kisi huruf) ----------
function hViewSatu(pid) {
  const p = H_PESERTA.find(x => x.id === pid); if (!p) return hViewPeserta();
  H_PID = pid; H_VIEW = null;
  const g = hProgres(p), h = p.h || {}, k = H_KELAS.find(x => x.id === p.kelas), nilai = hBolehNilai(), guru = H_ROLE === 'guru';
  $('#app').innerHTML = `<div class="c"><button class="o sm" id="hsKembali">‹ ${esc(k ? k.nama : 'Kembali')}</button>
      <div class="r" style="align-items:center;margin-top:8px"><h2 style="margin:0" id="hsNama">${esc(p.nama)}${p.id === H_SAYA ? ' <span class="tag">Saya</span>' : ''}</h2>${guru ? '<button class="o sm f0" id="hsLink">🔗 Link progres</button><button class="o sm f0" id="hsUbah">Ubah</button>' : ''}</div>
      <div class="stats" style="margin-top:8px"><div><b>${g.persen}%</b><span>progres</span></div><div><b>${g.huruf}/${HURUF.length}</b><span>huruf dikuasai</span></div><div><b>${g.kata}/${HURUF.length}</b><span>dalam kata</span></div></div>
      ${hBar(g.persen)}
      <div class="mu" style="margin-top:6px">${g.kualitas != null ? `Rata-rata kualitas penyebutan: <b>${g.kualitas}%</b> · ` : ''}${g.dinilai} dari ${HURUF.length} huruf sudah dinilai</div></div>
    <div class="c"><div class="mu">${nilai ? 'Ketuk huruf untuk menilai (termasuk makhraj & sifatnya), melihat materi, dan latihan.' : 'Ketuk huruf untuk melihat catatan, penjelasan makhraj & sifat, dan latihannya.'}</div>
      ${nilai ? `<label style="display:flex;align-items:center;gap:10px;margin-top:8px;cursor:pointer;color:var(--tx)"><input type="checkbox" id="hsCepat" style="width:20px;height:20px;min-height:0;flex:0 0 auto" ${H_CEPAT ? 'checked' : ''}> ⚡ Tandai cepat (ketuk huruf: belum → perlu latihan → dikuasai)</label>` : ''}
      <div class="hgrid" id="hsGrid">${HURUF.map(x => { const d = h[x.id] || {}, kurang = hMSKurang(x, d).length; return `<button class="hk s${d.s || 0}" data-h="${x.id}"><span class="ar">${x.h}</span>
        <small>${d.k === 2 ? '✓ kata' : d.k === 1 ? '… kata' : ''}${typeof d.p === 'number' ? `${d.k ? ' · ' : ''}${d.p}%` : ''}${kurang ? ' 🎯' : ''}${d.c ? ' 📝' : ''}</small></button>`; }).join('')}</div>
      <div class="mu" style="margin-top:8px"><span class="hk-l s0"></span> belum dinilai <span class="hk-l s1"></span> perlu latihan <span class="hk-l s2"></span> dikuasai · 🎯 ada makhraj/sifat yang perlu latihan · 📝 ada catatan</div></div>
    ${hFokusHtml(p).replace(/data-h=/g, 'data-hf=')}${hKartuMS([p], 'huruf')}`;
  $('#hsKembali').onclick = () => hViewPeserta();
  if (guru) { $('#hsUbah').onclick = () => hFormPeserta(p); $('#hsLink').onclick = () => hSheetLink(pid); }
  if (nilai) $('#hsCepat').onchange = e => { H_CEPAT = e.target.checked; };
  document.querySelectorAll('#hsGrid [data-h]').forEach(b => b.onclick = async () => {
    if (!nilai) return hSheetProgres(p, b.dataset.h);
    if (!H_CEPAT) return hSheetHuruf(b.dataset.h, pid);
    const d = (p.h || {})[b.dataset.h] || {}, s = ((d.s || 0) + 1) % 3;
    b.className = 'hk s' + s;
    try { await hSimpanHuruf(pid, b.dataset.h, { s }); hViewSatu(pid); } catch (e) { toast(errTeks(e)); }
  });
  document.querySelectorAll('[data-hf]').forEach(b => b.onclick = () => nilai ? hSheetHuruf(b.dataset.hf, pid) : hSheetProgres(p, b.dataset.hf));
  hPasangMS([p]);
}

// ---------- Lembar satu huruf (penilaian + materi + latihan) ----------
function hMateriHtml(x) {
  return `<div style="margin-top:6px"><b>📍 Makhraj</b> <span class="tag">${esc(MAKHRAJ[x.mk])}</span><div style="margin-top:4px">${esc(x.tm)}</div></div>
    <div style="margin-top:10px"><b>✨ Sifat</b><div class="chips" style="margin-top:4px">${x.sf.map(s => `<span class="tag" title="${esc(SIFAT[s][1])}">${esc(SIFAT[s][0])}</span>`).join(' ')}</div>
      <ul style="margin:6px 0 0;padding-left:18px;line-height:1.5">${x.sf.map(s => `<li><b>${esc(SIFAT[s][0])}</b>: ${esc(SIFAT[s][1])}</li>`).join('')}</ul></div>
    <div style="margin-top:10px"><b>💡 Perhatikan</b><div style="margin-top:4px">${esc(x.tip)}</div></div>`;
}
async function hLatihanHtml(x) {
  try { await quran(); } catch (e) { }
  const kata = kataHuruf(x);
  return `<div style="margin-top:4px"><b>Tahap 1 · Huruf tunggal</b><div class="mu">Ucapkan bergantian, perhatikan makhraj dan sifatnya.</div>
      ${latihanHuruf(x).map(([j, list]) => `<div class="mu" style="margin-top:8px">${esc(j)}</div><div class="hlat">${list.map(t => `<span class="ar">${esc(t)}</span>`).join('')}</div>`).join('')}</div>
    <div style="margin-top:14px"><b>Tahap 2 · Dalam kata</b><div class="mu">Kata dari Al-Fatihah dan Juz 30 yang memuat huruf ${x.h} di awal, tengah, dan akhir.</div>
      ${kata ? ['awal', 'tengah', 'akhir'].map(pos => kata[pos].length ? `<div class="mu" style="margin-top:8px">Di ${pos} kata</div><div class="hlat">${kata[pos].map(k => `<span><span class="ar">${esc(k.w)}</span><small>QS ${k.ref}</small></span>`).join('')}</div>` : '').join('') : '<div class="mu">Teks Al-Qur\'an belum termuat.</div>'}</div>`;
}
const hChipMS = (k, n, v) => `<button type="button" class="ms v${v}" data-k="${k}" data-v="${v}">${v === 2 ? '✓ ' : v === 1 ? '✗ ' : ''}${esc(n)}</button>`;
async function hSheetHuruf(idH, pid) {
  const x = hurufId(idH), p = pid ? H_PESERTA.find(q => q.id === pid) : null;
  const d = p ? Object.assign({ s: 0, k: 0, p: null, c: '', m: 0, f: {} }, (p.h || {})[idH] || {}) : null;
  const i = HURUF.indexOf(x);
  const seg = (id, v) => `<div class="seg" id="${id}">${STATUS_H.map(([n], j) => `<button data-v="${j}" class="${v === j ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  sheet(`<div class="r" style="align-items:center"><div class="ar f0" style="font-size:54px;line-height:2;min-width:76px;text-align:center;background:var(--q);border-radius:14px;border:1px solid var(--bd)">${x.h}</div>
      <div><h2 style="margin:0">${esc(x.n)}</h2>${p ? `<div class="mu">${esc(p.nama)}</div>` : ''}</div></div>
    ${p ? `<label>Huruf tunggal</label>${seg('hsS', d.s)}
      <label>Dalam kata</label>${seg('hsK', d.k)}
      <label>Makhraj & sifat <span class="mu" style="font-weight:400">· ketuk: ✓ tepat → ✗ perlu latihan → kosong</span></label>
      <div class="chips" id="hsMS">${hChipMS('m', '📍 Makhraj', d.m || 0)}${x.sf.map(s => hChipMS(s, SIFAT[s][0], (d.f || {})[s] || 0)).join('')}</div>
      <label>Kualitas penyebutan: <b id="hsPv">${d.p == null ? 'belum diisi' : d.p + '%'}</b></label>
      <input type="range" id="hsP" min="0" max="100" step="5" value="${d.p == null ? 50 : d.p}" style="width:100%;min-height:0;padding:0">
      <label>Catatan</label><textarea id="hsC" placeholder="misal: ح masih serak seperti خ; latih napas mengalir">${esc(d.c)}</textarea>` : ''}
    <details ${p ? '' : 'open'} style="margin-top:12px"><summary><b>📖 Makhraj & sifat</b></summary>${hMateriHtml(x)}</details>
    <details ${p ? '' : 'open'} style="margin-top:10px"><summary><b>🏋️ Latihan</b></summary><div id="hsLat" class="mu">Memuat…</div></details>
    <div class="r" style="margin-top:14px"><button class="o f0" id="hsPrev" ${i ? '' : 'disabled'}>‹</button>${p ? '<button id="hsOk">Simpan</button>' : '<button class="o" id="hsTutup">Tutup</button>'}<button class="o f0" id="hsNext" ${i < HURUF.length - 1 ? '' : 'disabled'}>›</button></div>
    ${p ? '<button class="o w100" id="hsTutup" style="margin-top:8px">Tutup tanpa menyimpan</button>' : ''}`);
  hLatihanHtml(x).then(html => { if ($('#hsLat')) $('#hsLat').outerHTML = `<div id="hsLat">${html}</div>`; });
  let pSet = d && d.p != null;
  if (p) {
    ['hsS', 'hsK'].forEach(id => document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => document.querySelectorAll(`#${id} button`).forEach(y => y.classList.toggle('on', y === b))));
    $('#hsP').oninput = e => { pSet = true; $('#hsPv').textContent = e.target.value + '%'; };
    // ketuk: kosong → ✓ tepat → ✗ perlu latihan → kosong
    $('#hsMS').onclick = e => { const b = e.target.closest('.ms'); if (!b) return; b.outerHTML = hChipMS(b.dataset.k, b.dataset.k === 'm' ? '📍 Makhraj' : SIFAT[b.dataset.k][0], [2, 0, 1][+b.dataset.v]); };
  }
  const ambil = () => {
    const f = {}; x.sf.forEach(s => f[s] = +$(`#hsMS [data-k="${s}"]`).dataset.v);
    return { s: +$('#hsS .on').dataset.v, k: +$('#hsK .on').dataset.v, m: +$('#hsMS [data-k="m"]').dataset.v, f, p: pSet ? +$('#hsP').value : null, c: $('#hsC').value.trim().slice(0, 1000) };
  };
  const berubah = () => { if (!p) return false; const a = ambil(); return a.s !== d.s || a.k !== d.k || a.p !== d.p || a.c !== (d.c || '') || a.m !== (d.m || 0) || x.sf.some(s => a.f[s] !== ((d.f || {})[s] || 0)); };
  const simpan = async () => { if (!berubah()) return true; try { await hSimpanHuruf(pid, idH, ambil()); return true; } catch (e) { toast(errTeks(e)); return false; } };
  const pindah = async n => { if (p && !(await simpan())) return; hSheetHuruf(HURUF[n].id, pid); if (p && tab === 'hPeserta') hViewSatu(pid); };
  $('#hsPrev').onclick = () => pindah(i - 1);
  $('#hsNext').onclick = () => pindah(i + 1);
  $('#hsTutup').onclick = tutupSheet;
  if (p) $('#hsOk').onclick = async () => { if (await simpan()) { tutupSheet(); toast(`${x.n} disimpan`); if (tab === 'hPeserta') hViewSatu(pid); } };
}

// ---------- Tampilan: materi semua huruf ----------
function hViewMateri() {
  const grup = Object.keys(MAKHRAJ);
  $('#app').innerHTML = `<div class="c"><h2>📖 Materi makhraj & sifat huruf</h2>
      <div class="mu">Ketuk huruf untuk melihat makhraj, sifat, dan latihannya. Selain tiga tempat di bawah, ada <b>Al-Jauf</b> (rongga mulut: huruf mad ا و ي) dan <b>Al-Khaisyum</b> (pangkal hidung: dengung/ghunnah).</div></div>
    ${grup.map(gk => `<div class="c"><div class="r" style="align-items:center"><h2 style="margin:0">${esc(MAKHRAJ[gk])}</h2><button class="o sm f0" data-ms="mk:${gk}">🏋️ Latihan</button></div><div class="hgrid">${HURUF.filter(x => x.mk === gk).map(x => `<button class="hk s0" data-h="${x.id}"><span class="ar">${x.h}</span><small>${esc(x.n)}</small></button>`).join('')}</div></div>`).join('')}
    <div class="c"><h2>✨ Latihan per sifat</h2><div class="mu">Ketuk sifat untuk penjelasan, huruf-hurufnya, dan latihan (termasuk membedakan dengan sifat lawannya).</div>
      <div class="chips" style="margin-top:8px">${Object.keys(SIFAT).map(s => `<button class="o sm" data-ms="sf:${s}">${esc(SIFAT[s][0])}</button>`).join('')}</div></div>`;
  document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => hSheetHuruf(b.dataset.h, null));
  hPasangMS(null);
}

// ---------- Masuk ke kelas huruf: peserta (kode kelas) & perwakilan ----------
function hLanding() {
  $('#sub').textContent = 'Husnul Adaa · Kelas Penyempurnaan Huruf';
  say(`<h2>🔤 Kelas Penyempurnaan Huruf</h2><div class="mu">Silakan pilih:</div>
    <button class="big2" id="hlPeserta">🎓 Saya peserta<small>Lihat penilaian huruf diri sendiri & teman sekelas, beserta latihannya</small></button>
    <button class="big2 o" id="hlGuru">📝 Saya ustadz/ustadzah atau perwakilan<small>Menilai huruf peserta</small></button>
    <button class="o w100" id="hlBalik" style="margin-top:8px">‹ Kembali ke pilihan kelas</button>`);
  $('#hlPeserta').onclick = () => hViewGabung();
  $('#hlGuru').onclick = viewLoginGuru;
  $('#hlBalik').onclick = kePintu;
}
function hViewGabung(pesan) {
  const u = fb.auth.currentUser;
  $('#sub').textContent = 'Husnul Adaa · Kelas Penyempurnaan Huruf';
  say(`<h2>🎓 Masuk sebagai peserta</h2>
    <div class="mu">Masukkan kode kelas penyempurnaan huruf dari ustadz/ustadzah.</div>
    ${pesan ? `<div style="color:var(--rd);margin-top:6px">${esc(pesan)}</div>` : ''}
    <label>Kode kelas</label><input id="hgKode" autocomplete="off" autocapitalize="characters" placeholder="misal: K7M2QX" value="${esc(H_KODE_URL || '')}" style="text-transform:uppercase;letter-spacing:2px">
    <button class="w100" id="hgOk" style="margin-top:10px">Lanjut</button>
    ${u && u.isAnonymous ? '<button class="o w100" id="hgGuru" style="margin-top:8px">Saya ustadz/ustadzah atau perwakilan</button>' : ''}
    <button class="o w100" id="hgBalik" style="margin-top:8px">Kembali</button>`);
  $('#hgOk').onclick = async () => {
    const k = hNormKode($('#hgKode').value); if (k.length < 4) { toast('Isi kode kelas'); return; }
    $('#hgOk').disabled = true; $('#hgOk').textContent = 'Memeriksa…';
    if (!fb.auth.currentUser) {
      H_PENDING = k;
      try { await fb.auth.signInAnonymously(); } catch (e) { H_PENDING = null; hViewGabung(e.code === 'auth/operation-not-allowed' ? 'Login peserta belum diaktifkan (Anonymous sign-in di Firebase).' : errTeks(e)); }
    } else hDaftarKode(k);
  };
  if ($('#hgGuru')) $('#hgGuru').onclick = () => { if (confirm('Perangkat ini sedang masuk sebagai murid tahsin. Keluar dari akun murid untuk masuk sebagai ustadz/ustadzah atau perwakilan?')) { PINTU = 'huruf'; fb.auth.signOut(); } };
  $('#hgBalik').onclick = () => fb.auth.currentUser ? kePintu() : hLanding();
}
async function hDaftarKode(k) {
  say('Memeriksa kode kelas…');
  try {
    const d = await fb.db.collection('hKode').doc(k).get();
    if (!d.exists) return hViewGabung('Kode kelas salah. Periksa lagi kodenya.');
    await fb.db.collection('hAkses').doc(fb.auth.currentUser.uid).set({ kode: k, kelas: d.data().kelas, pid: '', t: Date.now() });
    H_KODE_URL = null;
    hMulaiPeserta(fb.auth.currentUser, true);
  } catch (e) { hViewGabung(e.code && e.code.includes('permission') ? 'Kode kelas salah atau sudah diganti.' : errTeks(e)); }
}
async function hMulaiPeserta(u, pilih) {
  if (H_PENDING) { const k = H_PENDING; H_PENDING = null; return hDaftarKode(k); }
  stopAll();
  say('Memuat kelas…');
  let a = null;
  try { const s = await fb.db.collection('hAkses').doc(u.uid).get(); a = s.exists ? s.data() : null; } catch (e) { }
  if (H_KODE_URL && (!a || a.kode !== H_KODE_URL)) { const k = H_KODE_URL; H_KODE_URL = null; return hDaftarKode(k); }
  H_KODE_URL = null;
  if (!a) return hViewGabung();
  ROLE = 'hpeserta'; ME = { uid: u.uid }; H_ROLE = 'peserta'; H_AKSES = a; H_SAYA = a.pid || null; FITUR = 'huruf';
  $('#sub').textContent = 'Kelas Penyempurnaan Huruf · peserta';
  judulApp();
  hMulaiData([a.kelas]);
  H_KELAS_AKTIF = a.kelas;
  pasangNav([
    { id: 'hPeserta', i: '👥', n: 'Kelas', f: hRender },
    { id: 'hRingkas', i: '📊', n: 'Ringkasan', f: () => hViewRingkas(H_KELAS_AKTIF) },
    { id: 'hMateri', i: '📖', n: 'Materi', f: hViewMateri },
    { id: 'hAkun', i: '👤', n: 'Akun', f: hViewAkun },
  ]);
  if (pilih || !a.pid) { tab = 'hAkun'; document.querySelectorAll('#navIn button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'hAkun')); return hPilihNama(); }
  keTab('hPeserta');
}
async function hPilihNama() {
  $('#app').innerHTML = '<div class="c mu">Memuat daftar nama…</div>';
  let list = [];
  try { list = hUrut((await fb.db.collection('hPeserta').where('kelas', '==', H_AKSES.kelas).get()).docs.map(hDok)); }
  catch (e) { stopAll(); return hViewGabung('Kode kelas sudah tidak berlaku. Masukkan kode yang baru.'); }
  $('#app').innerHTML = `<div class="c"><h2>Pilih nama Anda</h2><div class="mu">Agar penilaian Anda ditandai <b>Saya</b> dan tampil paling atas. Nilai teman sekelas tetap bisa dilihat.</div>
    <input id="hnCari" placeholder="cari nama…" autocomplete="off" style="margin-top:8px">
    <div id="hnList" style="margin-top:4px"></div>
    <button class="o w100" id="hnLewati" style="margin-top:10px">Lewati (nama saya belum ada)</button></div>`;
  const gambar = () => {
    const q = $('#hnCari').value.trim().toLowerCase();
    $('#hnList').innerHTML = list.filter(p => p.nama.toLowerCase().includes(q)).map(p => `<button class="o w100" data-pn="${p.id}" style="margin-top:6px;text-align:left">${esc(p.nama)}${p.id === H_SAYA ? ' ✓' : ''}</button>`).join('') || '<div class="empty">Nama tidak ditemukan.</div>';
    document.querySelectorAll('[data-pn]').forEach(b => b.onclick = () => hSimpanNama(b.dataset.pn));
  };
  $('#hnCari').oninput = gambar; gambar();
  $('#hnLewati').onclick = () => keTab('hPeserta');
}
async function hSimpanNama(pid) {
  try {
    const a = { kode: H_AKSES.kode, kelas: H_AKSES.kelas, pid, t: Date.now() };
    await fb.db.collection('hAkses').doc(ME.uid).set(a); H_AKSES = a; H_SAYA = pid; toast('Nama disimpan'); keTab('hPeserta');
  } catch (e) { toast(errTeks(e)); }
}
function hMulaiWakil(u, w) {
  ROLE = 'wakil'; ME = { uid: u.uid, email: (u.email || '').toLowerCase(), nama: w.nama || '' }; H_ROLE = 'wakil'; FITUR = 'huruf'; H_KODE_URL = null;
  $('#sub').textContent = `Perwakilan · ${w.nama || u.email}`;
  judulApp();
  hMulaiData(w.kelas || []);
  unsub.push(fb.db.collection('hWakil').doc(ME.email).onSnapshot(d => {
    const data = d.exists ? d.data() : { kelas: [] };
    ME.nama = data.nama || ''; $('#sub').textContent = `Perwakilan · ${ME.nama || ME.email}`;
    hSetKelas(data.kelas || []);
  }, () => { }));
  pasangNav([
    { id: 'hPeserta', i: '👥', n: 'Kelas', f: hRender },
    { id: 'hMateri', i: '📖', n: 'Materi huruf', f: hViewMateri },
    { id: 'hAkun', i: '👤', n: 'Akun', f: hViewAkun },
  ]);
  keTab('hPeserta');
}

// ---------- Fitur aktif (dipilih di pintu masuk aplikasi) ----------
let FITUR = 'tahsin';
function gantiFitur(f) {
  FITUR = f;
  if (f === 'huruf') {
    H_ROLE = 'guru'; H_KODE_URL = null;
    hMulaiData();
    pasangNav([
      { id: 'hPeserta', i: '👥', n: 'Peserta', f: hRender },
      { id: 'hMateri', i: '📖', n: 'Materi huruf', f: hViewMateri },
      { id: 'hAkun', i: '👤', n: 'Akun', f: hViewAkun },
    ]);
    keTab('hPeserta');
  } else navTahsinGuru();
}
function hViewAkun() {
  const menu = '<button class="o w100" id="haMenu" style="margin-top:10px">🏠 Kembali ke pilihan kelas</button>';
  if (H_ROLE === 'peserta') {
    const saya = H_PESERTA.find(p => p.id === H_SAYA), k = H_KELAS.find(x => x.id === H_KELAS_AKTIF);
    $('#app').innerHTML = `<div class="c"><h2>Akun peserta</h2>
        <div>Kelas: <b>${esc(k ? k.nama : '-')}</b></div><div>Nama: <b>${esc(saya ? saya.nama : 'belum dipilih')}</b></div>
        <button class="o w100" id="haNama" style="margin-top:10px">${saya ? 'Bukan saya / ganti nama' : 'Pilih nama saya'}</button>
        <button class="o w100" id="haKode" style="margin-top:8px">Pindah kelas (masukkan kode lain)</button>${menu}</div>
      <div class="c mu">Di kelas ini Anda bisa melihat penilaian huruf Anda dan teman sekelas. Penilaian diisi oleh ustadz/ustadzah dan perwakilan kelas.</div>`;
    $('#haNama').onclick = hPilihNama;
    $('#haKode').onclick = () => { stopAll(); hViewGabung(); };
  } else if (H_ROLE === 'wakil') {
    $('#app').innerHTML = `<div class="c"><h2>Akun perwakilan</h2><div>Masuk sebagai <b>${esc(ME.nama || ME.email)}</b></div><div class="mu">${esc(ME.email)}</div>
        <div style="margin-top:8px">Kelas yang Anda bantu nilai: <b>${esc(H_KELAS.map(k => k.nama).join(', ') || '-')}</b></div>${menu}
        <button class="o w100" id="haKeluar" style="margin-top:8px">Keluar</button></div>`;
  } else {
    $('#app').innerHTML = `<div class="c"><h2>Akun</h2><div>Masuk sebagai <b>${esc(namaSaya() || ME.email)}</b></div><div class="mu">${esc(ME.email)}</div>${menu}
        <button class="o w100" id="haKeluar" style="margin-top:8px">Keluar</button></div>
      <div class="c"><h2>🧑‍🏫 Perwakilan kelas</h2><div class="mu">Atur perwakilan di setiap kelas lewat <b>👥 Peserta → (kelas) → Perwakilan: Atur</b>.</div>
        ${H_WAKIL.length ? H_WAKIL.map(w => `<div class="row"><div class="g"><b>${esc(w.nama || '-')}</b><div class="mu">${esc(w.email)} · ${esc((w.kelas || []).map(id => (H_KELAS.find(k => k.id === id) || {}).nama || '?').join(', '))}</div></div></div>`).join('') : '<div class="empty">Belum ada perwakilan.</div>'}</div>
      <div class="c mu">Pengaturan ustadz/ustadzah dan kode kelas tahsin ada di <b>Kelas Setoran Tahsin → ⚙️ Atur</b>.</div>`;
  }
  $('#haMenu').onclick = () => { stopAll(); tutupSheet(); kePintu(); };
  if ($('#haKeluar')) $('#haKeluar').onclick = () => { if (confirm('Keluar dari akun?')) keluar(); };
}

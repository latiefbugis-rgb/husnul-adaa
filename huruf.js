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

// ---------- Data ----------
let H_PID = null, H_KELAS = [], H_PESERTA = [], H_SUB = false, H_SIAP = false, H_KELAS_AKTIF = null, H_CEPAT = false;
function hMulaiData() {
  if (H_SUB) return;
  H_SUB = true;
  const db = fb.db, gagal = e => toast(e.code && e.code.includes('permission') ? 'Aturan Firebase untuk fitur Kualitas Huruf belum dipasang (lihat halaman salin aturan).' : errTeks(e));
  let a = false, b = false;
  const segar = () => { if (!(a && b)) return; H_SIAP = true; if (FITUR === 'huruf' && tab === 'hPeserta') hRender(); };
  const u1 = db.collection('hKelas').onSnapshot(s => { H_KELAS = s.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((x, y) => x.nama.localeCompare(y.nama, 'id')); a = true; segar(); }, gagal);
  const u2 = db.collection('hPeserta').onSnapshot(s => { H_PESERTA = s.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((x, y) => x.nama.localeCompare(y.nama, 'id')); b = true; segar(); }, gagal);
  unsub.push(() => { u1(); u2(); H_SUB = false; H_SIAP = false; H_KELAS = []; H_PESERTA = []; });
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
// ---------- Link progres untuk peserta (tanpa login) ----------
// hProgres/{token}: salinan progres yang boleh dibaca siapa saja yang memegang link (token acak, tidak bisa ditebak)
function hTokenBaru() { const a = new Uint8Array(15); crypto.getRandomValues(a); return [...a].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); }
const hLinkProgres = t => BASE_URL + '?progres=' + t;
function hMirror(p) {
  if (!p || !p.token) return Promise.resolve();
  const k = H_KELAS.find(x => x.id === p.kelas);
  return fb.db.collection('hProgres').doc(p.token).set({ nama: p.nama, kelas: k ? k.nama : '', h: p.h || {}, diubah: Date.now() })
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
    ${(() => { const latih = HURUF.filter(x => (p.h[x.id] || {}).s === 1 || (p.h[x.id] || {}).k === 1); return latih.length ? `<div class="c"><h2>🏋️ Fokus latihan</h2><div class="hgrid">${latih.map(x => `<button class="hk s1" data-h="${x.id}"><span class="ar">${x.h}</span><small>${esc(x.n)}</small></button>`).join('')}</div></div>` : ''; })()}`;
  document.querySelectorAll('#app [data-h]').forEach(b => b.onclick = () => hSheetProgres(p, b.dataset.h));
}
function hSheetProgres(p, idH) {
  const x = hurufId(idH), e = p.h[idH] || {};
  sheet(`<div class="r" style="align-items:center"><div class="ar f0" style="font-size:54px;line-height:2;min-width:76px;text-align:center;background:var(--q);border-radius:14px;border:1px solid var(--bd)">${x.h}</div>
      <div><h2 style="margin:0">${esc(x.n)}</h2><div class="mu">Huruf tunggal: <b>${STATUS_H[e.s || 0][0]}</b> · Dalam kata: <b>${STATUS_H[e.k || 0][0]}</b>${typeof e.p === 'number' ? ` · Kualitas: <b>${e.p}%</b>` : ''}</div></div></div>
    ${e.c ? `<div style="margin-top:10px;background:var(--wnb);border-radius:10px;padding:10px"><b>📝 Catatan ustadz/ustadzah</b><div style="margin-top:4px;white-space:pre-wrap">${esc(e.c)}</div></div>` : ''}
    <details open style="margin-top:12px"><summary><b>📖 Makhraj & sifat</b></summary>${hMateriHtml(x)}</details>
    <details open style="margin-top:10px"><summary><b>🏋️ Latihan</b></summary><div id="hsLat" class="mu">Memuat…</div></details>
    <button class="o w100" id="hpTutup" style="margin-top:12px">Tutup</button>`);
  hLatihanHtml(x).then(html => { if ($('#hsLat')) $('#hsLat').outerHTML = `<div id="hsLat">${html}</div>`; });
  $('#hpTutup').onclick = tutupSheet;
}

// ---------- Tampilan: daftar kelas & peserta ----------
// Gambar ulang tampilan yang sedang dibuka (daftar kelas/peserta, atau satu peserta)
function hRender() { if (H_PID && H_PESERTA.some(p => p.id === H_PID)) hViewSatu(H_PID); else hViewPeserta(); }
function hViewPeserta() {
  H_PID = null;
  if (!H_SIAP) { $('#app').innerHTML = '<div class="c mu">Memuat data peserta…</div>'; return; }
  const k = H_KELAS.find(x => x.id === H_KELAS_AKTIF);
  if (!k) {
    H_KELAS_AKTIF = null;
    $('#app').innerHTML = `<div class="c"><div class="r" style="align-items:center"><h2 style="margin:0">📁 Kelas</h2><button class="f0 sm" id="hkBaru">+ Kelas baru</button></div>
      <div class="mu" style="margin-top:6px">Penilaian makhraj & sifat setiap huruf hijaiyah. Peserta di sini terpisah dari murid tahsin. Buat kelas (folder), lalu tambahkan peserta di dalamnya.</div></div>
      <div class="c">${H_KELAS.length ? H_KELAS.map(k => {
        const ps = H_PESERTA.filter(p => p.kelas === k.id), rata = ps.length ? Math.round(ps.reduce((s, p) => s + hProgres(p).persen, 0) / ps.length) : 0;
        return `<div class="row" data-hk="${k.id}" style="cursor:pointer"><div class="g"><b>📁 ${esc(k.nama)}</b><div class="mu">${ps.length} peserta${ps.length ? ` · rata-rata progres ${rata}%` : ''}</div>${ps.length ? hBar(rata) : ''}</div><span class="mu f0">›</span></div>`;
      }).join('') : '<div class="empty">Belum ada kelas. Ketuk <b>+ Kelas baru</b>.</div>'}</div>`;
    $('#hkBaru').onclick = () => hFormKelas(null);
    document.querySelectorAll('[data-hk]').forEach(r => r.onclick = () => { H_KELAS_AKTIF = r.dataset.hk; hViewPeserta(); });
    return;
  }
  const ps = H_PESERTA.filter(p => p.kelas === k.id);
  $('#app').innerHTML = `<div class="c"><button class="o sm" id="hkKembali">‹ Semua kelas</button>
      <div class="r" style="align-items:center;margin-top:8px"><h2 style="margin:0">📁 ${esc(k.nama)}</h2><button class="o sm f0" id="hkUbah">Ubah</button></div>
      <div class="mu">${ps.length} peserta</div>
      <div class="r" style="margin-top:8px"><button class="sm" id="hpBaru">+ Tambah peserta</button>${ps.length ? '<button class="o sm" id="hkCsv">⬇️ Unduh rekap (Excel)</button>' : ''}</div></div>
    <div class="c">${ps.length ? ps.map(p => { const g = hProgres(p); return `<div class="row" data-hp="${p.id}" style="cursor:pointer"><div class="g"><b>${esc(p.nama)}</b>
        <div class="mu">Huruf ${g.huruf}/${HURUF.length} · Dalam kata ${g.kata}/${HURUF.length}${g.kualitas != null ? ` · kualitas ${g.kualitas}%` : ''}</div>${hBar(g.persen)}</div><b class="f0">${g.persen}%</b></div>`; }).join('')
      : '<div class="empty">Belum ada peserta. Ketuk <b>+ Tambah peserta</b>.</div>'}</div>`;
  $('#hkKembali').onclick = () => { H_KELAS_AKTIF = null; hViewPeserta(); };
  $('#hkUbah').onclick = () => hFormKelas(k);
  $('#hpBaru').onclick = () => hFormPeserta(null, k.id);
  if ($('#hkCsv')) $('#hkCsv').onclick = () => hUnduhCsv(k, ps);
  document.querySelectorAll('[data-hp]').forEach(r => r.onclick = () => hViewSatu(r.dataset.hp));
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
    try { for (const p of ps) { await hHapusMirror(p); await fb.db.collection('hPeserta').doc(p.id).delete(); } await fb.db.collection('hKelas').doc(k.id).delete(); H_KELAS_AKTIF = null; tutupSheet(); toast('Kelas dihapus'); }
    catch (e) { toast(errTeks(e)); }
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
  const rows = [['Nama', 'Progres (%)', 'Huruf dikuasai', 'Dalam kata dikuasai', 'Rata-rata kualitas (%)', ...HURUF.flatMap(x => [`${x.n} (huruf)`, `${x.n} (kata)`, `${x.n} (%)`, `${x.n} (catatan)`])]];
  ps.forEach(p => { const g = hProgres(p), h = p.h || {}; rows.push([p.nama, g.persen, g.huruf, g.kata, g.kualitas ?? '', ...HURUF.flatMap(x => { const d = h[x.id] || {}; return [st(d.s), st(d.k), d.p ?? '', d.c || '']; })]); });
  unduh('\ufeff' + rows.map(r => r.map(q).join(';')).join('\r\n'), `kualitas-huruf-${k.nama.replace(/[^\w-]+/g, '-')}-${today()}.csv`, 'text/csv;charset=utf-8');
}

// ---------- Tampilan: satu peserta (kisi huruf) ----------
function hViewSatu(pid) {
  const p = H_PESERTA.find(x => x.id === pid); if (!p) return hViewPeserta();
  H_PID = pid;
  const g = hProgres(p), h = p.h || {}, k = H_KELAS.find(x => x.id === p.kelas);
  $('#app').innerHTML = `<div class="c"><button class="o sm" id="hsKembali">‹ ${esc(k ? k.nama : 'Kembali')}</button>
      <div class="r" style="align-items:center;margin-top:8px"><h2 style="margin:0" id="hsNama">${esc(p.nama)}</h2><button class="o sm f0" id="hsLink">🔗 Link progres</button><button class="o sm f0" id="hsUbah">Ubah</button></div>
      <div class="stats" style="margin-top:8px"><div><b>${g.persen}%</b><span>progres</span></div><div><b>${g.huruf}/${HURUF.length}</b><span>huruf dikuasai</span></div><div><b>${g.kata}/${HURUF.length}</b><span>dalam kata</span></div></div>
      ${hBar(g.persen)}
      <div class="mu" style="margin-top:6px">${g.kualitas != null ? `Rata-rata kualitas penyebutan: <b>${g.kualitas}%</b> · ` : ''}${g.dinilai} dari ${HURUF.length} huruf sudah dinilai</div></div>
    <div class="c"><div class="r" style="align-items:center"><div class="mu">Ketuk huruf untuk menilai, melihat makhraj & sifat, dan latihan.</div></div>
      <label style="display:flex;align-items:center;gap:10px;margin-top:8px;cursor:pointer;color:var(--tx)"><input type="checkbox" id="hsCepat" style="width:20px;height:20px;min-height:0;flex:0 0 auto" ${H_CEPAT ? 'checked' : ''}> ⚡ Tandai cepat (ketuk huruf: belum → perlu latihan → dikuasai)</label>
      <div class="hgrid" id="hsGrid">${HURUF.map(x => { const d = h[x.id] || {}; return `<button class="hk s${d.s || 0}" data-h="${x.id}"><span class="ar">${x.h}</span>
        <small>${d.k === 2 ? '✓ kata' : d.k === 1 ? '… kata' : ''}${typeof d.p === 'number' ? `${d.k ? ' · ' : ''}${d.p}%` : ''}${d.c ? ' 📝' : ''}</small></button>`; }).join('')}</div>
      <div class="mu" style="margin-top:8px"><span class="hk-l s0"></span> belum dinilai <span class="hk-l s1"></span> perlu latihan <span class="hk-l s2"></span> dikuasai</div></div>`;
  $('#hsKembali').onclick = () => hViewPeserta();
  $('#hsUbah').onclick = () => hFormPeserta(p);
  $('#hsLink').onclick = () => hSheetLink(pid);
  $('#hsCepat').onchange = e => { H_CEPAT = e.target.checked; };
  document.querySelectorAll('#hsGrid [data-h]').forEach(b => b.onclick = async () => {
    if (!H_CEPAT) return hSheetHuruf(b.dataset.h, pid);
    const d = (p.h || {})[b.dataset.h] || {}, s = ((d.s || 0) + 1) % 3;
    b.className = 'hk s' + s;
    try { await hSimpanHuruf(pid, b.dataset.h, { s }); hViewSatu(pid); } catch (e) { toast(errTeks(e)); }
  });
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
async function hSheetHuruf(idH, pid) {
  const x = hurufId(idH), p = pid ? H_PESERTA.find(q => q.id === pid) : null;
  const d = p ? Object.assign({ s: 0, k: 0, p: null, c: '' }, (p.h || {})[idH] || {}) : null;
  const i = HURUF.indexOf(x);
  const seg = (id, v) => `<div class="seg" id="${id}">${STATUS_H.map(([n], j) => `<button data-v="${j}" class="${v === j ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  sheet(`<div class="r" style="align-items:center"><div class="ar f0" style="font-size:54px;line-height:2;min-width:76px;text-align:center;background:var(--q);border-radius:14px;border:1px solid var(--bd)">${x.h}</div>
      <div><h2 style="margin:0">${esc(x.n)}</h2>${p ? `<div class="mu">${esc(p.nama)}</div>` : ''}</div></div>
    ${p ? `<label>Huruf tunggal</label>${seg('hsS', d.s)}
      <label>Dalam kata</label>${seg('hsK', d.k)}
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
  }
  const ambil = () => ({ s: +$('#hsS .on').dataset.v, k: +$('#hsK .on').dataset.v, p: pSet ? +$('#hsP').value : null, c: $('#hsC').value.trim().slice(0, 1000) });
  const berubah = () => { if (!p) return false; const a = ambil(); return a.s !== d.s || a.k !== d.k || a.p !== d.p || a.c !== (d.c || ''); };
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
    ${grup.map(gk => `<div class="c"><h2>${esc(MAKHRAJ[gk])}</h2><div class="hgrid">${HURUF.filter(x => x.mk === gk).map(x => `<button class="hk s0" data-h="${x.id}"><span class="ar">${x.h}</span><small>${esc(x.n)}</small></button>`).join('')}</div></div>`).join('')}`;
  document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => hSheetHuruf(b.dataset.h, null));
}

// ---------- Fitur aktif (dipilih di pintu masuk aplikasi) ----------
let FITUR = 'tahsin';
function gantiFitur(f) {
  FITUR = f;
  if (f === 'huruf') {
    hMulaiData();
    pasangNav([
      { id: 'hPeserta', i: '👥', n: 'Peserta', f: () => H_SIAP ? hRender() : hViewPeserta() },
      { id: 'hMateri', i: '📖', n: 'Materi huruf', f: hViewMateri },
      { id: 'hAkun', i: '👤', n: 'Akun', f: hViewAkun },
    ]);
    keTab('hPeserta');
  } else navTahsinGuru();
}
function hViewAkun() {
  $('#app').innerHTML = `<div class="c"><h2>Akun</h2><div>Masuk sebagai <b>${esc(namaSaya() || ME.email)}</b></div><div class="mu">${esc(ME.email)}</div>
    <button class="o w100" id="haMenu" style="margin-top:10px">🏠 Kembali ke pilihan kelas</button>
    <button class="o w100" id="haKeluar" style="margin-top:8px">Keluar</button></div>
    <div class="c mu">Pengaturan ustadz/ustadzah, kode kelas, dan lainnya ada di <b>Kelas Setoran Tahsin → ⚙️ Atur</b>.</div>`;
  $('#haMenu').onclick = () => { stopAll(); tutupSheet(); kePintu(); };
  $('#haKeluar').onclick = () => { if (confirm('Keluar dari akun ustadz/ustadzah?')) keluar(); };
}

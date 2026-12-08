'use strict';
// Catatan Tahsin Husnul Adaa – pencatatan kesalahan bacaan & nilai murid tahsin.
// Semua data disimpan di HP/laptop ini (localStorage). Teks Al-Qur'an ada di quran.json.
// Tidak ada data yang dikirim ke layanan luar.

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const AR_DIGIT = '٠١٢٣٤٥٦٧٨٩';
const arNum = n => String(n).replace(/\d/g, d => AR_DIGIT[d]);
const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const fmtTgl = s => { try { return new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return s; } };
const rentang = (a, b) => a + (b !== a ? '–' + b : '');

// Awal tiap halaman Mushaf Madinah (604 halaman), sebagai nomor urut ayat 1–6236.
// PAGE_START[p] = ayat pertama halaman p; PAGE_START[605] = penutup. Sumber: quran-meta (MIT).
const PAGE_START = [0,1,8,13,24,32,37,45,56,65,69,77,84,91,96,101,109,113,120,127,134,142,149,153,161,171,177,184,189,194,198,204,210,218,223,227,232,238,241,245,253,256,260,264,267,272,277,282,289,290,294,303,309,316,323,331,339,346,355,364,371,377,385,394,402,409,415,426,434,442,447,451,459,467,474,480,488,494,500,505,508,513,517,520,527,531,538,545,553,559,568,573,580,585,588,595,599,607,615,621,628,634,641,648,656,664,669,672,675,679,683,687,693,701,706,711,715,720,727,734,740,746,752,759,765,773,778,783,790,798,808,817,825,834,842,849,858,863,871,880,884,891,900,908,914,921,927,932,936,941,947,955,966,977,985,992,998,1006,1012,1022,1028,1036,1042,1050,1059,1075,1085,1092,1098,1104,1110,1114,1118,1125,1133,1142,1150,1161,1169,1177,1186,1194,1201,1206,1213,1222,1230,1236,1242,1249,1256,1262,1267,1272,1276,1283,1290,1297,1304,1308,1315,1322,1329,1335,1342,1347,1353,1358,1365,1371,1379,1385,1390,1398,1407,1418,1426,1435,1443,1453,1462,1471,1479,1486,1493,1502,1511,1519,1527,1536,1545,1555,1562,1571,1582,1591,1601,1611,1619,1627,1634,1640,1649,1660,1666,1675,1683,1692,1700,1708,1713,1721,1726,1736,1742,1750,1756,1761,1769,1775,1784,1793,1803,1818,1834,1854,1873,1893,1908,1916,1928,1936,1944,1956,1966,1974,1981,1989,1995,2004,2012,2020,2030,2037,2047,2057,2068,2079,2088,2096,2105,2116,2126,2134,2145,2156,2161,2168,2175,2186,2194,2202,2215,2224,2238,2251,2262,2276,2289,2302,2315,2327,2346,2361,2386,2400,2413,2425,2436,2447,2462,2474,2484,2494,2508,2519,2528,2541,2556,2565,2574,2585,2596,2601,2611,2619,2626,2634,2642,2651,2660,2668,2674,2691,2701,2716,2733,2748,2763,2778,2792,2802,2812,2819,2823,2828,2835,2845,2850,2853,2858,2867,2876,2888,2899,2911,2923,2933,2952,2972,2993,3016,3044,3069,3092,3116,3139,3160,3173,3182,3195,3204,3215,3223,3236,3248,3258,3266,3274,3281,3288,3296,3303,3312,3323,3330,3337,3347,3355,3364,3371,3379,3386,3393,3404,3415,3425,3434,3442,3451,3460,3470,3481,3489,3498,3504,3515,3524,3534,3540,3549,3556,3564,3569,3577,3584,3588,3596,3607,3614,3621,3629,3638,3646,3655,3664,3672,3679,3691,3699,3705,3718,3733,3746,3760,3776,3789,3813,3840,3865,3891,3915,3942,3971,3987,3997,4013,4032,4054,4064,4069,4080,4090,4099,4106,4115,4126,4133,4141,4150,4159,4167,4174,4183,4192,4200,4211,4219,4230,4239,4248,4257,4265,4273,4283,4288,4295,4304,4317,4324,4336,4348,4359,4373,4386,4399,4415,4433,4454,4474,4487,4496,4506,4516,4525,4531,4539,4546,4557,4565,4575,4584,4593,4599,4607,4612,4617,4624,4631,4646,4666,4682,4706,4727,4750,4767,4785,4811,4829,4853,4874,4896,4918,4942,4969,4996,5030,5056,5079,5087,5094,5100,5105,5111,5116,5126,5130,5136,5143,5151,5156,5162,5169,5178,5186,5193,5200,5209,5218,5223,5230,5237,5242,5254,5268,5287,5314,5332,5358,5386,5415,5430,5448,5461,5476,5495,5513,5543,5571,5597,5617,5642,5673,5703,5728,5759,5801,5830,5855,5883,5910,5932,5964,5994,6017,6044,6073,6099,6126,6138,6156,6177,6194,6208,6222,6237];
const JUMLAH_HAL = 604, MAKS_HAL = 20; // maksimal 20 halaman per penilaian

// Kategori kesalahan. b = bobot bawaan: j = lahn jali (berat), k = lahn khafi (ringan)
const KATEGORI = [
  { id: 'makhraj', n: 'Makhraj huruf', b: 'j' },
  { id: 'harakat', n: 'Harakat', b: 'j' },
  { id: 'huruf', n: 'Huruf tertukar / hilang / tambah', b: 'j' },
  { id: 'sifat', n: 'Sifat huruf', b: 'k' },
  { id: 'mad', n: 'Mad (panjang-pendek)', b: 'k' },
  { id: 'ghunnah', n: 'Ghunnah (dengung)', b: 'k' },
  { id: 'nunmim', n: 'Hukum nun/mim sukun & tanwin', b: 'k' },
  { id: 'qalqalah', n: 'Qalqalah', b: 'k' },
  { id: 'tafkhim', n: 'Tafkhim / tarqiq', b: 'k' },
  { id: 'waqaf', n: 'Waqaf & ibtida', b: 'k' },
  { id: 'lancar', n: 'Kelancaran', b: 'k' },
  { id: 'lain', n: 'Lainnya', b: 'k' },
];
const katNama = id => (KATEGORI.find(k => k.id === id) || { n: id || '-' }).n;
// Frasa koreksi siap pakai per jenis kesalahan (ketuk untuk menambahkan ke keterangan)
const FRASA = {
  makhraj: ['keluarkan dari makhraj yang benar', 'tertukar dengan huruf yang mirip', 'ع dari tengah tenggorokan', 'ح dari tengah tenggorokan, jangan serak', 'ق dari pangkal lidah', 'ض dari sisi lidah', 'ث ذ ظ ujung lidah keluar sedikit'],
  harakat: ['fathah dibaca kasrah', 'kasrah dibaca fathah', 'dhammah kurang bulat', 'sukun dibaca berharakat', 'tasydid belum ditekan'],
  huruf: ['ada huruf yang terlewat', 'ada huruf yang ditambah', 'ada kata yang terlewat'],
  sifat: ['kurang tebal (isti\'la)', 'desis (hams) kurang terdengar', 'suara tertahan (jahr) kurang'],
  mad: ['panjangkan 2 harakat', 'mad wajib/jaiz 4–5 harakat', 'mad lazim 6 harakat', 'terlalu panjang', 'belum dibaca panjang'],
  ghunnah: ['dengung kurang (2 harakat)', 'belum didengungkan', 'dengung terlalu panjang'],
  nunmim: ['ikhfa belum samar', 'idgham belum dilebur', 'izhar dibaca jelas tanpa dengung', 'iqlab: nun berubah jadi mim', 'ikhfa syafawi: mim samar & dengung'],
  qalqalah: ['qalqalah kurang memantul', 'qalqalah berlebihan (jadi berharakat)'],
  tafkhim: ['ر dibaca tebal', 'ر dibaca tipis', 'lafzul jalalah tebal setelah fathah/dhammah', 'huruf tipis jangan ditebalkan'],
  waqaf: ['berhenti di tempat yang kurang tepat', 'memulai (ibtida) dari tempat yang kurang tepat', 'saat waqaf akhir kata disukunkan'],
  lancar: ['masih terbata-bata', 'banyak mengulang', 'perlu banyak murajaah'],
  lain: [],
};
const CATATAN_CEPAT = ['Alhamdulillah, bacaan sudah baik.', 'Perbanyak murajaah halaman ini.', 'Dengarkan lagi contoh bacaan dari guru.', 'Mohon ulangi setoran halaman ini.', 'Silakan lanjut ke halaman berikutnya.'];

// ---------- Data ----------
const DB_KEY = 'tahsin-v1', DRAFT_KEY = 'tahsin-draft';
const DEFAULT_GRADES = [{ h: 'A', min: 91 }, { h: 'B', min: 81 }, { h: 'C', min: 71 }, { h: 'D', min: 61 }, { h: 'E', min: 0 }];
// Data versi pertama menyimpan kata sebagai "ayat:kata" dan bacaan per surah.
function migrasiErr(e) {
  if (Array.isArray(e.ws)) e.ws = e.ws.map(k => k.split(':').length === 2 ? e.s + ':' + k : k); else e.ws = [];
  delete e.t;
  return e;
}
function migrasiRec(r) {
  if (!r.mode) r.mode = 'surah';
  r.errors = (r.errors || []).map(migrasiErr);
  return r;
}
function fixDb(d) {
  d = d && typeof d === 'object' ? d : {};
  d.students = Array.isArray(d.students) ? d.students : [];
  d.sessions = (Array.isArray(d.sessions) ? d.sessions : []).map(migrasiRec);
  d.settings = Object.assign({ jali: 3, khafi: 2, max: 100, guru: '', kelas: 'Husnul Adaa', font: 28, grades: DEFAULT_GRADES }, d.settings || {});
  return d;
}
let db;
try { db = fixDb(JSON.parse(localStorage.getItem(DB_KEY))); } catch (e) { db = fixDb({}); }
const save = () => localStorage.setItem(DB_KEY, JSON.stringify(db));
const S = () => db.settings;

function newDraft(keep) {
  return {
    id: null, sid: keep?.sid || '', tanggal: today(), mode: keep?.mode || 'hal',
    h1: keep?.h1 || 1, h2: keep?.h2 || keep?.h1 || 1, surah: keep?.surah || 1, dari: 1, sampai: 7, errors: [], catatan: '',
  };
}
let draft;
try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (e) { draft = null; }
if (!draft || typeof draft !== 'object') draft = newDraft();
else { if (!draft.mode) draft.mode = 'surah'; draft.h1 ||= 1; draft.h2 ||= draft.h1; draft.errors = (draft.errors || []).map(migrasiErr); }
const saveDraft = () => localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));

const student = id => db.students.find(s => s.id === id);
const poinTotal = errs => errs.reduce((a, e) => a + (+e.poin || 0), 0);
const nilaiDari = errs => Math.max(0, (+S().max || 100) - poinTotal(errs));
function huruf(n) {
  const g = [...S().grades].sort((a, b) => b.min - a.min);
  for (const x of g) if (n >= x.min) return x.h;
  return g.length ? g[g.length - 1].h : '-';
}

// ---------- Teks Al-Qur'an, halaman & surah ----------
let Q = null, CUM = null; // CUM[s] = jumlah ayat sebelum surah s
async function quran() {
  if (Q) return Q;
  const r = await fetch('quran.json');
  if (!r.ok) throw new Error('Teks Al-Qur\'an tidak bisa dimuat');
  const q = await r.json();
  CUM = [0, 0];
  for (let s = 1; s <= 114; s++) CUM[s + 1] = CUM[s] + q[s - 1].total_verses;
  Q = q;
  return Q;
}
const surahNama = n => Q ? Q[n - 1].transliteration : 'Surah ' + n;
const parseK = k => k.split(':').map(Number); // "surah:ayat:kata"
const kata = k => { const [s, a, i] = parseK(k); return Q[s - 1].verses[a - 1].text.split(' ')[i]; };
const gid = (s, a) => CUM[s] + a;
function dariGid(g) { let s = 1; while (s < 114 && CUM[s + 1] < g) s++; return [s, g - CUM[s]]; }
function halamanAyat(s, a) {
  const g = gid(s, a); let lo = 1, hi = JUMLAH_HAL;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (PAGE_START[m] <= g) lo = m; else hi = m - 1; }
  return lo;
}
// Bacaan → daftar potongan per surah: [{s, a1, a2}]. Satu halaman bisa berisi lebih dari satu surah.
function segmen(r) {
  if (r.mode === 'hal') {
    const g2 = PAGE_START[r.h2 + 1] - 1, out = [];
    for (let g = PAGE_START[r.h1]; g <= g2;) {
      const [s, a] = dariGid(g), end = Math.min(g2, CUM[s + 1]);
      out.push({ s, a1: a, a2: end - CUM[s] }); g = end + 1;
    }
    return out;
  }
  return [{ s: r.surah, a1: r.dari, a2: r.sampai }];
}
const dalamBacaan = (s, a) => segmen(draft).some(x => x.s === s && a >= x.a1 && a <= x.a2);
const segTeks = r => segmen(r).map(x => `${surahNama(x.s)} ${rentang(x.a1, x.a2)}`);
function bacaanLabel(r) {
  if (r.mode === 'hal') return `Halaman ${rentang(r.h1, r.h2)} (QS ${segTeks(r).join(', ')})`;
  return `QS ${surahNama(r.surah)} (${r.surah}) ayat ${rentang(r.dari, r.sampai)}`;
}
const bacaanSingkat = r => r.mode === 'hal' ? `Hal. ${rentang(r.h1, r.h2)}` : `${surahNama(r.surah)} ${rentang(r.dari, r.sampai)}`;

function lokasi(e) {
  if (!e.ws || !e.ws.length) return 'Umum';
  const [s1, a1] = parseK(e.ws[0]), [s2, a2] = parseK(e.ws[e.ws.length - 1]);
  return s1 === s2 ? `${surahNama(s1)} ${s1}:${rentang(a1, a2)}` : `${s1}:${a1}–${s2}:${a2}`;
}
function ayatSaja(e) {
  const [s1, a1] = parseK(e.ws[0]), [s2, a2] = parseK(e.ws[e.ws.length - 1]);
  return s1 === s2 ? 'ayat ' + rentang(a1, a2) : `ayat ${a1}–${s2}:${a2}`;
}

// Kunci pencarian: buang harakat & tanda, samakan bentuk alif/hamzah/ya,
// supaya kutipan dari aplikasi lain (rasm imla'i maupun utsmani) tetap ketemu.
function nkey(s, longgar) {
  s = s.replace(/[آأإٱٲٳ]/g, 'ا').replace(/ؤ/g, 'و')
    .replace(/[ئىیے]/g, 'ي').replace(/[ةہ]/g, 'ه').replace(/ک/g, 'ك')
    .replace(/[^ء-غف-ي]/g, '');
  return s.replace(longgar ? /[اءوي]/g : /[اء]/g, '');
}
let IDX = null, W = null; // W = semua kata [surah, ayat, indeks]
function buildIdx() {
  W = [];
  const parts = [[], []], maps = [[], []];
  Q.forEach((su, si) => su.verses.forEach((v, ai) => v.text.split(' ').forEach((w, wi) => {
    const gi = W.length; W.push([si + 1, ai + 1, wi]);
    for (const L of [0, 1]) { const k = nkey(w, L); parts[L].push(k); for (let i = 0; i < k.length; i++) maps[L].push(gi); }
  })));
  IDX = [0, 1].map(L => ({ str: parts[L].join(''), map: Int32Array.from(maps[L]) }));
}
function cariKutipan(teks) {
  if (!IDX) buildIdx();
  for (const L of [0, 1]) {
    const k = nkey(teks, L);
    if (k.length < 2) return [];
    const { str, map } = IDX[L], out = [], seen = new Set();
    let p = str.indexOf(k);
    while (p >= 0 && out.length < 60) {
      const g1 = map[p], g2 = map[p + k.length - 1], id = g1 + '-' + g2;
      if (!seen.has(id)) {
        seen.add(id);
        const ws = [];
        for (let g = g1; g <= g2; g++) ws.push(W[g].join(':'));
        out.push({ ws });
      }
      p = str.indexOf(k, p + 1);
    }
    if (out.length) {
      const di = r => r.ws.every(k => { const [s, a] = parseK(k); return dalamBacaan(s, a); });
      return out.sort((x, y) => di(y) - di(x));
    }
  }
  return [];
}

// ---------- Tampilan umum ----------
function toast(m) {
  const t = $('#toast span'); t.textContent = m; t.style.display = 'inline-block';
  clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 2600);
}
function sheet(html) {
  $('#sheetIn').innerHTML = html; $('#sheet').style.display = 'flex';
  $('#sheetIn').scrollTop = 0;
}
function tutupSheet() { $('#sheet').style.display = 'none'; $('#sheetIn').innerHTML = ''; }
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') tutupSheet(); });

let tab = 'nilai';
function keTab(t) {
  tab = t;
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  if (t !== 'nilai') bersihkanPilihan();
  ({ nilai: viewNilai, murid: viewMurid, riwayat: viewRiwayat, atur: viewAtur })[t]();
  window.scrollTo(0, 0);
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => keTab(b.dataset.tab));

function optMurid(sel, kosong) {
  const list = [...db.students].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  return (kosong ? `<option value="">${kosong}</option>` : '') +
    list.map(s => `<option value="${s.id}"${s.id === sel ? ' selected' : ''}>${esc(s.nama)}${s.kelompok ? ' – ' + esc(s.kelompok) : ''}</option>`).join('');
}
const chipsFrasa = (list, attr) => list.map(f => `<button type="button" ${attr}="${esc(f)}">${esc(f)}</button>`).join('');
function tambahTeks(el, f) {
  const v = el.value.trim();
  el.value = v ? v.replace(/[.;,]$/, '') + (/[.!?]$/.test(f) ? '. ' : '; ') + f : f;
  el.dispatchEvent(new Event('input'));
}

// ---------- Tab Penilaian ----------
let sel = new Set(); // kata terpilih "surah:ayat:kata"

function viewNilai() {
  const st = S();
  $('#app').innerHTML = `
  <div class="score" id="score"></div>
  <div class="c">
    <h2>${draft.id ? '✏️ Ubah penilaian' : 'Murid & tanggal'}</h2>
    <div class="r">
      <div><label>Murid</label><select id="fSid">${optMurid(draft.sid, '— pilih murid —')}<option value="+">+ Tambah murid baru…</option></select></div>
      <div class="f0" style="width:150px"><label>Tanggal</label><input type="date" id="fTgl" value="${esc(draft.tanggal)}"></div>
    </div>
  </div>
  <div class="c">
    <h2>Bacaan yang disetor</h2>
    <div class="seg" id="fMode"><button data-m="hal">Per halaman</button><button data-m="surah">Per surah & ayat</button></div>
    <div id="bHal">
      <div class="r">
        <div><label>Dari halaman</label><input type="number" inputmode="numeric" min="1" max="${JUMLAH_HAL}" id="fH1" value="${draft.h1}"></div>
        <div><label>Sampai halaman</label><input type="number" inputmode="numeric" min="1" max="${JUMLAH_HAL}" id="fH2" value="${draft.h2}"></div>
      </div>
      <div class="r" style="margin-top:6px"><button class="o sm" id="hPrev">‹ Halaman sebelumnya</button><button class="o sm" id="hNext">Halaman berikutnya ›</button></div>
    </div>
    <div id="bSurah">
      <label>Surah</label><select id="fSurah"></select>
      <div class="r">
        <div><label>Dari ayat</label><input type="number" inputmode="numeric" min="1" id="fDari" value="${draft.dari}"></div>
        <div><label>Sampai ayat</label><input type="number" inputmode="numeric" min="1" id="fSampai" value="${draft.sampai}"></div>
        <div class="f0"><button class="o" id="fSemua">Satu surah</button></div>
      </div>
    </div>
    <div class="mu" id="bInfo" style="margin-top:8px"></div>
  </div>
  <div class="c">
    <div class="r" style="align-items:center;margin-bottom:8px">
      <h2 style="margin:0">Teks Al-Qur'an</h2>
      <div class="f0" style="display:flex;gap:6px"><button class="o sm" id="fzMin" aria-label="Perkecil huruf">A−</button><button class="o sm" id="fzPlus" aria-label="Perbesar huruf">A+</button></div>
    </div>
    <details id="kutipBox"><summary>📋 Tempel kutipan dari aplikasi Al-Qur'an</summary>
      <div class="mu" style="margin:4px 0">Salin kata/potongan ayat yang salah dibaca dari aplikasi Al-Qur'an Anda, tempel di sini, lalu ketuk <b>Cari</b>. Kata tersebut akan ditandai otomatis.</div>
      <textarea id="kutip" class="ar" dir="rtl" placeholder="tempel teks Arab di sini" style="font-size:22px;min-height:56px"></textarea>
      <div class="r" style="margin-top:6px"><button class="o" id="kutipPaste">Tempel</button><button id="kutipCari">Cari</button></div>
      <div id="kutipHasil"></div>
    </details>
    <div class="mu" style="margin:6px 0">Ketuk kata yang salah dibaca (boleh beberapa kata), lalu ketuk <b>Catat kesalahan</b>.</div>
    <div id="mushaf" class="ar" style="--qs:${st.font}px"><div class="mu" style="direction:ltr">Memuat teks…</div></div>
    <button class="o w100" id="errUmum" style="margin-top:8px">+ Kesalahan umum (tidak terkait kata tertentu)</button>
  </div>
  <div class="c"><h2>Daftar kesalahan</h2><div id="errList"></div></div>
  <div class="c">
    <label style="margin-top:0">Catatan / nasihat untuk murid</label>
    <div class="chips" style="margin-bottom:6px">${chipsFrasa(CATATAN_CEPAT, 'data-cc')}</div>
    <textarea id="fCat" placeholder="misal: perbanyak latihan makhraj ع dan ح">${esc(draft.catatan)}</textarea>
    <div class="mu" style="margin-top:4px">🎤 Bisa didikte: ketuk ikon mikrofon di keyboard HP lalu bicara.</div>
    <div class="r" style="margin-top:10px">
      <button class="o f0" id="btnReset">${draft.id ? 'Batal ubah' : 'Kosongkan'}</button>
      <button id="btnSimpan">💾 Simpan penilaian</button>
    </div>
  </div>`;
  bindNilai();
  renderScore(); renderErrList(); tampilMode();
  quran().then(() => { isiSurah(); syncBacaan(); renderMushaf(); renderErrList(); }).catch(e => { $('#mushaf').innerHTML = `<div class="mu" style="direction:ltr">${esc(e.message)}. Periksa koneksi internet lalu muat ulang.</div>`; });
}

function isiSurah() {
  $('#fSurah').innerHTML = Q.map(s => `<option value="${s.id}"${s.id === draft.surah ? ' selected' : ''}>${s.id}. ${esc(s.transliteration)} (${s.total_verses} ayat)</option>`).join('');
}
function tampilMode() {
  document.querySelectorAll('#fMode button').forEach(b => b.classList.toggle('on', b.dataset.m === draft.mode));
  $('#bHal').style.display = draft.mode === 'hal' ? '' : 'none';
  $('#bSurah').style.display = draft.mode === 'hal' ? 'none' : '';
}
function rapikanRentang() {
  draft.h1 = Math.min(Math.max(1, Math.floor(+draft.h1) || 1), JUMLAH_HAL);
  draft.h2 = Math.min(Math.max(draft.h1, Math.floor(+draft.h2) || draft.h1), JUMLAH_HAL, draft.h1 + MAKS_HAL - 1);
  const n = Q ? Q[draft.surah - 1].total_verses : 286;
  draft.dari = Math.min(Math.max(1, Math.floor(+draft.dari) || 1), n);
  draft.sampai = Math.min(Math.max(draft.dari, Math.floor(+draft.sampai) || draft.dari), n);
}
// Samakan isi kotak isian & keterangan bacaan dengan draft
function syncBacaan() {
  rapikanRentang();
  if (!$('#fH1')) return;
  $('#fH1').value = draft.h1; $('#fH2').value = draft.h2;
  $('#fDari').value = draft.dari; $('#fSampai').value = draft.sampai;
  if (Q) {
    $('#fSurah').value = draft.surah;
    $('#fSampai').max = $('#fDari').max = Q[draft.surah - 1].total_verses;
    const seg = segmen(draft);
    $('#bInfo').innerHTML = draft.mode === 'hal'
      ? `Halaman ${rentang(draft.h1, draft.h2)} berisi: <b>${seg.map(x => `${esc(surahNama(x.s))} ${rentang(x.a1, x.a2)}`).join('</b> · <b>')}</b>`
      : `Halaman mushaf: ${rentang(halamanAyat(draft.surah, draft.dari), halamanAyat(draft.surah, draft.sampai))}`;
  }
  tampilMode();
}
function bacaanBerubah() { saveDraft(); syncBacaan(); bersihkanPilihan(); renderMushaf(); }

function bindNilai() {
  $('#fSid').onchange = e => {
    if (e.target.value === '+') { e.target.value = draft.sid; formMurid(null, id => { draft.sid = id; saveDraft(); viewNilai(); }); return; }
    draft.sid = e.target.value; saveDraft(); renderScore();
  };
  $('#fTgl').onchange = e => { draft.tanggal = e.target.value || today(); saveDraft(); };
  document.querySelectorAll('#fMode button').forEach(b => b.onclick = () => {
    if (draft.mode === b.dataset.m || !Q) return;
    // bawa posisi bacaan ke mode yang baru
    if (b.dataset.m === 'hal') { draft.h1 = halamanAyat(draft.surah, draft.dari); draft.h2 = halamanAyat(draft.surah, draft.sampai); }
    else { const sg = segmen(draft)[0]; draft.surah = sg.s; draft.dari = sg.a1; draft.sampai = sg.a2; }
    draft.mode = b.dataset.m; bacaanBerubah();
  });
  const ubah = (f, ids) => () => {
    const lama = JSON.stringify([draft.h1, draft.h2, draft.dari, draft.sampai]);
    ids.forEach(([k, id]) => draft[k] = $(id).value); f && f();
    rapikanRentang();
    if (lama !== JSON.stringify([draft.h1, draft.h2, draft.dari, draft.sampai])) bacaanBerubah(); else syncBacaan();
  };
  // ganti "dari halaman" → rentang ikut bergeser dengan jumlah halaman yang sama
  $('#fH1').onchange = () => {
    const baru = Math.floor(+$('#fH1').value) || 1, n = draft.h2 - draft.h1;
    if (baru === draft.h1) return syncBacaan();
    draft.h1 = baru; draft.h2 = baru + n; rapikanRentang(); bacaanBerubah();
  };
  $('#fH2').onchange = ubah(null, [['h2', '#fH2']]);
  $('#hPrev').onclick = () => { const n = draft.h2 - draft.h1 + 1; if (draft.h1 <= 1) return; draft.h1 = Math.max(1, draft.h1 - n); draft.h2 = draft.h1 + n - 1; bacaanBerubah(); };
  $('#hNext').onclick = () => { const n = draft.h2 - draft.h1 + 1; if (draft.h2 >= JUMLAH_HAL) return; draft.h2 = Math.min(JUMLAH_HAL, draft.h2 + n); draft.h1 = draft.h2 - n + 1; bacaanBerubah(); };
  $('#fSurah').onchange = e => {
    const n = Q[+e.target.value - 1].total_verses;
    draft.surah = +e.target.value; draft.dari = 1; draft.sampai = n <= 20 ? n : 10;
    bacaanBerubah();
  };
  $('#fDari').onchange = ubah(null, [['dari', '#fDari'], ['sampai', '#fSampai']]);
  $('#fSampai').onchange = ubah(null, [['dari', '#fDari'], ['sampai', '#fSampai']]);
  $('#fSemua').onclick = () => { if (!Q) return; draft.dari = 1; draft.sampai = Q[draft.surah - 1].total_verses; bacaanBerubah(); };
  const fz = d => { S().font = Math.min(48, Math.max(18, (+S().font || 28) + d)); save(); $('#mushaf').style.setProperty('--qs', S().font + 'px'); };
  $('#fzMin').onclick = () => fz(-2); $('#fzPlus').onclick = () => fz(2);
  $('#mushaf').onclick = klikKata;
  $('#errUmum').onclick = () => bukaKesalahan({ ws: [], q: '' });
  $('#kutipPaste').onclick = async () => {
    try { $('#kutip').value = await navigator.clipboard.readText(); cariDariKutipan(); }
    catch (e) { toast('Tidak bisa membaca papan klip. Tekan lama kotak lalu pilih Tempel.'); $('#kutip').focus(); }
  };
  $('#kutipCari').onclick = cariDariKutipan;
  $('#fCat').oninput = e => { draft.catatan = e.target.value; saveDraft(); };
  document.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => tambahTeks($('#fCat'), b.dataset.cc));
  $('#btnReset').onclick = () => {
    if (draft.errors.length && !confirm(draft.id ? 'Batalkan perubahan penilaian ini?' : 'Kosongkan penilaian ini? Kesalahan yang sudah dicatat akan hilang.')) return;
    draft = newDraft(draft); saveDraft(); bersihkanPilihan(); viewNilai();
  };
  $('#btnSimpan').onclick = simpanPenilaian;
}

function renderScore() {
  const el = $('#score'); if (!el) return;
  const n = nilaiDari(draft.errors), m = student(draft.sid);
  const j = draft.errors.filter(e => e.bobot === 'j').length, k = draft.errors.length - j;
  el.innerHTML = `<div class="big">${n}</div><span class="grade">${esc(huruf(n))}</span>
    <div class="g"><div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m ? esc(m.nama) : '<span class="mu">Murid belum dipilih</span>'}</div>
    <div class="mu">${draft.errors.length} kesalahan${draft.errors.length ? ` (${j} jali, ${k} khafi) · −${poinTotal(draft.errors)}` : ''}</div></div>`;
}

function petaKesalahan() {
  const m = new Map();
  draft.errors.forEach(e => (e.ws || []).forEach(k => { const x = m.get(k) || { n: 0, j: false, list: [] }; x.n++; x.j = x.j || e.bobot === 'j'; x.list.push(e); m.set(k, x); }));
  return m;
}

function renderMushaf() {
  const el = $('#mushaf'); if (!el || !Q) return;
  rapikanRentang();
  const pk = petaKesalahan();
  let h = '';
  for (const sg of segmen(draft)) {
    const su = Q[sg.s - 1];
    if (sg.a1 === 1) {
      h += `<span class="sh">سُورَةُ ${su.name}<small>${sg.s}. ${esc(su.transliteration)} · ${su.total_verses} ayat</small></span>`;
      if (sg.s !== 1 && sg.s !== 9) h += '<span class="bsm">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span>';
    }
    for (let a = sg.a1; a <= sg.a2; a++) {
      su.verses[a - 1].text.split(' ').forEach((w, i) => {
        const k = sg.s + ':' + a + ':' + i, x = pk.get(k);
        h += `<span class="w${x ? ' err' + (x.j ? '' : ' kh') : ''}${sel.has(k) ? ' sel' : ''}" data-k="${k}">${w}${x && x.n > 1 ? `<span class="n">${x.n}</span>` : ''}</span> `;
      });
      h += `<span class="an">﴿${arNum(a)}﴾</span> `;
    }
  }
  el.innerHTML = h;
}

function klikKata(e) {
  const w = e.target.closest('.w'); if (!w) return;
  const k = w.dataset.k;
  // kata yang sudah ada kesalahannya & belum ada pilihan: tampilkan pilihan ubah/tambah
  if (!sel.size && w.classList.contains('err')) { menuKataSalah(k); return; }
  pilihKata(k);
}
function pilihKata(k) {
  if (sel.has(k)) sel.delete(k); else sel.add(k);
  const el = document.querySelector(`#mushaf .w[data-k="${k}"]`); if (el) el.classList.toggle('sel', sel.has(k));
  renderSelbar();
}
function urutKunci(arr) {
  return [...arr].sort((x, y) => { const p = parseK(x), q = parseK(y); return p[0] - q[0] || p[1] - q[1] || p[2] - q[2]; });
}
function renderSelbar() {
  $('#selbar').style.display = sel.size ? 'flex' : 'none';
  $('#selinfo').textContent = `${sel.size} kata dipilih`;
}
function bersihkanPilihan() {
  sel.clear();
  document.querySelectorAll('#mushaf .w.sel').forEach(x => x.classList.remove('sel'));
  renderSelbar();
}
$('#selx').onclick = bersihkanPilihan;
$('#selok').onclick = () => { const ws = urutKunci(sel); bukaKesalahan({ ws, q: ws.map(kata).join(' ') }); };

function menuKataSalah(k) {
  const x = petaKesalahan().get(k); if (!x) return;
  sheet(`<h2>Kata <span class="ar" style="font-size:24px">${esc(kata(k))}</span></h2>
    <div class="mu">Sudah ada ${x.n} kesalahan di kata ini.</div>
    ${x.list.map(e => `<div class="row" data-e="${e.id}" style="cursor:pointer"><div class="g"><b>${esc(katNama(e.kat))}</b> <span class="tag ${e.bobot}">${e.bobot === 'j' ? 'Jali' : 'Khafi'} −${e.poin}</span>${e.catatan ? `<div class="mu">${esc(e.catatan)}</div>` : ''}</div><span class="mu">Ubah ›</span></div>`).join('')}
    <div class="r" style="margin-top:10px"><button class="o" id="mkBatal">Tutup</button><button id="mkTambah">+ Kesalahan lain</button></div>`);
  document.querySelectorAll('#sheetIn [data-e]').forEach(r => r.onclick = () => bukaKesalahan(draft.errors.find(e => e.id === r.dataset.e)));
  $('#mkBatal').onclick = tutupSheet;
  $('#mkTambah').onclick = () => { tutupSheet(); pilihKata(k); };
}

// Lembar isian satu kesalahan (baru atau ubah)
function bukaKesalahan(pre) {
  const lama = !!pre.id;
  const e = Object.assign({ kat: '', bobot: '', catatan: '' }, pre);
  let bobotManual = lama;
  sheet(`<h2>${lama ? 'Ubah kesalahan' : 'Catat kesalahan'}</h2>
    <div class="mu">${esc(lokasi(e))}</div>
    ${e.ws.length || e.q ? `<label>Kutipan kata</label><input id="eQ" class="ar" dir="rtl" style="font-size:24px;min-height:52px" value="${esc(e.q)}">` : ''}
    <label>Jenis kesalahan</label>
    <div class="chips" id="eKat">${KATEGORI.map(k => `<button data-k="${k.id}" class="${e.kat === k.id ? 'on' : ''}">${esc(k.n)}</button>`).join('')}</div>
    <label>Tingkat kesalahan</label>
    <div class="seg" id="eBobot">
      <button data-b="j" class="j">Jali (berat) −${S().jali}</button>
      <button data-b="k" class="k">Khafi (ringan) −${S().khafi}</button>
    </div>
    <label>Keterangan / koreksi untuk murid</label>
    <div class="chips" id="eFrasa" style="margin-bottom:6px"></div>
    <textarea id="eCat" placeholder="misal: ح dibaca ه, keluarkan dari tengah tenggorokan">${esc(e.catatan)}</textarea>
    <div class="mu" style="margin-top:4px">🎤 Bisa didikte: ketuk ikon mikrofon di keyboard HP lalu bicara.</div>
    <div class="r" style="margin-top:14px">
      ${lama ? '<button class="d f0" id="eDel">Hapus</button>' : ''}
      <button class="o f0" id="eBatal">Batal</button>
      <button id="eOk">Simpan</button>
    </div>`);
  const setBobot = b => { e.bobot = b; document.querySelectorAll('#eBobot button').forEach(x => x.classList.toggle('on', x.dataset.b === b)); };
  const setFrasa = () => {
    $('#eFrasa').innerHTML = chipsFrasa(FRASA[e.kat] || [], 'data-f');
    document.querySelectorAll('#eFrasa [data-f]').forEach(b => b.onclick = () => tambahTeks($('#eCat'), b.dataset.f));
  };
  setBobot(e.bobot); setFrasa();
  document.querySelectorAll('#eKat button').forEach(b => b.onclick = () => {
    e.kat = b.dataset.k;
    document.querySelectorAll('#eKat button').forEach(x => x.classList.toggle('on', x === b));
    if (!bobotManual) setBobot(KATEGORI.find(k => k.id === e.kat).b);
    setFrasa();
  });
  document.querySelectorAll('#eBobot button').forEach(b => b.onclick = () => { bobotManual = true; setBobot(b.dataset.b); });
  $('#eBatal').onclick = tutupSheet;
  if (lama) $('#eDel').onclick = () => {
    if (!confirm('Hapus kesalahan ini?')) return;
    draft.errors = draft.errors.filter(x => x.id !== e.id); saveDraft(); tutupSheet(); renderSemua();
  };
  $('#eOk').onclick = () => {
    if (!e.kat) { toast('Pilih jenis kesalahan dulu'); return; }
    if (!e.bobot) { toast('Pilih tingkat kesalahan'); return; }
    const out = {
      id: e.id || uid(), s: e.ws.length ? parseK(e.ws[0])[0] : null, ws: e.ws, q: $('#eQ') ? $('#eQ').value.trim() : '',
      kat: e.kat, bobot: e.bobot, poin: e.bobot === 'j' ? +S().jali : +S().khafi, catatan: $('#eCat').value.trim(),
    };
    if (lama) draft.errors = draft.errors.map(x => x.id === out.id ? out : x); else draft.errors.push(out);
    saveDraft(); tutupSheet(); bersihkanPilihan(); renderSemua();
    toast(lama ? 'Kesalahan diperbarui' : `Tercatat: ${katNama(out.kat)} (−${out.poin})`);
  };
}
function renderSemua() { renderScore(); renderMushaf(); renderErrList(); }

function urutKesalahan(errs) {
  const pos = e => { if (!e.ws || !e.ws.length) return 9e9; const [s, a, w] = parseK(e.ws[0]); return s * 1e6 + a * 1e3 + w; };
  return [...errs].sort((a, b) => pos(a) - pos(b));
}
function renderErrList() {
  const el = $('#errList'); if (!el) return;
  if (!draft.errors.length) { el.innerHTML = '<div class="empty">Belum ada kesalahan. Bacaan sempurna? MasyaAllah 🌟</div>'; return; }
  el.innerHTML = urutKesalahan(draft.errors).map((e, i) => `<div class="er" data-e="${e.id}">
    <div class="no">${i + 1}.</div>
    <div class="g">${e.q ? `<div class="q ar">${esc(e.q)}</div>` : ''}
      <div style="font-size:14px"><b>${esc(katNama(e.kat))}</b> <span class="tag ${e.bobot}">${e.bobot === 'j' ? 'Jali' : 'Khafi'}</span> <span class="tag">${esc(lokasi(e))}</span></div>
      ${e.catatan ? `<div class="mu">${esc(e.catatan)}</div>` : ''}
    </div>
    <div class="pt">−${e.poin}</div></div>`).join('');
  el.querySelectorAll('.er').forEach(r => r.onclick = () => bukaKesalahan(draft.errors.find(x => x.id === r.dataset.e)));
}

function cariDariKutipan() {
  const teks = $('#kutip').value.trim(), out = $('#kutipHasil');
  if (!teks) { toast('Tempel teks Arab dulu'); return; }
  if (!Q) { toast('Teks Al-Qur\'an belum siap'); return; }
  const hasil = cariKutipan(teks);
  if (!hasil.length) { out.innerHTML = '<div class="empty">Tidak ditemukan. Pastikan yang ditempel adalah teks Arab (bukan terjemahan/latin).</div>'; return; }
  const di = r => r.ws.every(k => { const [s, a] = parseK(k); return dalamBacaan(s, a); });
  if (hasil.length === 1 || (di(hasil[0]) && !di(hasil[1]))) { pakaiHasil(hasil[0]); return; }
  out.innerHTML = `<div class="mu" style="margin-top:8px">${hasil.length >= 60 ? 'Lebih dari 60' : hasil.length} tempat ditemukan. Ketuk yang dimaksud:</div>` +
    hasil.slice(0, 30).map((r, i) => {
      const [s, a] = parseK(r.ws[0]), set = new Set(r.ws);
      const ctx = Q[s - 1].verses[a - 1].text.split(' ').map((w, wi) => set.has(`${s}:${a}:${wi}`) ? `<mark>${w}</mark>` : w).join(' ');
      return `<div class="res" data-i="${i}"><div class="mu">${esc(surahNama(s))} ${s}:${a} · hal. ${halamanAyat(s, a)}${di(r) ? ' · <b>di bacaan ini</b>' : ''}</div><div class="ar">${ctx}</div></div>`;
    }).join('');
  out.querySelectorAll('.res').forEach(x => x.onclick = () => pakaiHasil(hasil[+x.dataset.i]));
}
function pakaiHasil(r) {
  const [s1, a1] = parseK(r.ws[0]), [s2, a2] = parseK(r.ws[r.ws.length - 1]);
  if (!(dalamBacaan(s1, a1) && dalamBacaan(s2, a2))) {
    if (draft.mode === 'hal') { draft.h1 = halamanAyat(s1, a1); draft.h2 = Math.max(draft.h1, halamanAyat(s2, a2)); }
    else if (s1 !== draft.surah) { draft.surah = s1; draft.dari = a1; draft.sampai = s2 === s1 ? a2 : Q[s1 - 1].total_verses; }
    else { draft.dari = Math.min(draft.dari, a1); draft.sampai = Math.max(draft.sampai, s2 === s1 ? a2 : Q[s1 - 1].total_verses); }
    toast('Bacaan dipindah ke ' + (draft.mode === 'hal' ? 'halaman ' + rentang(draft.h1, draft.h2) : surahNama(draft.surah)));
  }
  saveDraft(); syncBacaan();
  $('#kutipHasil').innerHTML = ''; $('#kutip').value = ''; $('#kutipBox').open = false;
  bersihkanPilihan(); renderMushaf();
  r.ws.forEach(k => { if (document.querySelector(`#mushaf .w[data-k="${k}"]`)) pilihKata(k); });
  const first = document.querySelector(`#mushaf .w[data-k="${r.ws[0]}"]`);
  if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function simpanPenilaian() {
  if (!draft.sid || !student(draft.sid)) { toast('Pilih murid dulu'); $('#fSid').focus(); return; }
  rapikanRentang();
  const n = nilaiDari(draft.errors);
  const rec = {
    id: draft.id || uid(), sid: draft.sid, tanggal: draft.tanggal || today(), mode: draft.mode,
    errors: draft.errors, catatan: (draft.catatan || '').trim(), nilai: n, huruf: huruf(n), maks: +S().max || 100, dibuat: Date.now(),
  };
  if (draft.mode === 'hal') Object.assign(rec, { h1: draft.h1, h2: draft.h2 });
  else Object.assign(rec, { surah: draft.surah, dari: draft.dari, sampai: draft.sampai });
  const i = db.sessions.findIndex(s => s.id === rec.id);
  if (i >= 0) { rec.dibuat = db.sessions[i].dibuat || rec.dibuat; db.sessions[i] = rec; } else db.sessions.push(rec);
  save();
  draft = newDraft(draft); saveDraft(); bersihkanPilihan();
  viewNilai();
  lihatSesi(rec.id, true);
}

// ---------- Laporan ----------
function laporan(r) {
  const m = student(r.sid), st = S();
  const L = [];
  L.push('*HASIL SETORAN TAHSIN*' + (st.kelas ? '\n' + st.kelas : ''));
  L.push('');
  L.push(`Nama: ${m ? m.nama : '(murid dihapus)'}`);
  L.push(`Tanggal: ${fmtTgl(r.tanggal)}`);
  L.push(`Bacaan: ${bacaanLabel(r)}`);
  L.push('');
  if (r.errors.length) {
    L.push(`*Catatan kesalahan (${r.errors.length}):*`);
    let grup;
    urutKesalahan(r.errors).forEach((e, i) => {
      const s = e.ws.length ? parseK(e.ws[0])[0] : 0;
      if (s !== grup) { grup = s; L.push(s ? `_QS ${surahNama(s)}_` : '_Umum_'); }
      L.push(`${i + 1}. ${e.ws.length ? '[' + ayatSaja(e) + '] ' : ''}${katNama(e.kat)} – ${e.bobot === 'j' ? 'jali' : 'khafi'} −${e.poin}`);
      if (e.q) L.push('    ' + e.q);
      if (e.catatan) L.push('    ➜ ' + e.catatan);
    });
    const hit = {};
    r.errors.forEach(e => hit[e.kat] = (hit[e.kat] || 0) + 1);
    L.push('');
    L.push('*Perlu diperbaiki:* ' + Object.entries(hit).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${katNama(k)} ${n}×`).join(', '));
  } else L.push('Tidak ada kesalahan. MasyaAllah, barakallahu fiik! 🌟');
  L.push('');
  L.push(`*Nilai: ${r.nilai} (${r.huruf})*`);
  if (r.catatan) { L.push(''); L.push(`Catatan: ${r.catatan}`); }
  if (st.guru) { L.push(''); L.push(`— ${st.guru}`); }
  return L.join('\n');
}
function tombolBagikan() {
  return `<div class="r" style="margin-top:12px;flex-wrap:wrap">
    <button id="shWa" style="background:#25d366;color:#04210f">WhatsApp</button>
    ${navigator.share ? '<button class="o" id="shShare">Bagikan…</button>' : ''}
    <button class="o" id="shCopy">Salin</button></div>`;
}
function bindBagikan(teks) {
  $('#shWa').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(teks), '_blank');
  if ($('#shShare')) $('#shShare').onclick = () => navigator.share({ text: teks }).catch(() => {});
  $('#shCopy').onclick = async () => {
    try { await navigator.clipboard.writeText(teks); toast('Teks disalin'); }
    catch (e) { const t = document.createElement('textarea'); t.value = teks; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); toast('Teks disalin'); }
  };
}
async function lihatSesi(id, baru) {
  const r = db.sessions.find(s => s.id === id); if (!r) return;
  try { await quran(); } catch (e) { toast('Teks Al-Qur\'an belum termuat'); return; }
  const teks = laporan(r);
  sheet(`<div class="r" style="align-items:center;margin-bottom:8px"><h2 style="margin:0">${baru ? '✅ Penilaian tersimpan' : 'Detail penilaian'}</h2>
      <div class="f0" style="display:flex;align-items:center;gap:8px"><b style="font-size:24px">${r.nilai}</b><span class="grade">${esc(r.huruf)}</span></div></div>
    <div class="c" style="background:var(--bg)"><pre class="rep">${esc(teks)}</pre></div>
    ${tombolBagikan()}
    <div class="r" style="margin-top:8px">
      ${baru ? '' : '<button class="d f0" id="sDel">Hapus</button><button class="o" id="sEdit">Ubah</button>'}
      <button class="o" id="sTutup">Tutup</button></div>`);
  bindBagikan(teks);
  $('#sTutup').onclick = tutupSheet;
  if (!baru) {
    $('#sDel').onclick = () => { if (!confirm('Hapus penilaian ini?')) return; db.sessions = db.sessions.filter(s => s.id !== id); save(); tutupSheet(); keTab(tab); toast('Penilaian dihapus'); };
    $('#sEdit').onclick = () => {
      if (draft.errors.length && draft.id !== id && !confirm('Ada penilaian yang sedang dikerjakan. Ganti dengan penilaian ini?')) return;
      draft = Object.assign(newDraft(), JSON.parse(JSON.stringify({ id: r.id, sid: r.sid, tanggal: r.tanggal, mode: r.mode, errors: r.errors, catatan: r.catatan })));
      if (r.mode === 'hal') Object.assign(draft, { h1: r.h1, h2: r.h2 }); else Object.assign(draft, { surah: r.surah, dari: r.dari, sampai: r.sampai });
      saveDraft(); tutupSheet(); keTab('nilai');
    };
  }
}

// ---------- Tab Murid ----------
function statMurid(id) {
  const ss = db.sessions.filter(s => s.sid === id).sort((a, b) => (b.tanggal + b.dibuat).localeCompare(a.tanggal + a.dibuat));
  const avg = ss.length ? Math.round(ss.reduce((a, s) => a + s.nilai, 0) / ss.length * 10) / 10 : null;
  return { ss, avg, last: ss[0] };
}
function viewMurid() {
  const list = [...db.students].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  $('#app').innerHTML = `<div class="c"><div class="r" style="align-items:center"><h2 style="margin:0">Daftar murid (${list.length})</h2><button class="f0 sm" id="mAdd">+ Tambah murid</button></div></div>
  <div class="c">${list.length ? list.map(s => { const t = statMurid(s.id); return `<div class="row" data-m="${s.id}" style="cursor:pointer">
      <div class="g"><b>${esc(s.nama)}</b>${s.kelompok ? ` <span class="tag">${esc(s.kelompok)}</span>` : ''}
      <div class="mu">${t.ss.length} penilaian${t.avg != null ? ` · rata-rata ${t.avg} (${esc(huruf(t.avg))})` : ''}${t.last ? ` · terakhir ${fmtTgl(t.last.tanggal)}` : ''}</div></div>
      ${t.last ? `<span class="grade" title="Nilai terakhir">${esc(t.last.huruf)}</span>` : ''}</div>`; }).join('') : '<div class="empty">Belum ada murid. Ketuk <b>+ Tambah murid</b>.</div>'}</div>`;
  $('#mAdd').onclick = () => formMurid(null, () => viewMurid());
  document.querySelectorAll('[data-m]').forEach(r => r.onclick = () => detailMurid(r.dataset.m));
}
function formMurid(id, done) {
  const m = id ? student(id) : { nama: '', kelompok: '' };
  const kel = [...new Set(db.students.map(s => s.kelompok).filter(Boolean))];
  sheet(`<h2>${id ? 'Ubah data murid' : 'Tambah murid'}</h2>
    <label>Nama murid</label><input id="mNama" value="${esc(m.nama)}" autocomplete="off">
    <label>Kelompok / kelas (opsional)</label><input id="mKel" value="${esc(m.kelompok)}" list="kelList" placeholder="misal: Halaqah Senin">
    <datalist id="kelList">${kel.map(k => `<option value="${esc(k)}">`).join('')}</datalist>
    <div class="r" style="margin-top:14px"><button class="o f0" id="mBatal">Batal</button><button id="mOk">Simpan</button></div>`);
  setTimeout(() => $('#mNama').focus(), 50);
  $('#mBatal').onclick = tutupSheet;
  $('#mOk').onclick = () => {
    const nama = $('#mNama').value.trim(); if (!nama) { toast('Nama belum diisi'); return; }
    let sid = id;
    if (id) Object.assign(m, { nama, kelompok: $('#mKel').value.trim() });
    else { sid = uid(); db.students.push({ id: sid, nama, kelompok: $('#mKel').value.trim() }); }
    save(); tutupSheet(); toast('Data murid disimpan'); done && done(sid);
  };
}
async function detailMurid(id) {
  try { await quran(); } catch (e) { }
  const m = student(id), t = statMurid(id);
  sheet(`<div class="r" style="align-items:center"><h2 style="margin:0">${esc(m.nama)}</h2>${t.avg != null ? `<div class="f0 mu">rata-rata <b style="color:var(--tx);font-size:18px">${t.avg}</b></div>` : ''}</div>
    ${m.kelompok ? `<div class="mu">${esc(m.kelompok)}</div>` : ''}
    <div style="margin-top:8px">${t.ss.length ? t.ss.map(s => `<div class="row" data-s="${s.id}" style="cursor:pointer"><div class="g"><b>${esc(bacaanSingkat(s))}</b><div class="mu">${fmtTgl(s.tanggal)} · ${s.errors.length} kesalahan</div></div><b>${s.nilai}</b><span class="grade">${esc(s.huruf)}</span></div>`).join('') : '<div class="empty">Belum ada penilaian.</div>'}</div>
    <div class="r" style="margin-top:12px"><button class="d f0" id="mDel">Hapus</button><button class="o" id="mEdit">Ubah data</button><button id="mNilai">Nilai sekarang</button></div>
    <button class="o w100" style="margin-top:8px" id="mTutup">Tutup</button>`);
  document.querySelectorAll('#sheetIn [data-s]').forEach(r => r.onclick = () => lihatSesi(r.dataset.s));
  $('#mTutup').onclick = tutupSheet;
  $('#mEdit').onclick = () => formMurid(id, () => viewMurid());
  $('#mNilai').onclick = () => {
    if (draft.errors.length && draft.sid !== id && !confirm('Penilaian yang sedang dikerjakan akan dipindah ke murid ini. Lanjut?')) return;
    draft.sid = id; saveDraft(); tutupSheet(); keTab('nilai');
  };
  $('#mDel').onclick = () => {
    if (!confirm(`Hapus ${m.nama} beserta ${t.ss.length} penilaiannya? Tidak bisa dibatalkan.`)) return;
    db.students = db.students.filter(s => s.id !== id); db.sessions = db.sessions.filter(s => s.sid !== id);
    if (draft.sid === id) { draft.sid = ''; saveDraft(); }
    save(); tutupSheet(); viewMurid(); toast('Murid dihapus');
  };
}

// ---------- Tab Riwayat ----------
let filterMurid = '';
async function viewRiwayat() {
  try { await quran(); } catch (e) { }
  if (tab !== 'riwayat') return;
  const ss = db.sessions.filter(s => !filterMurid || s.sid === filterMurid).sort((a, b) => (b.tanggal + b.dibuat).localeCompare(a.tanggal + a.dibuat));
  $('#app').innerHTML = `<div class="c"><h2>Riwayat penilaian</h2>
    <select id="rM">${optMurid(filterMurid, 'Semua murid')}</select>
    <button class="o w100" id="rCsv" style="margin-top:8px">⬇️ Unduh rekap (Excel/CSV)</button></div>
    <div class="c" id="rList">${ss.length ? ss.map(s => { const m = student(s.sid); return `<div class="row" data-s="${s.id}" style="cursor:pointer">
      <div class="g"><b>${m ? esc(m.nama) : '(murid dihapus)'}</b><div class="mu">${fmtTgl(s.tanggal)} · ${esc(bacaanSingkat(s))} · ${s.errors.length} kesalahan</div></div>
      <b style="font-size:18px">${s.nilai}</b><span class="grade">${esc(s.huruf)}</span></div>`; }).join('') : '<div class="empty">Belum ada penilaian tersimpan.</div>'}</div>`;
  $('#rM').onchange = e => { filterMurid = e.target.value; viewRiwayat(); };
  document.querySelectorAll('[data-s]').forEach(r => r.onclick = () => lihatSesi(r.dataset.s));
  $('#rCsv').onclick = () => unduhCsv(ss);
}
async function unduhCsv(ss) {
  try { await quran(); } catch (e) { toast('Teks Al-Qur\'an belum termuat'); return; }
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['Tanggal', 'Nama', 'Kelompok', 'Halaman', 'Bacaan', 'Jumlah kesalahan', 'Jali', 'Khafi', 'Nilai', 'Huruf', 'Rincian kesalahan', 'Catatan']];
  [...ss].reverse().forEach(s => {
    const m = student(s.sid) || {};
    rows.push([s.tanggal, m.nama || '(dihapus)', m.kelompok || '', s.mode === 'hal' ? rentang(s.h1, s.h2) : '', segTeks(s).join(', '), s.errors.length,
      s.errors.filter(e => e.bobot === 'j').length, s.errors.filter(e => e.bobot !== 'j').length, s.nilai, s.huruf,
      urutKesalahan(s.errors).map(e => `${e.ws.length ? lokasi(e) + ' ' : ''}${e.q ? e.q + ' ' : ''}[${katNama(e.kat)}]${e.catatan ? ' ' + e.catatan : ''}`).join(' | '), s.catatan]);
  });
  unduh('﻿' + rows.map(r => r.map(q).join(';')).join('\r\n'), `rekap-tahsin-${today()}.csv`, 'text/csv;charset=utf-8');
}
function unduh(isi, nama, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type })); a.download = nama;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ---------- Tab Pengaturan ----------
function viewAtur() {
  const st = S();
  const grades = [...st.grades].sort((a, b) => b.min - a.min);
  $('#app').innerHTML = `<div class="c"><h2>Identitas</h2>
    <label>Nama ustadz/ustadzah (muncul di laporan)</label><input id="aGuru" value="${esc(st.guru)}" placeholder="misal: Ust. Ahmad">
    <label>Nama kelas / kelompok (muncul di laporan)</label><input id="aKelas" value="${esc(st.kelas)}" placeholder="misal: Husnul Adaa"></div>
  <div class="c"><h2>Aturan nilai</h2>
    <div class="r"><div><label>Nilai awal</label><input type="number" inputmode="numeric" id="aMax" value="${st.max}"></div>
    <div><label>Potongan Jali (berat)</label><input type="number" inputmode="numeric" id="aJali" value="${st.jali}"></div>
    <div><label>Potongan Khafi (ringan)</label><input type="number" inputmode="numeric" id="aKhafi" value="${st.khafi}"></div></div>
    <div class="mu" style="margin-top:6px">Nilai = nilai awal − jumlah potongan (paling kecil 0). Perubahan potongan berlaku untuk kesalahan yang dicatat berikutnya.</div>
    <label style="margin-top:12px">Huruf nilai</label>
    <table class="gr"><tbody id="aGr">${grades.map(g => `<tr><td style="width:70px"><input class="gH" value="${esc(g.h)}" maxlength="3"></td><td>nilai minimal</td><td style="width:90px"><input class="gMin" type="number" inputmode="numeric" value="${g.min}"></td><td style="width:44px"><button class="o sm gDel" aria-label="Hapus">✕</button></td></tr>`).join('')}</tbody></table>
    <div class="r" style="margin-top:6px"><button class="o sm" id="aGrAdd">+ Tambah huruf</button><button class="o sm" id="aGrDef">Kembalikan bawaan</button></div>
    <div class="mu" id="aGrInfo" style="margin-top:6px"></div>
    <button class="w100" id="aSimpan" style="margin-top:12px">Simpan pengaturan</button></div>
  <div class="c"><h2>Cadangan data</h2>
    <div class="mu">Data murid dan nilai tersimpan <b>hanya di perangkat ini</b>. Unduh cadangan secara berkala (misal kirim ke WhatsApp sendiri / Google Drive), dan pakai untuk memindahkan data ke HP lain.</div>
    <div class="r" style="margin-top:8px"><button class="o" id="aExp">⬇️ Unduh cadangan</button>
    <label style="margin:0"><span class="o" style="display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid var(--bd);border-radius:10px;color:var(--tx);font-size:15px;font-weight:600;cursor:pointer">⬆️ Pulihkan</span><input type="file" id="aImp" accept=".json,application/json" style="display:none"></label></div>
    <div class="mu" style="margin-top:6px">${db.students.length} murid · ${db.sessions.length} penilaian tersimpan</div></div>
  <div class="c mu" style="font-size:12px">Teks Al-Qur'an: Rasm Utsmani riwayat Hafs dari <i>The Noble Qur'an Encyclopedia</i> (quranenc.com) melalui proyek quran-json (CC BY-SA 4.0). Pembagian halaman Mushaf Madinah: quran-meta (MIT). Huruf: Amiri Quran (SIL Open Font License).</div>`;
  const gInfo = () => {
    const rows = [...document.querySelectorAll('#aGr tr')].map(tr => ({ h: tr.querySelector('.gH').value.trim(), min: +tr.querySelector('.gMin').value })).filter(g => g.h).sort((a, b) => b.min - a.min);
    const max = +$('#aMax').value || 100;
    $('#aGrInfo').textContent = rows.map((g, i) => `${g.h}: ${g.min}–${i ? rows[i - 1].min - 1 : max}`).join(' · ');
    return rows;
  };
  const bindGr = () => { document.querySelectorAll('.gDel').forEach(b => b.onclick = () => { b.closest('tr').remove(); gInfo(); }); document.querySelectorAll('#aGr input').forEach(i => i.oninput = gInfo); };
  bindGr(); gInfo(); $('#aMax').oninput = gInfo;
  $('#aGrAdd').onclick = () => { $('#aGr').insertAdjacentHTML('beforeend', '<tr><td style="width:70px"><input class="gH" maxlength="3"></td><td>nilai minimal</td><td style="width:90px"><input class="gMin" type="number" inputmode="numeric" value="0"></td><td style="width:44px"><button class="o sm gDel" aria-label="Hapus">✕</button></td></tr>'); bindGr(); };
  $('#aGrDef').onclick = () => { st.grades = DEFAULT_GRADES; save(); viewAtur(); toast('Huruf nilai dikembalikan'); };
  $('#aSimpan').onclick = () => {
    const g = gInfo();
    if (!g.length) { toast('Isi minimal satu huruf nilai'); return; }
    Object.assign(st, {
      guru: $('#aGuru').value.trim(), kelas: $('#aKelas').value.trim(),
      max: Math.max(1, +$('#aMax').value || 100), jali: Math.max(0, +$('#aJali').value || 0), khafi: Math.max(0, +$('#aKhafi').value || 0), grades: g,
    });
    save(); viewAtur(); toast('Pengaturan disimpan');
  };
  $('#aExp').onclick = () => unduh(JSON.stringify({ app: 'catatan-tahsin', versi: 2, waktu: new Date().toISOString(), data: db }, null, 1), `cadangan-tahsin-${today()}.json`, 'application/json');
  $('#aImp').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const j = JSON.parse(await f.text()); const d = fixDb(j.data || j);
      if (!confirm(`Pulihkan ${d.students.length} murid dan ${d.sessions.length} penilaian? Data di perangkat ini akan diganti.`)) return;
      db = d; save(); viewAtur(); toast('Data dipulihkan');
    } catch (err) { alert('File cadangan tidak valid.'); }
  };
}

// ---------- Mulai ----------
keTab('nilai');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

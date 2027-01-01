'use strict';
// Catatan Tahsin Husnul Adaa
// Murid mengirim setoran (detail bacaan + audio), guru menilai (tandai kata, nilai, koreksi teks & suara),
// murid melihat hasilnya (audio koreksi + teks). Data disimpan di Firebase (Firestore), audio juga di Firestore.

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AR_DIGIT = '٠١٢٣٤٥٦٧٨٩';
const arNum = n => String(n).replace(/\d/g, d => AR_DIGIT[d]);
const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const hariDari = s => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? '' : HARI[d.getDay()]; };
const fmtTgl = s => { try { return new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return s; } };
const fmtHariTgl = s => `${hariDari(s)}, ${fmtTgl(s)}`;
const fmtDur = t => { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const fmtMB = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + ' MB';
const rentang = (a, b) => a + (b !== a ? '–' + b : '');
const clone = o => JSON.parse(JSON.stringify(o));
const BASE_URL = location.origin + location.pathname;

// Awal tiap halaman Mushaf Madinah (604 halaman), sebagai nomor urut ayat 1–6236.
// PAGE_START[p] = ayat pertama halaman p; PAGE_START[605] = penutup. Sumber: quran-meta (MIT).
const PAGE_START = [0,1,8,13,24,32,37,45,56,65,69,77,84,91,96,101,109,113,120,127,134,142,149,153,161,171,177,184,189,194,198,204,210,218,223,227,232,238,241,245,253,256,260,264,267,272,277,282,289,290,294,303,309,316,323,331,339,346,355,364,371,377,385,394,402,409,415,426,434,442,447,451,459,467,474,480,488,494,500,505,508,513,517,520,527,531,538,545,553,559,568,573,580,585,588,595,599,607,615,621,628,634,641,648,656,664,669,672,675,679,683,687,693,701,706,711,715,720,727,734,740,746,752,759,765,773,778,783,790,798,808,817,825,834,842,849,858,863,871,880,884,891,900,908,914,921,927,932,936,941,947,955,966,977,985,992,998,1006,1012,1022,1028,1036,1042,1050,1059,1075,1085,1092,1098,1104,1110,1114,1118,1125,1133,1142,1150,1161,1169,1177,1186,1194,1201,1206,1213,1222,1230,1236,1242,1249,1256,1262,1267,1272,1276,1283,1290,1297,1304,1308,1315,1322,1329,1335,1342,1347,1353,1358,1365,1371,1379,1385,1390,1398,1407,1418,1426,1435,1443,1453,1462,1471,1479,1486,1493,1502,1511,1519,1527,1536,1545,1555,1562,1571,1582,1591,1601,1611,1619,1627,1634,1640,1649,1660,1666,1675,1683,1692,1700,1708,1713,1721,1726,1736,1742,1750,1756,1761,1769,1775,1784,1793,1803,1818,1834,1854,1873,1893,1908,1916,1928,1936,1944,1956,1966,1974,1981,1989,1995,2004,2012,2020,2030,2037,2047,2057,2068,2079,2088,2096,2105,2116,2126,2134,2145,2156,2161,2168,2175,2186,2194,2202,2215,2224,2238,2251,2262,2276,2289,2302,2315,2327,2346,2361,2386,2400,2413,2425,2436,2447,2462,2474,2484,2494,2508,2519,2528,2541,2556,2565,2574,2585,2596,2601,2611,2619,2626,2634,2642,2651,2660,2668,2674,2691,2701,2716,2733,2748,2763,2778,2792,2802,2812,2819,2823,2828,2835,2845,2850,2853,2858,2867,2876,2888,2899,2911,2923,2933,2952,2972,2993,3016,3044,3069,3092,3116,3139,3160,3173,3182,3195,3204,3215,3223,3236,3248,3258,3266,3274,3281,3288,3296,3303,3312,3323,3330,3337,3347,3355,3364,3371,3379,3386,3393,3404,3415,3425,3434,3442,3451,3460,3470,3481,3489,3498,3504,3515,3524,3534,3540,3549,3556,3564,3569,3577,3584,3588,3596,3607,3614,3621,3629,3638,3646,3655,3664,3672,3679,3691,3699,3705,3718,3733,3746,3760,3776,3789,3813,3840,3865,3891,3915,3942,3971,3987,3997,4013,4032,4054,4064,4069,4080,4090,4099,4106,4115,4126,4133,4141,4150,4159,4167,4174,4183,4192,4200,4211,4219,4230,4239,4248,4257,4265,4273,4283,4288,4295,4304,4317,4324,4336,4348,4359,4373,4386,4399,4415,4433,4454,4474,4487,4496,4506,4516,4525,4531,4539,4546,4557,4565,4575,4584,4593,4599,4607,4612,4617,4624,4631,4646,4666,4682,4706,4727,4750,4767,4785,4811,4829,4853,4874,4896,4918,4942,4969,4996,5030,5056,5079,5087,5094,5100,5105,5111,5116,5126,5130,5136,5143,5151,5156,5162,5169,5178,5186,5193,5200,5209,5218,5223,5230,5237,5242,5254,5268,5287,5314,5332,5358,5386,5415,5430,5448,5461,5476,5495,5513,5543,5571,5597,5617,5642,5673,5703,5728,5759,5801,5830,5855,5883,5910,5932,5964,5994,6017,6044,6073,6099,6126,6138,6156,6177,6194,6208,6222,6237];
const JUMLAH_HAL = 604, MAKS_HAL = 20; // maksimal 20 halaman per setoran

// Kategori kesalahan. b = bobot bawaan: j = lahn jali (berat), k = lahn khafi (ringan)
const KATEGORI_DASAR = [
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
// Jenis kesalahan = bawaan + tambahan guru (CONF.katTambah); 'Lainnya' selalu paling akhir.
// Jenis tambahan yang dihapus tetap disimpan (arsip) agar nama di setoran lama tetap terbaca.
let KATEGORI = KATEGORI_DASAR, KAT_SEMUA = KATEGORI_DASAR;
function susunKategori() {
  const t = (CONF.katTambah || []).filter(k => k && k.id && k.n).map(k => ({ id: k.id, n: k.n, b: k.b === 'j' ? 'j' : 'k', arsip: !!k.arsip }));
  const dasar = KATEGORI_DASAR.filter(k => k.id !== 'lain'), lain = KATEGORI_DASAR.filter(k => k.id === 'lain');
  KATEGORI = [...dasar, ...t.filter(k => !k.arsip), ...lain];
  KAT_SEMUA = [...dasar, ...t, ...lain];
}
// ---------- Tagihan bulanan & masa percobaan ----------
// Waktu dihitung dalam WIB (UTC+7). Kunci bulan: "202612" = Desember 2026.
// murid/{sid}: bayar {"202612": true}, bebas (bool), trialMulai (waktu server saat pertama masuk).
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const wib = (t = Date.now()) => new Date(t + 7 * 3600e3); // baca dengan getUTC…
const kunciBulan = d => String(d.getUTCFullYear() * 100 + d.getUTCMonth() + 1);
const geserBulan = (k, n) => { const d = new Date(Date.UTC(+k.slice(0, 4), +k.slice(4) - 1 + n, 1)); return kunciBulan(d); };
const namaBulan = k => BULAN[+k.slice(4) - 1] + ' ' + k.slice(0, 4);
const tsMs = x => !x ? 0 : x.toMillis ? x.toMillis() : +x;
const fmtJam = t => { const d = wib(t); return `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} pukul ${String(d.getUTCHours()).padStart(2, '0')}.${String(d.getUTCMinutes()).padStart(2, '0')}`; };
const rupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const TAG = () => Object.assign({ aktif: false, nominal: 0, tenggat: 3, trialHari: 3, info: '', wa: '' }, CONF.tagihan || {});
// s: off | bebas | lunas | tenggat (belum bayar, masih tgl 1–3) | trial | baru (belum pernah masuk) | kunci
function statusBayar(m, now = Date.now()) {
  const t = TAG(), w = wib(now), k = kunciBulan(w), byr = (m && m.bayar) || {};
  if (!t.aktif || !m) return { s: 'off', buka: true, k };
  if (m.bebas) return { s: 'bebas', buka: true, k };
  if (byr[k]) return { s: 'lunas', buka: true, k };
  if (w.getUTCDate() <= t.tenggat && byr[geserBulan(k, -1)]) return { s: 'tenggat', buka: true, k, batas: t.tenggat };
  const akhir = m.trialMulai ? tsMs(m.trialMulai) + t.trialHari * 864e5 : 0;
  if (akhir > now) return { s: 'trial', buka: true, k, sampai: akhir };
  if (!m.trialMulai && !Object.values(byr).some(Boolean)) return { s: 'baru', buka: false, k };
  return { s: 'kunci', buka: false, k, pernahBayar: Object.values(byr).some(Boolean) };
}
function labelBayar(st) {
  return {
    bebas: ['🎁 Bebas tagihan', 'mu'], lunas: ['✅ Lunas', 'ok'], tenggat: [`⏳ Belum bayar (batas tgl ${st.batas})`, 'wn'],
    trial: [`🆓 Percobaan s.d. ${st.sampai ? fmtJam(st.sampai) : ''}`, 'mu'], baru: ['🆕 Belum mulai percobaan', 'mu'], kunci: ['🔒 Terkunci, belum bayar', 'rd'],
  }[st.s] || ['', ''];
}
const tagBayar = st => { const [t, c] = labelBayar(st); return t ? `<span class="tag" style="${c === 'rd' ? 'background:#fde8e6;color:var(--rd)' : c === 'wn' ? 'background:#fff4dc;color:#8a5a00' : c === 'ok' ? 'background:#e3f3ea;color:var(--p)' : ''}">${t}</span>` : ''; };
const katNama = id => (KAT_SEMUA.find(k => k.id === id) || { n: id || '-' }).n;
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
const CATATAN_CEPAT = ['Alhamdulillah, bacaan sudah baik.', 'Perbanyak murajaah halaman ini.', 'Dengarkan koreksi suara dari guru.', 'Mohon ulangi setoran halaman ini.', 'Silakan lanjut ke halaman berikutnya.'];
const DEFAULT_GRADES = [{ h: 'A', min: 91 }, { h: 'B', min: 81 }, { h: 'C', min: 71 }, { h: 'D', min: 61 }, { h: 'E', min: 0 }];
const DEFAULT_CONF = { kelas: 'Husnul Adaa', guru: '', jali: 3, khafi: 2, max: 100, grades: DEFAULT_GRADES };

// ---------- Keadaan aplikasi ----------
let fb = null;           // { auth, db }
let ROLE = null;         // 'guru' | 'murid'
let ME = {};             // { uid, email, sid }
let CONF = clone(DEFAULT_CONF), KODE = '';
let MURID = [], SETORAN = [];
let unsub = [];
let pendingKode = null;
let GURU = { daftar: [] }; // config/guru: daftar ustadz/ustadzah tambahan {email, nama}, dikelola guru utama
const S = () => CONF;
const emailUtama = () => (window.GURU_EMAILS || []).map(x => x.toLowerCase());
const namaSaya = () => ((GURU.daftar || []).find(g => g.email === (ME.email || '').toLowerCase()) || {}).nama || CONF.guru || '';
const fontQ = () => +localStorage.getItem('tahsin-font') || 28;
const student = id => MURID.find(s => s.id === id);
const namaDari = r => (student(r.sid) || {}).nama || r.nama || '(murid dihapus)';
const poinTotal = errs => errs.reduce((a, e) => a + (+e.poin || 0), 0);
const nilaiDari = errs => Math.max(0, (+S().max || 100) - poinTotal(errs));
function huruf(n) {
  const g = [...(S().grades || DEFAULT_GRADES)].sort((a, b) => b.min - a.min);
  for (const x of g) if (n >= x.min) return x.h;
  return g.length ? g[g.length - 1].h : '-';
}
const sudahDinilai = r => r.status === 'dinilai';
// Perbaikan: setelah dinilai, murid (bila diwajibkan) mengirim rekaman perbaikan; guru menyimak lalu menerima atau meminta ulang.
// pStatus: 'menunggu' (wajib, belum dikirim) | 'masuk' (sudah dikirim, belum disimak) | 'ulang' (diminta ulang) | 'diterima'
const P_LABEL = { menunggu: 'Wajib kirim perbaikan', ulang: 'Perbaikan diulang', masuk: 'Perbaikan sedang disimak', diterima: 'Perbaikan diterima' };
const perluPerbaikan = r => r.pStatus === 'menunggu' || r.pStatus === 'ulang';
const pillPerbaikan = r => r.pStatus ? `<span class="pill${r.pStatus === 'diterima' ? ' ok' : ''}">${P_LABEL[r.pStatus]}</span>` : '';
// Koreksi suara guru pada perbaikan bisa lebih dari satu (audioGuruList); data lama hanya audioGuru
const agList = p => (p && (p.audioGuruList || (p.audioGuru ? [p.audioGuru] : []))) || [];
const audioIds = s => [...new Set([s.audioMurid, s.audioGuru, ...(s.pList || []).flatMap(p => [p.audio, ...agList(p)])].filter(Boolean).map(a => a.id))];
// murid/{sid}.tunda = id setoran yang rekaman perbaikannya belum dikirim. Aturan database menolak setoran baru
// selama setoran itu masih berstatus menunggu/ulang. Diatur otomatis oleh sinkronTunda() di aplikasi guru.
const tglDari = t => { const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

// ---------- Teks Al-Qur'an, halaman & surah ----------
let Q = null, CUM = null; // CUM[s] = jumlah ayat sebelum surah s
let quranP = null;
// quran.json memakai pengodean huruf KFGQPC: U+0657/U+065E/U+0656 adalah tanwin fath/dhamm/kasr "terbuka"
// (idgham/ikhfa). Untuk tampilan diubah ke kode Unicode baku (U+08F0..08F2); untuk teks WhatsApp/Excel
// ke tanwin biasa agar terbaca di semua HP.
const AR_BAKU = { '\u0657': '\u08F0', '\u065E': '\u08F1', '\u0656': '\u08F2' };
const AR_POLOS = { '\u0657': '\u064B', '\u065E': '\u064C', '\u0656': '\u064D', '\u08F0': '\u064B', '\u08F1': '\u064C', '\u08F2': '\u064D' };
const arBaku = t => String(t || '').replace(/[\u0656\u0657\u065E]/g, c => AR_BAKU[c]);
const arPolos = t => String(t || '').replace(/[\u0656\u0657\u065E\u08F0-\u08F2]/g, c => AR_POLOS[c]);
function quran() {
  if (Q) return Promise.resolve(Q);
  return quranP ||= fetch('quran.json').then(r => { if (!r.ok) throw new Error('Teks Al-Qur\'an tidak bisa dimuat'); return r.json(); }).then(q => {
    q.forEach(su => su.verses.forEach(v => { v.text = arBaku(v.text); }));
    CUM = [0, 0];
    for (let s = 1; s <= 114; s++) CUM[s + 1] = CUM[s] + q[s - 1].total_verses;
    return Q = q;
  }).catch(e => { quranP = null; throw e; });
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
function rapikan(o) {
  o.h1 = Math.min(Math.max(1, Math.floor(+o.h1) || 1), JUMLAH_HAL);
  o.h2 = Math.min(Math.max(o.h1, Math.floor(+o.h2) || o.h1), JUMLAH_HAL, o.h1 + MAKS_HAL - 1);
  o.surah = Math.min(Math.max(1, Math.floor(+o.surah) || 1), 114);
  const n = Q ? Q[o.surah - 1].total_verses : 286;
  o.dari = Math.min(Math.max(1, Math.floor(+o.dari) || 1), n);
  o.sampai = Math.min(Math.max(o.dari, Math.floor(+o.sampai) || o.dari), n);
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

// Kunci pencarian kutipan: buang harakat & tanda, samakan bentuk alif/hamzah/ya
function nkey(s, longgar) {
  s = s.replace(/[آأإٱٲٳ]/g, 'ا').replace(/ؤ/g, 'و')
    .replace(/[ئىیے]/g, 'ي').replace(/[ةہ]/g, 'ه').replace(/ک/g, 'ك')
    .replace(/[^ء-غف-ي]/g, '');
  return s.replace(longgar ? /[اءوي]/g : /[اء]/g, '');
}
let IDX = null, W = null;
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
  clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', Math.max(3000, m.length * 55));
}
// ---------- Video panduan (link YouTube, diatur guru di ⚙️ Atur) ----------
const VIDEO_JUDUL = ['Pasang aplikasi & masuk sebagai murid', 'Mengirim setoran bacaan', 'Hasil penilaian & rekaman perbaikan', 'Simak kelas & rekap kesalahan'];
const VIDEO_KEY = 'tahsin-video';
let VIDEO = (() => { try { return JSON.parse(localStorage.getItem(VIDEO_KEY)) || []; } catch (e) { return []; } })();
const urlAman = u => /^https:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(u || '');
async function muatVideo() {
  try {
    const d = await fb.db.collection('config').doc('publik').get();
    VIDEO = ((d.exists && d.data().video) || []).filter(v => urlAman(v.url));
    localStorage.setItem(VIDEO_KEY, JSON.stringify(VIDEO));
  } catch (e) { }
  return VIDEO;
}
const tombolVideo = (id, cls = 'o') => VIDEO.length ? `<button class="${cls} w100" id="${id}" style="margin-top:10px">📺 Video panduan</button>` : '';
function sheetVideo() {
  sheet(`<h2>📺 Video panduan</h2><div class="mu">Tonton berurutan agar mudah dipahami. Video terbuka di YouTube.</div>
    <div style="margin-top:8px">${VIDEO.map((v, i) => `<a class="row" href="${esc(v.url)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">
      <div class="f0" style="font-size:26px">▶️</div><div class="g"><b>${i + 1}. ${esc(v.judul || 'Video ' + (i + 1))}</b><div class="mu">YouTube</div></div></a>`).join('')}</div>
    <button class="o w100" id="vTutup" style="margin-top:10px">Tutup</button>`);
  $('#vTutup').onclick = tutupSheet;
}
function sheet(html) { $('#sheetIn').innerHTML = html; $('#sheet').style.display = 'flex'; $('#sheetIn').scrollTop = 0; }
function tutupSheet() { $('#sheet').style.display = 'none'; $('#sheetIn').innerHTML = ''; }
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') tutupSheet(); });
function say(html) { $('#nav').style.display = 'none'; $('#app').innerHTML = `<div class="c">${html}</div>`; }
const chipsFrasa = (list, attr) => list.map(f => `<button type="button" ${attr}="${esc(f)}">${esc(f)}</button>`).join('');
function tambahTeks(el, f) {
  const v = el.value.trim();
  el.value = v ? v.replace(/[.;,]$/, '') + (/[.!?]$/.test(f) ? '. ' : '; ') + f : f;
  el.dispatchEvent(new Event('input'));
}
function optMurid(sel, kosong) {
  const list = [...MURID].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  return (kosong ? `<option value="">${kosong}</option>` : '') +
    list.map(s => `<option value="${s.id}"${s.id === sel ? ' selected' : ''}>${esc(s.nama)}${s.kelompok ? ' – ' + esc(s.kelompok) : ''}</option>`).join('');
}
function errTeks(e) {
  const c = e && e.code || '';
  if (c.includes('permission-denied')) return 'Tidak diizinkan (periksa kode kelas / akun).';
  if (c.includes('unavailable') || c.includes('network')) return 'Tidak ada internet. Coba lagi.';
  return (e && e.message) || String(e);
}

let TABS = [], tab = null;
function pasangNav(list) {
  TABS = list;
  $('#navIn').innerHTML = list.map(t => `<button data-tab="${t.id}"><b>${t.i}</b>${t.n}<span class="nb" data-nb="${t.id}"></span></button>`).join('');
  $('#nav').style.display = '';
  document.querySelectorAll('#navIn button').forEach(b => b.onclick = () => keTab(b.dataset.tab));
}
function keTab(t) {
  tab = t;
  document.querySelectorAll('#navIn button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  if (t !== 'nilai') bersihkanPilihan();
  TABS.find(x => x.id === t).f();
  window.scrollTo(0, 0);
}
function segarkan() { // data dari server berubah: gambar ulang tab daftar (bukan formulir)
  const nb = $('[data-nb="masuk"]'); if (nb) { const n = SETORAN.filter(r => !sudahDinilai(r) || r.pStatus === 'masuk').length; nb.textContent = n ? ` (${n})` : ''; }
  if (tab === 'kirim' && kunciKirim() !== kunciTerakhir) viewKirim();
  else if ($('#kNama') && ROLE === 'murid') $('#kNama').value = (student(ME.sid) || {}).nama || '';
  if (['masuk', 'murid', 'riwayat', 'saya'].includes(tab)) TABS.find(x => x.id === tab).f(true);
  if (tab === 'nilai') renderScore();
}

// ---------- Audio: simpan di Firestore dalam potongan ----------
const POTONG = 700000, MAKS_AUDIO = 15 * 1048576, MAKS_REKAM = 15 * 60;
async function unggahAudio(blob, sid, onProg) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (bytes.length > MAKS_AUDIO) throw new Error(`Audio terlalu besar (${fmtMB(bytes.length)}). Maksimal ${fmtMB(MAKS_AUDIO)}.`);
  const n = Math.max(1, Math.ceil(bytes.length / POTONG));
  const ref = fb.db.collection('audio').doc();
  const meta = { sid, uid: ME.uid, type: blob.type || 'audio/mp4', size: bytes.length, n, dur: blob._dur || 0, dibuat: Date.now() };
  await ref.set(meta);
  for (let i = 0; i < n; i++) {
    await ref.collection('potong').doc(String(i)).set({ d: firebase.firestore.Blob.fromUint8Array(bytes.slice(i * POTONG, (i + 1) * POTONG)) });
    onProg && onProg((i + 1) / n);
  }
  return { id: ref.id, type: meta.type, size: meta.size, n, dur: meta.dur };
}
const AUDIO_CACHE = new Map();
async function muatAudio(m) {
  if (AUDIO_CACHE.has(m.id)) return AUDIO_CACHE.get(m.id);
  const ref = fb.db.collection('audio').doc(m.id);
  const parts = await Promise.all(Array.from({ length: m.n }, (_, i) => ref.collection('potong').doc(String(i)).get()));
  if (parts.some(p => !p.exists)) throw new Error('Audio belum lengkap terunggah');
  const asli = new Blob(parts.map(p => p.data().d.toUint8Array()), { type: m.type });
  // Ubah ke WAV agar durasi tepat dan tidak melompat saat diputar/digeser (terutama di iPhone);
  // bila gagal, pakai file aslinya.
  let wav = null;
  try { wav = await keWav(asli); } catch (e) { }
  const url = URL.createObjectURL(wav || asli);
  AUDIO_CACHE.set(m.id, url);
  return url;
}
async function keWav(blob) {
  const AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!AC || !OAC || blob.size > 16e6) return null;
  const data = await blob.arrayBuffer();
  const ac = new AC();
  let buf;
  try { buf = await new Promise((res, rej) => { const p = ac.decodeAudioData(data, res, rej); if (p && p.then) p.then(res, rej); }); }
  finally { try { ac.close(); } catch (e) { } }
  if (!buf || !buf.duration || buf.duration > 20 * 60) return null;
  // satu saluran (mono), 24 kHz: cukup jernih untuk suara bacaan, ukuran tetap wajar
  const sr = 24000, len = Math.ceil(buf.duration * sr);
  let pcm;
  try {
    const oac = new OAC(1, len, sr), src = oac.createBufferSource();
    src.buffer = buf; src.connect(oac.destination); src.start(0);
    pcm = (await new Promise((res, rej) => { const p = oac.startRendering(); if (p && p.then) p.then(res, rej); else oac.oncomplete = e => res(e.renderedBuffer); })).getChannelData(0);
  } catch (e) { return null; }
  const out = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const tulis = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  tulis(0, 'RIFF'); out.setUint32(4, 36 + pcm.length * 2, true); tulis(8, 'WAVE'); tulis(12, 'fmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true); out.setUint32(24, sr, true);
  out.setUint32(28, sr * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); tulis(36, 'data'); out.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) { const v = Math.max(-1, Math.min(1, pcm[i])); out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
  return new Blob([out], { type: 'audio/wav' });
}
async function hapusAudio(id) {
  if (!id) return;
  const ref = fb.db.collection('audio').doc(id);
  try {
    const m = await ref.get();
    const n = m.exists ? m.data().n || 0 : 0;
    for (let i = 0; i < n; i++) await ref.collection('potong').doc(String(i)).delete();
    await ref.delete();
  } catch (e) { console.warn('hapus audio', e); }
}
// Pemutar audio yang tersimpan
function pemutarHtml(m, judul) {
  if (!m) return '';
  return `<div class="aud" data-aid="${esc(m.id)}" data-n="${m.n}" data-type="${esc(m.type)}"><div class="t">${esc(judul)}${m.dur ? ` · ${fmtDur(m.dur)}` : ''}</div><div class="mu isi">Memuat audio…</div></div>`;
}
function isiPemutar(root) {
  (root || document).querySelectorAll('.aud[data-aid]:not([data-ok])').forEach(el => {
    el.dataset.ok = 1;
    const m = { id: el.dataset.aid, n: +el.dataset.n, type: el.dataset.type };
    muatAudio(m).then(url => {
      const isi = el.querySelector('.isi');
      isi.className = 'isi';
      isi.innerHTML = `<audio controls preload="metadata" src="${url}"></audio><div class="ab"><button class="o sm" data-mundur title="Mundur 3 detik">⏪ 3 dtk</button><button class="o sm" data-maju title="Maju 3 detik">3 dtk ⏩</button><button class="o sm" data-r>Kecepatan 1×</button></div>`;
      const a = isi.querySelector('audio');
      a.onerror = () => { isi.insertAdjacentHTML('beforeend', '<div class="mu">Format audio ini tidak bisa diputar di HP ini. Coba buka di HP/browser lain.</div>'); };
      const geser = d => { const t = a.currentTime + d, dur = isFinite(a.duration) ? a.duration : Infinity; a.currentTime = Math.max(0, Math.min(dur, t)); };
      isi.querySelector('[data-mundur]').onclick = () => geser(-3);
      isi.querySelector('[data-maju]').onclick = () => geser(3);
      isi.querySelector('[data-r]').onclick = e => { const r = [1, 0.75, 0.5, 1.25]; a.playbackRate = r[(r.indexOf(a.playbackRate) + 1) % r.length]; e.target.textContent = `Kecepatan ${a.playbackRate}×`; };
    }).catch(e => { el.querySelector('.isi').textContent = 'Audio tidak bisa dimuat: ' + errTeks(e); delete el.dataset.ok; });
  });
}
// Penjelasan bila mikrofon tidak bisa dipakai, sesuai jenis HP
function bantuanMikrofon(e) {
  const n = (e && e.name) || '', ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const sibuk = n === 'NotReadableError' || n === 'AbortError' || n === 'TrackStartError';
  const tidakAda = n === 'NotFoundError' || n === 'DevicesNotFoundError';
  const langkah = ios ? `<ol style="padding-left:20px;line-height:1.6;margin:6px 0">
      <li>Pastikan tidak sedang telepon / video call (WhatsApp, Zoom, dll.), lalu coba lagi.</li>
      <li>Buka <b>Pengaturan</b> iPhone → <b>Safari</b> → gulir ke <b>Mikrofon</b> → pilih <b>Tanya</b> atau <b>Izinkan</b>.</li>
      <li>Bila memakai Safari: ketuk ikon <b>aA</b> di kolom alamat → <b>Pengaturan Situs Web</b> → <b>Mikrofon</b> → <b>Izinkan</b>.</li>
      <li>Tutup aplikasi sepenuhnya (geser ke atas dari daftar aplikasi), buka lagi, lalu ketuk <b>Rekam suara</b> dan pilih <b>Izinkan</b>.</li></ol>`
    : `<ol style="padding-left:20px;line-height:1.6;margin:6px 0">
      <li>Pastikan tidak sedang telepon / video call, lalu coba lagi.</li>
      <li>Di Chrome: ketuk ikon gembok/⚙️ di kiri alamat situs → <b>Izin</b> → <b>Mikrofon</b> → <b>Izinkan</b>.</li>
      <li>Bila aplikasi dipasang di layar utama: tekan lama ikonnya → <b>Info aplikasi</b> → <b>Izin</b> → <b>Mikrofon</b> → <b>Izinkan</b>.</li></ol>`;
  sheet(`<h2>🎙️ Mikrofon tidak bisa dipakai</h2>
    <div>${tidakAda ? 'HP/perangkat ini tidak menemukan mikrofon.' : sibuk ? 'Mikrofon sedang dipakai aplikasi lain (misalnya telepon atau video call).' : 'Aplikasi belum diberi izin memakai mikrofon, atau mikrofon sedang dipakai aplikasi lain.'}</div>
    ${tidakAda ? '' : langkah}
    <div class="mu">Sebagai gantinya, Anda juga bisa merekam dengan aplikasi lain (misalnya voice note WhatsApp), lalu memakai <b>📂 Pilih file suara</b>.</div>
    <button class="w100" id="mikOk" style="margin-top:12px">Mengerti</button>`);
  $('#mikOk').onclick = tutupSheet;
}
// Perekam: rekam langsung (voice note) atau pilih file suara
function pasangPerekam(el, { blob, onBlob, label }) {
  let rec = null, stream = null, mulai = 0, jam = null, url = null;
  const bisaRekam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const gambar = () => {
    if (url) { URL.revokeObjectURL(url); url = null; }
    if (blob) {
      url = URL.createObjectURL(blob);
      el.innerHTML = `<div class="aud"><div class="t">${esc(label)} · ${blob._dur ? fmtDur(blob._dur) + ' · ' : ''}${fmtMB(blob.size)}</div><audio controls src="${url}"></audio>
        <div class="ab"><button class="o sm" data-x>🗑️ Hapus / rekam ulang</button></div></div>`;
      el.querySelector('[data-x]').onclick = () => { if (!confirm('Hapus audio ini?')) return; blob = null; onBlob(null); gambar(); };
      return;
    }
    el.innerHTML = `<div class="r">${bisaRekam ? '<button data-rec>🎙️ Rekam suara</button>' : ''}
      <label class="filebtn">📂 Pilih file suara<input type="file" accept="audio/*,.opus,.ogg,.oga,.m4a,.mp3,.aac,.amr,.wav,.webm" style="display:none"></label></div>
      <div class="mu" style="margin-top:4px">Voice note WhatsApp: simpan dulu ke HP (iPhone: Teruskan → Bagikan → Simpan ke File), lalu <b>Pilih file suara</b>.</div>`;
    el.querySelector('input').onchange = e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      if (f.size > MAKS_AUDIO) { toast(`File terlalu besar (${fmtMB(f.size)}). Maksimal ${fmtMB(MAKS_AUDIO)}.`); return; }
      blob = f; ukurDurasi(f).then(d => { f._dur = d; onBlob(f); gambar(); });
    };
    if (bisaRekam) el.querySelector('[data-rec]').onclick = mulaiRekam;
  };
  const mulaiRekam = async () => {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { bantuanMikrofon(e); return; }
    const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
    const parts = [];
    try { rec = new MediaRecorder(stream, Object.assign({ audioBitsPerSecond: 48000 }, mime ? { mimeType: mime } : {})); }
    catch (e) { rec = new MediaRecorder(stream); }
    rec.ondataavailable = ev => ev.data && ev.data.size && parts.push(ev.data);
    // Durasi hanya dihitung saat merekam (bagian yang dijeda tidak dihitung)
    let akum = 0;
    const durasi = () => (akum + (mulai ? Date.now() - mulai : 0)) / 1000;
    rec.onstop = () => {
      clearInterval(jam); stream.getTracks().forEach(t => t.stop());
      const b = new Blob(parts, { type: (rec.mimeType || mime || 'audio/mp4').split(';')[0] });
      b._dur = durasi();
      blob = b; onBlob(b); gambar();
    };
    rec.start(1000); mulai = Date.now();
    const bisaJeda = typeof rec.pause === 'function';
    el.innerHTML = `<div class="aud"><div class="r" style="align-items:center"><div><span class="recdot"></span><b class="tm" data-t>0:00</b> <span class="mu" data-st>merekam…</span></div>
      ${bisaJeda ? '<button class="o f0" data-jeda>⏸ Jeda</button>' : ''}<button class="d f0" data-stop>■ Selesai</button></div></div>`;
    el.querySelector('[data-stop]').onclick = () => rec.state !== 'inactive' && rec.stop();
    if (bisaJeda) el.querySelector('[data-jeda]').onclick = e => {
      const dot = el.querySelector('.recdot'), st = el.querySelector('[data-st]');
      try {
        if (rec.state === 'recording') {
          rec.pause(); akum += Date.now() - mulai; mulai = 0;
          e.target.textContent = '▶ Lanjut'; dot.classList.add('p'); st.textContent = 'dijeda';
        } else if (rec.state === 'paused') {
          rec.resume(); mulai = Date.now();
          e.target.textContent = '⏸ Jeda'; dot.classList.remove('p'); st.textContent = 'merekam…';
        }
      } catch (err) { toast('Jeda tidak didukung di HP ini'); }
    };
    jam = setInterval(() => {
      const d = durasi();
      const t = el.querySelector('[data-t]'); if (t) t.textContent = fmtDur(d);
      if (d >= MAKS_REKAM && rec.state !== 'inactive') { rec.stop(); toast('Rekaman maksimal 15 menit'); }
    }, 500);
  };
  gambar();
  return { sedangRekam: () => rec && (rec.state === 'recording' || rec.state === 'paused') };
}
function ukurDurasi(blob) {
  return new Promise(res => {
    const a = document.createElement('audio'), u = URL.createObjectURL(blob);
    let selesai = false;
    const done = d => { if (selesai) return; selesai = true; URL.revokeObjectURL(u); res(isFinite(d) ? d : 0); };
    a.preload = 'metadata'; a.onloadedmetadata = () => done(a.duration); a.onerror = () => done(0);
    setTimeout(() => done(0), 4000); a.src = u;
  });
}

// ---------- Pilihan bacaan (halaman / surah & ayat) ----------
function pasangBacaan(el, o, onChange) {
  el.innerHTML = `
  <div class="seg bMode"><button data-m="hal">Per halaman</button><button data-m="surah">Per surah & ayat</button></div>
  <div class="bHal">
    <div class="r">
      <div><label>Dari halaman</label><input type="number" inputmode="numeric" min="1" max="${JUMLAH_HAL}" class="bH1"></div>
      <div><label>Sampai halaman</label><input type="number" inputmode="numeric" min="1" max="${JUMLAH_HAL}" class="bH2"></div>
    </div>
    <div class="r" style="margin-top:6px"><button class="o sm bPrev">‹ Halaman sebelumnya</button><button class="o sm bNext">Halaman berikutnya ›</button></div>
  </div>
  <div class="bSurah">
    <label>Surah</label><select class="bS"><option>Memuat…</option></select>
    <div class="r">
      <div><label>Dari ayat</label><input type="number" inputmode="numeric" min="1" class="bA1"></div>
      <div><label>Sampai ayat</label><input type="number" inputmode="numeric" min="1" class="bA2"></div>
      <div class="f0"><button class="o bAll">Satu surah</button></div>
    </div>
  </div>
  <div class="mu bInfo" style="margin-top:8px"></div>`;
  const q = s => el.querySelector(s);
  const sync = () => {
    rapikan(o);
    q('.bH1').value = o.h1; q('.bH2').value = o.h2; q('.bA1').value = o.dari; q('.bA2').value = o.sampai;
    el.querySelectorAll('.bMode button').forEach(b => b.classList.toggle('on', b.dataset.m === o.mode));
    q('.bHal').style.display = o.mode === 'hal' ? '' : 'none';
    q('.bSurah').style.display = o.mode === 'hal' ? 'none' : '';
    if (Q) {
      q('.bS').value = o.surah;
      q('.bA2').max = q('.bA1').max = Q[o.surah - 1].total_verses;
      q('.bInfo').innerHTML = o.mode === 'hal'
        ? `Halaman ${rentang(o.h1, o.h2)} berisi: <b>${segmen(o).map(x => `${esc(surahNama(x.s))} ${rentang(x.a1, x.a2)}`).join('</b> · <b>')}</b>`
        : `Halaman mushaf: ${rentang(halamanAyat(o.surah, o.dari), halamanAyat(o.surah, o.sampai))}`;
    }
  };
  const ubah = () => { rapikan(o); sync(); onChange(); };
  const angka = (s, d) => Math.floor(+q(s).value) || d;
  el.querySelectorAll('.bMode button').forEach(b => b.onclick = () => {
    if (o.mode === b.dataset.m || !Q) return;
    if (b.dataset.m === 'hal') { o.h1 = halamanAyat(o.surah, o.dari); o.h2 = halamanAyat(o.surah, o.sampai); }
    else { const sg = segmen(o)[0]; o.surah = sg.s; o.dari = sg.a1; o.sampai = sg.a2; }
    o.mode = b.dataset.m; ubah();
  });
  q('.bH1').onchange = () => { const v = angka('.bH1', 1), n = o.h2 - o.h1; if (v === o.h1) return sync(); o.h1 = v; o.h2 = v + n; ubah(); };
  q('.bH2').onchange = () => { const v = angka('.bH2', o.h1); if (v === o.h2) return sync(); o.h2 = v; ubah(); };
  q('.bPrev').onclick = () => { const n = o.h2 - o.h1 + 1; if (o.h1 <= 1) return; o.h1 = Math.max(1, o.h1 - n); o.h2 = o.h1 + n - 1; ubah(); };
  q('.bNext').onclick = () => { const n = o.h2 - o.h1 + 1; if (o.h2 >= JUMLAH_HAL) return; o.h2 = Math.min(JUMLAH_HAL, o.h2 + n); o.h1 = o.h2 - n + 1; ubah(); };
  q('.bS').onchange = () => { const s = +q('.bS').value, n = Q[s - 1].total_verses; o.surah = s; o.dari = 1; o.sampai = n <= 20 ? n : 10; ubah(); };
  q('.bA1').onchange = () => { const v = angka('.bA1', 1); if (v === o.dari) return sync(); o.dari = v; if (o.sampai < v) o.sampai = v; ubah(); };
  q('.bA2').onchange = () => { const v = angka('.bA2', o.dari); if (v === o.sampai) return sync(); o.sampai = v; ubah(); };
  q('.bAll').onclick = () => { if (!Q) return; o.dari = 1; o.sampai = Q[o.surah - 1].total_verses; ubah(); };
  sync();
  quran().then(() => {
    q('.bS').innerHTML = Q.map(s => `<option value="${s.id}">${s.id}. ${esc(s.transliteration)} (${s.total_verses} ayat)</option>`).join('');
    sync();
  }).catch(() => {});
  return { sync };
}

// ---------- Teks mushaf dengan tanda kesalahan ----------
function petaDari(errs) {
  const m = new Map();
  (errs || []).forEach(e => (e.ws || []).forEach(k => { const x = m.get(k) || { n: 0, j: false, list: [] }; x.n++; x.j = x.j || e.bobot === 'j'; x.list.push(e); m.set(k, x); }));
  return m;
}
function mushafHtml(r, errs, selSet) {
  const pk = petaDari(errs);
  let h = '';
  for (const sg of segmen(r)) {
    const su = Q[sg.s - 1];
    if (sg.a1 === 1) {
      h += `<span class="sh">سُورَةُ ${su.name}<small>${sg.s}. ${esc(su.transliteration)} · ${su.total_verses} ayat</small></span>`;
      if (sg.s !== 1 && sg.s !== 9) h += '<span class="bsm">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span>';
    }
    for (let a = sg.a1; a <= sg.a2; a++) {
      su.verses[a - 1].text.split(' ').forEach((w, i) => {
        const k = sg.s + ':' + a + ':' + i, x = pk.get(k);
        h += `<span class="w${x ? ' err' + (x.j ? '' : ' kh') : ''}${selSet && selSet.has(k) ? ' sel' : ''}" data-k="${k}">${w}${x && x.n > 1 ? `<span class="n">${x.n}</span>` : ''}</span> `;
      });
      h += `<span class="an">﴿${arNum(a)}﴾</span> `;
    }
  }
  return h;
}
function urutKesalahan(errs) {
  const pos = e => { if (!e.ws || !e.ws.length) return 9e9; const [s, a, w] = parseK(e.ws[0]); return s * 1e6 + a * 1e3 + w; };
  return [...(errs || [])].sort((a, b) => pos(a) - pos(b));
}
function daftarKesalahanHtml(errs) {
  if (!errs || !errs.length) return '<div class="empty">Tidak ada kesalahan. MasyaAllah 🌟</div>';
  return urutKesalahan(errs).map((e, i) => `<div class="er" data-e="${e.id}">
    <div class="no">${i + 1}.</div>
    <div class="g">${e.q ? `<div class="q ar">${esc(arBaku(e.q))}</div>` : ''}
      <div style="font-size:14px"><b>${esc(katNama(e.kat))}</b> <span class="tag ${e.bobot}">${e.bobot === 'j' ? 'Jali' : 'Khafi'}</span> <span class="tag">${esc(lokasi(e))}</span></div>
      ${e.catatan ? `<div class="mu">➜ ${esc(e.catatan)}</div>` : ''}
    </div>
    <div class="pt">−${e.poin}</div></div>`).join('');
}

// ---------- Laporan teks (untuk WhatsApp) ----------
function laporan(r) {
  const st = S(), L = [];
  L.push('*HASIL SETORAN TAHSIN*' + (st.kelas ? '\n' + st.kelas : ''));
  L.push('');
  L.push(`Nama: ${namaDari(r)}`);
  L.push(`Hari/tanggal: ${fmtHariTgl(r.tanggal)}`);
  L.push(`Bacaan: ${bacaanLabel(r)}`);
  L.push('');
  const errs = r.errors || [];
  if (errs.length) {
    L.push(`*Catatan kesalahan (${errs.length}):*`);
    let grup;
    urutKesalahan(errs).forEach((e, i) => {
      const s = e.ws.length ? parseK(e.ws[0])[0] : 0;
      if (s !== grup) { grup = s; L.push(s ? `_QS ${surahNama(s)}_` : '_Umum_'); }
      L.push(`${i + 1}. ${e.ws.length ? '[' + ayatSaja(e) + '] ' : ''}${katNama(e.kat)} – ${e.bobot === 'j' ? 'jali' : 'khafi'} −${e.poin}`);
      if (e.q) L.push('    ' + arPolos(e.q));
      if (e.catatan) L.push('    ➜ ' + e.catatan);
    });
    const hit = {};
    errs.forEach(e => hit[e.kat] = (hit[e.kat] || 0) + 1);
    L.push('');
    L.push('*Perlu diperbaiki:* ' + Object.entries(hit).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${katNama(k)} ${n}×`).join(', '));
  } else L.push('Tidak ada kesalahan. MasyaAllah, barakallahu fiik! 🌟');
  L.push('');
  L.push(`*Nilai: ${r.nilai} (${r.huruf})*`);
  if (r.pStatus) {
    L.push('');
    L.push(r.pStatus === 'diterima' ? 'Perbaikan: diterima ✅' : r.pStatus === 'masuk' ? 'Perbaikan: sudah dikirim, sedang disimak.'
      : '*Wajib mengirim rekaman perbaikan* lewat aplikasi sebelum setoran halaman berikutnya.');
  }
  if (r.catatan) { L.push(''); L.push(`Catatan: ${r.catatan}`); }
  if (r.id) { L.push(''); L.push(`🎧 ${r.audioGuru ? 'Dengarkan koreksi suara & lihat' : 'Lihat'} kata yang ditandai: ${BASE_URL}#s=${r.id}`); }
  const ttd = r.penilaiNama || st.guru;
  if (ttd) { L.push(''); L.push(`— ${ttd}`); }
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
function unduh(isi, nama, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type })); a.download = nama;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// Laporan setoran dari murid (sebelum dinilai) untuk grup WhatsApp
function laporanSetoran(r) {
  const st = S(), L = [];
  L.push('*SETORAN TAHSIN*' + (st.kelas ? '\n' + st.kelas : ''));
  L.push('');
  L.push(`Nama: ${namaDari(r)}`);
  L.push(`Hari/tanggal: ${fmtHariTgl(r.tanggal)}`);
  L.push(`Bacaan: ${bacaanLabel(r)}`);
  if (r.audioMurid && r.audioMurid.dur) L.push(`Durasi rekaman: ${fmtDur(r.audioMurid.dur)}`);
  if (r.catatanMurid) L.push(`Pesan: ${r.catatanMurid}`);
  L.push('');
  L.push(`🎧 Rekaman sudah dikirim ke aplikasi. Ustadz/ustadzah: ${BASE_URL}#s=${r.id}`);
  return L.join('\n');
}
function laporanPerbaikan(r) {
  const st = S(), L = [], n = (r.pList || []).length, p = (r.pList || [])[n - 1] || {};
  L.push('*PERBAIKAN SETORAN TAHSIN*' + (st.kelas ? '\n' + st.kelas : ''));
  L.push('');
  L.push(`Nama: ${namaDari(r)}`);
  L.push(`Bacaan: ${bacaanLabel(r)}`);
  L.push(`Perbaikan ke-${n}: ${fmtHariTgl(tglDari(p.t || Date.now()))}`);
  if (r.pStatus === 'masuk') {
    if (p.pesan) L.push(`Pesan: ${p.pesan}`);
    L.push('');
    L.push(`🎧 Rekaman perbaikan sudah dikirim ke aplikasi. Ustadz/ustadzah: ${BASE_URL}#s=${r.id}`);
  } else {
    L.push('');
    L.push(r.pStatus === 'diterima' ? '*Hasil: perbaikan diterima ✅*\nBarakallahu fiik.'
      : '*Hasil: perbaikan perlu diulang 🔁*\nSilakan kirim rekaman perbaikan lagi lewat aplikasi.');
    if (p.catatan) { L.push(''); L.push(`Catatan: ${p.catatan}`); }
    if (p.audioGuru) { L.push(''); L.push(`🎧 Dengarkan koreksi suara: ${BASE_URL}#s=${r.id}`); }
    const ttd = p.penilaiNama || st.guru;
    if (ttd) { L.push(''); L.push(`— ${ttd}`); }
  }
  return L.join('\n');
}
function sheetLaporan(judul, ket, teks) {
  sheet(`<h2>${judul}</h2>
    <div class="mu">${ket}</div>
    <div class="c" style="background:var(--bg);margin-top:8px"><pre class="rep">${esc(teks)}</pre></div>
    ${tombolBagikan()}
    <button class="o w100" id="tTutup" style="margin-top:10px">Tutup</button>`);
  bindBagikan(teks);
  $('#tTutup').onclick = tutupSheet;
}
const sheetTerkirim = r => sheetLaporan('✅ Setoran terkirim', 'Jazakallahu khairan. Ustadz/ustadzah sudah bisa mendengarkan rekaman Anda di aplikasi. Kalau mau, kabarkan juga ke grup WhatsApp:', laporanSetoran(r));
function riwayatPerbaikanHtml(r) {
  return (r.pList || []).map((p, i) => `<div class="c" style="margin:8px 0 0;background:var(--bg)">
    <div class="r" style="align-items:center"><div><b>Perbaikan ke-${i + 1}</b> <span class="mu">${fmtHariTgl(tglDari(p.t))}</span></div>
    <div class="f0">${p.hasil ? `<span class="pill${p.hasil === 'diterima' ? ' ok' : ''}">${p.hasil === 'diterima' ? 'Diterima' : 'Diminta ulang'}</span>` : '<span class="pill">Menunggu disimak</span>'}</div></div>
    ${p.pesan ? `<div class="mu">Pesan murid: ${esc(p.pesan)}</div>` : ''}
    ${pemutarHtml(p.audio, '🎧 Rekaman perbaikan')}
    ${p.catatan ? `<div style="margin-top:6px"><b>Catatan guru:</b> ${esc(p.catatan)}</div>` : ''}
    ${agList(p).map((a, j, all) => pemutarHtml(a, '🎙️ Koreksi suara guru' + (all.length > 1 ? ` ${j + 1}` : ''))).join('')}</div>`).join('');
}
// Guru menyimak rekaman perbaikan terakhir
async function simakPerbaikan(id) {
  const r = SETORAN.find(s => s.id === id);
  if (!r || !(r.pList || []).length) return;
  try { await quran(); } catch (e) { }
  const n = r.pList.length, p = r.pList[n - 1];
  sheet(`<h2>🎧 Simak perbaikan</h2>
    <div class="mu"><b>${esc(namaDari(r))}</b> · ${esc(bacaanLabel(r))} · perbaikan ke-${n}</div>
    ${p.pesan ? `<div class="mu" style="margin-top:4px">Pesan murid: ${esc(p.pesan)}</div>` : ''}
    ${pemutarHtml(p.audio, '🎧 Rekaman perbaikan')}
    <details style="margin-top:8px"><summary>Koreksi sebelumnya (${(r.errors || []).length} kesalahan)</summary>
      ${daftarKesalahanHtml(r.errors)}
      ${(r.errors || []).some(e => e.ws && e.ws.length) ? `<div class="ar mushaf-ro" style="--qs:${Math.max(20, fontQ() - 4)}px">${mushafHtml(r, r.errors)}</div>` : ''}
      ${r.catatan ? `<div class="mu" style="margin-top:6px">Catatan sebelumnya: ${esc(r.catatan)}</div>` : ''}</details>
    <label>Catatan untuk murid (opsional)</label>
    <div class="chips" style="margin-bottom:6px">${chipsFrasa(['Alhamdulillah, perbaikan sudah baik.', 'Masih ada yang perlu diperbaiki.', 'Dengarkan lagi koreksi suara dari guru.'], 'data-pc')}</div>
    <textarea id="pCat" placeholder="misal: mad sudah benar, makhraj ع masih perlu latihan"></textarea>
    <label>🎙️ Koreksi suara (opsional, boleh lebih dari satu rekaman)</label><div id="pKlip"></div><div id="pRekG"></div>
    <div class="r" style="margin-top:12px"><button class="d" id="pUlang">🔁 Minta ulang</button><button id="pTerima">✅ Terima</button></div>
    <button class="o w100" id="pTutup" style="margin-top:8px">Tutup</button>`);
  isiPemutar($('#sheetIn'));
  const klip = [];
  let perekam;
  const gambarKlip = () => {
    const el = $('#pKlip'); if (!el) return;
    el.innerHTML = klip.map((b, i) => `<div class="aud" style="margin-bottom:8px"><div class="t">🎙️ Koreksi suara ${i + 1} · ${b._dur ? fmtDur(b._dur) + ' · ' : ''}${fmtMB(b.size)}</div>
      <audio controls src="${b._url}"></audio><div class="ab"><button class="o sm" data-kx="${i}">🗑️ Hapus</button></div></div>`).join('');
    el.querySelectorAll('[data-kx]').forEach(x => x.onclick = () => { if (!confirm('Hapus rekaman ini?')) return; const [b] = klip.splice(+x.dataset.kx, 1); URL.revokeObjectURL(b._url); gambarKlip(); pasangBaru(); });
  };
  // Setiap rekaman yang selesai masuk ke daftar, lalu perekam disiapkan lagi untuk rekaman berikutnya
  const pasangBaru = () => {
    perekam = pasangPerekam($('#pRekG'), { blob: null, label: 'Koreksi suara', onBlob: b => {
      if (!b) return;
      b._url = URL.createObjectURL(b); klip.push(b);
      setTimeout(() => { gambarKlip(); pasangBaru(); if (klip.length === 1) toast('Rekaman tersimpan. Bisa menambah rekaman lagi bila perlu.'); }, 0);
    } });
    if (klip.length) $('#pRekG').insertAdjacentHTML('afterbegin', '<div class="mu" style="margin-bottom:6px">➕ Tambah rekaman koreksi lagi:</div>');
  };
  pasangBaru();
  document.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => tambahTeks($('#pCat'), b.dataset.pc));
  $('#pTutup').onclick = tutupSheet;
  const putuskan = async hasil => {
    if (perekam.sedangRekam()) { toast('Selesaikan rekaman dulu (tombol ■ Selesai)'); return; }
    const btn = hasil === 'diterima' ? $('#pTerima') : $('#pUlang');
    $('#pTerima').disabled = $('#pUlang').disabled = true;
    try {
      const ags = [];
      for (let k = 0; k < klip.length; k++) ags.push(await unggahAudio(klip[k], r.sid, x => btn.textContent = `Mengunggah${klip.length > 1 ? ` ${k + 1}/${klip.length}` : ''} ${Math.round(x * 100)}%`));
      const pList = r.pList.map((x, i) => i === n - 1 ? Object.assign({}, x, { hasil, catatan: $('#pCat').value.trim(), audioGuru: ags[0] || null, audioGuruList: ags, tSimak: Date.now(), penilai: ME.email, penilaiNama: namaSaya() }) : x);
      const pStatus = hasil === 'diterima' ? 'diterima' : 'ulang';
      await fb.db.collection('setoran').doc(id).update({ pStatus, pList });
      sheetLaporan(hasil === 'diterima' ? '✅ Perbaikan diterima' : '🔁 Perbaikan diminta ulang',
        hasil === 'diterima' ? 'Murid sudah bisa melihat hasilnya di aplikasi. Kabarkan ke grup WhatsApp:' : 'Murid akan diminta mengirim rekaman perbaikan lagi. Kabarkan ke grup WhatsApp:',
        laporanPerbaikan(Object.assign({}, r, { pStatus, pList })));
    } catch (e) {
      toast('Gagal menyimpan: ' + errTeks(e));
      $('#pTerima').disabled = $('#pUlang').disabled = false; $('#pTerima').textContent = '✅ Terima'; $('#pUlang').textContent = '🔁 Minta ulang';
    }
  };
  $('#pUlang').onclick = () => putuskan('ulang');
  $('#pTerima').onclick = () => putuskan('diterima');
}

// ---------- Rekap kesalahan ----------
const PERIODE = [['', 'Semua waktu'], ['7', '7 hari terakhir'], ['30', '30 hari terakhir'], ['90', '3 bulan terakhir'], ['365', '1 tahun terakhir']];
const dalamPeriode = (s, hari) => !hari || s.tanggal >= tglDari(Date.now() - (+hari - 1) * 864e5);
function rekapHtml(list, opsi = {}) {
  if (!list.length) return '<div class="empty">Belum ada penilaian pada pilihan ini.</div>';
  const errs = list.flatMap(s => (s.errors || []).map(e => Object.assign({ s }, e)));
  const per = {};
  errs.forEach(e => (per[e.kat] = per[e.kat] || []).push(e));
  const idx = k => KATEGORI.findIndex(x => x.id === k);
  const urut = Object.entries(per).sort((a, b) => b[1].length - a[1].length || idx(a[0]) - idx(b[0]));
  const max = urut.length ? urut[0][1].length : 1, j = errs.filter(e => e.bobot === 'j').length;
  const hitKata = {};
  errs.forEach(e => { if (!e.ws || !e.ws.length) return; const k = e.ws.join(','); (hitKata[k] = hitKata[k] || { q: e.q || e.ws.map(kata).join(' '), lok: lokasi(e), n: 0 }).n++; });
  const topKata = Object.values(hitKata).filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 10);
  const nol = KATEGORI.filter(k => !per[k.id]).map(k => k.n);
  return `<div class="stats"><div><b>${list.length}</b><span>setoran dinilai</span></div><div><b>${errs.length}</b><span>kesalahan</span></div><div><b>${(errs.length / list.length).toFixed(1)}</b><span>rata-rata per setoran</span></div></div>
    <div class="mu" style="margin:6px 0 10px">Jali (berat): <b>${j}</b> · Khafi (ringan): <b>${errs.length - j}</b></div>
    ${urut.length ? `<div class="mu" style="margin-bottom:4px">Urutan dari yang paling sering. Ketuk untuk melihat rinciannya.</div>` + urut.map(([k, arr], i) => `<details class="rk"><summary>
        <div class="rk-h"><span><b>${i + 1}.</b> ${esc(katNama(k))}</span><span class="rk-c">${arr.length}× · ${Math.round(arr.length * 100 / errs.length)}%</span></div>
        <div class="rk-bar"><i style="width:${Math.max(3, arr.length * 100 / max)}%"></i></div></summary>
        ${[...arr].sort((a, b) => (b.s.tanggal + b.s.dibuat).localeCompare(a.s.tanggal + a.s.dibuat)).slice(0, 50).map(e => `<div class="rk-i" data-s="${e.s.id}">
          <div class="mu">${opsi.nama ? `<b style="color:var(--tx)">${esc(namaDari(e.s))}</b> · ` : ''}${fmtTgl(e.s.tanggal)} · ${esc(lokasi(e))} · ${e.bobot === 'j' ? 'jali' : 'khafi'}</div>
          ${e.q ? `<div class="ar" style="font-size:22px">${esc(arBaku(e.q))}</div>` : ''}${e.catatan ? `<div class="mu">➜ ${esc(e.catatan)}</div>` : ''}</div>`).join('')}
        ${arr.length > 50 ? '<div class="mu">… dan lainnya</div>' : ''}</details>`).join('') : '<div class="empty">Tidak ada kesalahan tercatat. MasyaAllah 🌟</div>'}
    ${nol.length && urut.length ? `<div class="mu" style="margin-top:8px">Belum pernah salah: ${nol.map(esc).join(', ')}.</div>` : ''}
    ${topKata.length ? `<h2 style="margin-top:14px">Kata yang paling sering salah</h2>${topKata.map(x => `<div class="row"><div class="g"><div class="ar" style="font-size:22px">${esc(arBaku(x.q))}</div><div class="mu">${esc(x.lok)}</div></div><b>${x.n}×</b></div>`).join('')}` : ''}`;
}
function bindRekap(root) { root.querySelectorAll('.rk-i[data-s]').forEach(x => x.onclick = () => lihatSetoran(x.dataset.s)); }
function unduhRekapCsv(ss) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const per = {};
  ss.forEach(s => { const p = per[s.sid] = per[s.sid] || { nama: namaDari(s), n: 0, total: 0, j: 0, kat: {} }; p.n++; (s.errors || []).forEach(e => { p.total++; if (e.bobot === 'j') p.j++; p.kat[e.kat] = (p.kat[e.kat] || 0) + 1; }); });
  const kol = KAT_SEMUA.filter(k => !k.arsip || Object.values(per).some(p => p.kat[k.id]));
  const rows = [['Nama', 'Setoran dinilai', 'Total kesalahan', 'Jali', 'Khafi', ...kol.map(k => k.n), 'Paling sering']];
  Object.values(per).sort((a, b) => a.nama.localeCompare(b.nama, 'id')).forEach(p => {
    const top = Object.entries(p.kat).sort((a, b) => b[1] - a[1])[0];
    rows.push([p.nama, p.n, p.total, p.j, p.total - p.j, ...kol.map(k => p.kat[k.id] || 0), top ? katNama(top[0]) : '']);
  });
  unduh('\ufeff' + rows.map(r => r.map(q).join(';')).join('\r\n'), `rekap-kesalahan-${today()}.csv`, 'text/csv;charset=utf-8');
}

// ---------- Hasil setoran (dilihat murid & guru) ----------
async function lihatSetoran(id) {
  const r = SETORAN.find(s => s.id === id) || (KELAS || []).find(s => s.id === id);
  if (!r) { toast('Setoran tidak ditemukan'); return; }
  try { await quran(); } catch (e) { toast(errTeks(e)); return; }
  const guru = ROLE === 'guru', dinilai = sudahDinilai(r), milik = guru || r.sid === ME.sid;
  const teks = dinilai ? laporan(r) : '';
  const teksMurid = dinilai ? teks : laporanSetoran(r);
  sheet(`<div class="r" style="align-items:center;margin-bottom:4px"><h2 style="margin:0">${esc(namaDari(r))}</h2>
      <div class="f0" style="display:flex;align-items:center;gap:8px">${dinilai ? `<b style="font-size:24px">${r.nilai}</b><span class="grade">${esc(r.huruf)}</span>` : '<span class="pill">Menunggu dinilai</span>'}</div></div>
    <div class="mu">${fmtHariTgl(r.tanggal)} · ${esc(bacaanLabel(r))}</div>
    ${dinilai && r.penilaiNama ? `<div class="mu">Dinilai oleh ${esc(r.penilaiNama)}</div>` : ''}
    ${r.catatanMurid ? `<div class="mu" style="margin-top:4px">Pesan murid: ${esc(r.catatanMurid)}</div>` : ''}
    ${pemutarHtml(r.audioMurid, '🎧 Bacaan murid')}
    ${dinilai ? `${pemutarHtml(r.audioGuru, '🎙️ Koreksi suara dari guru')}
      ${r.catatan ? `<div class="c" style="margin:10px 0 0;background:var(--sel)"><b>Catatan guru:</b> ${esc(r.catatan)}</div>` : ''}
      <h2 style="margin-top:14px">Koreksi teks (${(r.errors || []).length} kesalahan)</h2>
      <div>${daftarKesalahanHtml(r.errors)}</div>
      ${(r.errors || []).some(e => e.ws && e.ws.length) ? `<details style="margin-top:8px" open><summary>Teks Al-Qur'an dengan kata yang salah ditandai</summary>
        <div class="ar mushaf-ro" style="--qs:${Math.max(20, fontQ() - 4)}px">${mushafHtml(r, r.errors)}</div></details>` : ''}
      ${r.pStatus ? `<h2 style="margin-top:14px">🔁 Rekaman perbaikan ${pillPerbaikan(r)}</h2>${riwayatPerbaikanHtml(r)}
        ${!guru && milik && perluPerbaikan(r) ? `<div class="c" style="margin:8px 0 0;border-color:var(--wn)">
          <b>${r.pStatus === 'ulang' ? 'Silakan kirim rekaman perbaikan lagi' : 'Silakan kirim rekaman perbaikan'}</b>
          <div class="mu">Baca ulang bagian yang dikoreksi dengan memperhatikan koreksi teks & suara dari guru. Setelah rekaman perbaikan terkirim, Anda bisa langsung menyetor halaman berikutnya.</div>
          <div id="pRek" style="margin-top:8px"></div>
          <label>Pesan untuk ustadz/ustadzah (opsional)</label><textarea id="pPesan"></textarea>
          <button class="w100" id="pKirim" style="margin-top:8px">📤 Kirim rekaman perbaikan</button></div>` : ''}
        ${guru && r.pStatus === 'masuk' ? '<button class="w100" id="pSimak" style="margin-top:8px">🎧 Simak perbaikan</button>' : ''}` : ''}
      ${guru ? '<h2 style="margin-top:14px">Laporan untuk WhatsApp</h2><div class="c" style="background:var(--bg)"><pre class="rep">' + esc(teks) + '</pre></div>' + tombolBagikan() : ''}`
    : '<div class="empty">Setoran sudah diterima. Hasil penilaian akan muncul di sini setelah guru menilai.</div>'}
    ${guru || !milik ? '' : `<h2 style="margin-top:14px">Kirim ke grup WhatsApp</h2>
      <details><summary class="mu">Lihat teks yang dikirim</summary><div class="c" style="background:var(--bg)"><pre class="rep">${esc(teksMurid)}</pre></div></details>
      ${tombolBagikan()}`}
    <div class="r" style="margin-top:10px">
      ${guru ? '<button class="d f0" id="sDel">Hapus</button><button class="o" id="sEdit">' + (dinilai ? 'Ubah nilai' : 'Nilai sekarang') + '</button>' : ''}
      ${!guru && !dinilai && r.uid === ME.uid ? '<button class="d f0" id="sDel">Batalkan setoran</button>' : ''}
      <button class="o" id="sTutup">Tutup</button></div>`);
  isiPemutar($('#sheetIn'));
  if (guru && dinilai) bindBagikan(teks);
  if (!guru && milik) bindBagikan(teksMurid);
  if ($('#pSimak')) $('#pSimak').onclick = () => simakPerbaikan(id);
  if ($('#pRek')) {
    let pb = null;
    const perekam = pasangPerekam($('#pRek'), { blob: null, label: 'Rekaman perbaikan', onBlob: b => pb = b });
    $('#pKirim').onclick = async () => {
      if (perekam.sedangRekam()) { toast('Selesaikan rekaman dulu (tombol ■ Selesai)'); return; }
      if (!pb) { toast('Rekam suara atau pilih file suara dulu'); return; }
      const b = $('#pKirim'); b.disabled = true;
      try {
        const au = await unggahAudio(pb, r.sid, x => b.textContent = `Mengunggah suara ${Math.round(x * 100)}%`);
        const pList = [...(r.pList || []), { audio: au, t: Date.now(), pesan: $('#pPesan').value.trim().slice(0, 500) }];
        await fb.db.collection('setoran').doc(id).update({ pStatus: 'masuk', pList });
        sheetLaporan('✅ Rekaman perbaikan terkirim', 'Jazakallahu khairan. Ustadz/ustadzah akan menyimaknya, dan Anda sudah bisa menyetor halaman berikutnya. Kalau mau, kabarkan ke grup WhatsApp:',
          laporanPerbaikan(Object.assign({}, r, { pStatus: 'masuk', pList })));
      } catch (e) { toast('Gagal mengirim: ' + errTeks(e)); b.disabled = false; b.textContent = '📤 Kirim rekaman perbaikan'; }
    };
  }
  $('#sTutup').onclick = tutupSheet;
  if ($('#sEdit')) $('#sEdit').onclick = () => { tutupSheet(); bukaSetoran(id); };
  if ($('#sDel')) $('#sDel').onclick = async () => {
    if (!confirm(guru ? 'Hapus setoran ini beserta audionya?' : 'Batalkan setoran ini?')) return;
    try {
      await fb.db.collection('setoran').doc(id).delete();
      for (const a of guru ? audioIds(r) : [r.audioMurid && r.audioMurid.id]) await hapusAudio(a);
      tutupSheet(); toast(guru ? 'Setoran dihapus' : 'Setoran dibatalkan');
    } catch (e) { toast(errTeks(e)); }
  };
}
function bukaDariLink() {
  const m = location.hash.match(/s=([\w-]+)/);
  if (!m) return;
  const tunggu = (n) => {
    if (SETORAN.find(s => s.id === m[1])) { history.replaceState(null, '', location.pathname); lihatSetoran(m[1]); }
    else if (n < 8) setTimeout(() => tunggu(n + 1), 500);
    else {
      history.replaceState(null, '', location.pathname);
      const tolak = () => toast('Setoran ini belum dinilai. Setoran teman baru bisa disimak setelah dinilai ustadz/ustadzah.');
      fb.db.collection('setoran').doc(m[1]).get().then(d => {
        if (!d.exists || !sudahDinilai(d.data())) return tolak();
        KELAS = KELAS || [];
        if (!KELAS.find(x => x.id === d.id)) KELAS.push(Object.assign({ id: d.id }, d.data()));
        lihatSetoran(d.id);
      }).catch(tolak);
    }
  };
  tunggu(0);
}

// =================================================================
//                              GURU
// =================================================================
let draft = null;
let audioBaru = { murid: null, guru: null };
let sel = new Set();
const DRAFT_KEY = 'tahsin-draft2';
function newDraft(keep) {
  return {
    setoranId: null, sid: keep?.setoranId ? '' : (keep?.sid || ''), tanggal: today(), mode: keep?.mode || 'hal',
    h1: keep?.h1 || 1, h2: keep?.h2 || keep?.h1 || 1, surah: keep?.surah || 1, dari: 1, sampai: 7,
    errors: [], catatan: '', catatanMurid: '', audioMurid: null, audioGuru: null, hapusAudio: [], wajib: null,
  };
}
function muatDraft() {
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (e) { draft = null; }
  if (!draft || typeof draft !== 'object' || !Array.isArray(draft.errors)) draft = newDraft();
  if (!Array.isArray(draft.hapusAudio)) draft.hapusAudio = [];
}
const wajibDraft = () => draft.wajib ?? draft.errors.length > 0;
const saveDraft = () => localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
const draftKotor = () => draft && (draft.errors.length || audioBaru.murid || audioBaru.guru || (draft.catatan || '').trim());
const dalamBacaan = (s, a) => draft && segmen(draft).some(x => x.s === s && a >= x.a1 && a <= x.a2);
window.addEventListener('beforeunload', e => { if (audioBaru.murid || audioBaru.guru || kirimAudio) { e.preventDefault(); e.returnValue = ''; } });

function mulaiGuru(u) {
  ROLE = 'guru'; ME = { uid: u.uid, email: (u.email || '').toLowerCase(), admin: emailUtama().includes((u.email || '').toLowerCase()) };
  const judul = () => $('#sub').textContent = `${S().kelas || 'Husnul Adaa'} · ${namaSaya() || u.email}`;
  judul();
  muatDraft();
  const db = fb.db, gagal = e => toast(errTeks(e));
  unsub.push(db.collection('config').doc('umum').onSnapshot(d => { CONF = Object.assign(clone(DEFAULT_CONF), d.exists ? d.data() : {}); susunKategori(); judul(); }, gagal));
  unsub.push(db.collection('config').doc('guru').onSnapshot(d => { GURU = d.exists ? d.data() : { daftar: [] }; judul(); if (tab === 'atur') viewAtur(); }, gagal));
  unsub.push(db.collection('config').doc('rahasia').onSnapshot(d => { KODE = d.exists ? d.data().kode || '' : ''; if (tab === 'masuk') viewMasuk(); }, gagal));
  unsub.push(db.collection('murid').onSnapshot(s => { MURID = s.docs.map(d => Object.assign({ id: d.id }, d.data())); segarkan(); }, gagal));
  unsub.push(db.collection('setoran').orderBy('dibuat', 'desc').limit(500).onSnapshot(s => {
    SETORAN = s.docs.map(d => Object.assign({ id: d.id }, d.data())); segarkan(); sinkronTunda();
  }, gagal));
  // Kelas yang dipilih di pintu masuk: setoran tahsin, atau penyempurnaan huruf (huruf.js)
  judulApp();
  gantiFitur(PINTU === 'huruf' ? 'huruf' : 'tahsin');
  terimaShare();
  bukaDariLink();
}
function navTahsinGuru() {
  pasangNav([
    { id: 'masuk', i: '📥', n: 'Setoran', f: viewMasuk },
    { id: 'nilai', i: '📝', n: 'Penilaian', f: viewNilai },
    { id: 'murid', i: '👥', n: 'Murid', f: viewMurid },
    { id: 'riwayat', i: '🗂️', n: 'Riwayat', f: viewRiwayat },
    { id: 'atur', i: '⚙️', n: 'Atur', f: viewAtur },
  ]);
  keTab('masuk');
}

// ----- Setoran masuk -----
// Pastikan kunci murid sesuai dengan perbaikan yang masih berjalan (juga untuk data lama)
let sinkronJalan = false;
async function sinkronTunda() {
  if (sinkronJalan || !MURID.length) return;
  sinkronJalan = true;
  try {
    for (const m of MURID) {
      const t = SETORAN.find(s => s.sid === m.id && perluPerbaikan(s));
      const harus = t ? t.id : '';
      if ((m.tunda || '') !== harus && (harus || SETORAN.length < 500)) await fb.db.collection('murid').doc(m.id).update({ tunda: harus });
    }
  } catch (e) { console.warn('sinkron', e); }
  sinkronJalan = false;
}
function viewMasuk() {
  const baru = SETORAN.filter(r => !sudahDinilai(r)).sort((a, b) => a.dibuat - b.dibuat);
  const pm = SETORAN.filter(r => r.pStatus === 'masuk').sort((a, b) => a.pList[a.pList.length - 1].t - b.pList[b.pList.length - 1].t);
  $('#app').innerHTML = `
  ${!KODE ? `<div class="c" style="border-color:var(--wn)"><b>Kode kelas belum dibuat.</b><div class="mu">Murid butuh kode kelas untuk mengirim setoran. Buat di ⚙️ Atur.</div><button class="sm" style="margin-top:8px" id="keAtur">Buat kode kelas</button></div>` : ''}
  ${pm.length ? `<div class="c"><h2>🔁 Perbaikan menunggu disimak (${pm.length})</h2>
    ${pm.map(r => { const p = r.pList[r.pList.length - 1]; return `<div class="row" data-p="${r.id}" style="cursor:pointer">
      <div class="g"><b>${esc(namaDari(r))}</b> <span class="tag">perbaikan ke-${r.pList.length}${p.audio && p.audio.dur ? ' · 🎧 ' + fmtDur(p.audio.dur) : ''}</span>
        <div class="mu">${esc(bacaanSingkat(r))} · dinilai ${r.nilai} (${esc(r.huruf)}) · dikirim ${fmtHariTgl(tglDari(p.t))}</div>
        ${p.pesan ? `<div class="mu">“${esc(p.pesan)}”</div>` : ''}</div>
      <span class="mu">Simak ›</span></div>`; }).join('')}</div>` : ''}
  <div class="c"><h2>Setoran menunggu dinilai (${baru.length})</h2>
    ${baru.length ? baru.map(r => `<div class="row" data-s="${r.id}" style="cursor:pointer">
      <div class="g"><b>${esc(namaDari(r))}</b> ${r.audioMurid ? '<span class="tag">🎧 ' + (r.audioMurid.dur ? fmtDur(r.audioMurid.dur) : 'audio') + '</span>' : ''}
        <div class="mu">${fmtHariTgl(r.tanggal)} · ${esc(bacaanSingkat(r))}</div>
        ${r.catatanMurid ? `<div class="mu">“${esc(r.catatanMurid)}”</div>` : ''}</div>
      <div class="f0" style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><span class="mu">Nilai ›</span><button class="o sm" data-hs="${r.id}" style="color:var(--rd);min-height:0;padding:4px 10px">🗑️ Hapus</button></div></div>`).join('') : '<div class="empty">Belum ada setoran baru.</div>'}
  </div>
  <button class="o w100" id="nilaiBaru">+ Penilaian tanpa setoran (misal dari WhatsApp)</button>`;
  if ($('#keAtur')) $('#keAtur').onclick = () => keTab('atur');
  document.querySelectorAll('[data-s]').forEach(x => x.onclick = () => bukaSetoran(x.dataset.s));
  document.querySelectorAll('[data-p]').forEach(x => x.onclick = () => simakPerbaikan(x.dataset.p));
  // Hapus setoran yang belum dinilai (misal terkirim ganda atau salah kirim)
  document.querySelectorAll('[data-hs]').forEach(b => b.onclick = async e => {
    e.stopPropagation();
    const r = SETORAN.find(x => x.id === b.dataset.hs); if (!r) return;
    if (!confirm(`Hapus setoran ${namaDari(r)} (${fmtHariTgl(r.tanggal)} · ${bacaanSingkat(r)}) beserta audionya? Tidak bisa dibatalkan.`)) return;
    b.disabled = true; b.textContent = 'Menghapus…';
    try {
      await fb.db.collection('setoran').doc(r.id).delete();
      for (const a of audioIds(r)) await hapusAudio(a);
      if (draft && draft.setoranId === r.id) { draft = newDraft(); saveDraft(); }
      toast('Setoran dihapus');
    } catch (err) { b.disabled = false; b.textContent = '🗑️ Hapus'; toast(errTeks(err)); }
  });
  $('#nilaiBaru').onclick = () => {
    if (draft.setoranId || draftKotor()) {
      if (!confirm('Mulai penilaian baru? Penilaian yang sedang dikerjakan akan dikosongkan.')) return keTab('nilai');
      draft = newDraft(draft); audioBaru = { murid: null, guru: null }; saveDraft();
    }
    keTab('nilai');
  };
}
function bukaSetoran(id) {
  const r = SETORAN.find(s => s.id === id); if (!r) return;
  if (draft.setoranId !== id && draftKotor() && !confirm('Penilaian yang sedang dikerjakan akan diganti dengan setoran ini. Lanjut?')) return;
  if (draft.setoranId !== id) {
    draft = Object.assign(newDraft(), clone({
      setoranId: r.id, sid: r.sid, tanggal: r.tanggal, mode: r.mode, h1: r.h1, h2: r.h2, surah: r.surah, dari: r.dari, sampai: r.sampai,
      errors: r.errors || [], catatan: r.catatan || '', catatanMurid: r.catatanMurid || '', audioMurid: r.audioMurid || null, audioGuru: r.audioGuru || null,
      wajib: sudahDinilai(r) ? !!r.pStatus : null,
    }));
    audioBaru = { murid: null, guru: null };
    saveDraft();
  }
  keTab('nilai');
}

// ----- Penilaian -----
let bacaanCtl = null;
function viewNilai() {
  const asal = draft.setoranId ? SETORAN.find(s => s.id === draft.setoranId) : null;
  $('#app').innerHTML = `
  <div class="score" id="score"></div>
  <div class="c">
    <h2>${asal ? (sudahDinilai(asal) ? '✏️ Ubah penilaian setoran' : '📥 Menilai setoran murid') : 'Murid & tanggal'}</h2>
    <div class="r">
      <div><label>Murid</label><select id="fSid" ${draft.setoranId ? 'disabled' : ''}>${optMurid(draft.sid, '— pilih murid —')}<option value="+">+ Tambah murid baru…</option></select></div>
      <div class="f0" style="width:150px"><label>Tanggal</label><input type="date" id="fTgl" value="${esc(draft.tanggal)}"></div>
    </div>
    <div class="mu" id="fHari" style="margin-top:4px"></div>
    ${draft.catatanMurid ? `<div class="mu" style="margin-top:4px">Pesan murid: “${esc(draft.catatanMurid)}”</div>` : ''}
  </div>
  <div class="c"><h2>Bacaan yang disetor</h2><div id="bacaanBox"></div></div>
  <div class="c"><h2>🎧 Audio bacaan murid</h2><div id="audMurid"></div></div>
  <div class="c">
    <div class="r" style="align-items:center;margin-bottom:8px">
      <h2 style="margin:0">Teks Al-Qur'an</h2>
      <div class="f0" style="display:flex;gap:6px"><button class="o sm" id="fzMin" aria-label="Perkecil huruf">A−</button><button class="o sm" id="fzPlus" aria-label="Perbesar huruf">A+</button></div>
    </div>
    <details id="kutipBox"><summary>📋 Tempel kutipan dari aplikasi Al-Qur'an</summary>
      <div class="mu" style="margin:4px 0">Salin kata/potongan ayat yang salah dibaca dari aplikasi Al-Qur'an Anda, tempel di sini, lalu ketuk <b>Cari</b>.</div>
      <textarea id="kutip" class="ar" dir="rtl" placeholder="tempel teks Arab di sini" style="font-size:22px;min-height:56px"></textarea>
      <div class="r" style="margin-top:6px"><button class="o" id="kutipPaste">Tempel</button><button id="kutipCari">Cari</button></div>
      <div id="kutipHasil"></div>
    </details>
    <div class="mu" style="margin:6px 0">Ketuk kata yang salah dibaca (boleh beberapa kata), lalu ketuk <b>Catat kesalahan</b>.</div>
    <div id="mushaf" class="ar" style="--qs:${fontQ()}px"><div class="mu" style="direction:ltr">Memuat teks…</div></div>
    <button class="o w100" id="errUmum" style="margin-top:8px">+ Kesalahan umum (tidak terkait kata tertentu)</button>
  </div>
  <div class="c"><h2>Daftar kesalahan</h2><div id="errList"></div></div>
  <div class="c">
    <h2>🎙️ Koreksi suara untuk murid</h2>
    <div class="mu" style="margin-bottom:6px">Rekam penjelasan/contoh bacaan yang benar. Murid bisa mendengarnya di aplikasi bersama koreksi teksnya.</div>
    <div id="audGuru"></div>
  </div>
  <div class="c">
    <label style="margin-top:0">Catatan / nasihat untuk murid</label>
    <div class="chips" style="margin-bottom:6px">${chipsFrasa(CATATAN_CEPAT, 'data-cc')}</div>
    <textarea id="fCat" placeholder="misal: perbanyak latihan makhraj ع dan ح">${esc(draft.catatan)}</textarea>
    <div class="mu" style="margin-top:4px">🎤 Bisa didikte: ketuk ikon mikrofon di keyboard HP lalu bicara.</div>
    <label style="display:flex;gap:10px;align-items:center;margin-top:12px;font-size:15px;color:var(--tx);font-weight:600">
      <input type="checkbox" id="fWajib" style="width:22px;height:22px;min-height:0;flex:0 0 auto;margin:0"> Murid wajib mengirim rekaman perbaikan</label>
    <div class="mu" style="margin:2px 0 0 32px">Murid harus mengirim rekaman perbaikan dulu sebelum bisa menyetor halaman berikutnya (tidak perlu menunggu Anda menyimaknya).</div>
    <div class="r" style="margin-top:10px">
      <button class="o f0" id="btnReset">${draft.setoranId ? 'Tutup' : 'Kosongkan'}</button>
      <button id="btnSimpan">💾 Simpan penilaian</button>
    </div>
  </div>`;
  bacaanCtl = pasangBacaan($('#bacaanBox'), draft, () => { saveDraft(); bersihkanPilihan(); renderMushaf(); });
  renderAudioNilai();
  bindNilai();
  $('#fHari').textContent = 'Hari: ' + hariDari(draft.tanggal);
  renderScore(); renderErrList();
  quran().then(() => { renderMushaf(); renderErrList(); }).catch(e => { $('#mushaf').innerHTML = `<div class="mu" style="direction:ltr">${esc(e.message)}. Periksa internet lalu muat ulang.</div>`; });
}
function renderAudioNilai() {
  const el = $('#audMurid'), eg = $('#audGuru'); if (!el) return;
  if (draft.audioMurid) {
    el.innerHTML = pemutarHtml(draft.audioMurid, 'Bacaan murid') + (draft.setoranId ? '' : '<button class="o sm" id="audMDel" style="margin-top:6px">Hapus audio murid</button>');
    if ($('#audMDel')) $('#audMDel').onclick = () => { if (!confirm('Hapus audio murid?')) return; draft.hapusAudio.push(draft.audioMurid.id); draft.audioMurid = null; saveDraft(); renderAudioNilai(); };
  } else {
    el.innerHTML = '<div class="mu" style="margin-bottom:6px">Opsional: lampirkan voice note bacaan murid (misal dari WhatsApp).</div><div id="perekamM"></div>';
    pasangPerekam($('#perekamM'), { blob: audioBaru.murid, label: 'Bacaan murid', onBlob: b => audioBaru.murid = b });
  }
  if (draft.audioGuru) {
    eg.innerHTML = pemutarHtml(draft.audioGuru, 'Koreksi suara tersimpan') + '<button class="o sm" id="audGDel" style="margin-top:6px">Hapus / ganti rekaman</button>';
    $('#audGDel').onclick = () => { if (!confirm('Hapus koreksi suara ini? (terhapus saat penilaian disimpan)')) return; draft.hapusAudio.push(draft.audioGuru.id); draft.audioGuru = null; saveDraft(); renderAudioNilai(); };
  } else {
    eg.innerHTML = '<div id="perekamG"></div>';
    pasangPerekam($('#perekamG'), { blob: audioBaru.guru, label: 'Koreksi suara (belum disimpan)', onBlob: b => audioBaru.guru = b });
  }
  isiPemutar($('#app'));
}

function bindNilai() {
  $('#fSid').onchange = e => {
    if (e.target.value === '+') { e.target.value = draft.sid; formMurid(null, id => { draft.sid = id; saveDraft(); viewNilai(); }); return; }
    draft.sid = e.target.value; saveDraft(); renderScore();
  };
  $('#fTgl').onchange = e => { draft.tanggal = e.target.value || today(); $('#fHari').textContent = 'Hari: ' + hariDari(draft.tanggal); saveDraft(); };
  const fz = d => { const f = Math.min(48, Math.max(18, fontQ() + d)); localStorage.setItem('tahsin-font', f); $('#mushaf').style.setProperty('--qs', f + 'px'); };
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
    if (draftKotor() && !confirm(draft.setoranId ? 'Tutup tanpa menyimpan? Perubahan akan hilang.' : 'Kosongkan penilaian ini? Kesalahan yang sudah dicatat akan hilang.')) return;
    const keMasuk = !!draft.setoranId;
    draft = newDraft(draft); audioBaru = { murid: null, guru: null }; saveDraft(); bersihkanPilihan();
    keMasuk ? keTab('masuk') : viewNilai();
  };
  $('#btnSimpan').onclick = simpanPenilaian;
  $('#fWajib').checked = wajibDraft();
  $('#fWajib').onchange = e => { draft.wajib = e.target.checked; saveDraft(); };
}
function renderScore() {
  const el = $('#score'); if (!el) return;
  const n = nilaiDari(draft.errors), m = student(draft.sid);
  const j = draft.errors.filter(e => e.bobot === 'j').length, k = draft.errors.length - j;
  el.innerHTML = `<div class="big">${n}</div><span class="grade">${esc(huruf(n))}</span>
    <div class="g"><div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m ? esc(m.nama) : '<span class="mu">Murid belum dipilih</span>'}</div>
    <div class="mu">${draft.errors.length} kesalahan${draft.errors.length ? ` (${j} jali, ${k} khafi) · −${poinTotal(draft.errors)}` : ''}</div></div>`;
}
function renderMushaf() {
  const el = $('#mushaf'); if (!el || !Q) return;
  rapikan(draft);
  el.innerHTML = mushafHtml(draft, draft.errors, sel);
}
function klikKata(e) {
  const w = e.target.closest('.w'); if (!w) return;
  const k = w.dataset.k;
  if (!sel.size && w.classList.contains('err')) { menuKataSalah(k); return; }
  pilihKata(k);
}
function pilihKata(k) {
  if (sel.has(k)) sel.delete(k); else sel.add(k);
  const el = document.querySelector(`#mushaf .w[data-k="${k}"]`); if (el) el.classList.toggle('sel', sel.has(k));
  renderSelbar();
}
function urutKunci(arr) { return [...arr].sort((x, y) => { const p = parseK(x), q = parseK(y); return p[0] - q[0] || p[1] - q[1] || p[2] - q[2]; }); }
function renderSelbar() { $('#selbar').style.display = sel.size ? 'flex' : 'none'; $('#selinfo').textContent = `${sel.size} kata dipilih`; }
function bersihkanPilihan() { sel.clear(); document.querySelectorAll('#mushaf .w.sel').forEach(x => x.classList.remove('sel')); renderSelbar(); }
$('#selx').onclick = bersihkanPilihan;
$('#selok').onclick = () => { const ws = urutKunci(sel); bukaKesalahan({ ws, q: ws.map(kata).join(' ') }); };
function menuKataSalah(k) {
  const x = petaDari(draft.errors).get(k); if (!x) return;
  sheet(`<h2>Kata <span class="ar" style="font-size:24px">${esc(kata(k))}</span></h2>
    <div class="mu">Sudah ada ${x.n} kesalahan di kata ini.</div>
    ${x.list.map(e => `<div class="row" data-e="${e.id}" style="cursor:pointer"><div class="g"><b>${esc(katNama(e.kat))}</b> <span class="tag ${e.bobot}">${e.bobot === 'j' ? 'Jali' : 'Khafi'} −${e.poin}</span>${e.catatan ? `<div class="mu">${esc(e.catatan)}</div>` : ''}</div><span class="mu">Ubah ›</span></div>`).join('')}
    <div class="r" style="margin-top:10px"><button class="o" id="mkBatal">Tutup</button><button id="mkTambah">+ Kesalahan lain</button></div>`);
  document.querySelectorAll('#sheetIn [data-e]').forEach(r => r.onclick = () => bukaKesalahan(draft.errors.find(e => e.id === r.dataset.e)));
  $('#mkBatal').onclick = tutupSheet;
  $('#mkTambah').onclick = () => { tutupSheet(); pilihKata(k); };
}
function bukaKesalahan(pre) {
  const lama = !!pre.id;
  const e = Object.assign({ kat: '', bobot: '', catatan: '' }, pre);
  let bobotManual = lama;
  sheet(`<h2>${lama ? 'Ubah kesalahan' : 'Catat kesalahan'}</h2>
    <div class="mu">${esc(lokasi(e))}</div>
    ${e.ws.length || e.q ? `<label>Kutipan kata</label><input id="eQ" class="ar" dir="rtl" style="font-size:24px;min-height:52px" value="${esc(arBaku(e.q))}">` : ''}
    <label>Jenis kesalahan</label>
    <div class="chips" id="eKat">${KATEGORI.map(k => `<button data-k="${k.id}" class="${e.kat === k.id ? 'on' : ''}">${esc(k.n)}</button>`).join('')}</div>
    <label>Tingkat kesalahan</label>
    <div class="seg" id="eBobot"><button data-b="j" class="j">Jali (berat) −${S().jali}</button><button data-b="k" class="k">Khafi (ringan) −${S().khafi}</button></div>
    <label>Keterangan / koreksi untuk murid</label>
    <div class="chips" id="eFrasa" style="margin-bottom:6px"></div>
    <textarea id="eCat" placeholder="misal: ح dibaca ه, keluarkan dari tengah tenggorokan">${esc(e.catatan)}</textarea>
    <div class="mu" style="margin-top:4px">🎤 Bisa didikte: ketuk ikon mikrofon di keyboard HP lalu bicara.</div>
    <div class="r" style="margin-top:14px">
      ${lama ? '<button class="d f0" id="eDel">Hapus</button>' : ''}
      <button class="o f0" id="eBatal">Batal</button><button id="eOk">Simpan</button>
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
  if (lama) $('#eDel').onclick = () => { if (!confirm('Hapus kesalahan ini?')) return; draft.errors = draft.errors.filter(x => x.id !== e.id); saveDraft(); tutupSheet(); renderSemua(); };
  $('#eOk').onclick = () => {
    if (!e.kat) { toast('Pilih jenis kesalahan dulu'); return; }
    if (!e.bobot) { toast('Pilih tingkat kesalahan'); return; }
    const out = {
      id: e.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ws: e.ws, q: $('#eQ') ? $('#eQ').value.trim() : '',
      kat: e.kat, bobot: e.bobot, poin: e.bobot === 'j' ? +S().jali : +S().khafi, catatan: $('#eCat').value.trim(),
    };
    if (lama) draft.errors = draft.errors.map(x => x.id === out.id ? out : x); else draft.errors.push(out);
    saveDraft(); tutupSheet(); bersihkanPilihan(); renderSemua();
    toast(lama ? 'Kesalahan diperbarui' : `Tercatat: ${katNama(out.kat)} (−${out.poin})`);
  };
}
function renderSemua() { renderScore(); renderMushaf(); renderErrList(); }
function renderErrList() {
  const el = $('#errList'); if (!el) return;
  el.innerHTML = draft.errors.length ? daftarKesalahanHtml(draft.errors) : '<div class="empty">Belum ada kesalahan. Bacaan sempurna? MasyaAllah 🌟</div>';
  el.querySelectorAll('.er').forEach(r => r.onclick = () => bukaKesalahan(draft.errors.find(x => x.id === r.dataset.e)));
  if ($('#fWajib') && draft.wajib == null) $('#fWajib').checked = wajibDraft();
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
  saveDraft(); bacaanCtl.sync();
  $('#kutipHasil').innerHTML = ''; $('#kutip').value = ''; $('#kutipBox').open = false;
  bersihkanPilihan(); renderMushaf();
  r.ws.forEach(k => { if (document.querySelector(`#mushaf .w[data-k="${k}"]`)) pilihKata(k); });
  const first = document.querySelector(`#mushaf .w[data-k="${r.ws[0]}"]`);
  if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
async function simpanPenilaian() {
  const m = student(draft.sid);
  if (!m) { toast('Pilih murid dulu'); $('#fSid').focus(); return; }
  rapikan(draft);
  const btn = $('#btnSimpan'), ket = t => btn.textContent = t;
  btn.disabled = true;
  try {
    if (audioBaru.murid) { draft.audioMurid = await unggahAudio(audioBaru.murid, draft.sid, p => ket(`Mengunggah audio murid ${Math.round(p * 100)}%`)); audioBaru.murid = null; saveDraft(); }
    if (audioBaru.guru) { draft.audioGuru = await unggahAudio(audioBaru.guru, draft.sid, p => ket(`Mengunggah koreksi suara ${Math.round(p * 100)}%`)); audioBaru.guru = null; saveDraft(); }
    ket('Menyimpan…');
    const asalP = draft.setoranId ? SETORAN.find(s => s.id === draft.setoranId) : null;
    const n = nilaiDari(draft.errors);
    const rec = {
      sid: draft.sid, nama: m.nama, tanggal: draft.tanggal || today(), mode: draft.mode, h1: draft.h1, h2: draft.h2, surah: draft.surah, dari: draft.dari, sampai: draft.sampai,
      errors: draft.errors, catatan: (draft.catatan || '').trim(), nilai: n, huruf: huruf(n), maks: +S().max || 100,
      audioMurid: draft.audioMurid || null, audioGuru: draft.audioGuru || null, status: 'dinilai', dinilai: Date.now(),
      pStatus: wajibDraft() ? ((asalP && asalP.pStatus) || 'menunggu') : null,
      penilai: ME.email, penilaiNama: namaSaya(),
    };
    let id = draft.setoranId;
    if (id) await fb.db.collection('setoran').doc(id).update(rec);
    else {
      const ref = fb.db.collection('setoran').doc(); id = ref.id;
      await ref.set(Object.assign(rec, { sumber: 'guru', uid: ME.uid, catatanMurid: '', dibuat: Date.now() }));
    }
    for (const a of draft.hapusAudio || []) await hapusAudio(a);
    draft = newDraft(draft); saveDraft(); bersihkanPilihan();
    toast('Penilaian tersimpan');
    const tunggu = (k) => SETORAN.find(s => s.id === id && sudahDinilai(s)) ? lihatSetoran(id) : (k < 20 ? setTimeout(() => tunggu(k + 1), 300) : null);
    keTab('masuk'); tunggu(0);
  } catch (e) {
    toast('Gagal menyimpan: ' + errTeks(e));
    btn.disabled = false; ket('💾 Simpan penilaian');
  }
}

// ----- Murid (kelola) -----
function statMurid(id) {
  const ss = SETORAN.filter(s => s.sid === id && sudahDinilai(s)).sort((a, b) => (b.tanggal + b.dibuat).localeCompare(a.tanggal + a.dibuat));
  const avg = ss.length ? Math.round(ss.reduce((a, s) => a + s.nilai, 0) / ss.length * 10) / 10 : null;
  return { ss, avg, last: ss[0] };
}
function viewMurid() {
  const list = [...MURID].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  $('#app').innerHTML = `<div class="c"><div class="r" style="align-items:center"><h2 style="margin:0">Daftar murid (${list.length})</h2><button class="f0 sm" id="mAdd">+ Tambah murid</button></div>
    <div class="mu" style="margin-top:6px">Murid memilih namanya dari daftar ini saat pertama kali masuk dengan kode kelas.</div></div>
  ${ringkasTagihan(list)}
  <div class="c">${list.length ? list.map(s => { const t = statMurid(s.id); return `<div class="row" data-m="${s.id}" style="cursor:pointer">
      <div class="g"><b>${esc(s.nama)}</b>${s.kelompok ? ` <span class="tag">${esc(s.kelompok)}</span>` : ''} ${tagBayar(statusBayar(s))}
      <div class="mu">${t.ss.length} penilaian${t.avg != null ? ` · rata-rata ${t.avg} (${esc(huruf(t.avg))})` : ''}${t.last ? ` · terakhir ${fmtTgl(t.last.tanggal)}` : ''}</div></div>
      ${t.last ? `<span class="grade" title="Nilai terakhir">${esc(t.last.huruf)}</span>` : ''}</div>`; }).join('') : '<div class="empty">Belum ada murid. Ketuk <b>+ Tambah murid</b>.</div>'}</div>`;
  $('#mAdd').onclick = () => formMurid(null);
  if ($('#tgIngat')) $('#tgIngat').onclick = () => {
    const t = TAG(), k = kunciBulan(wib());
    const pesan = `Assalamu'alaikum. Pengingat tagihan kelas tahsin ${S().kelas || ''} bulan *${namaBulan(k)}*${t.nominal ? ' sebesar *' + rupiah(t.nominal) + '*' : ''}.\nMohon dibayar paling lambat tanggal ${t.tenggat}. Setelah tanggal itu, aplikasi terkunci sampai pembayaran dikonfirmasi.${t.info ? '\n\n' + t.info : ''}${t.wa ? '\n\nKonfirmasi pembayaran: buka aplikasi → menu 👤 Akun → Konfirmasi pembayaran via WhatsApp.' : ''}\n\nJazākumullāhu khairan 🙏`;
    window.open('https://wa.me/?text=' + encodeURIComponent(pesan), '_blank');
  };
  document.querySelectorAll('[data-m]').forEach(r => r.onclick = () => detailMurid(r.dataset.m));
}
function ringkasTagihan(list) {
  if (!TAG().aktif) return '';
  const n = {}; list.forEach(m => { const s = statusBayar(m).s; n[s] = (n[s] || 0) + 1; });
  const k = kunciBulan(wib());
  return `<div class="c"><h2>💳 Tagihan ${namaBulan(k)}</h2>
    <div class="mu">✅ ${n.lunas || 0} lunas · ⏳ ${n.tenggat || 0} belum bayar · 🔒 ${n.kunci || 0} terkunci · 🆓 ${n.trial || 0} percobaan${n.baru ? ` · 🆕 ${n.baru} belum masuk` : ''}${n.bebas ? ` · 🎁 ${n.bebas} bebas` : ''}</div>
    <div class="mu" style="margin-top:4px">Ketuk nama murid untuk menandai pembayaran.</div>
    <button class="o w100" id="tgIngat" style="margin-top:8px">📣 Kirim pengingat tagihan ke grup WhatsApp</button></div>`;
}
function formMurid(id, done) {
  const m = id ? student(id) : { nama: '', kelompok: '' };
  const kel = [...new Set(MURID.map(s => s.kelompok).filter(Boolean))];
  sheet(`<h2>${id ? 'Ubah data murid' : 'Tambah murid'}</h2>
    <label>Nama murid</label><input id="mNama" value="${esc(m.nama)}" autocomplete="off">
    <label>Kelompok / kelas (opsional)</label><input id="mKel" value="${esc(m.kelompok)}" list="kelList" placeholder="misal: Halaqah Senin">
    <datalist id="kelList">${kel.map(k => `<option value="${esc(k)}">`).join('')}</datalist>
    ${id ? '' : '<div class="mu" style="margin-top:6px">Mau menambah banyak sekaligus? Ketuk <b>Tambah banyak</b>, lalu tulis satu nama per baris.</div>'}
    <div class="r" style="margin-top:14px"><button class="o f0" id="mBatal">Batal</button>${id ? '' : '<button class="o f0" id="mBanyak">Tambah banyak</button>'}<button id="mOk">Simpan</button></div>`);
  setTimeout(() => $('#mNama') && $('#mNama').focus(), 50);
  $('#mBatal').onclick = tutupSheet;
  if ($('#mBanyak')) $('#mBanyak').onclick = () => {
    const t = document.createElement('textarea'); t.id = 'mNama'; t.placeholder = 'satu nama per baris'; t.style.minHeight = '140px'; t.value = $('#mNama').value;
    $('#mNama').replaceWith(t); t.focus(); $('#mBanyak').remove();
  };
  $('#mOk').onclick = async () => {
    const namaList = $('#mNama').value.split('\n').map(x => x.trim()).filter(Boolean);
    if (!namaList.length) { toast('Nama belum diisi'); return; }
    const kelompok = $('#mKel').value.trim();
    try {
      let sid = id;
      if (id) await fb.db.collection('murid').doc(id).set({ nama: namaList[0].slice(0, 60), kelompok }, { merge: true });
      else {
        const b = fb.db.batch();
        namaList.forEach(nama => { const ref = fb.db.collection('murid').doc(); sid = sid || ref.id; b.set(ref, { nama: nama.slice(0, 60), kelompok }); });
        await b.commit();
      }
      tutupSheet(); toast(namaList.length > 1 ? `${namaList.length} murid ditambahkan` : 'Data murid disimpan'); done && done(sid);
    } catch (e) { toast(errTeks(e)); }
  };
}
async function detailMurid(id) {
  try { await quran(); } catch (e) { }
  const m = student(id); if (!m) return;
  const t = statMurid(id), menunggu = SETORAN.filter(s => s.sid === id && !sudahDinilai(s)).length;
  sheet(`<div class="r" style="align-items:center"><h2 style="margin:0">${esc(m.nama)}</h2>${t.avg != null ? `<div class="f0 mu">rata-rata <b style="color:var(--tx);font-size:18px">${t.avg}</b></div>` : ''}</div>
    ${m.kelompok ? `<div class="mu">${esc(m.kelompok)}</div>` : ''}${menunggu ? `<div class="mu">${menunggu} setoran menunggu dinilai</div>` : ''}
    <div style="margin-top:8px">${t.ss.length ? t.ss.map(s => `<div class="row" data-s="${s.id}" style="cursor:pointer"><div class="g"><b>${esc(bacaanSingkat(s))}</b><div class="mu">${fmtHariTgl(s.tanggal)} · ${(s.errors || []).length} kesalahan${s.audioGuru ? ' · 🎙️' : ''}${s.pStatus ? ' · ' + P_LABEL[s.pStatus] : ''}</div></div><b>${s.nilai}</b><span class="grade">${esc(s.huruf)}</span></div>`).join('') : '<div class="empty">Belum ada penilaian.</div>'}</div>
    ${t.ss.length ? `<details style="margin-top:10px"><summary><b>📊 Rekap kesalahan ${esc(m.nama)}</b></summary><div id="mRekap" style="margin-top:6px">${rekapHtml(t.ss)}</div></details>` : ''}
    ${TAG().aktif ? `<div id="mBayar" style="margin-top:12px"></div>` : ''}
    <div class="r" style="margin-top:12px"><button class="d f0" id="mDel">Hapus</button><button class="o" id="mEdit">Ubah data</button><button id="mNilai">Nilai sekarang</button></div>
    <button class="o w100" style="margin-top:8px" id="mTutup">Tutup</button>`);
  document.querySelectorAll('#sheetIn [data-s]').forEach(r => r.onclick = () => lihatSetoran(r.dataset.s));
  gambarBayarMurid(id);
  $('#mTutup').onclick = tutupSheet;
  $('#mEdit').onclick = () => formMurid(id);
  $('#mNilai').onclick = () => {
    if (draft.setoranId || draftKotor()) { if (!confirm('Mulai penilaian baru untuk murid ini? Penilaian yang sedang dikerjakan akan dikosongkan.')) return; draft = newDraft(draft); audioBaru = { murid: null, guru: null }; }
    draft.sid = id; saveDraft(); tutupSheet(); keTab('nilai');
  };
  $('#mDel').onclick = async () => {
    const semua = SETORAN.filter(s => s.sid === id);
    if (!confirm(`Hapus ${m.nama} beserta ${semua.length} setorannya (termasuk audio)? Tidak bisa dibatalkan.`)) return;
    try {
      for (const s of semua) { await fb.db.collection('setoran').doc(s.id).delete(); for (const a of audioIds(s)) await hapusAudio(a); }
      await fb.db.collection('murid').doc(id).delete();
      if (draft.sid === id) { draft = newDraft(); saveDraft(); }
      tutupSheet(); toast('Murid dihapus');
    } catch (e) { toast(errTeks(e)); }
  };
}

function gambarBayarMurid(id) {
  const el = $('#mBayar'), m = student(id); if (!el || !m) return;
  const st = statusBayar(m), byr = m.bayar || {}, k = kunciBulan(wib());
  const bulan = [-3, -2, -1, 0, 1].map(n => geserBulan(k, n));
  el.innerHTML = `<div style="border-top:1px solid var(--bd);padding-top:10px"><b>💳 Pembayaran</b> ${tagBayar(st)}
    ${m.trialMulai ? `<div class="mu" style="margin-top:4px">Mulai percobaan: ${fmtJam(tsMs(m.trialMulai))}</div>` : ''}
    <div class="mu" style="margin-top:6px">Ketuk bulan untuk menandai lunas / belum:</div>
    <div class="chips" id="mbBulan" style="margin-top:4px">${bulan.map(b => `<button data-b="${b}" class="${byr[b] ? 'on' : ''}">${byr[b] ? '✅ ' : ''}${namaBulan(b)}</button>`).join('')}</div>
    <div class="r" style="margin-top:8px"><button class="o sm" id="mbBebas">${m.bebas ? 'Kenakan tagihan lagi' : '🎁 Bebaskan dari tagihan'}</button>
      ${m.trialMulai ? '<button class="o sm" id="mbTrial">🔄 Ulangi masa percobaan</button>' : ''}</div></div>`;
  const simpan = async (data, pesan) => {
    try { await fb.db.collection('murid').doc(id).update(data); Object.assign(m, data); toast(pesan); gambarBayarMurid(id); }
    catch (e) { toast(errTeks(e)); }
  };
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const kb = b.dataset.b, baru = Object.assign({}, m.bayar || {});
    if (baru[kb]) { if (!confirm(`Batalkan tanda lunas ${namaBulan(kb)} untuk ${m.nama}?`)) return; delete baru[kb]; } else baru[kb] = true;
    simpan({ bayar: baru }, baru[kb] ? `${namaBulan(kb)} ditandai lunas` : `Tanda lunas ${namaBulan(kb)} dibatalkan`);
  });
  $('#mbBebas').onclick = () => simpan({ bebas: !m.bebas }, m.bebas ? 'Tagihan berlaku lagi' : `${m.nama} dibebaskan dari tagihan`);
  if ($('#mbTrial')) $('#mbTrial').onclick = () => { if (confirm(`Ulangi masa percobaan ${TAG().trialHari} hari untuk ${m.nama}? Masa percobaan dimulai lagi saat ia membuka aplikasi.`)) simpan({ trialMulai: firebase.firestore.FieldValue.delete() }, 'Masa percobaan akan dimulai ulang'); };
}

// ----- Riwayat -----
let filterMurid = '', modeRiwayat = 'daftar', periodeRiwayat = '';
async function viewRiwayat() {
  try { await quran(); } catch (e) { }
  if (tab !== 'riwayat') return;
  const ss = SETORAN.filter(s => sudahDinilai(s) && (!filterMurid || s.sid === filterMurid) && dalamPeriode(s, periodeRiwayat))
    .sort((a, b) => (b.tanggal + b.dibuat).localeCompare(a.tanggal + a.dibuat));
  const rekap = modeRiwayat === 'rekap';
  $('#app').innerHTML = `<div class="c">
    <div class="seg" id="rMode"><button data-m="daftar" class="${rekap ? '' : 'on'}">🗂️ Daftar penilaian</button><button data-m="rekap" class="${rekap ? 'on' : ''}">📊 Rekap kesalahan</button></div>
    <div class="r" style="margin-top:8px"><div><select id="rM">${optMurid(filterMurid, 'Semua murid')}</select></div>
      <div><select id="rP">${PERIODE.map(([v, n]) => `<option value="${v}"${v === periodeRiwayat ? ' selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <button class="o w100" id="rCsv" style="margin-top:8px">⬇️ ${rekap ? 'Unduh rekap kesalahan per murid (Excel/CSV)' : 'Unduh daftar penilaian (Excel/CSV)'}</button></div>
    <div class="c" id="rList">${rekap ? `<h2>📊 Rekap kesalahan ${filterMurid ? esc((student(filterMurid) || {}).nama || '') : 'seluruh kelas'}</h2>` + rekapHtml(ss, { nama: !filterMurid })
      : ss.length ? ss.map(s => `<div class="row" data-s="${s.id}" style="cursor:pointer">
      <div class="g"><b>${esc(namaDari(s))}</b><div class="mu">${fmtHariTgl(s.tanggal)} · ${esc(bacaanSingkat(s))} · ${(s.errors || []).length} kesalahan${s.audioGuru ? ' · 🎙️' : ''}${s.pStatus ? ' · ' + P_LABEL[s.pStatus] : ''}</div></div>
      <b style="font-size:18px">${s.nilai}</b><span class="grade">${esc(s.huruf)}</span></div>`).join('') : '<div class="empty">Belum ada penilaian tersimpan.</div>'}</div>`;
  document.querySelectorAll('#rMode button').forEach(b => b.onclick = () => { modeRiwayat = b.dataset.m; viewRiwayat(); });
  $('#rM').onchange = e => { filterMurid = e.target.value; viewRiwayat(); };
  $('#rP').onchange = e => { periodeRiwayat = e.target.value; viewRiwayat(); };
  document.querySelectorAll('#rList .row[data-s]').forEach(r => r.onclick = () => lihatSetoran(r.dataset.s));
  bindRekap($('#rList'));
  $('#rCsv').onclick = () => rekap ? unduhRekapCsv(ss) : unduhCsv(ss);
}
function unduhCsv(ss) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['Hari', 'Tanggal', 'Nama', 'Kelompok', 'Halaman', 'Bacaan', 'Jumlah kesalahan', 'Jali', 'Khafi', 'Nilai', 'Huruf', 'Perbaikan', 'Rincian kesalahan', 'Catatan']];
  [...ss].reverse().forEach(s => {
    const m = student(s.sid) || {}, errs = s.errors || [];
    rows.push([hariDari(s.tanggal), s.tanggal, namaDari(s), m.kelompok || '', s.mode === 'hal' ? rentang(s.h1, s.h2) : '', segTeks(s).join(', '), errs.length,
      errs.filter(e => e.bobot === 'j').length, errs.filter(e => e.bobot !== 'j').length, s.nilai, s.huruf, P_LABEL[s.pStatus] || '',
      urutKesalahan(errs).map(e => `${e.ws.length ? lokasi(e) + ' ' : ''}${e.q ? arPolos(e.q) + ' ' : ''}[${katNama(e.kat)}]${e.catatan ? ' ' + e.catatan : ''}`).join(' | '), s.catatan]);
  });
  unduh('﻿' + rows.map(r => r.map(q).join(';')).join('\r\n'), `rekap-tahsin-${today()}.csv`, 'text/csv;charset=utf-8');
}

// ----- Pengaturan (guru) -----
function viewAtur() {
  const st = S();
  const grades = [...(st.grades || DEFAULT_GRADES)].sort((a, b) => b.min - a.min);
  let lama = null;
  try { lama = JSON.parse(localStorage.getItem('tahsin-v1')); } catch (e) { }
  const adaLama = lama && Array.isArray(lama.sessions) && (lama.sessions.length || (lama.students || []).length) && !localStorage.getItem('tahsin-v1-diunggah');
  const barisGr = g => `<tr><td style="width:70px"><input class="gH" value="${esc(g.h)}" maxlength="3"></td><td>nilai minimal</td><td style="width:90px"><input class="gMin" type="number" inputmode="numeric" value="${g.min}"></td><td style="width:44px"><button class="o sm gDel" aria-label="Hapus">✕</button></td></tr>`;
  $('#app').innerHTML = `
  <div class="c"><h2>🔑 Kode kelas</h2>
    <div class="mu">Murid memasukkan kode ini sekali saat pertama membuka aplikasi. Ganti kode bila bocor; murid lalu perlu memasukkan kode baru.</div>
    <div class="r" style="margin-top:6px"><div><input id="aKode" value="${esc(KODE)}" placeholder="misal: adaa2026" autocomplete="off" autocapitalize="none"></div><button class="f0" id="aKodeOk">Simpan kode</button></div>
    <button class="o w100" id="aUndang" style="margin-top:8px" ${KODE ? '' : 'disabled'}>📣 Kirim undangan ke grup WhatsApp</button></div>
  <div class="c"><h2>👥 Ustadz/ustadzah</h2>
    <div class="mu">${ME.admin ? 'Tambahkan ustadz/ustadzah lain agar bisa ikut menilai. Mereka masuk lewat <b>Saya ustadz/ustadzah</b> dengan email yang didaftarkan di sini (Masuk dengan Google, atau Daftar akun baru dengan email itu). Nama muncul sebagai tanda tangan di laporan.' : 'Daftar ustadz/ustadzah dikelola oleh guru utama.'}</div>
    <div id="gList" style="margin-top:6px"></div>
    ${ME.admin ? `<div class="r" style="margin-top:8px"><div><input id="gNama" placeholder="nama, misal: Ust. Ahmad"></div><div><input id="gEmail" type="email" autocapitalize="none" placeholder="email"></div></div>
    <button class="o w100" id="gAdd" style="margin-top:6px">+ Tambah ustadz/ustadzah</button>` : ''}</div>
  <div class="c"><h2>💳 Tagihan bulanan</h2>
    <div class="mu">Bila aktif: murid baru mendapat masa percobaan gratis, lalu akun terkunci sampai membayar. Tagihan berlaku setiap awal bulan; murid yang sudah membayar bulan lalu masih bisa memakai aplikasi sampai tanggal batas. Tandai pembayaran di menu <b>👥 Murid</b> → ketuk nama murid.</div>
    <label style="display:flex;align-items:center;gap:10px;margin-top:10px;cursor:pointer;color:var(--tx)"><input type="checkbox" id="tAktif" style="width:20px;height:20px;min-height:0;flex:0 0 auto" ${TAG().aktif ? 'checked' : ''}> <b>Aktifkan tagihan & penguncian akun</b></label>
    <div class="r"><div><label>Nominal per bulan (Rp)</label><input id="tNom" type="number" inputmode="numeric" value="${TAG().nominal || ''}" placeholder="misal: 100000"></div></div>
    <div class="r"><div><label>Batas bayar (tanggal)</label><input id="tTenggat" type="number" inputmode="numeric" min="1" max="28" value="${TAG().tenggat}"></div>
      <div><label>Masa percobaan (hari)</label><input id="tTrial" type="number" inputmode="numeric" min="0" max="30" value="${TAG().trialHari}"></div></div>
    <label>Cara pembayaran (tampil ke murid)</label><textarea id="tInfo" placeholder="misal: Transfer ke BSI 1234567890 a.n. ...">${esc(TAG().info)}</textarea>
    <label>Nomor WhatsApp untuk konfirmasi</label><input id="tWa" type="tel" inputmode="tel" value="${esc(TAG().wa)}" placeholder="misal: 0812xxxxxxx">
    <button class="w100" id="tSimpan" style="margin-top:10px">Simpan pengaturan tagihan</button></div>
  <div class="c"><h2>📺 Video panduan (YouTube)</h2>
    <div class="mu">Tempel link YouTube tiap video. Tombol <b>📺 Video panduan</b> muncul di halaman awal aplikasi dan di menu Akun murid. Kosongkan link untuk menyembunyikan videonya.</div>
    <div id="vList"></div>
    <div class="r" style="margin-top:8px"><button class="o" id="vAdd">+ Tambah video</button><button id="vSimpan">Simpan video</button></div></div>
  <div class="c"><h2>Identitas kelas</h2>
    <label>Nama kelas / kelompok (muncul di laporan)</label><input id="aKelas" value="${esc(st.kelas)}" placeholder="misal: Husnul Adaa"></div>
  <div class="c"><h2>Aturan nilai</h2>
    <div class="r"><div><label>Nilai awal</label><input type="number" inputmode="numeric" id="aMax" value="${st.max}"></div>
    <div><label>Potongan Jali (berat)</label><input type="number" inputmode="numeric" id="aJali" value="${st.jali}"></div>
    <div><label>Potongan Khafi (ringan)</label><input type="number" inputmode="numeric" id="aKhafi" value="${st.khafi}"></div></div>
    <div class="mu" style="margin-top:6px">Nilai = nilai awal − jumlah potongan (paling kecil 0). Perubahan potongan berlaku untuk kesalahan yang dicatat berikutnya.</div>
    <label style="margin-top:12px">Huruf nilai</label>
    <table class="gr"><tbody id="aGr">${grades.map(barisGr).join('')}</tbody></table>
    <div class="r" style="margin-top:6px"><button class="o sm" id="aGrAdd">+ Tambah huruf</button><button class="o sm" id="aGrDef">Kembalikan bawaan</button></div>
    <div class="mu" id="aGrInfo" style="margin-top:6px"></div>
    <button class="w100" id="aSimpan" style="margin-top:12px">Simpan pengaturan</button></div>
  <div class="c"><h2>🏷️ Jenis kesalahan tambahan</h2>
    <div class="mu">Tambahkan jenis kesalahan sendiri, misal <i>Hukum nabr</i>. Jenis ini muncul sebagai tombol saat mencatat kesalahan (sebelum <b>Lainnya</b>) dan ikut dihitung di rekap. Tingkat bawaan bisa tetap diubah saat mencatat.</div>
    <div id="kList"></div>
    <div class="r" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--bd)"><div><input id="kBaru" placeholder="nama jenis, misal: Hukum nabr" maxlength="50"></div>
      <div class="f0"><select id="kBaruB"><option value="k">Khafi</option><option value="j">Jali</option></select></div></div>
    <button class="o w100" id="kAdd" style="margin-top:6px">+ Tambah jenis kesalahan</button></div>
  <div class="c"><h2>💾 Ruang penyimpanan audio</h2>
    <div class="mu">Paket gratis Firebase menyediakan sekitar 1 GB. Hapus audio lama secara berkala; nilai & koreksi teks tetap tersimpan.</div>
    <div id="aRuang" class="mu" style="margin-top:6px"></div>
    <div class="r" style="margin-top:6px"><button class="o" id="aHitung">Hitung pemakaian</button></div>
    <div class="r" style="margin-top:6px;align-items:center"><div class="f0 mu">Hapus audio setoran yang dinilai lebih dari</div><div style="max-width:80px"><input type="number" id="aHari" value="60" inputmode="numeric"></div><div class="f0 mu">hari</div></div>
    <button class="d w100" id="aBersih" style="margin-top:6px">Hapus audio lama</button></div>
  <div class="c"><h2>Cadangan</h2>
    <button class="o w100" id="aExp">⬇️ Unduh cadangan data (tanpa audio)</button>
    ${adaLama ? `<div class="mu" style="margin-top:10px">Ada data dari versi sebelumnya di HP ini: ${(lama.students || []).length} murid, ${lama.sessions.length} penilaian.</div><button class="w100" id="aLama" style="margin-top:6px">⬆️ Pindahkan data lama ke Firebase</button>` : ''}</div>
  <div class="c"><h2>Akun</h2><div class="mu">Masuk sebagai ${esc(ME.email)}</div><button class="o w100" id="aKeluar" style="margin-top:8px">Keluar</button></div>
  <div class="c mu" style="font-size:12px">Teks Al-Qur'an: Rasm Utsmani riwayat Hafs dari <i>The Noble Qur'an Encyclopedia</i> (quranenc.com) melalui proyek quran-json (CC BY-SA 4.0). Pembagian halaman Mushaf Madinah: quran-meta (MIT). Huruf: Scheherazade New dari SIL (SIL Open Font License).</div>`;
  const gInfo = () => {
    const rows = [...document.querySelectorAll('#aGr tr')].map(tr => ({ h: tr.querySelector('.gH').value.trim(), min: +tr.querySelector('.gMin').value })).filter(g => g.h).sort((a, b) => b.min - a.min);
    const max = +$('#aMax').value || 100;
    $('#aGrInfo').textContent = rows.map((g, i) => `${g.h}: ${g.min}–${i ? rows[i - 1].min - 1 : max}`).join(' · ');
    return rows;
  };
  const bindGr = () => { document.querySelectorAll('.gDel').forEach(b => b.onclick = () => { b.closest('tr').remove(); gInfo(); }); document.querySelectorAll('#aGr input').forEach(i => i.oninput = gInfo); };
  bindGr(); gInfo(); $('#aMax').oninput = gInfo;
  $('#aGrAdd').onclick = () => { $('#aGr').insertAdjacentHTML('beforeend', barisGr({ h: '', min: 0 })); bindGr(); };
  $('#aGrDef').onclick = () => { $('#aGr').innerHTML = DEFAULT_GRADES.map(barisGr).join(''); bindGr(); gInfo(); };
  $('#aKodeOk').onclick = async () => {
    const k = $('#aKode').value.trim();
    if (k.length < 4) { toast('Kode minimal 4 karakter'); return; }
    if (KODE && k !== KODE && !confirm('Ganti kode kelas? Murid yang sudah masuk perlu memasukkan kode baru.')) return;
    try { await fb.db.collection('config').doc('rahasia').set({ kode: k }); toast('Kode kelas disimpan'); $('#aUndang').disabled = false; } catch (e) { toast(errTeks(e)); }
  };
  $('#aUndang').onclick = () => {
    const t = `Assalamu'alaikum. Setoran tahsin ${S().kelas || ''} sekarang lewat aplikasi:\n${BASE_URL}\n\n1. Buka link, pilih *Saya murid*\n2. Masukkan kode kelas: *${KODE}*\n3. Pilih nama Anda\n4. Isi halaman/surah yang disetor, lalu rekam suara atau pilih voice note, dan kirim.\n\nHasil penilaian (koreksi suara & teks) bisa dilihat di menu *Setoran saya*.`;
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
  };
  $('#aSimpan').onclick = async () => {
    const g = gInfo();
    if (!g.length) { toast('Isi minimal satu huruf nilai'); return; }
    const baru = {
      guru: st.guru || '', kelas: $('#aKelas').value.trim(),
      max: Math.max(1, +$('#aMax').value || 100), jali: Math.max(0, +$('#aJali').value || 0), khafi: Math.max(0, +$('#aKhafi').value || 0), grades: g,
    };
    try { await fb.db.collection('config').doc('umum').set(baru, { merge: true }); CONF = Object.assign(CONF, baru); toast('Pengaturan disimpan'); } catch (e) { toast(errTeks(e)); }
  };
  $('#aHitung').onclick = async () => {
    $('#aRuang').textContent = 'Menghitung…';
    try {
      const s = await fb.db.collection('audio').get();
      const total = s.docs.reduce((a, d) => a + (d.data().size || 0), 0);
      $('#aRuang').textContent = `${s.size} file audio, total ${fmtMB(total)} dari ±1.024 MB.`;
    } catch (e) { $('#aRuang').textContent = errTeks(e); }
  };
  $('#aBersih').onclick = async () => {
    const hari = Math.max(1, +$('#aHari').value || 60), batas = Date.now() - hari * 864e5;
    const target = SETORAN.filter(s => sudahDinilai(s) && (s.dinilai || 0) < batas && audioIds(s).length && !perluPerbaikan(s) && s.pStatus !== 'masuk');
    if (!target.length) { toast('Tidak ada audio yang perlu dihapus'); return; }
    if (!confirm(`Hapus audio dari ${target.length} setoran yang dinilai lebih dari ${hari} hari lalu? Nilai dan koreksi teks tetap ada.`)) return;
    const b = $('#aBersih'); b.disabled = true;
    try {
      for (const [i, s] of target.entries()) {
        b.textContent = `Menghapus ${i + 1}/${target.length}…`;
        for (const a of audioIds(s)) await hapusAudio(a);
        const upd = { audioMurid: null, audioGuru: null, audioDihapus: true };
        if (s.pList) upd.pList = s.pList.map(p => Object.assign({}, p, { audio: null, audioGuru: null, audioGuruList: [] }));
        await fb.db.collection('setoran').doc(s.id).update(upd);
      }
      toast('Audio lama dihapus');
    } catch (e) { toast(errTeks(e)); }
    b.disabled = false; b.textContent = 'Hapus audio lama';
  };
  $('#aExp').onclick = () => unduh(JSON.stringify({ app: 'catatan-tahsin', versi: 3, waktu: new Date().toISOString(), config: CONF, murid: MURID, setoran: SETORAN }, null, 1), `cadangan-tahsin-${today()}.json`, 'application/json');
  if ($('#aLama')) $('#aLama').onclick = async () => {
    if (!confirm('Pindahkan data lama dari HP ini ke Firebase?')) return;
    const b = $('#aLama'); b.disabled = true; b.textContent = 'Memindahkan…';
    try {
      for (const s of lama.students || []) await fb.db.collection('murid').doc(s.id).set({ nama: s.nama, kelompok: s.kelompok || '' });
      for (const r of lama.sessions) {
        const errs = (r.errors || []).map(e => ({ id: e.id, ws: (e.ws || []).map(k => k.split(':').length === 2 ? (e.s || r.surah) + ':' + k : k), q: e.q || '', kat: e.kat, bobot: e.bobot, poin: e.poin, catatan: e.catatan || '' }));
        const nama = ((lama.students || []).find(x => x.id === r.sid) || {}).nama || '';
        await fb.db.collection('setoran').doc(r.id).set({
          sid: r.sid, nama, tanggal: r.tanggal, mode: r.mode || 'surah', h1: r.h1 || 1, h2: r.h2 || r.h1 || 1, surah: r.surah || 1, dari: r.dari || 1, sampai: r.sampai || 1,
          errors: errs, catatan: r.catatan || '', nilai: r.nilai, huruf: r.huruf, maks: r.maks || 100, audioMurid: null, audioGuru: null,
          status: 'dinilai', dinilai: r.dibuat || Date.now(), dibuat: r.dibuat || Date.now(), sumber: 'guru', uid: ME.uid, catatanMurid: '',
        });
      }
      localStorage.setItem('tahsin-v1-diunggah', '1'); toast('Data lama berhasil dipindahkan'); viewAtur();
    } catch (e) { toast(errTeks(e)); b.disabled = false; b.textContent = '⬆️ Pindahkan data lama ke Firebase'; }
  };
  $('#aKeluar').onclick = keluar;
  gambarGuru();
  gambarVideoAtur();
  gambarKatAtur();
  $('#tSimpan').onclick = async () => {
    const tagihan = {
      aktif: $('#tAktif').checked, nominal: Math.max(0, Math.round(+$('#tNom').value || 0)),
      tenggat: Math.min(28, Math.max(1, Math.round(+$('#tTenggat').value || 3))), trialHari: Math.min(30, Math.max(0, Math.round(+$('#tTrial').value || 0))),
      info: $('#tInfo').value.trim().slice(0, 1000), wa: $('#tWa').value.trim().slice(0, 30),
    };
    if (tagihan.aktif && !TAG().aktif && !confirm('Aktifkan tagihan? Murid yang belum ditandai lunas bulan ini akan mendapat masa percobaan saat membuka aplikasi, lalu akunnya terkunci sampai pembayaran ditandai lunas.')) return;
    try { await fb.db.collection('config').doc('umum').set({ tagihan }, { merge: true }); CONF.tagihan = tagihan; toast('Pengaturan tagihan disimpan'); } catch (e) { toast(errTeks(e)); }
  };
}
function gambarKatAtur() {
  const el = $('#kList'); if (!el) return;
  const daftar = () => (CONF.katTambah || []).map(k => Object.assign({}, k));
  const simpan = async (baru, pesan) => {
    try { await fb.db.collection('config').doc('umum').set({ katTambah: baru }, { merge: true }); CONF.katTambah = baru; susunKategori(); toast(pesan); gambarKatAtur(); }
    catch (e) { toast(errTeks(e)); }
  };
  const aktif = daftar().filter(k => !k.arsip);
  el.innerHTML = aktif.length ? aktif.map(k => `<div class="row"><div class="g"><input class="kN" data-id="${esc(k.id)}" value="${esc(k.n)}" maxlength="50"></div>
      <select class="kB f0" data-id="${esc(k.id)}" style="width:auto"><option value="k"${k.b !== 'j' ? ' selected' : ''}>Khafi</option><option value="j"${k.b === 'j' ? ' selected' : ''}>Jali</option></select>
      <button class="o sm f0" data-hapus="${esc(k.id)}">Hapus</button></div>`).join('') + '<button class="w100" id="kSimpan" style="margin-top:6px">Simpan perubahan</button>'
    : '<div class="mu" style="margin-top:6px">Belum ada jenis tambahan.</div>';
  const namaDipakai = (n, kecuali) => KATEGORI.some(k => k.id !== kecuali && k.n.toLowerCase() === n.toLowerCase());
  $('#kAdd').onclick = () => {
    const n = $('#kBaru').value.trim();
    if (!n) { toast('Isi nama jenis kesalahan'); return; }
    if (namaDipakai(n)) { toast('Jenis kesalahan itu sudah ada'); return; }
    const id = 'x' + Date.now().toString(36);
    simpan([...daftar(), { id, n, b: $('#kBaruB').value }], `"${n}" ditambahkan`);
  };
  if (!aktif.length) return;
  $('#kSimpan').onclick = () => {
    const baru = daftar();
    for (const i of el.querySelectorAll('.kN')) {
      const n = i.value.trim(), k = baru.find(x => x.id === i.dataset.id);
      if (!n) { toast('Nama jenis kesalahan tidak boleh kosong'); return; }
      if (namaDipakai(n, k.id)) { toast(`"${n}" sudah ada`); return; }
      k.n = n; k.b = el.querySelector(`.kB[data-id="${k.id}"]`).value;
    }
    simpan(baru, 'Jenis kesalahan disimpan');
  };
  el.querySelectorAll('[data-hapus]').forEach(b => b.onclick = () => {
    const k = daftar().find(x => x.id === b.dataset.hapus);
    if (!confirm(`Hapus jenis "${k.n}"? Kesalahan yang sudah tercatat dengan jenis ini tetap tersimpan dan tetap tampil di rekap.`)) return;
    simpan(daftar().map(x => x.id === k.id ? Object.assign(x, { arsip: true }) : x), `"${k.n}" dihapus`);
  });
}
async function gambarVideoAtur() {
  const el = $('#vList'); if (!el) return;
  let rows = [];
  try { const d = await fb.db.collection('config').doc('publik').get(); rows = (d.exists && d.data().video) || []; } catch (e) { }
  if (!$('#vList')) return;
  while (rows.length < VIDEO_JUDUL.length) rows.push({ judul: VIDEO_JUDUL[rows.length], url: '' });
  const baris = (v, i) => `<div class="vRow" style="border-top:1px solid var(--bd);padding:8px 0;margin-top:6px">
      <label style="margin-top:0">Judul video ${i + 1}</label><input class="vJ" value="${esc(v.judul || '')}">
      <label>Link YouTube</label><input class="vU" type="url" inputmode="url" autocapitalize="none" placeholder="https://youtu.be/…" value="${esc(v.url || '')}"></div>`;
  const gambar = () => { el.innerHTML = rows.map(baris).join(''); };
  const ambil = () => [...el.querySelectorAll('.vRow')].map(r => ({ judul: r.querySelector('.vJ').value.trim(), url: r.querySelector('.vU').value.trim() }));
  gambar();
  $('#vAdd').onclick = () => { rows = ambil(); rows.push({ judul: '', url: '' }); gambar(); };
  $('#vSimpan').onclick = async () => {
    const semua = ambil(), salah = semua.find(v => v.url && !urlAman(v.url));
    if (salah) { toast('Link harus link YouTube (youtube.com atau youtu.be): ' + salah.url); return; }
    const video = semua.filter(v => v.url);
    try { await fb.db.collection('config').doc('publik').set({ video }); VIDEO = video; localStorage.setItem(VIDEO_KEY, JSON.stringify(video)); toast(video.length ? `${video.length} video disimpan` : 'Video panduan disembunyikan'); }
    catch (e) { toast(e.code && e.code.includes('permission') ? 'Gagal: aturan Firebase belum diperbarui (lihat README).' : errTeks(e)); }
  };
}
// Daftar ustadz/ustadzah: guru utama (config.js) + guru tambahan (config/guru)
function gambarGuru() {
  const el = $('#gList'); if (!el) return;
  const daftar = GURU.daftar || [];
  const utama = emailUtama().map(e => ({ email: e, nama: (daftar.find(g => g.email === e) || {}).nama || CONF.guru || '', utama: true }));
  const semua = [...utama, ...daftar.filter(g => !emailUtama().includes(g.email))];
  el.innerHTML = semua.map((g, i) => `<div class="row"><div class="g">
      ${ME.admin ? `<input class="gN" data-e="${esc(g.email)}" value="${esc(g.nama)}" placeholder="nama untuk tanda tangan laporan">` : `<b>${esc(g.nama || '(tanpa nama)')}</b>`}
      <div class="mu">${esc(g.email)}${g.utama ? ' · guru utama' : ''}${g.email === ME.email ? ' · Anda' : ''}</div></div>
      ${ME.admin && !g.utama ? `<button class="o sm f0" data-hapus="${esc(g.email)}">Hapus</button>` : ''}</div>`).join('')
    + (ME.admin ? '<button class="w100" id="gSimpan" style="margin-top:6px">Simpan nama</button>' : '');
  if (!ME.admin) return;
  const simpan = async daftarBaru => {
    try { await fb.db.collection('config').doc('guru').set({ daftar: daftarBaru, emails: daftarBaru.map(g => g.email) }); toast('Daftar ustadz/ustadzah disimpan'); }
    catch (e) { toast(errTeks(e)); }
  };
  const ambil = () => [...el.querySelectorAll('.gN')].map(i => ({ email: i.dataset.e, nama: i.value.trim() }));
  $('#gSimpan').onclick = () => simpan(ambil());
  el.querySelectorAll('[data-hapus]').forEach(b => b.onclick = () => {
    if (!confirm(`Hapus ${b.dataset.hapus} dari daftar ustadz/ustadzah? Ia tidak bisa menilai lagi.`)) return;
    simpan(ambil().filter(g => g.email !== b.dataset.hapus));
  });
  $('#gAdd').onclick = () => {
    const nama = $('#gNama').value.trim(), email = $('#gEmail').value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast('Email belum benar'); return; }
    if (ambil().some(g => g.email === email)) { toast('Email ini sudah terdaftar'); return; }
    simpan([...ambil(), { email, nama }]);
  };
}

// =================================================================
//                              MURID
// =================================================================
const KIRIM_KEY = 'tahsin-kirim';
let kirim = null, kirimAudio = null;
function mulaiMurid(u) {
  ROLE = 'murid'; ME = { uid: u.uid };
  if (pendingKode) { const k = pendingKode; pendingKode = null; return daftarKode(k); }
  say('Memuat…');
  fb.db.collection('akses').doc(u.uid).get().then(a => {
    if (!a.exists) return viewGabung();
    if (!a.data().sid) return pilihNama();
    ME.sid = a.data().sid; jalankanMurid();
  }).catch(e => viewGabung(errTeks(e)));
}
// ---------- Pintu masuk: pilih kelas (setoran tahsin / penyempurnaan huruf) ----------
// Ditampilkan setiap kali aplikasi dibuka. PINTU hanya disimpan di memori.
let PINTU = null;
function judulApp() {
  const h = document.querySelector('header h1'); if (h) h.textContent = PINTU === 'huruf' ? '🔤 Penyempurnaan Huruf' : PINTU === 'tahsin' ? '📖 Catatan Tahsin' : '📚 Husnul Adaa';
  let b = $('#menuBtn');
  if (fb && fb.auth.currentUser && PINTU) {
    if (!b) { document.querySelector('header').insertAdjacentHTML('beforeend', '<button class="o sm f0" id="menuBtn" style="white-space:nowrap">🏠 Menu</button>'); b = $('#menuBtn'); }
    b.onclick = () => { stopAll(); tutupSheet(); kePintu(); };
  } else if (b) b.remove();
}
function kePintu() { PINTU = null; ROLE = null; $('#nav').style.display = 'none'; judulApp(); viewPintu(); }
function viewPintu() {
  $('#sub').textContent = 'Husnul Adaa · Pembelajaran Al-Qur\'an';
  say(`<h2>Assalamu'alaikum 👋</h2><div class="mu">Mau masuk ke kelas mana?</div>
    <button class="big2" id="pTahsin">📖 Kelas Setoran Tahsin<small>Kirim setoran bacaan, penilaian, koreksi & perbaikan</small></button>
    <button class="big2 o" id="pHuruf">🔤 Kelas Penyempurnaan Huruf<small>Penilaian makhraj & sifat huruf hijaiyah, dengan latihan</small></button>`);
  $('#pTahsin').onclick = () => masukPintu('tahsin');
  $('#pHuruf').onclick = () => masukPintu('huruf');
}
function masukPintu(p) {
  PINTU = p; judulApp();
  const u = fb.auth.currentUser;
  if (!u) return p === 'huruf' ? hLanding() : viewLanding();
  if (u.isAnonymous) {
    if (p === 'tahsin') return mulaiMurid(u);
    return hMulaiPeserta(u);
    // Perangkat murid tahsin: kelas huruf dikelola ustadz/ustadzah
    say(`<h2>🔤 Kelas Penyempurnaan Huruf</h2>
      <div>Kelas ini diisi dan dinilai oleh ustadz/ustadzah. Perangkat ini sedang masuk sebagai <b>murid tahsin</b>.</div>
      <button class="w100" id="hgLogin" style="margin-top:12px">Masuk sebagai ustadz/ustadzah</button>
      <button class="o w100" id="hgBalik" style="margin-top:8px">Kembali</button>
      <div class="mu" style="margin-top:8px">Bila masuk sebagai ustadz/ustadzah, perangkat ini keluar dari akun murid; untuk menyetor lagi perlu kode kelas.</div>`);
    $('#hgBalik').onclick = kePintu;
    $('#hgLogin').onclick = () => { if (confirm('Keluar dari akun murid di perangkat ini?')) { PINTU = 'huruf'; fb.auth.signOut(); } };
    return;
  }
  cekGuru(u);
}
function viewLanding() {
  $('#sub').textContent = 'Husnul Adaa · Setoran & penilaian bacaan Al-Qur\'an';
  say(`<h2>📖 Kelas Setoran Tahsin</h2><div class="mu">Silakan pilih:</div>
    <button class="big2" id="lMurid">🎙️ Saya murid<small>Kirim setoran bacaan & lihat hasil koreksi</small></button>
    <button class="big2 o" id="lGuru">📝 Saya ustadz/ustadzah<small>Menilai setoran murid</small></button>
    <div id="lVideo">${tombolVideo('lVid', '')}</div>
    <button class="o w100" id="lPintu" style="margin-top:8px">‹ Kembali ke pilihan kelas</button>`);
  $('#lPintu').onclick = kePintu;
  $('#lMurid').onclick = () => viewGabung();
  const pasangV = () => { const el = $('#lVideo'); if (!el) return; el.innerHTML = tombolVideo('lVid', ''); if ($('#lVid')) $('#lVid').onclick = sheetVideo; };
  pasangV(); muatVideo().then(pasangV);
  $('#lGuru').onclick = viewLoginGuru;
}
function viewGabung(pesan) {
  say(`<h2>Masuk sebagai murid</h2>
    <div class="mu">Masukkan kode kelas dari ustadz/ustadzah (biasanya dikirim di grup WhatsApp).</div>
    ${pesan ? `<div style="color:var(--rd);margin-top:6px">${esc(pesan)}</div>` : ''}
    <label>Kode kelas</label><input id="gKode" autocomplete="off" autocapitalize="none" placeholder="kode kelas">
    <button class="w100" id="gOk" style="margin-top:10px">Lanjut</button>
    <button class="o w100" id="gBalik" style="margin-top:8px">Kembali</button>`);
  $('#gOk').onclick = async () => {
    const k = $('#gKode').value.trim(); if (!k) { toast('Isi kode kelas'); return; }
    $('#gOk').disabled = true; $('#gOk').textContent = 'Memeriksa…';
    if (!fb.auth.currentUser) {
      pendingKode = k;
      try { await fb.auth.signInAnonymously(); } catch (e) { pendingKode = null; viewGabung(e.code === 'auth/operation-not-allowed' ? 'Login murid belum diaktifkan (Anonymous sign-in di Firebase).' : errTeks(e)); }
    } else daftarKode(k);
  };
  $('#gBalik').onclick = () => fb.auth.currentUser ? keluar() : viewLanding();
}
async function daftarKode(k) {
  try {
    await fb.db.collection('akses').doc(fb.auth.currentUser.uid).set({ kode: k, sid: '', t: Date.now() });
    pilihNama();
  } catch (e) { viewGabung(e.code && e.code.includes('permission') ? 'Kode kelas salah. Periksa lagi kodenya.' : errTeks(e)); }
}
async function pilihNama() {
  say('Memuat daftar nama…');
  let list;
  try { list = (await fb.db.collection('murid').get()).docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => a.nama.localeCompare(b.nama, 'id')); }
  catch (e) { return viewGabung('Kode kelas sudah tidak berlaku. Masukkan kode yang baru.'); }
  say(`<h2>Pilih nama Anda</h2>
    <input id="nCari" placeholder="cari nama…" autocomplete="off">
    <div class="namalist" id="nList">${list.map(m => `<button data-id="${m.id}" data-n="${esc(m.nama.toLowerCase())}">${esc(m.nama)}${m.kelompok ? ` <span class="mu">· ${esc(m.kelompok)}</span>` : ''}</button>`).join('') || '<div class="empty">Belum ada nama murid. Minta ustadz/ustadzah menambahkan nama Anda.</div>'}</div>
    <div class="mu" style="margin-top:10px">Nama tidak ada? Minta ustadz/ustadzah menambahkannya, lalu buka lagi aplikasi ini.</div>`);
  $('#nCari').oninput = e => { const q = e.target.value.toLowerCase(); document.querySelectorAll('#nList button').forEach(b => b.style.display = b.dataset.n.includes(q) ? '' : 'none'); };
  document.querySelectorAll('#nList button').forEach(b => b.onclick = async () => {
    const m = list.find(x => x.id === b.dataset.id);
    if (!confirm(`Anda adalah ${m.nama}?`)) return;
    try { await fb.db.collection('akses').doc(fb.auth.currentUser.uid).update({ sid: m.id, t: Date.now() }); ME.sid = m.id; jalankanMurid(); }
    catch (e) { toast(errTeks(e)); }
  });
}
let SAYA = null, subPenuh = [], mulaiTrial = false;
function jalankanMurid() {
  stopAll(); stopPenuh();
  const db = fb.db; SAYA = null; mulaiTrial = false; let confAda = false;
  const putus = e => { stopAll(); stopPenuh(); viewGabung(e && e.code && e.code.includes('permission') ? 'Kode kelas sudah diganti. Masukkan kode yang baru.' : errTeks(e)); };
  const cek = () => { if (confAda && SAYA) cekBayar(); };
  unsub.push(db.collection('config').doc('umum').onSnapshot(d => { CONF = Object.assign(clone(DEFAULT_CONF), d.exists ? d.data() : {}); susunKategori(); confAda = true; judulMurid(); cek(); }, putus));
  unsub.push(db.collection('murid').doc(ME.sid).onSnapshot(d => {
    if (!d.exists) { stopAll(); stopPenuh(); return pilihNama(); }
    SAYA = Object.assign({ id: d.id }, d.data()); cek();
  }, putus));
  const tm = setInterval(cek, 60000); unsub.push(() => clearInterval(tm));
}
function stopPenuh() { subPenuh.forEach(f => { try { f(); } catch (e) { } }); subPenuh = []; }
function cekBayar() {
  const st = statusBayar(SAYA);
  if (st.s === 'baru') { // pertama kali masuk: mulai masa percobaan (waktu dari server)
    if (!mulaiTrial) { mulaiTrial = true; fb.db.collection('murid').doc(ME.sid).update({ trialMulai: firebase.firestore.FieldValue.serverTimestamp() }).catch(e => { mulaiTrial = false; toast(errTeks(e)); }); }
    return;
  }
  infoBayar(st);
  if (!st.buka) { if (subPenuh.length || !$('#kunciBayar')) { stopPenuh(); viewKunci(st); } return; }
  if (!subPenuh.length) mulaiPenuh();
}
function mulaiPenuh() {
  const db = fb.db;
  const putus = e => {
    stopPenuh();
    if (!(e && e.code && e.code.includes('permission'))) return viewGabung(errTeks(e));
    // Ditolak: kode kelas diganti, atau server menganggap tagihan belum dibayar
    db.collection('murid').doc(ME.sid).get().then(() => viewKunci(Object.assign(statusBayar(SAYA), { s: 'kunci', buka: false })))
      .catch(() => { stopAll(); viewGabung('Kode kelas sudah diganti. Masukkan kode yang baru.'); });
  };
  subPenuh.push(db.collection('murid').onSnapshot(s => { MURID = s.docs.map(d => Object.assign({ id: d.id }, d.data())); judulMurid(); segarkan(); }, putus));
  subPenuh.push(db.collection('setoran').where('sid', '==', ME.sid).onSnapshot(s => {
    SETORAN = s.docs.map(d => Object.assign({ id: d.id }, d.data())); segarkan();
  }, putus));
  pasangNav([
    { id: 'kirim', i: '🎙️', n: 'Kirim setoran', f: viewKirim },
    { id: 'saya', i: '🗂️', n: 'Setoran saya', f: viewSaya },
    { id: 'kelas', i: '👂', n: 'Simak kelas', f: viewKelas },
    { id: 'akun', i: '👤', n: 'Akun', f: viewAkun },
  ]);
  keTab(location.hash.includes('s=') ? 'saya' : 'kirim');
  terimaShare();
  bukaDariLink();
}
// Pita pengingat di bawah judul (masa percobaan / tagihan belum dibayar)
function infoBayar(st) {
  let el = $('#bayarBar');
  if (!el) { document.querySelector('header').insertAdjacentHTML('afterend', '<div id="bayarBar"></div>'); el = $('#bayarBar'); }
  const t = TAG(), nominal = t.nominal ? ` (${rupiah(t.nominal)})` : '';
  const teks = st.s === 'trial' ? `🆓 Masa percobaan gratis sampai <b>${fmtJam(st.sampai)}</b>. Setelah itu, lanjutkan dengan membayar tagihan ${namaBulan(st.k)}${nominal}.`
    : st.s === 'tenggat' ? `⏳ Tagihan <b>${namaBulan(st.k)}</b>${nominal} belum dibayar. Aplikasi terkunci mulai tanggal ${st.batas + 1} bila belum ada konfirmasi pembayaran.` : '';
  el.style.cssText = teks ? 'max-width:720px;margin:8px auto 0;padding:9px 12px;border-radius:10px;background:#fff4dc;color:#6b4700;font-size:14px;line-height:1.4' : 'display:none';
  el.innerHTML = teks ? teks + (st.s !== 'kunci' ? ' <a href="#" id="bbBayar" style="color:inherit;font-weight:600">Cara bayar</a>' : '') : '';
  if ($('#bbBayar')) $('#bbBayar').onclick = ev => { ev.preventDefault(); sheet(`<h2>💳 Pembayaran</h2>${htmlBayar(st)}<button class="o w100" id="bbTutup" style="margin-top:8px">Tutup</button>`); pasangBayar(st); $('#bbTutup').onclick = tutupSheet; };
}
function htmlBayar(st) {
  const t = TAG();
  return `<div class="row" style="border:0;padding:4px 0"><div class="g"><div class="mu">Tagihan ${namaBulan(st.k)}</div><b style="font-size:22px">${t.nominal ? rupiah(t.nominal) : '-'}</b></div></div>
    ${t.info ? `<div style="white-space:pre-wrap;background:var(--bg);border-radius:10px;padding:10px;margin-top:6px">${esc(t.info)}</div>` : ''}
    ${t.wa ? '<button class="w100" id="byWa" style="margin-top:10px">📤 Konfirmasi pembayaran via WhatsApp</button>' : ''}
    <div class="mu" style="margin-top:6px">Setelah membayar, kirim bukti transfer ke ustadz/ustadzah. Akun terbuka otomatis begitu pembayaran dikonfirmasi.</div>`;
}
function pasangBayar(st) {
  const t = TAG(), b = $('#byWa'); if (!b) return;
  b.onclick = () => {
    const nama = (SAYA || {}).nama || '';
    const pesan = `Assalamu'alaikum ustadz/ustadzah. Saya *${nama}* (${S().kelas || 'kelas tahsin'}) sudah membayar tagihan *${namaBulan(st.k)}*${t.nominal ? ' sebesar ' + rupiah(t.nominal) : ''}. Berikut bukti transfernya. Mohon dikonfirmasi 🙏`;
    window.open(`https://wa.me/${String(t.wa).replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(pesan)}`, '_blank');
  };
}
function viewKunci(st) {
  $('#nav').style.display = 'none';
  const pertama = st.s === 'kunci' && !st.pernahBayar && SAYA && SAYA.trialMulai;
  $('#app').innerHTML = `<div class="c" id="kunciBayar" style="border-color:var(--rd)">
    <h2>🔒 Akun terkunci</h2>
    <div>${pertama ? `Masa percobaan gratis Anda sudah selesai. Jazākumullāhu khairan sudah mencoba belajar bersama kami 🙏<br><br>Bila ingin <b>melanjutkan</b>, silakan bayar tagihan bulan ini. Pembayaran menjadi tanda Anda lanjut belajar.`
      : `Tagihan bulan <b>${namaBulan(st.k)}</b> belum dibayar. Akun akan terbuka kembali setelah pembayaran dikonfirmasi ustadz/ustadzah.`}</div>
    <div style="margin-top:10px">${htmlBayar(st)}</div></div>
  <div class="c"><div class="mu">Masuk dengan nama: <b>${esc((SAYA || {}).nama || '')}</b></div>
    <button class="o w100" id="kbGanti" style="margin-top:8px">Bukan saya / ganti nama</button>
    <button class="o w100" id="kbKeluar" style="margin-top:8px">Keluar</button></div>`;
  pasangBayar(st);
  $('#kbGanti').onclick = () => { stopAll(); stopPenuh(); pilihNama(); };
  $('#kbKeluar').onclick = () => { if (confirm('Keluar? Untuk masuk lagi perlu kode kelas.')) keluar(); };
}
function judulMurid() { const m = student(ME.sid); $('#sub').textContent = `${S().kelas || 'Husnul Adaa'} · ${m ? m.nama : ''}`; }
let kunciTerakhir = null;
const setoranTertunda = () => SETORAN.find(perluPerbaikan);
const kunciKirim = () => { const t = setoranTertunda(); return t ? t.id + ':' + t.pStatus : ''; };
function viewKirim() {
  kunciTerakhir = kunciKirim();
  const tunda = setoranTertunda();
  if (tunda) {
    $('#app').innerHTML = `<div class="c" style="border-color:var(--wn)">
      <h2>🔁 Kirim rekaman perbaikan dulu</h2>
      <div class="mu">Setoran <b>${esc(bacaanSingkat(tunda))}</b> (${fmtHariTgl(tunda.tanggal)}) perlu diperbaiki${tunda.pStatus === 'ulang' ? ' lagi' : ''}. Kirim rekaman perbaikannya dulu; setelah terkirim, Anda langsung bisa menyetor halaman berikutnya tanpa menunggu disimak.</div>
      <button class="w100" id="kP" style="margin-top:10px">🔁 Buka koreksi & kirim perbaikan</button></div>`;
    $('#kP').onclick = () => lihatSetoran(tunda.id);
    return;
  }
  if (!kirim) {
    try { kirim = JSON.parse(localStorage.getItem(KIRIM_KEY)); } catch (e) { kirim = null; }
    if (!kirim || typeof kirim !== 'object') kirim = { mode: 'hal', h1: 1, h2: 1, surah: 1, dari: 1, sampai: 7, catatan: '' };
    kirim.tanggal = today();
  }
  const simpanK = () => localStorage.setItem(KIRIM_KEY, JSON.stringify(Object.assign({}, kirim, { tanggal: undefined })));
  const m = student(ME.sid);
  $('#app').innerHTML = `
  <div class="c"><h2>Kirim setoran baru</h2>
    <label>Nama</label><input id="kNama" value="${esc(m ? m.nama : '')}" disabled>
    <div class="r"><div><label>Tanggal</label><input type="date" id="kTgl" value="${esc(kirim.tanggal)}"></div><div class="f0" style="width:110px"><label>Hari</label><input id="kHari" value="${hariDari(kirim.tanggal)}" disabled></div></div>
  </div>
  <div class="c"><h2>Bacaan yang disetor</h2><div id="kBacaan"></div></div>
  <div class="c"><h2>🎙️ Suara bacaan</h2>
    <div class="mu" style="margin-bottom:6px">Rekam langsung seperti voice note, atau pilih file suara yang sudah ada (misal voice note WhatsApp).</div>
    <div id="kAud"></div></div>
  <div class="c"><label style="margin-top:0">Pesan untuk ustadz/ustadzah (opsional)</label>
    <textarea id="kCat" placeholder="misal: mohon dikoreksi bacaan mad-nya">${esc(kirim.catatan || '')}</textarea>
    <button class="w100" id="kOk" style="margin-top:10px">📤 Kirim setoran</button></div>`;
  pasangBacaan($('#kBacaan'), kirim, simpanK);
  const perekam = pasangPerekam($('#kAud'), { blob: kirimAudio, label: 'Suara bacaan', onBlob: b => kirimAudio = b });
  $('#kTgl').onchange = e => { kirim.tanggal = e.target.value || today(); $('#kHari').value = hariDari(kirim.tanggal); };
  $('#kCat').oninput = e => { kirim.catatan = e.target.value; simpanK(); };
  $('#kOk').onclick = async () => {
    if (perekam.sedangRekam()) { toast('Selesaikan rekaman dulu (tombol ■ Selesai)'); return; }
    if (!kirimAudio) { toast('Rekam suara atau pilih file suara dulu'); return; }
    rapikan(kirim);
    const b = $('#kOk'); b.disabled = true;
    try {
      const au = await unggahAudio(kirimAudio, ME.sid, p => b.textContent = `Mengunggah suara ${Math.round(p * 100)}%`);
      b.textContent = 'Mengirim…';
      const ref = fb.db.collection('setoran').doc();
      const data = {
        sid: ME.sid, nama: (student(ME.sid) || {}).nama || '', uid: ME.uid, sumber: 'murid', tanggal: kirim.tanggal, mode: kirim.mode,
        h1: kirim.h1, h2: kirim.h2, surah: kirim.surah, dari: kirim.dari, sampai: kirim.sampai, catatanMurid: (kirim.catatan || '').trim().slice(0, 500),
        audioMurid: au, status: 'baru', dibuat: Date.now(),
      };
      await ref.set(data);
      kirimAudio = null;
      // siapkan setoran berikutnya: lanjut ke halaman setelahnya
      const n = kirim.h2 - kirim.h1;
      Object.assign(kirim, { h1: Math.min(JUMLAH_HAL, kirim.h2 + 1), h2: Math.min(JUMLAH_HAL, kirim.h2 + 1 + n), catatan: '' });
      simpanK();
      keTab('saya');
      sheetTerkirim(Object.assign({ id: ref.id }, data));
    } catch (e) {
      toast(e.code && e.code.includes('permission') && student(ME.sid) && student(ME.sid).tunda
        ? 'Belum bisa setor halaman baru: kirim dulu rekaman perbaikan yang diminta.' : 'Gagal mengirim: ' + errTeks(e));
      b.disabled = false; b.textContent = '📤 Kirim setoran';
    }
  };
}
async function viewSaya() {
  try { await quran(); } catch (e) { }
  if (tab !== 'saya') return;
  const ss = [...SETORAN].sort((a, b) => b.dibuat - a.dibuat);
  const dinilai = ss.filter(sudahDinilai), avg = dinilai.length ? Math.round(dinilai.reduce((a, s) => a + s.nilai, 0) / dinilai.length * 10) / 10 : null;
  $('#app').innerHTML = `<div class="c"><h2>Setoran saya</h2>${avg != null ? `<div class="mu">${dinilai.length} setoran dinilai · rata-rata ${avg} (${esc(huruf(avg))})</div>` : ''}
      ${dinilai.length ? `<details style="margin-top:8px"><summary><b>📊 Rekap kesalahan saya</b> <span class="mu">(dari yang paling sering)</span></summary><div id="sRekap" style="margin-top:6px">${rekapHtml(dinilai)}</div></details>` : ''}</div>
    <div class="c">${ss.length ? ss.map(s => `<div class="row" data-s="${s.id}" style="cursor:pointer">
      <div class="g"><b>${esc(bacaanSingkat(s))}</b><div class="mu">${fmtHariTgl(s.tanggal)}${sudahDinilai(s) ? ` · ${(s.errors || []).length} koreksi${s.audioGuru ? ' · 🎙️ ada koreksi suara' : ''}` : ''}</div></div>
      ${sudahDinilai(s) ? `<b style="font-size:18px">${s.nilai}</b><span class="grade">${esc(s.huruf)}</span>` : '<span class="pill">Menunggu dinilai</span>'}</div>
      ${s.pStatus ? `<div style="margin:-4px 0 8px">${pillPerbaikan(s)}${perluPerbaikan(s) ? ' <span class="mu">ketuk setoran di atas untuk mengirim</span>' : ''}</div>` : ''}`).join('') : '<div class="empty">Belum ada setoran. Kirim setoran pertama di menu 🎙️ Kirim setoran.</div>'}</div>`;
  document.querySelectorAll('[data-s]').forEach(r => r.onclick = () => lihatSetoran(r.dataset.s));
}
// ---------- Simak kelas: murid menyimak setoran teman yang sudah dinilai ----------
let KELAS = null;
const fKelas = { sid: '', kat: '', hal: '' };
const halamanSetoran = r => r.mode === 'hal' ? [r.h1, r.h2] : [halamanAyat(r.surah, r.dari), halamanAyat(r.surah, r.sampai)];
async function viewKelas() {
  try { await quran(); } catch (e) { }
  if (!KELAS) {
    $('#app').innerHTML = '<div class="c mu">Memuat setoran kelas…</div>';
    try {
      const s = await fb.db.collection('setoran').where('dinilai', '>', 0).orderBy('dinilai', 'desc').limit(100).get();
      KELAS = s.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(sudahDinilai);
    } catch (e) { if (tab === 'kelas') $('#app').innerHTML = `<div class="c">Tidak bisa memuat setoran kelas: ${esc(errTeks(e))}<button class="o w100" id="kR" style="margin-top:8px">Coba lagi</button></div>`; if ($('#kR')) $('#kR').onclick = viewKelas; return; }
  }
  if (tab === 'kelas') gambarKelas();
}
function gambarKelas() {
  const hal = Math.floor(+fKelas.hal) || 0;
  const list = KELAS.filter(r => (!fKelas.sid || r.sid === fKelas.sid)
      && (!fKelas.kat || (r.errors || []).some(e => e.kat === fKelas.kat))
      && (!hal || (() => { const [a, b] = halamanSetoran(r); return hal >= a && hal <= b; })()))
    .sort((a, b) => (b.tanggal + b.dibuat).localeCompare(a.tanggal + a.dibuat));
  $('#app').innerHTML = `<div class="c"><h2>👂 Simak bacaan teman</h2>
    <div class="mu">Dengarkan bacaan teman sekelas beserta koreksi ustadz/ustadzah, lalu pelajari kesalahannya agar tidak terulang.</div>
    <div class="r" style="margin-top:8px"><div><label>Murid</label><select id="kM">${optMurid(fKelas.sid, 'Semua murid')}</select></div>
      <div class="f0" style="width:110px"><label>Halaman</label><input id="kH" type="number" inputmode="numeric" min="1" max="${JUMLAH_HAL}" value="${esc(fKelas.hal)}" placeholder="semua"></div></div>
    <label>Jenis kesalahan</label><select id="kK"><option value="">Semua jenis</option>${KATEGORI.map(k => `<option value="${k.id}"${k.id === fKelas.kat ? ' selected' : ''}>${esc(k.n)}</option>`).join('')}</select>
    <button class="o sm" id="kR" style="margin-top:8px">↻ Muat ulang</button></div>
  <div class="c">${list.length ? list.map(r => {
      const errs = r.errors || [], n = fKelas.kat ? errs.filter(e => e.kat === fKelas.kat).length : errs.length;
      return `<div class="row" data-s="${r.id}" style="cursor:pointer"><div class="g"><b>${esc(namaDari(r))}</b>${r.sid === ME.sid ? ' <span class="tag">saya</span>' : ''}
        <div class="mu">${fmtHariTgl(r.tanggal)} · ${esc(bacaanSingkat(r))} · ${n} kesalahan${fKelas.kat ? ' ' + esc(katNama(fKelas.kat)) : ''}${r.audioGuru ? ' · 🎙️ koreksi suara' : ''}</div></div>
        <b style="font-size:18px">${r.nilai}</b><span class="grade">${esc(r.huruf)}</span></div>`; }).join('') : '<div class="empty">Belum ada setoran yang cocok.</div>'}
    ${KELAS.length >= 100 ? '<div class="mu" style="margin-top:6px">Menampilkan 100 penilaian terbaru.</div>' : ''}</div>`;
  $('#kM').onchange = e => { fKelas.sid = e.target.value; gambarKelas(); };
  $('#kK').onchange = e => { fKelas.kat = e.target.value; gambarKelas(); };
  $('#kH').onchange = e => { fKelas.hal = e.target.value; gambarKelas(); };
  $('#kR').onclick = () => { KELAS = null; viewKelas(); };
  document.querySelectorAll('[data-s]').forEach(x => x.onclick = () => lihatSetoran(x.dataset.s));
}

function viewAkun() {
  const m = student(ME.sid);
  $('#app').innerHTML = `<div class="c"><h2>Akun</h2>
    <div>Nama: <b>${esc(m ? m.nama : '-')}</b></div><div class="mu">${esc(S().kelas || '')}</div>
    <button class="o w100" id="uGanti" style="margin-top:10px">Bukan saya / ganti nama</button>
    <button class="o w100" id="uKeluar" style="margin-top:8px">Keluar</button>
    <div id="uVideo">${tombolVideo('uVid')}</div></div>
    <div class="c mu">Tips: pasang aplikasi ini di layar utama HP agar mudah dibuka (iPhone: Safari → Bagikan → Tambah ke Layar Utama; Android: Chrome → ⋮ → Install app).</div>`;
  $('#uGanti').onclick = () => { stopAll(); pilihNama(); };
  const st = statusBayar(SAYA);
  if (st.s !== 'off') { $('#app').firstElementChild.insertAdjacentHTML('beforeend', `<div style="margin-top:12px;border-top:1px solid var(--bd);padding-top:10px"><b>💳 Pembayaran</b><div style="margin-top:4px">${tagBayar(st)}</div>${st.s === 'bebas' || st.s === 'lunas' ? '' : htmlBayar(st)}</div>`); pasangBayar(st); }
  const pasangV = () => { const el = $('#uVideo'); if (!el) return; el.innerHTML = tombolVideo('uVid'); if ($('#uVid')) $('#uVid').onclick = sheetVideo; };
  pasangV(); muatVideo().then(pasangV);
  $('#uKeluar').onclick = () => { if (confirm('Keluar? Untuk masuk lagi perlu kode kelas.')) keluar(); };
}

// ---------- Audio yang dibagikan dari WhatsApp (Android) ----------
async function terimaShare() {
  if (!new URLSearchParams(location.search).has('shared') || !('caches' in window)) return;
  history.replaceState(null, '', location.pathname + location.hash);
  try {
    const c = await caches.open('tahsin-audio'), r = await c.match('draft-audio');
    if (!r) return;
    const blob = await r.blob(); await c.delete('draft-audio');
    blob._dur = await ukurDurasi(blob);
    if (ROLE === 'murid') { kirimAudio = blob; keTab('kirim'); toast('🎧 Voice note diterima. Lengkapi detail lalu kirim.'); return; }
    sheet(`<h2>Voice note diterima</h2><div class="mu">Pakai untuk apa?</div>
      <button class="big2" id="shM">🎧 Audio bacaan murid<small>Lampirkan ke penilaian yang sedang dikerjakan</small></button>
      <button class="big2 o" id="shG">🎙️ Koreksi suara guru<small>Untuk didengar murid bersama koreksi teks</small></button>`);
    $('#shM').onclick = () => { if (draft.audioMurid) draft.hapusAudio.push(draft.audioMurid.id); draft.audioMurid = null; audioBaru.murid = blob; saveDraft(); tutupSheet(); keTab('nilai'); };
    $('#shG').onclick = () => { if (draft.audioGuru) draft.hapusAudio.push(draft.audioGuru.id); draft.audioGuru = null; audioBaru.guru = blob; saveDraft(); tutupSheet(); keTab('nilai'); };
  } catch (e) { }
}

// ---------- Login guru ----------
function authErr(e) {
  const c = e && e.code || '';
  return ({
    'auth/invalid-email': 'Format email salah.', 'auth/user-not-found': 'Email belum terdaftar. Ketuk Daftar akun baru.',
    'auth/wrong-password': 'Password salah.', 'auth/invalid-credential': 'Email atau password salah.', 'auth/invalid-login-credentials': 'Email atau password salah.',
    'auth/email-already-in-use': 'Email sudah terdaftar. Ketuk Masuk.', 'auth/weak-password': 'Password minimal 6 karakter.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.', 'auth/network-request-failed': 'Tidak ada internet.',
    'auth/popup-blocked': 'Popup diblokir browser. Gunakan email & password.',
  })[c] || (e && e.message) || String(e);
}
function viewLoginGuru() {
  say(`<h2>${PINTU === 'huruf' ? 'Masuk sebagai ustadz/ustadzah atau perwakilan' : 'Masuk sebagai ustadz/ustadzah'}</h2>
    <div class="mu">${PINTU === 'huruf' ? 'Gunakan email yang didaftarkan sebagai guru, atau email perwakilan yang ditambahkan guru di kelas huruf.' : 'Gunakan email yang didaftarkan sebagai guru di pengaturan aplikasi.'}</div>
    <div id="lMsg" style="color:var(--rd);margin-top:6px"></div>
    <label>Email</label><input id="em" type="email" autocomplete="email" autocapitalize="none">
    <label>Password</label><input id="pw" type="password" autocomplete="current-password" placeholder="minimal 6 karakter">
    <button id="lg" class="w100" style="margin-top:10px">Masuk</button>
    <div class="r" style="margin-top:8px"><button id="rg" class="o">Daftar akun baru</button><button id="fp" class="o">Lupa password</button></div>
    <div class="mu" style="text-align:center;margin:14px 0 6px">atau</div>
    <button id="gl" class="o w100">Masuk dengan Google</button>
    <button id="bk" class="o w100" style="margin-top:8px">Kembali</button>`);
  const msg = t => $('#lMsg').textContent = t, cred = () => [$('#em').value.trim(), $('#pw').value];
  const busy = on => ['#lg', '#rg', '#fp'].forEach(s => $(s).disabled = on);
  $('#lg').onclick = () => { const c = cred(); if (!c[0]) return msg('Isi email.'); busy(true); fb.auth.signInWithEmailAndPassword(c[0], c[1]).catch(e => { msg(authErr(e)); busy(false); }); };
  $('#rg').onclick = () => { const c = cred(); if (!c[0]) return msg('Isi email.'); busy(true); fb.auth.createUserWithEmailAndPassword(c[0], c[1]).catch(e => { msg(authErr(e)); busy(false); }); };
  $('#fp').onclick = () => { const c = cred(); if (!c[0]) return msg('Isi email dulu, lalu ketuk Lupa password.'); fb.auth.sendPasswordResetEmail(c[0]).then(() => msg('Link ganti password dikirim ke ' + c[0] + '. Cek email (juga folder Spam).')).catch(e => msg(authErr(e))); };
  $('#gl').onclick = () => {
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    fb.auth.signInWithPopup(p).catch(e => { if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) msg(authErr(e)); });
  };
  $('#bk').onclick = () => PINTU === 'huruf' ? hLanding() : viewLanding();
}
async function cekGuru(u) {
  const email = (u.email || '').toLowerCase();
  const bukan = () => {
    if (PINTU === 'huruf') { say(`<h2>Akun belum terdaftar</h2><div class="mu">${esc(u.email)} tidak terdaftar sebagai ustadz/ustadzah atau perwakilan kelas huruf. Minta guru menambahkan email ini di kelas huruf (👥 Peserta → kelas → Perwakilan: Atur). Peserta silakan masuk lewat <b>Saya peserta</b> dengan kode kelas.</div><button class="w100" id="x" style="margin-top:10px">Keluar</button>`); $('#x').onclick = keluar; return; }
    say(`<h2>Bukan akun guru</h2><div class="mu">${esc(u.email)} tidak terdaftar sebagai ustadz/ustadzah. Minta guru utama menambahkan email ini di ⚙️ Atur → Ustadz/ustadzah. Murid silakan masuk lewat <b>Saya murid</b> dengan kode kelas.</div><button class="w100" id="x" style="margin-top:10px">Keluar</button>`);
    $('#x').onclick = keluar;
  };
  if (!u.emailVerified) {
    say(`<h2>Verifikasi email</h2><div class="mu">Kami perlu memastikan email ${esc(u.email)} milik Anda. Ketuk <b>Kirim email verifikasi</b>, buka link di email (cek juga Spam), lalu ketuk <b>Sudah verifikasi</b>.</div>
      <div id="vMsg" class="mu" style="margin-top:6px"></div>
      <button class="w100" id="vKirim" style="margin-top:10px">Kirim email verifikasi</button>
      <button class="o w100" id="vSudah" style="margin-top:8px">Sudah verifikasi</button>
      <button class="o w100" id="vKeluar" style="margin-top:8px">Keluar</button>`);
    $('#vKirim').onclick = () => u.sendEmailVerification().then(() => $('#vMsg').textContent = 'Email verifikasi terkirim.').catch(e => $('#vMsg').textContent = authErr(e));
    $('#vSudah').onclick = () => u.reload().then(() => { const cu = fb.auth.currentUser; if (cu.emailVerified) cu.getIdToken(true).then(() => cekGuru(cu)); else $('#vMsg').textContent = 'Belum terverifikasi. Buka link di email dulu.'; });
    $('#vKeluar').onclick = keluar; return;
  }
  if (emailUtama().includes(email)) return mulaiGuru(u);
  say('Memeriksa akun…');
  try {
    const d = await fb.db.collection('config').doc('guru').get();
    if (d.exists && (d.data().emails || []).includes(email)) return mulaiGuru(u);
  } catch (e) { }
  // Perwakilan kelas huruf: hanya kelas tertentu
  if (PINTU === 'huruf') {
    try { const w = await fb.db.collection('hWakil').doc(email).get(); if (w.exists && (w.data().kelas || []).length) return hMulaiWakil(u, w.data()); } catch (e) { }
  }
  bukan();
}
function stopAll() { unsub.forEach(f => { try { f(); } catch (e) { } }); unsub = []; if (typeof stopPenuh === 'function') stopPenuh(); const bb = document.getElementById('bayarBar'); if (bb) bb.remove(); }
function keluar() {
  stopAll(); FITUR = 'tahsin'; PINTU = null; MURID = []; SETORAN = []; KELAS = null; clearTimeout(toast.h); $('#toast span').style.display = 'none'; ROLE = null; ME = {}; kirim = null; kirimAudio = null;
  localStorage.removeItem(KIRIM_KEY);
  fb.auth.signOut();
}

// ---------- Mulai ----------
(function init() {
  const cfg = window.FIREBASE_CONFIG || {};
  if ('serviceWorker' in navigator) {
    // Ada versi baru aplikasi: tawarkan muat ulang (tidak otomatis, agar rekaman/penilaian yang sedang diisi tidak hilang)
    const adaLama = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!adaLama || $('#versiBaru')) return;
      document.body.insertAdjacentHTML('beforeend', `<div id="versiBaru" style="position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:30;background:var(--p);color:var(--pt);border-radius:12px;padding:10px 12px;display:flex;gap:10px;align-items:center;box-shadow:0 6px 20px rgba(0,0,0,.25)">
        <div style="flex:1;font-size:14px">✨ Versi baru aplikasi tersedia.</div><button id="vbOk" style="background:var(--pt);color:var(--p);min-height:36px;padding:6px 12px">Muat ulang</button><button id="vbX" style="background:transparent;color:var(--pt);min-height:36px;padding:6px 8px">✕</button></div>`);
      $('#vbOk').onclick = () => location.reload();
      $('#vbX').onclick = () => $('#versiBaru').remove();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
  }
  if (!window.firebase) { say('<b>Tidak ada internet</b><div class="mu">Sambungkan internet lalu muat ulang.</div>'); return; }
  if (!cfg.apiKey || cfg.apiKey === 'GANTI') { say('<b>Aplikasi belum diatur</b><div class="mu">Isi pengaturan Firebase di file config.js (lihat README).</div>'); return; }
  firebase.initializeApp(cfg);
  fb = { auth: firebase.auth(), db: firebase.firestore() };
  fb.db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  // Link progres peserta kelas huruf: halaman baca saja, tanpa login
  const tokenProgres = new URLSearchParams(location.search).get('progres');
  if (tokenProgres) {
    // huruf.js dimuat setelah app.js: tunggu sampai semua skrip siap
    const buka = () => hViewProgres(tokenProgres.replace(/[^a-z0-9]/g, '').slice(0, 40));
    if (typeof hViewProgres === 'function') buka(); else document.addEventListener('DOMContentLoaded', buka);
    return;
  }
  fb.auth.onAuthStateChanged(u => {
    stopAll(); tutupSheet();
    // Link setoran / voice note yang dibagikan langsung ke kelas tahsin; selain itu tampilkan pilihan kelas
    if (!PINTU && (location.hash.includes('s=') || new URLSearchParams(location.search).has('shared'))) PINTU = 'tahsin';
    // Link kode kelas huruf (?huruf=KODE): langsung ke kelas penyempurnaan huruf sebagai peserta
    const kodeHuruf = new URLSearchParams(location.search).get('huruf');
    if (!PINTU && kodeHuruf) { PINTU = 'huruf'; H_KODE_URL = hNormKode(kodeHuruf); history.replaceState(null, '', location.pathname); }
    judulApp();
    if (!u) { $('#nav').style.display = 'none'; ROLE = null; return PINTU === 'huruf' ? (H_KODE_URL ? hViewGabung() : hLanding()) : PINTU === 'tahsin' ? viewLanding() : viewPintu(); }
    if (!PINTU) return viewPintu();
    if (u.isAnonymous) { if (PINTU === 'huruf') return masukPintu('huruf'); mulaiMurid(u); } else cekGuru(u);
  });
})();

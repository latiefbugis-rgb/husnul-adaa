/* Ujian Bacaan Al-Qur'an – Husnul Adaa
   Peserta: buka link → pilih kelas → pilih nama → rekam / unggah suara → kirim.
   Penguji: dengarkan → ketuk −1 … −5 per aspek → rekap → PDF / Word. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KATEGORI = [
  { id: 'makhraj', n: 'Makhraj huruf', s: 'Makhraj' },
  { id: 'sifat', n: 'Sifat huruf', s: 'Sifat' },
  { id: 'hukum', n: 'Hukum-hukum bacaan', s: 'Hukum bacaan' },
  { id: 'waqaf', n: "Waqaf & ibtida'", s: 'Waqaf' },
];
const POIN_AWAL = 100;
const UMUM = { id: 'umum', n: 'Umum', s: 'Umum' }; // kesalahan tanpa jenis
const jenisDari = id => KATEGORI.find(c => c.id === id) || UMUM;
const FRASA = {
  makhraj: ['keluarkan dari makhraj yang benar', 'tertukar dengan huruf yang mirip', 'ujung lidah belum keluar'],
  sifat: ['kurang tebal', 'huruf tipis dibaca tebal', 'hams kurang terdengar', 'qalqalah kurang memantul'],
  hukum: ['kurang panjang', 'terlalu panjang', 'dengung kurang', 'ikhfa belum samar', 'idgham belum dilebur', 'izhar kurang jelas'],
  waqaf: ['berhenti di tempat yang kurang tepat', 'memulai dari tempat yang kurang tepat', 'akhir kata belum disukunkan'],
  umum: ['harakat keliru', 'ada huruf atau kata yang terlewat', 'terbata-bata', 'mengulang bacaan'],
};
const BASE_URL = location.origin + location.pathname;
const fmtTgl = s => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const tglHariIni = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const urutAbsen = (a, b) => (a.no || 9999) - (b.no || 9999) || a.nama.localeCompare(b.nama, 'id');
const pesertaKelas = k => Object.entries((k || {}).peserta || {}).map(([pid, p]) => ({ pid, no: p.no, nama: p.nama })).sort(urutAbsen);
const namaKls = n => /^(kelas|kls|halaqah|kelompok)\b/i.test(n) ? n : 'Kelas ' + n;
const nilaiDari = salah => Math.max(0, POIN_AWAL - salah.reduce((a, e) => a + e.p, 0));

let fb = null, PENGUJI = null; // PENGUJI = { email } bila masuk sebagai penguji
let KODE = '', KELAS = [], SOAL = [], KIRIMAN = {}, NILAI = {};
let unsub = [], unsubUjian = [], tab = 'nilai', perekam = null, belumTersimpan = 0, adaRekaman = false;
let pilih = { ujian: localStorage.getItem('ujian-pilih') || '', kelas: localStorage.getItem('ujian-kelas') || '' };

// ---------- Teks Al-Qur'an (berkas yang sama dengan Catatan Tahsin) ----------
let Q = null, quranP = null;
const AR_BAKU = { '\u0657': '\u08F0', '\u065E': '\u08F1', '\u0656': '\u08F2' };
function quran() {
  return quranP ||= fetch('../quran.json').then(r => { if (!r.ok) throw new Error('Teks Al-Qur\'an tidak bisa dimuat'); return r.json(); })
    .then(q => { q.forEach(s => s.verses.forEach(v => { v.text = v.text.replace(/[\u0656\u0657\u065E]/g, c => AR_BAKU[c]); })); return Q = q; })
    .catch(e => { quranP = null; throw e; });
}
const soalLabel = b => `QS ${b.nama} ${b.a1}${b.a2 !== b.a1 ? '–' + b.a2 : ''}`;
const bacaanLabel = u => u.bacaan.map(soalLabel).join(', ');
const parseK = k => k.split(':').map(Number); // "surah:ayat:kata"
const urutKunci = a => [...a].sort((x, y) => { const p = parseK(x), q = parseK(y); return p[0] - q[0] || p[1] - q[1] || p[2] - q[2]; });
const kata = k => { const [s, a, i] = parseK(k); return Q[s - 1].verses[a - 1].text.split(' ')[i]; };
// Posisi kata yang salah: "QS Al-Jinn ayat 3, kata ke-4"
function posisi(e, u) {
  const m = new Map();
  urutKunci(e.ws || []).forEach(k => { const [s, a, i] = parseK(k), key = s + ':' + a; m.set(key, [...(m.get(key) || []), i + 1]); });
  return [...m].map(([key, n]) => {
    const [s, a] = key.split(':').map(Number), b = u.bacaan.find(x => x.s === s);
    const urut = n.length > 2 && n[n.length - 1] - n[0] === n.length - 1 ? n[0] + '–' + n[n.length - 1] : n.join(', ').replace(/, (\d+)$/, ' dan $1');
    return `${b ? 'QS ' + b.nama + ' ' : ''}ayat ${a}, kata ke-${urut}`;
  }).join('; ');
}
// Untuk dokumen: tanda khusus mushaf diganti harakat biasa agar terbaca di semua program
const arBiasa = t => String(t || '').replace(/\u06E1/g, '\u0652').replace(/\u08F0/g, '\u064B').replace(/\u08F1/g, '\u064C').replace(/\u08F2/g, '\u064D').replace(/\u0671/g, '\u0627').replace(/[\u06D6-\u06ED\u08D3-\u08FF]/g, '');
// tanda (opsional): Map kunci kata → jumlah kesalahan; kata menjadi bisa ditekan
function mushafHtml(bacaan, tanda) {
  return bacaan.map(b => {
    const su = Q[b.s - 1]; let h = `<span class="sh">سُورَةُ ${su.name}</span>`;
    if (b.a1 === 1 && b.s !== 1 && b.s !== 9) h += '<span class="bsm">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span>';
    for (let a = b.a1; a <= b.a2; a++) h += `${tanda ? su.verses[a - 1].text.split(' ').map((w, i) => { const k = `${b.s}:${a}:${i}`, n = tanda.get(k); return `<span class="w${n ? ' err' : ''}" data-k="${k}">${esc(w)}</span>`; }).join(' ') : esc(su.verses[a - 1].text)} <span class="an">﴿${String(a).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])}﴾</span> `;
    return `<div class="mushaf" lang="ar">${h}</div>`;
  }).join('');
}

// ---------- Perkakas tampilan ----------
function toast(m) { const s = $('#toast span'); s.textContent = m; s.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => s.hidden = true, 3500); }
let saatTutup = null, sheetKunci = false; // sheetKunci: ketukan di luar lembar tidak menutup (isian tidak hilang)
function sheet(html) { sheetKunci = false; $('#sheetIn').innerHTML = html; $('#sheet').hidden = false; $('#sheetIn').scrollTop = 0; $$('#sheetIn [data-tutup]').forEach(b => b.onclick = tutupSheet); }
function tutupSheet() { $('#sheet').hidden = true; $('#sheetIn').innerHTML = ''; const f = saatTutup; saatTutup = null; if (f) f(); }
$('#sheet').onclick = e => { if (e.target.id === 'sheet' && !sheetKunci) tutupSheet(); };
function layar(html) {
  if (perekam) { perekam.berhenti(); perekam = null; }
  adaRekaman = false; $('#app').innerHTML = html;
}
const kartu = html => layar(`<div class="c">${html}</div>`);
const ditolak = e => !!(e && e.code && String(e.code).includes('permission'));
function errTeks(e) {
  if (ditolak(e)) return 'Akses ditolak. Periksa aturan Firebase atau masuk ulang.';
  if (e && /unavailable|network/.test(e.code || '')) return 'Tidak ada internet. Coba lagi.';
  if (e && e.code === 'resource-exhausted') return 'Batas harian Firebase tercapai. Coba lagi besok.';
  return (e && e.message) || String(e);
}
// Jalankan pekerjaan tombol: tombol terkunci selama berjalan, kesalahan ditampilkan
async function kerja(btn, teks, f) {
  const asal = btn.textContent; btn.disabled = true; btn.textContent = teks;
  try { return await f(); } catch (e) { console.warn(e); toast(errTeks(e)); }
  finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = asal; } }
}
window.addEventListener('beforeunload', e => { if (belumTersimpan || adaRekaman || (perekam && perekam.merekam())) { e.preventDefault(); e.returnValue = ''; } });

// =====================================================================
// PESERTA
// =====================================================================
let kodeUjian = '', mauPenguji = false, ps = {};
function viewDepan(pesan) {
  $('#sub').textContent = 'Husnul Adaa';
  kartu(`<h2>Assalamu'alaikum</h2>
    <div class="mu">Peserta: buka link ujian dari penguji, atau masukkan kode ujian di sini.</div>
    ${pesan ? `<div class="salah mt">${esc(pesan)}</div>` : ''}
    <label for="kode">Kode ujian</label><input id="kode" autocomplete="off" autocapitalize="none">
    <button class="w100 mt" id="masuk">Lanjut</button>
    <button class="o w100 mt" id="penguji">Masuk sebagai penguji</button>`);
  $('#masuk').onclick = () => { const k = $('#kode').value.trim().toLowerCase(); if (!k) return toast('Isi kode ujian'); kodeUjian = k; mulaiPeserta(); };
  $('#penguji').onclick = () => { mauPenguji = true; viewLogin(); };
}
async function mulaiPeserta() {
  kartu('Memuat…');
  try {
    if (!fb.auth.currentUser) await fb.auth.signInAnonymously();
    try { await fb.db.collection('ujianAkses').doc(fb.auth.currentUser.uid).set({ kode: kodeUjian, t: Date.now() }); }
    catch (e) {
      if (!ditolak(e)) throw e;
      kodeUjian = ''; localStorage.removeItem('ujian-kode'); return viewDepan('Kode ujian salah atau sudah diganti. Minta link terbaru dari penguji.');
    }
    localStorage.setItem('ujian-kode', kodeUjian);
    await muatPeserta(); viewKelasPeserta();
  } catch (e) {
    kartu(`<h2>Belum bisa dibuka</h2><div class="mu">${esc(errTeks(e))}</div><button class="w100 mt" id="ulang">Coba lagi</button>`);
    $('#ulang').onclick = mulaiPeserta;
  }
}
async function muatPeserta() {
  const [k, s] = await Promise.all([fb.db.collection('ujianKelas').get(), fb.db.collection('ujianSoal').where('aktif', '==', true).get()]);
  KELAS = k.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.nama.localeCompare(b.nama, 'id', { numeric: true }));
  SOAL = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.t - a.t);
}
const ujianKelas = kid => SOAL.filter(u => u.kelas.includes(kid));
function viewKelasPeserta() {
  $('#sub').textContent = 'Husnul Adaa'; ps = {};
  const buka = KELAS.filter(k => ujianKelas(k.id).length);
  kartu(`<h2>Pilih kelas Anda</h2><div class="list">${buka.map(k => `<button data-k="${k.id}"><span class="g">${esc(k.nama)}<small>${Object.keys(k.peserta || {}).length} peserta</small></span>›</button>`).join('')
    || '<div class="empty">Belum ada ujian yang dibuka saat ini.</div>'}</div>
    <button class="o w100 mt" id="muat">Muat ulang</button><button class="t w100 mt" style="color:var(--mu)" id="penguji">Saya penguji</button>`);
  $('#penguji').onclick = () => { mauPenguji = true; viewLogin(); };
  $$('[data-k]').forEach(b => b.onclick = () => { ps.kelas = KELAS.find(k => k.id === b.dataset.k); viewNama(); });
  $('#muat').onclick = mulaiPeserta;
}
function viewNama() {
  const list = pesertaKelas(ps.kelas);
  kartu(`<h2>Pilih nama Anda</h2><div class="mu">${esc(namaKls(ps.kelas.nama))}</div>
    ${list.length > 10 ? '<input id="cari" class="mt" placeholder="Cari nama" aria-label="Cari nama" autocomplete="off">' : ''}
    <div class="list">${list.map(p => `<button data-p="${esc(p.pid)}"><span class="no">${p.no || ''}</span><span class="g">${esc(p.nama)}</span></button>`).join('') || '<div class="empty">Belum ada peserta di kelas ini.</div>'}</div>
    <div class="mu mt">Nama Anda tidak ada? Hubungi penguji.</div><button class="o w100 mt" id="balik">Ganti kelas</button>`);
  if ($('#cari')) $('#cari').oninput = e => { const q = e.target.value.toLowerCase(); $$('[data-p]').forEach(b => b.hidden = !b.textContent.toLowerCase().includes(q)); };
  $$('[data-p]').forEach(b => b.onclick = () => { ps.p = list.find(p => p.pid === b.dataset.p); pilihUjian(); });
  $('#balik').onclick = viewKelasPeserta;
}
function pilihUjian() {
  const u = ujianKelas(ps.kelas.id);
  if (u.length === 1) return viewKirim(u[0]);
  kartu(`<h2>Pilih ujian</h2><div class="mu">${esc(ps.p.nama)} · ${esc(namaKls(ps.kelas.nama))}</div>
    <div class="list">${u.map(x => `<button data-u="${x.id}"><span class="g">${esc(x.judul)}<small>${esc(bacaanLabel(x))}</small></span>›</button>`).join('')}</div>
    <button class="o w100 mt" id="balik">Ganti nama</button>`);
  $$('[data-u]').forEach(b => b.onclick = () => viewKirim(u.find(x => x.id === b.dataset.u)));
  $('#balik').onclick = viewNama;
}
async function viewKirim(u) {
  const ref = fb.db.collection('ujianKiriman').doc(u.id + '_' + ps.p.pid);
  const siapa = `<div class="mu">Peserta</div><h2>${ps.p.no ? ps.p.no + '. ' : ''}${esc(ps.p.nama)}</h2><div class="mu">${esc(namaKls(ps.kelas.nama))} · ${esc(u.judul)}</div>`;
  const sudah = teks => {
    kartu(`${siapa}<div class="aud"><b>✅ ${esc(teks)}</b><div class="mu">Jazakumullahu khairan. Penguji akan mendengarkan dan menilai bacaan Anda.</div></div>
      <button class="o w100 mt" id="lain">Kirim untuk peserta lain</button>
      <div class="mu mt">Perlu mengirim ulang? Minta penguji membukanya untuk Anda.</div>`);
    $('#lain').onclick = viewKelasPeserta;
  };
  kartu('Memuat…');
  try { if ((await ref.get()).exists) return sudah('Rekaman Anda sudah terkirim'); }
  catch (e) {
    if (ditolak(e)) return sudah('Rekaman untuk nama ini sudah terkirim');
    toast(errTeks(e)); return viewNama();
  }
  if (u.tampil) { try { await quran(); } catch (e) { toast(errTeks(e)); } }
  let blob = null;
  layar(`<div class="c">${siapa}<button class="o sm mt" id="ganti">Bukan saya, ganti nama</button></div>
    <div class="c"><h2>Bacalah</h2><div>${u.bacaan.map(b => `<b>${esc(soalLabel(b))}</b>`).join('<br>')}</div>
      ${u.petunjuk ? `<div class="mt" style="white-space:pre-line">${esc(u.petunjuk)}</div>` : ''}${u.tampil && Q ? mushafHtml(u.bacaan) : ''}</div>
    <div class="c"><h2>Kirim bacaan</h2><div class="mu">Rekam langsung di sini, atau pilih rekaman yang sudah jadi. Rekaman hanya bisa dikirim sekali, jadi dengarkan dulu sebelum mengirim.</div>
      <div id="rek"></div><button class="w100 mt" id="kirim" disabled>Kirim rekaman</button><div id="prog" class="mu mt"></div></div>`);
  perekam = pasangPerekam($('#rek'), b => { blob = b; adaRekaman = !!b; $('#kirim').disabled = !b; });
  $('#ganti').onclick = () => { if (blob && !confirm('Rekaman yang belum dikirim akan hilang. Lanjutkan?')) return; viewNama(); };
  $('#kirim').onclick = async e => {
    $('#rek').inert = true; $('#ganti').disabled = true;
    const ok = await kerja(e.target, 'Mengirim…', () => kirimRekaman(u, ps.kelas.id, ps.p.pid, blob, $('#prog')).then(() => true).catch(async err => {
      // Ditolak: ujian baru saja ditutup, atau nama ini sudah dikirim dari HP lain
      if (ditolak(err)) throw new Error('Tidak bisa dikirim: ujian sudah ditutup atau rekaman untuk nama ini sudah ada. Hubungi penguji.');
      throw err;
    }));
    if (ok) return sudah('Rekaman Anda sudah terkirim');
    $('#rek').inert = false; $('#ganti').disabled = false; $('#prog').innerHTML = 'Belum terkirim. Rekaman Anda masih ada di sini, silakan coba lagi.';
  };
}
async function kirimRekaman(u, kid, pid, blob, prog) {
  const tampil = p => prog.innerHTML = `${navigator.onLine ? `Mengirim ${Math.round(p * 100)}%. Jangan tutup halaman ini.` : 'Menunggu internet…'}<div class="bar"><i style="width:${Math.max(3, p * 100)}%"></i></div>`;
  let p = 0; tampil(0); const j = setInterval(() => tampil(p), 1000);
  try {
    // Audio yang sudah terunggah dipakai lagi bila langkah terakhir gagal
    blob._unggah ||= await unggahAudio(blob, x => { p = x * .97; tampil(p); });
    await fb.db.collection('ujianKiriman').doc(u.id + '_' + pid).set({ ujian: u.id, kelas: kid, pid, uid: fb.auth.currentUser.uid, audio: blob._unggah, t: firebase.firestore.FieldValue.serverTimestamp() });
    tampil(1);
  } finally { clearInterval(j); }
}

// =====================================================================
// PENGUJI
// =====================================================================
function authErr(e) {
  return ({
    'auth/invalid-email': 'Format email salah.', 'auth/user-not-found': 'Email belum terdaftar.', 'auth/wrong-password': 'Email atau password salah.',
    'auth/invalid-credential': 'Email atau password salah.', 'auth/invalid-login-credentials': 'Email atau password salah.',
    'auth/email-already-in-use': 'Email sudah terdaftar. Ketuk Masuk.', 'auth/weak-password': 'Password minimal 6 karakter.', 'auth/missing-password': 'Isi password.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.', 'auth/network-request-failed': 'Tidak ada internet.',
    'auth/popup-blocked': 'Popup diblokir browser. Gunakan email dan password.',
  })[e && e.code] || errTeks(e);
}
function viewLogin() {
  kartu(`<h2>Masuk sebagai penguji</h2><div class="mu">Pakai akun ustadz/ustadzah yang sama dengan Catatan Tahsin.</div>
    <button class="w100 mt" id="google">Masuk dengan Google</button>
    <label for="em">Email</label><input id="em" type="email" autocomplete="email" autocapitalize="none">
    <label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password">
    <div class="salah mt" id="lMsg"></div>
    <button class="w100 o" id="login">Masuk dengan email</button>
    <div class="r mt"><button class="o" id="daftar">Daftar akun baru</button><button class="o" id="lupa">Lupa password</button></div>
    <button class="o w100 mt" id="balik">Kembali</button>`);
  const msg = t => { if ($('#lMsg')) $('#lMsg').textContent = t; }, coba = p => p.catch(e => { if (!/popup-closed|cancelled-popup/.test(e.code)) msg(authErr(e)); });
  $('#google').onclick = () => { const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); coba(fb.auth.signInWithPopup(p)); };
  $('#login').onclick = () => coba(fb.auth.signInWithEmailAndPassword($('#em').value.trim(), $('#pw').value));
  $('#daftar').onclick = () => coba(fb.auth.createUserWithEmailAndPassword($('#em').value.trim(), $('#pw').value));
  $('#lupa').onclick = () => $('#em').value.trim() ? coba(fb.auth.sendPasswordResetEmail($('#em').value.trim()).then(() => msg('Link ganti password dikirim ke email Anda.'))) : msg('Isi email dulu, lalu ketuk Lupa password.');
  $('#balik').onclick = () => { mauPenguji = false; rute(fb.auth.currentUser); };
}
async function cekPenguji(u) {
  const email = (u.email || '').toLowerCase();
  if (!u.emailVerified) {
    kartu(`<h2>Verifikasi email</h2><div class="mu">Ketuk <b>Kirim email verifikasi</b>, buka link di email ${esc(email)} (cek juga Spam), lalu ketuk <b>Sudah verifikasi</b>.</div>
      <button class="w100 mt" id="vk">Kirim email verifikasi</button><button class="o w100 mt" id="vs">Sudah verifikasi</button><button class="o w100 mt" id="vx">Keluar</button>`);
    $('#vk').onclick = () => u.sendEmailVerification().then(() => toast('Email verifikasi terkirim')).catch(e => toast(authErr(e)));
    $('#vs').onclick = async () => { try { await u.reload(); if (!fb.auth.currentUser.emailVerified) return toast('Belum terverifikasi. Buka link di email dulu.'); await u.getIdToken(true); cekPenguji(fb.auth.currentUser); } catch (e) { toast(authErr(e)); } };
    $('#vx').onclick = keluar; return;
  }
  kartu('Memeriksa akun…');
  const utama = (window.GURU_EMAILS || []).some(x => x.toLowerCase() === email);
  let nama = '', boleh = utama;
  try {
    const d = await fb.db.collection('config').doc('guru').get(), g = d.exists ? d.data() : {};
    boleh = utama || (g.emails || []).includes(email); nama = ((g.daftar || []).find(x => x.email === email) || {}).nama || '';
  } catch (e) { if (!ditolak(e) && !utama) { kartu(`<h2>Belum bisa dibuka</h2><div class="mu">${esc(errTeks(e))}</div>`); return; } }
  if (!boleh) {
    kartu(`<h2>Bukan akun penguji</h2><div class="mu">${esc(email)} belum terdaftar sebagai ustadz/ustadzah. Guru utama bisa menambahkannya di Catatan Tahsin → ⚙️ Atur → Ustadz/ustadzah.</div><button class="w100 mt" id="x">Keluar</button>`);
    $('#x').onclick = keluar; return;
  }
  PENGUJI = { email };
  if (!nama && utama) { try { const c = await fb.db.collection('config').doc('umum').get(); nama = (c.exists && c.data().guru) || ''; } catch (e) { } }
  if (localStorage.getItem('ujian-penguji') === null && nama) localStorage.setItem('ujian-penguji', nama);
  try { await siapkanKode(); }
  catch (e) {
    kartu(ditolak(e) ? `<h2>Aturan Firebase perlu diperbarui</h2><div>Aplikasi ujian memerlukan aturan keamanan yang baru. Cukup sekali saja:</div>
      <a class="filebtn mt" href="../salin-aturan.html" target="_blank" rel="noopener">Buka halaman salin aturan</a><button class="w100 mt" id="ulang">Sudah, coba lagi</button><button class="o w100 mt" id="x">Keluar</button>`
      : `<h2>Belum bisa dibuka</h2><div class="mu">${esc(errTeks(e))}</div><button class="w100 mt" id="ulang">Coba lagi</button><button class="o w100 mt" id="x">Keluar</button>`);
    $('#ulang').onclick = () => cekPenguji(u); $('#x').onclick = keluar; return;
  }
  mulaiPenguji();
}
const kodeAcak = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
async function siapkanKode() {
  const ref = fb.db.collection('ujianKonfig').doc('rahasia'), d = await ref.get();
  KODE = d.exists ? d.data().kode : '';
  if (!KODE) { KODE = kodeAcak(); await ref.set({ kode: KODE }); }
}
function mulaiPenguji() {
  $('#atur').hidden = false; $('#sub').textContent = 'Husnul Adaa · Penguji';
  let siap = 0; const gagal = e => toast(errTeks(e)), datang = () => { if (++siap >= 2) segarkan(); if (siap === 2) keTab(SOAL.length ? 'nilai' : KELAS.length ? 'soal' : 'peserta'); };
  unsub.push(fb.db.collection('ujianKelas').onSnapshot(s => { KELAS = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.nama.localeCompare(b.nama, 'id', { numeric: true })); datang(); }, gagal));
  unsub.push(fb.db.collection('ujianSoal').onSnapshot(s => { SOAL = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.t - a.t); datang(); }, gagal));
  $('#navIn').innerHTML = [['nilai', '📝', 'Penilaian'], ['rekap', '📊', 'Rekap'], ['soal', '📖', 'Ujian'], ['peserta', '👥', 'Peserta']].map(([id, i, n]) => `<button data-tab="${id}"><b>${i}</b>${n}</button>`).join('');
  $$('[data-tab]').forEach(b => b.onclick = () => { if (perluSimpan && !confirm('Perubahan belum disimpan. Tinggalkan halaman ini?')) return; keTab(b.dataset.tab); });
}
let perluSimpan = false; // formulir soal/peserta yang sedang diisi
function keTab(t) {
  tab = t; sedang = t; perluSimpan = false; $('#nav').hidden = false;
  $$('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  ({ nilai: viewNilai, rekap: viewRekap, soal: viewSoal, peserta: viewPeserta })[t](); window.scrollTo(0, 0);
}
let sedang = ''; // layar yang tampil; layar daftar digambar ulang saat data berubah, formulir tidak
function segarkan() { if (sedang === 'nilai') viewNilai(); else if (sedang === 'rekap') viewRekap(); else if (sedang === 'soal') viewSoal(); else if (sedang === 'peserta') viewPeserta(); }
const linkUjian = () => `${BASE_URL}#k=${KODE}`;
$('#atur').onclick = () => {
  sheet(`<h2>Pengaturan</h2><label for="sNama">Nama penguji (tertulis di PDF dan Word)</label><input id="sNama" value="${esc(localStorage.getItem('ujian-penguji') || '')}">
    <label>Kode ujian</label><div class="r"><b style="font-size:20px">${esc(KODE)}</b><button class="o f0 sm" id="sKode">Ganti kode</button></div>
    <div class="mu">Kode sudah ada di dalam link peserta. Bila diganti, link lama tidak berlaku lagi.</div>
    <button class="o w100 mt" id="sKeluar">Keluar dari akun ${esc(PENGUJI.email)}</button><button class="w100 mt" data-tutup>Selesai</button>`);
  $('#sNama').oninput = e => localStorage.setItem('ujian-penguji', e.target.value.trim());
  $('#sKode').onclick = e => { if (confirm('Ganti kode? Link yang sudah dibagikan tidak bisa dipakai lagi.')) kerja(e.target, 'Mengganti…', async () => { const k = kodeAcak(); await fb.db.collection('ujianKonfig').doc('rahasia').set({ kode: k }); KODE = k; tutupSheet(); toast('Kode diganti. Bagikan link yang baru.'); }); };
  $('#sKeluar').onclick = keluar;
};
function keluar() {
  if (belumTersimpan && !confirm('Ada penilaian yang belum tersimpan. Tetap keluar?')) return;
  tutupSheet(); mauPenguji = false; perluSimpan = false; localStorage.removeItem('ujian-penguji'); fb.auth.signOut();
}

// ---------- Pilihan ujian & kelas (dipakai Penilaian dan Rekap) ----------
let ujianDipantau = '';
function pantau(uid) {
  if (ujianDipantau === uid) return;
  unsubUjian.forEach(f => f()); unsubUjian = []; KIRIMAN = null; NILAI = null; ujianDipantau = uid; if (!uid) return;
  const isi = s => Object.fromEntries(s.docs.map(d => [d.data().pid, { id: d.id, ...d.data() }])), gagal = e => toast(errTeks(e));
  unsubUjian.push(fb.db.collection('ujianKiriman').where('ujian', '==', uid).onSnapshot(s => { KIRIMAN = isi(s); segarkan(); }, gagal));
  unsubUjian.push(fb.db.collection('ujianNilai').where('ujian', '==', uid).onSnapshot(s => { NILAI = isi(s); segarkan(); }, gagal));
}
function pemilih(semua) {
  const u = SOAL.find(x => x.id === pilih.ujian) || SOAL[0]; if (!u) return null;
  const ks = KELAS.filter(k => u.kelas.includes(k.id));
  const k = ks.find(x => x.id === pilih.kelas) || (semua && pilih.kelas === '*' ? null : ks[0]) || null;
  pilih = { ujian: u.id, kelas: k ? k.id : semua ? '*' : '' }; localStorage.setItem('ujian-pilih', pilih.ujian); localStorage.setItem('ujian-kelas', pilih.kelas);
  pantau(u.id);
  return { u, k, ks, html: `<div class="r"><div><label for="pU">Ujian</label><select id="pU">${SOAL.map(x => `<option value="${x.id}"${x === u ? ' selected' : ''}>${esc(x.judul)}</option>`).join('')}</select></div>
    <div><label for="pK">Kelas</label><select id="pK">${semua && ks.length > 1 ? `<option value="*"${k ? '' : ' selected'}>Semua kelas</option>` : ''}${ks.map(x => `<option value="${x.id}"${x === k ? ' selected' : ''}>${esc(x.nama)}</option>`).join('')}</select></div></div>` };
}
function pasangPemilih() { $('#pU').onchange = e => { pilih.ujian = e.target.value; segarkan(); }; $('#pK').onchange = e => { pilih.kelas = e.target.value; segarkan(); }; }
const belumAdaUjian = () => { kartu(`<div class="empty">Belum ada ujian. Buat ujiannya dulu.</div><button class="w100" id="buat">Buat ujian</button>`); $('#buat').onclick = () => keTab('soal'); };
function statusPeserta(pid) {
  const k = KIRIMAN[pid], n = NILAI[pid];
  if (n && n.selesai) return { s: 'selesai', t: 'Sudah dinilai', c: 'ok' };
  if (n && (n.salah.length || n.catatan)) return { s: 'proses', t: 'Belum selesai dinilai', c: 'wn' };
  return k ? { s: 'tunggu', t: 'Menunggu dinilai', c: 'wn' } : { s: 'belum', t: 'Belum mengirim', c: '' };
}

// ---------- Laporan peserta yang belum mengirim (teks untuk WhatsApp) ----------
const belumKirim = k => pesertaKelas(k).filter(x => statusPeserta(x.pid).s === 'belum');
const tombolBelum = ks => `<button class="o w100 mt" id="belum">📋 Laporan belum mengirim: ${ks.reduce((a, k) => a + belumKirim(k).length, 0)} peserta</button>`;
function teksBelum(u, ks, link) {
  const j = new Date(), jam = `${String(j.getHours()).padStart(2, '0')}.${String(j.getMinutes()).padStart(2, '0')}`;
  const isi = ks.map(k => ({ k, b: belumKirim(k), n: pesertaKelas(k).length })).filter(x => x.n);
  return [`*BELUM MENGIRIM REKAMAN*\n${u.judul}\nPer ${fmtTgl(tglHariIni())}, pukul ${jam}`,
    ...isi.map(({ k, b, n }) => `*${namaKls(k.nama)}* (${b.length ? `${b.length} dari ${n} peserta` : `${n} peserta`})\n${b.length ? b.map(x => `${x.no ? x.no + '. ' : '- '}${x.nama}`).join('\n') : '✅ Semua sudah mengirim'}`),
    ...(isi.length > 1 ? [`Total belum mengirim: ${isi.reduce((a, x) => a + x.b.length, 0)} dari ${isi.reduce((a, x) => a + x.n, 0)} peserta`] : []),
    ...(link ? [`Mohon segera mengirim rekaman lewat link ini:\n${linkUjian()}`] : [])].join('\n\n');
}
function sheetBelum(u, ks) {
  sheet(`<h2>Peserta yang belum mengirim</h2>${ks.length > 1 ? `<label for="bK">Kelas</label><select id="bK"><option value="*">Semua kelas</option>${ks.map(k => `<option value="${k.id}">${esc(k.nama)} (${belumKirim(k).length} belum)</option>`).join('')}</select>` : ''}
    <label class="cek"><input type="checkbox" id="bL"${u.aktif ? ' checked' : ' disabled'}> Sertakan link ujian${u.aktif ? '' : ' (ujian sedang ditutup)'}</label>
    <textarea id="bT" aria-label="Isi laporan" style="min-height:38vh"></textarea><div class="mu">Teks ini boleh diubah dulu sebelum dikirim.</div>
    <div class="r mt"><button id="bS">Salin</button><button id="bW">Kirim ke WhatsApp</button></div><button class="o w100 mt" data-tutup>Tutup</button>`);
  const isi = () => { const id = $('#bK') ? $('#bK').value : '*'; $('#bT').value = teksBelum(u, id === '*' ? ks : ks.filter(k => k.id === id), $('#bL').checked); };
  const salin = async pesan => {
    try { await navigator.clipboard.writeText($('#bT').value); }
    catch (e) { $('#bT').select(); if (!document.execCommand('copy')) return toast('Tidak bisa menyalin otomatis. Tekan lama teksnya, lalu pilih Salin.'); }
    toast(pesan);
  };
  isi(); if ($('#bK')) $('#bK').onchange = isi; $('#bL').onchange = isi;
  $('#bS').onclick = () => salin('Laporan tersalin. Tinggal tempel di WhatsApp.');
  $('#bW').onclick = () => {
    const t = $('#bT').value, url = 'https://wa.me/?text=' + encodeURIComponent(t), panjang = 'Laporan panjang: sudah disalin, silakan tempel di WhatsApp.';
    if (url.length < 6000) return window.open(url, '_blank', 'noopener');
    // Terlalu panjang untuk link WhatsApp: pakai menu Bagikan, atau salin
    if (navigator.share) navigator.share({ text: t }).catch(e => { if (e.name !== 'AbortError') salin(panjang); });
    else salin(panjang);
  };
}

// ---------- Penilaian ----------
function viewNilai() {
  sedang = 'nilai';
  const p = pemilih(false); if (!p) return belumAdaUjian();
  if (!KIRIMAN || !NILAI) return kartu(p.html + '<div class="empty">Memuat…</div>');
  const list = pesertaKelas(p.k), st = list.map(x => statusPeserta(x.pid)), hit = s => st.filter(x => s.includes(x.s)).length;
  layar(`<div class="c">${p.html}${tombolBelum(p.ks)}</div>
    <div class="c"><div class="mu">${hit(['selesai'])} sudah dinilai · ${hit(['tunggu', 'proses'])} menunggu · ${hit(['belum'])} belum mengirim</div>
    <div class="list">${list.map((x, i) => `<button data-p="${esc(x.pid)}"><span class="no">${x.no || ''}</span><span class="g">${esc(x.nama)}</span>${st[i].s === 'selesai' ? `<b class="nilai">${nilaiDari(NILAI[x.pid].salah)}</b>` : `<span class="pill ${st[i].c}">${st[i].t}</span>`}</button>`).join('') || '<div class="empty">Belum ada peserta di kelas ini.</div>'}</div></div>`);
  pasangPemilih(); $('#belum').onclick = () => sheetBelum(p.u, p.ks);
  $$('[data-p]').forEach(b => b.onclick = () => viewPeriksa(p.u, p.k, b.dataset.p));
}
let simpanNilaiP = null;
async function viewPeriksa(u, k, pid) {
  sedang = 'periksa'; $('#nav').hidden = true;
  const list = pesertaKelas(k), p = list.find(x => x.pid === pid), kr = KIRIMAN[pid], id = u.id + '_' + pid;
  const n = NILAI[pid] ? JSON.parse(JSON.stringify(NILAI[pid])) : {};
  let salah = (n.salah || []).map((e, i) => ({ id: 'l' + i, ws: [], q: '', ...e })), catatan = n.catatan || '', selesai = !!n.selesai, jeda = null;
  layar(`<div class="panel"><div class="atas"><button class="o sm" id="balik" aria-label="Kembali ke daftar">‹</button>
      <div class="g"><h3>${p.no ? p.no + '. ' : ''}${esc(p.nama)}</h3><div class="mu"><span>${esc(namaKls(k.nama))}</span> · <span id="st"></span></div></div><div class="big" id="skor"></div></div>
      <div id="aud">${kr && kr.audio ? '<div class="mu mt">Memuat rekaman…</div>' : ''}</div>
      <div class="min cepat">${[1, 2, 3, 4, 5].map(x => `<button data-cepat="${x}" aria-label="Kurangi ${x} poin">−${x}</button>`).join('')}<button id="urung" aria-label="Batalkan pengurangan terakhir" disabled>↶</button></div></div>
    ${kr ? (kr.audio ? '' : '<div class="c mu">Rekaman peserta ini sudah dihapus. Nilainya tetap tersimpan.</div>')
      : `<div class="c"><h2>Belum ada rekaman</h2><div class="mu">Anda tetap bisa menilai langsung, atau memasukkan rekaman yang dikirim peserta lewat WhatsApp.</div><div id="rek"></div><button class="w100 mt" id="kirim" hidden>Simpan rekaman peserta</button><div id="prog" class="mu mt"></div></div>`}
    <div class="c"><h2>${esc(bacaanLabel(u))}</h2><div class="mu">Ketuk −1 sampai −5 di atas untuk langsung mengurangi nilai. Bila ingin menandai letaknya, tekan dulu kata yang salah.</div><div id="teks" class="mu">Memuat teks…</div></div>
    <div class="c"><div class="jd"><h2>Catatan kesalahan</h2><span class="mu" id="tot"></span></div><div id="daftarSalah"></div></div>
    <div id="selbar" hidden><div><span id="selinfo"></span><button class="o sm" id="selx">Batal</button><button class="sm" id="selok">Beri catatan</button></div></div>
    <div class="c"><label for="cat" style="margin-top:0">Catatan umum (boleh kosong)</label><textarea id="cat">${esc(catatan)}</textarea>
      <button class="w100 mt" id="selesai">Selesai, lanjut ke berikutnya</button>
      ${kr ? '<button class="t w100 mt" id="ulang">Hapus rekaman dan izinkan kirim ulang</button>' : ''}</div>`);
  window.scrollTo(0, 0);
  const au = () => $('#aud audio');
  const simpan = () => {
    jeda = null;
    const d = { ujian: u.id, kelas: k.id, pid, salah, catatan, selesai, nilai: nilaiDari(salah), oleh: PENGUJI.email, t: Date.now() };
    belumTersimpan++; if ($('#st') && sedang === 'periksa') $('#st').textContent = 'Menyimpan…';
    return simpanNilaiP = fb.db.collection('ujianNilai').doc(id).set(d).then(() => { if (sedang === 'periksa' && $('#st')) $('#st').textContent = 'Tersimpan'; })
      .catch(e => { toast('Nilai belum tersimpan: ' + errTeks(e)); if ($('#st')) $('#st').textContent = 'Belum tersimpan'; throw e; }).finally(() => belumTersimpan--);
  };
  const ubah = () => { if (jeda) clearTimeout(jeda.h); jeda = { h: setTimeout(() => simpan().catch(() => { }), 500) }; $('#st').textContent = 'Menyimpan…'; };
  const tuntaskan = () => { if (jeda) { clearTimeout(jeda.h); return simpan(); } };
  const cepat = [];
  const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const pilihan = new Set(); let waktu = null; // waktu rekaman saat kata pertama ditekan
  const detik = () => { const a = au(); return a ? Math.round(a.currentTime) : 0; };
  const bar = () => { $('#selbar').hidden = !pilihan.size; $('#selinfo').textContent = `${pilihan.size} kata dipilih, ketuk −1 sampai −5`; };
  const pilihKata = k => {
    if (!pilihan.size) waktu = detik();
    if (!pilihan.delete(k)) pilihan.add(k);
    const el = $(`#teks [data-k="${k}"]`); if (el) el.classList.toggle('sel', pilihan.has(k)); bar();
  };
  const batalPilih = () => { pilihan.clear(); $$('#teks .sel').forEach(x => x.classList.remove('sel')); bar(); };
  const gambar = () => {
    const jml = salah.reduce((a, e) => a + e.p, 0);
    $('#skor').textContent = nilaiDari(salah); $('#tot').textContent = jml ? `${salah.length} kesalahan, −${jml}` : '';
    while (cepat.length && !salah.some(e => e.id === cepat[cepat.length - 1])) cepat.pop();
    $('#urung').disabled = !cepat.length;
    const tanda = new Map(); salah.forEach(e => e.ws.forEach(k => tanda.set(k, (tanda.get(k) || 0) + 1)));
    $$('#teks .w').forEach(x => x.classList.toggle('err', tanda.has(x.dataset.k)));
    $('#daftarSalah').innerHTML = salah.map(e => `<div class="er"><b>−${e.p}</b><button class="isi" data-e="${e.id}">${e.q ? `<span class="ar" lang="ar">${esc(e.q)}</span>` : ''}<span class="mu">${esc([posisi(e, u), jenisDari(e.k).n].filter(Boolean).join(' · '))}</span>${e.ket ? `<span>${esc(e.ket)}</span>` : '<span class="tambah">+ Catatan</span>'}</button>
      <button data-h="${e.id}" aria-label="Hapus kesalahan">✕</button>${e.w && kr && kr.audio ? `<button class="wk" data-w="${e.w}">▶ Putar dari ${fmtDur(Math.max(0, e.w - 4))}</button>` : ''}</div>`).join('') || '<div class="empty">Belum ada kesalahan.</div>';
    $$('#daftarSalah [data-e]').forEach(x => x.onclick = () => catat(salah.find(e => e.id === x.dataset.e)));
    $$('#daftarSalah [data-h]').forEach(x => x.onclick = () => { if (!confirm('Hapus kesalahan ini?')) return; salah = salah.filter(e => e.id !== x.dataset.h); gambar(); ubah(); });
    $$('#daftarSalah [data-w]').forEach(x => x.onclick = () => { const a = au(); if (a) { a.currentTime = Math.max(0, +x.dataset.w - 4); a.play(); } });
  };
  // Lembar catat kesalahan: poin, jenis (boleh kosong), dan catatan. Rekaman dijeda selama mengisi.
  const catat = asal => {
    const lama = !!asal.id, e = { k: 'umum', p: 0, ket: '', ...asal }, a = au(), jalan = a && !a.paused;
    if (jalan) a.pause();
    sheet(`<h2>${lama ? 'Ubah kesalahan' : 'Catat kesalahan'}</h2>${e.q ? `<div class="ar" lang="ar" style="font-size:28px">${esc(e.q)}</div>` : ''}<div class="mu">${esc(posisi(e, u) || 'Tanpa memilih kata')}</div>
      <label>Kurangi poin</label><div class="min">${[1, 2, 3, 4, 5].map(x => `<button data-v="${x}" aria-label="Minus ${x}">−${x}</button>`).join('')}</div>
      <label>Jenis kesalahan (boleh dilewati)</label><div class="chips" id="eJ">${KATEGORI.map(c => `<button data-j="${c.id}">${esc(c.n)}</button>`).join('')}</div>
      <label for="eK">Catatan</label><textarea id="eK" placeholder="Misal: huruf ح terdengar seperti ه">${esc(e.ket)}</textarea><div class="chips mt" id="eF"></div>
      <div class="r mt"><button class="o" data-tutup>Batal</button><button id="eS">Simpan</button></div>`);
    sheetKunci = true; saatTutup = () => { if (jalan && a.isConnected) a.play().catch(() => { }); };
    const tampil = () => {
      $$('#sheetIn [data-v]').forEach(x => { x.classList.toggle('on', +x.dataset.v === e.p); x.setAttribute('aria-pressed', +x.dataset.v === e.p); });
      $$('#eJ button').forEach(x => { x.classList.toggle('on', x.dataset.j === e.k); x.setAttribute('aria-pressed', x.dataset.j === e.k); });
      $('#eF').innerHTML = FRASA[e.k].map(f => `<button data-f="${esc(f)}">+ ${esc(f)}</button>`).join('');
      $$('#eF button').forEach(x => x.onclick = () => { const t = $('#eK'), v = t.value.trim(); t.value = v ? v + ', ' + x.dataset.f : x.dataset.f; });
    };
    tampil();
    $$('#sheetIn [data-v]').forEach(x => x.onclick = () => { e.p = +x.dataset.v; tampil(); });
    $$('#eJ button').forEach(x => x.onclick = () => { e.k = e.k === x.dataset.j ? 'umum' : x.dataset.j; tampil(); });
    $('#eS').onclick = () => {
      if (!e.p) return toast('Pilih dulu poinnya, −1 sampai −5');
      e.ket = $('#eK').value.trim();
      if (lama) salah = salah.map(x => x.id === e.id ? e : x); else { e.id = idBaru(); salah.push(e); batalPilih(); }
      tutupSheet(); gambar(); ubah();
    };
  };
  const tekanKata = k => {
    const ada = salah.filter(e => e.ws.includes(k));
    if (pilihan.size || !ada.length) return pilihKata(k);
    sheet(`<h2><span class="ar" lang="ar" style="font-size:28px">${esc(kata(k))}</span></h2><div class="mu">Kata ini sudah dicatat. Ketuk untuk mengubah.</div>
      <div class="list">${ada.map(e => `<button data-e="${e.id}"><b class="salah">−${e.p}</b><span class="g">${esc(jenisDari(e.k).n)}<small>${esc(e.ket)}</small></span>›</button>`).join('')}</div>
      <div class="r mt"><button class="o" data-tutup>Tutup</button><button id="mT">+ Kesalahan lain</button></div>`);
    $$('#sheetIn [data-e]').forEach(x => x.onclick = () => catat(salah.find(e => e.id === x.dataset.e)));
    $('#mT').onclick = () => { tutupSheet(); pilihKata(k); };
  };
  $('#teks').onclick = ev => { const w = ev.target.closest('.w'); if (w) tekanKata(w.dataset.k); };
  $('#selx').onclick = batalPilih;
  $('#selok').onclick = () => { const ws = urutKunci(pilihan); catat({ ws, q: ws.map(kata).join(' '), w: waktu }); };
  // Pengurangan cepat: langsung tercatat (beserta kata yang sedang dipilih) dan rekaman tetap berjalan
  $$('[data-cepat]').forEach(b => b.onclick = () => {
    const ws = urutKunci(pilihan), e = { id: idBaru(), k: 'umum', p: +b.dataset.cepat, ket: '', ws, q: ws.map(kata).join(' '), w: ws.length ? waktu : detik() };
    salah.push(e); cepat.push(e.id); batalPilih(); gambar(); ubah();
  });
  $('#urung').onclick = () => { const id = cepat.pop(); salah = salah.filter(e => e.id !== id); gambar(); ubah(); };
  $('#cat').oninput = e => { catatan = e.target.value; ubah(); };
  gambar(); $('#st').textContent = selesai ? 'Sudah dinilai' : 'Belum selesai';
  const kembali = () => keTab('nilai');
  $('#balik').onclick = () => { const s = tuntaskan(); if (s) s.catch(() => { }); kembali(); };
  $('#selesai').onclick = e => kerja(e.target, 'Menyimpan…', async () => {
    if (perekam && perekam.merekam() || adaRekaman) throw new Error('Rekaman yang baru dimasukkan belum disimpan.');
    if (jeda) clearTimeout(jeda.h);
    selesai = true; try { await simpan(); } catch (err) { selesai = false; return; }
    const i = list.findIndex(x => x.pid === pid), urut = [...list.slice(i + 1), ...list.slice(0, i)];
    const lanjut = urut.find(x => ['tunggu', 'proses'].includes(statusPeserta(x.pid).s));
    if (lanjut) { toast(`${p.nama}: ${nilaiDari(salah)}`); viewPeriksa(u, k, lanjut.pid); } else { toast('Semua rekaman yang masuk sudah dinilai'); kembali(); }
  });
  if ($('#ulang')) $('#ulang').onclick = e => {
    if (!confirm(`Hapus rekaman dan nilai ${p.nama}, lalu izinkan mengirim ulang?`)) return;
    kerja(e.target, 'Menghapus…', async () => {
      if (jeda) clearTimeout(jeda.h);
      await fb.db.collection('ujianKiriman').doc(id).delete(); await fb.db.collection('ujianNilai').doc(id).delete();
      await hapusAudio(kr.audio); toast('Peserta bisa mengirim ulang'); kembali();
    });
  };
  if ($('#rek')) {
    let blob = null;
    perekam = pasangPerekam($('#rek'), b => { blob = b; adaRekaman = !!b; $('#kirim').hidden = !b; });
    $('#kirim').onclick = e => kerja(e.target, 'Menyimpan…', async () => {
      await tuntaskan(); await kirimRekaman(u, k.id, pid, blob, $('#prog'));
      KIRIMAN[pid] = { id, pid, audio: blob._unggah }; if (salah.length || catatan) NILAI[pid] = { ...NILAI[pid], pid, salah, catatan, selesai }; viewPeriksa(u, k, pid);
    });
  }
  const layarIni = $('#aud');
  quran().then(() => { if (layarIni.isConnected) { $('#teks').className = ''; $('#teks').innerHTML = mushafHtml(u.bacaan, new Map()); gambar(); } }).catch(e => { if (layarIni.isConnected) $('#teks').textContent = errTeks(e); });
  if (kr && kr.audio) muatAudio(kr.audio).then(url => {
    if (!layarIni.isConnected) return;
    layarIni.innerHTML = `<audio controls preload="metadata" src="${url}"></audio><div class="ab"><button class="o sm" data-g="-3">⏪ 3 dtk</button><button class="o sm" data-g="3">3 dtk ⏩</button><button class="o sm" id="cepat">Kecepatan 1×</button></div>`;
    const a = au(); a.onerror = () => layarIni.insertAdjacentHTML('beforeend', '<div class="mu">Format rekaman ini tidak bisa diputar di perangkat ini. Coba buka di HP atau browser lain.</div>');
    $$('[data-g]').forEach(b => b.onclick = () => { a.currentTime = Math.max(0, Math.min(isFinite(a.duration) ? a.duration : 1e9, a.currentTime + +b.dataset.g)); });
    $('#cepat').onclick = e => { const r = [1, .75, .5, 1.25]; a.playbackRate = r[(r.indexOf(a.playbackRate) + 1) % r.length]; e.target.textContent = `Kecepatan ${String(a.playbackRate).replace('.', ',')}×`; };
  }).catch(e => { if (layarIni.isConnected) layarIni.innerHTML = `<div class="mu mt">Rekaman tidak bisa dimuat: ${esc(errTeks(e))}</div>`; });
}

// ---------- Rekap ----------
let rinci = true;
function barisRekap(k, u, kol) {
  return pesertaKelas(k).map(p => {
    const st = statusPeserta(p.pid), n = NILAI[p.pid], ok = st.s === 'selesai';
    const ket = !ok ? '' : [...n.salah.map(e => { const l = [posisi(e, u) + (e.q ? ` (${arBiasa(e.q)})` : ''), e.k === 'umum' ? '' : jenisDari(e.k).s, e.ket.trim()].filter(Boolean).join(' - '); return `-${e.p}${l ? ': ' + l : ''}`; }), n.catatan.trim() && 'Catatan: ' + n.catatan.trim()].filter(Boolean).join('\n');
    return { no: p.no, nama: p.nama, kat: kol.map(c => ok ? n.salah.filter(e => e.k === c.id).reduce((a, e) => a + e.p, 0) : null), nilai: ok ? nilaiDari(n.salah) : null, status: ok ? '' : st.t, ket };
  });
}
function viewRekap() {
  sedang = 'rekap';
  const p = pemilih(true); if (!p) return belumAdaUjian();
  if (!KIRIMAN || !NILAI) return kartu(p.html + '<div class="empty">Memuat…</div>');
  const kol = Object.values(NILAI).some(n => n.selesai && n.salah.some(e => e.k === 'umum')) ? [...KATEGORI, UMUM] : KATEGORI;
  const ks = (p.k ? [p.k] : p.ks).map(k => ({ nama: k.nama, rows: barisRekap(k, p.u, kol) })), semua = ks.flatMap(k => k.rows), beres = semua.filter(r => r.nilai !== null).length;
  layar(`<div class="c">${p.html}<label class="cek"><input type="checkbox" id="rinci"${rinci ? ' checked' : ''}> Sertakan keterangan kesalahan</label>
      <div class="r"><button id="pdf">Unduh PDF</button><button id="word">Unduh Word</button></div>
      <div class="mu mt">${beres} dari ${semua.length} peserta sudah dinilai.${beres < semua.length ? ' Yang belum tetap tercantum tanpa nilai.' : ''}</div>${tombolBelum(p.ks)}</div>
    ${ks.map(k => `<div class="c"><h2>${esc(namaKls(k.nama))}</h2><div class="scroll"><table><thead><tr><th>No</th><th>Nama</th><th>Nilai</th>${kol.map(c => `<th>${esc(c.s)}</th>`).join('')}${rinci ? '<th>Keterangan</th>' : ''}</tr></thead>
      <tbody>${k.rows.map(r => `<tr><td>${r.no || ''}</td><td class="kiri">${esc(r.nama)}</td><td><b>${r.nilai ?? ''}</b></td>${r.kat.map(x => `<td>${x === null ? '' : x ? '−' + x : 0}</td>`).join('')}${rinci ? `<td class="ket">${esc(r.status || r.ket)}</td>` : ''}</tr>`).join('')}</tbody></table></div></div>`).join('')}`);
  pasangPemilih();
  $('#belum').onclick = () => sheetBelum(p.u, p.ks);
  $('#rinci').onchange = e => { rinci = e.target.checked; viewRekap(); };
  const buat = (jenis, ext) => e => kerja(e.target, 'Menyiapkan…', async () => {
    const blob = await Ekspor[jenis]({ judul: p.u.judul, bacaan: bacaanLabel(p.u), tanggal: fmtTgl(p.u.tgl), penguji: localStorage.getItem('ujian-penguji') || '', rinci, kolom: kol.map(c => c.id === 'waqaf' ? "Waqaf & Ibtida'" : c.s), kelas: ks.map(k => ({ ...k, nama: k.nama.replace(/^(kelas|kls)\s+/i, '') })) });
    const nama = `Rekap ${p.u.judul} - ${p.k ? namaKls(p.k.nama) : 'Semua kelas'}`.replace(/[\\/:*?"<>|\n]+/g, '-') + ext;
    siapUnduh(new File([blob], nama, { type: blob.type }));
  });
  $('#pdf').onclick = buat('pdf', '.pdf'); $('#word').onclick = buat('word', '.docx');
}
function siapUnduh(f) {
  const url = URL.createObjectURL(f), bagi = navigator.canShare && navigator.canShare({ files: [f] });
  sheet(`<h2>File siap</h2><div>${esc(f.name)}</div><a class="filebtn mt" style="background:var(--p);color:var(--pt);text-decoration:none" id="simpanFile" href="${url}" download="${esc(f.name)}">Simpan ke perangkat</a>
    ${bagi ? '<button class="o w100 mt" id="bagi">Bagikan (WhatsApp, email, …)</button>' : ''}<button class="o w100 mt" data-tutup>Tutup</button>`);
  if (bagi) $('#bagi').onclick = () => navigator.share({ files: [f], title: f.name }).catch(() => { });
  setTimeout(() => URL.revokeObjectURL(url), 10 * 60e3);
}

// ---------- Ujian (soal) ----------
function viewSoal() {
  sedang = 'soal';
  layar(`<div class="c"><h2>Ujian</h2><button class="w100" id="baru">+ Buat ujian</button>
      <div class="list mt">${SOAL.map(u => `<button data-u="${u.id}"><span class="g">${esc(u.judul)}<small>${esc(bacaanLabel(u))}</small><small>${esc(KELAS.filter(k => u.kelas.includes(k.id)).map(k => k.nama).join(', ') || 'Belum ada kelas')}</small></span><span class="pill ${u.aktif ? 'ok' : ''}">${u.aktif ? 'Dibuka' : 'Ditutup'}</span></button>`).join('')}</div></div>
    <div class="c"><h2>Link untuk peserta</h2><div class="mu">Satu link untuk semua kelas. Bagikan ke grup; peserta tinggal memilih kelas dan namanya.</div>
      <div class="aud" style="overflow-wrap:anywhere">${esc(linkUjian())}</div><div class="r mt"><button id="wa">Bagikan ke WhatsApp</button><button class="o" id="salin">Salin link</button></div></div>`);
  $('#baru').onclick = () => { if (!KELAS.length) { toast('Masukkan daftar peserta dulu'); return keTab('peserta'); } formSoal(null); };
  $$('[data-u]').forEach(b => b.onclick = () => formSoal(SOAL.find(u => u.id === b.dataset.u)));
  $('#salin').onclick = () => navigator.clipboard.writeText(linkUjian()).then(() => toast('Link tersalin'), () => toast('Tidak bisa menyalin. Tekan lama link untuk menyalin.'));
  $('#wa').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(`Assalamu'alaikum. Berikut link ujian bacaan Al-Qur'an:\n${linkUjian()}\n\nBuka link, pilih kelas dan nama, lalu rekam atau kirim bacaan.`), '_blank', 'noopener');
}
async function formSoal(u) {
  sedang = 'formSoal'; kartu('Memuat…');
  try { await quran(); } catch (e) { toast(errTeks(e)); return keTab('soal'); }
  const o = u ? JSON.parse(JSON.stringify(u)) : { judul: '', tgl: tglHariIni(), bacaan: [{ s: 1, a1: 1, a2: 7 }], petunjuk: '', tampil: true, aktif: true, kelas: KELAS.map(k => k.id) };
  layar(`<div class="c"><h2>${u ? 'Ubah ujian' : 'Buat ujian'}</h2>
    <label for="fJ">Nama ujian</label><input id="fJ" value="${esc(o.judul)}" placeholder="Misal: Ujian Tahsin Semester 1">
    <label for="fD">Tanggal ujian (tertulis di rekap)</label><input id="fD" type="date" value="${esc(o.tgl)}">
    <label>Ayat yang dibaca</label><div id="fB"></div><button class="o sm" id="fT">+ Tambah bacaan</button>
    <label for="fP">Petunjuk untuk peserta (boleh kosong)</label><textarea id="fP">${esc(o.petunjuk)}</textarea>
    <label>Kelas yang mengikuti</label>${KELAS.map(k => `<label class="cek"><input type="checkbox" data-kls="${k.id}"${o.kelas.includes(k.id) ? ' checked' : ''}> ${esc(k.nama)}</label>`).join('')}
    <label>Pengaturan</label><label class="cek"><input type="checkbox" id="fTm"${o.tampil ? ' checked' : ''}> Tampilkan teks ayat ke peserta</label>
    <label class="cek"><input type="checkbox" id="fA"${o.aktif ? ' checked' : ''}> Ujian dibuka (peserta bisa mengirim)</label>
    <div class="r mt"><button class="o" id="fX">Batal</button><button id="fS">Simpan</button></div></div>
    <div class="c"><h2>Teks ayat</h2><div id="fTeks"></div></div>
    ${u ? `<div class="c"><h2>Hapus data</h2><div class="mu">Unduh rekap dulu sebelum menghapus.</div><button class="o w100 mt" id="fHA">Hapus rekaman saja, nilai tetap ada</button><button class="t w100 mt" id="fH">Hapus ujian beserta semua nilainya</button></div>` : ''}`);
  const rapikan = b => { const n = Q[b.s - 1].total_verses; b.a1 = Math.min(Math.max(1, Math.floor(b.a1) || 1), n); b.a2 = Math.min(Math.max(b.a1, Math.floor(b.a2) || b.a1), n); };
  const gambar = () => {
    $('#fB').innerHTML = o.bacaan.map((b, i) => `<div class="aud" style="margin-bottom:8px"><select data-b="${i}" data-f="s" aria-label="Surah">${Q.map(s => `<option value="${s.id}"${s.id === b.s ? ' selected' : ''}>${s.id}. ${esc(s.transliteration)} (${s.total_verses} ayat)</option>`).join('')}</select>
      <div class="r"><div><label>Dari ayat</label><input type="number" inputmode="numeric" min="1" data-b="${i}" data-f="a1" value="${b.a1}" aria-label="Dari ayat"></div><div><label>Sampai ayat</label><input type="number" inputmode="numeric" min="1" data-b="${i}" data-f="a2" value="${b.a2}" aria-label="Sampai ayat"></div>${o.bacaan.length > 1 ? `<button class="o f0" data-bx="${i}" aria-label="Hapus bacaan">✕</button>` : ''}</div></div>`).join('');
    $('#fTeks').innerHTML = mushafHtml(o.bacaan);
    $$('[data-b]').forEach(x => x.onchange = () => { const b = o.bacaan[+x.dataset.b]; b[x.dataset.f] = +x.value; if (x.dataset.f === 's') { b.a1 = 1; b.a2 = Math.min(5, Q[b.s - 1].total_verses); } rapikan(b); perluSimpan = true; gambar(); });
    $$('[data-bx]').forEach(x => x.onclick = () => { o.bacaan.splice(+x.dataset.bx, 1); perluSimpan = true; gambar(); });
  };
  gambar();
  $('#fT').onclick = () => { o.bacaan.push({ s: 1, a1: 1, a2: 7 }); perluSimpan = true; gambar(); };
  $$('#fJ,#fD,#fP,.cek input').forEach(x => x.addEventListener('input', () => perluSimpan = true));
  $('#fX').onclick = () => keTab('soal');
  $('#fS').onclick = e => {
    const judul = $('#fJ').value.trim(), kelas = $$('[data-kls]').filter(c => c.checked).map(c => c.dataset.kls);
    if (!judul) return toast('Isi nama ujian'); if (!kelas.length) return toast('Pilih minimal satu kelas');
    kerja(e.target, 'Menyimpan…', async () => {
      const d = { judul, kelas, tgl: $('#fD').value || tglHariIni(), petunjuk: $('#fP').value.trim(), tampil: $('#fTm').checked, aktif: $('#fA').checked, t: o.t || Date.now(), bacaan: o.bacaan.map(b => ({ s: b.s, a1: b.a1, a2: b.a2, nama: Q[b.s - 1].transliteration })) };
      const ref = u ? fb.db.collection('ujianSoal').doc(u.id) : fb.db.collection('ujianSoal').doc();
      await ref.set(d); pilih.ujian = ref.id; toast('Ujian tersimpan'); keTab('soal');
    });
  };
  if (!u) return;
  const kiriman = async () => (await fb.db.collection('ujianKiriman').where('ujian', '==', u.id).get()).docs;
  $('#fHA').onclick = e => { if (confirm('Hapus semua rekaman ujian ini? Nilai dan keterangan tetap tersimpan.')) kerja(e.target, 'Menghapus…', async () => {
    let n = 0; for (const d of await kiriman()) if (d.data().audio) { const a = d.data().audio; await d.ref.update({ audio: null }); await hapusAudio(a); n++; } toast(`${n} rekaman dihapus`);
  }); };
  $('#fH').onclick = e => { if (confirm(`Hapus ujian "${u.judul}" beserta semua rekaman dan nilainya? Tidak bisa dikembalikan.`)) kerja(e.target, 'Menghapus…', async () => {
    await fb.db.collection('ujianSoal').doc(u.id).update({ aktif: false }); // tutup dulu agar tidak ada kiriman baru
    for (const d of await kiriman()) { await hapusAudio(d.data().audio); await d.ref.delete(); }
    for (const d of (await fb.db.collection('ujianNilai').where('ujian', '==', u.id).get()).docs) await d.ref.delete();
    await fb.db.collection('ujianSoal').doc(u.id).delete(); toast('Ujian dihapus'); keTab('soal');
  }); };
}

// ---------- Peserta ----------
function viewPeserta() {
  sedang = 'peserta';
  layar(`<div class="c"><h2>Tambah peserta</h2><div class="mu">Ambil dari daftar absen yang sudah ada. Hasilnya bisa Anda periksa dulu sebelum disimpan.</div>
      <label class="filebtn mt">📷 Foto daftar absen<input type="file" id="iFoto" accept="image/*" multiple hidden></label>
      <label class="filebtn mt">📄 File Word atau Excel<input type="file" id="iFile" accept=".docx,.doc,.xlsx,.xls,.xlsm,.ods,.csv,.txt" hidden></label>
      <button class="o w100 mt" id="iTeks">⌨️ Ketik atau tempel nama</button><div id="iMsg" class="mu mt" role="status"></div></div>
    <div class="c"><h2>Kelas</h2><div class="list">${KELAS.map(k => `<button data-k="${k.id}"><span class="g">${esc(k.nama)}<small>${Object.keys(k.peserta || {}).length} peserta</small></span>›</button>`).join('') || '<div class="empty">Belum ada kelas.</div>'}</div></div>`);
  const baca = async (f, ket) => {
    sedang = 'baca'; $$('.filebtn input,#iTeks').forEach(x => x.disabled = true);
    const info = t => { if ($('#iMsg')) $('#iMsg').textContent = t; }; info(ket);
    try {
      const g = await f(info); if (sedang !== 'baca') return;
      if (!g.length) throw new Error('Tidak ada nama yang ditemukan. Coba foto yang lebih jelas dan lurus, atau pakai Ketik/tempel.');
      viewTinjau(g);
    } catch (e) { console.warn(e); if (sedang !== 'baca') return; viewPeserta(); $('#iMsg').innerHTML = `<span class="salah">${esc(errTeks(e))}</span>`; }
  };
  $('#iFoto').onchange = e => { const f = [...e.target.files]; if (f.length) baca(i => Impor.bacaFoto(f, i), 'Menyiapkan…'); };
  $('#iFile').onchange = e => { const f = e.target.files[0]; if (f) baca(() => Impor.bacaFile(f), 'Membaca file…'); };
  $('#iTeks').onclick = () => {
    sheet(`<h2>Ketik atau tempel nama</h2><div class="mu">Satu nama per baris, boleh dengan nomor absen. Baris seperti "Kelas 7A" memulai kelas baru.</div>
      <textarea id="tT" class="mt" style="min-height:220px" placeholder="Kelas 7A&#10;1. Ahmad Fauzan&#10;2. Aisyah Zahra"></textarea><div class="r mt"><button class="o" data-tutup>Batal</button><button id="tOk">Lanjut</button></div>`);
    $('#tOk').onclick = () => { const g = Impor.bacaTeks($('#tT').value); if (!g.length) return toast('Belum ada nama'); tutupSheet(); viewTinjau(g); };
  };
  $$('[data-k]').forEach(b => b.onclick = () => { const k = KELAS.find(x => x.id === b.dataset.k); viewTinjau([{ id: k.id, kelas: k.nama, rows: pesertaKelas(k) }], k); });
}
// Memeriksa hasil impor (kelasLama kosong) atau mengubah kelas yang sudah ada
function viewTinjau(g, kelasLama) {
  sedang = 'tinjau'; perluSimpan = !kelasLama;
  const baca = () => $$('[data-g]').forEach((el, i) => { g[i].kelas = el.querySelector('[data-kn]').value.trim(); g[i].rows = [...el.querySelectorAll('.edit:not(.mu)')].map((r, j) => ({ pid: g[i].rows[j].pid, no: parseInt(r.children[0].value, 10) || 0, nama: r.children[1].value.replace(/\s+/g, ' ').trim() })); });
  const gambar = () => {
    layar(`<div class="c"><h2>${kelasLama ? 'Ubah kelas' : 'Periksa hasilnya'}</h2><div class="mu">${kelasLama ? 'Ubah nomor absen dan nama, atau hapus peserta.' : `${g.reduce((a, x) => a + x.rows.length, 0)} nama ditemukan. Betulkan bila ada yang salah, lalu simpan.`}</div></div>
      <datalist id="dk">${KELAS.map(k => `<option value="${esc(k.nama)}">`).join('')}</datalist>
      ${g.map((x, i) => `<div class="c" data-g="${i}"><label style="margin-top:0">Nama kelas</label><input data-kn list="dk" value="${esc(x.kelas)}" placeholder="Misal: 7A" aria-label="Nama kelas">
        <div class="edit mu"><span style="text-align:center">Absen</span><span>Nama</span></div>
        ${x.rows.map((r, j) => `<div class="edit"><input inputmode="numeric" value="${r.no || ''}" aria-label="Nomor absen"><input value="${esc(r.nama)}" aria-label="Nama peserta"><button data-x="${i},${j}" aria-label="Hapus baris">✕</button></div>`).join('')}
        <button class="o sm mt" data-add="${i}">+ Tambah nama</button></div>`).join('')}
      <div class="c"><div class="r"><button class="o" id="tX">Batal</button><button id="tS">Simpan</button></div>${kelasLama ? '<button class="t w100 mt" id="tH">Hapus kelas ini</button>' : ''}</div>`);
    $$('#app input').forEach(x => x.addEventListener('input', () => perluSimpan = true));
    $$('[data-x]').forEach(b => b.onclick = () => { baca(); const [i, j] = b.dataset.x.split(',').map(Number); g[i].rows.splice(j, 1); perluSimpan = true; gambar(); });
    $$('[data-add]').forEach(b => b.onclick = () => { baca(); const i = +b.dataset.add, r = g[i].rows; r.push({ no: Math.max(0, ...r.map(x => x.no)) + 1, nama: '' }); perluSimpan = true; gambar(); const e = $$(`[data-g="${i}"] .edit`).pop(); e.children[1].focus(); });
    $('#tX').onclick = () => { if (!perluSimpan || confirm('Batalkan? Perubahan tidak disimpan.')) keTab('peserta'); };
    $('#tS').onclick = e => { baca(); if (g.some(x => x.rows.some(r => r.nama) && !x.kelas)) { toast('Isi nama kelas'); $$('[data-kn]').find(k => !k.value.trim()).focus(); return; } kerja(e.target, 'Menyimpan…', () => simpanPeserta(g, kelasLama)); };
    if ($('#tH')) $('#tH').onclick = e => { if (confirm(`Hapus kelas ${kelasLama.nama} dan daftar pesertanya? Nilai kelas ini tidak akan tampil lagi di rekap.`)) kerja(e.target, 'Menghapus…', async () => { await fb.db.collection('ujianKelas').doc(kelasLama.id).delete(); keTab('peserta'); }); };
  };
  gambar(); window.scrollTo(0, 0);
}
async function simpanPeserta(g, kelasLama) {
  const kol = fb.db.collection('ujianKelas'), baruId = () => kol.doc().id, kunci = s => Impor.polos(s);
  if (kelasLama) {
    const x = g[0], rows = x.rows.filter(r => r.nama), ada = new Set(rows.map(r => r.pid));
    if (KELAS.some(k => k.id !== kelasLama.id && kunci(k.nama) === kunci(x.kelas))) throw new Error(`Kelas ${x.kelas} sudah ada`);
    const hilang = pesertaKelas(kelasLama).filter(p => !ada.has(p.pid));
    if (hilang.length && !confirm(`${hilang.length} peserta dihapus: ${hilang.map(p => p.nama).join(', ')}. Nilainya tidak akan tampil lagi di rekap. Lanjutkan?`)) return;
    await kol.doc(kelasLama.id).set({ nama: x.kelas, peserta: Object.fromEntries(rows.map(r => [r.pid || baruId(), { no: r.no, nama: r.nama }])) });
    toast('Kelas tersimpan'); return keTab('peserta');
  }
  // Impor: nama yang sudah ada diperbarui nomornya, selebihnya ditambahkan; tidak ada yang dihapus
  let baru = 0, lama = 0; const olah = new Map();
  for (const x of g) {
    const rows = x.rows.filter(r => r.nama); if (!rows.length) continue;
    const kk = kunci(x.kelas), kls = KELAS.find(k => kunci(k.nama) === kk);
    if (!olah.has(kk)) olah.set(kk, { id: kls ? kls.id : baruId(), baru: !kls, nama: kls ? kls.nama : x.kelas, peserta: {}, ada: new Map(pesertaKelas(kls).map(p => [kunci(p.nama), p.pid])) });
    const o = olah.get(kk);
    rows.forEach(r => { let pid = o.ada.get(kunci(r.nama)); if (pid && !o.peserta[pid]) lama++; else { pid = baruId(); baru++; } o.peserta[pid] = { no: r.no, nama: r.nama }; });
  }
  if (!olah.size) throw new Error('Belum ada nama untuk disimpan');
  const b = fb.db.batch(); olah.forEach(o => b.set(kol.doc(o.id), { nama: o.nama, peserta: o.peserta }, { merge: true })); await b.commit();
  toast(`${baru} peserta ditambahkan${lama ? `, ${lama} diperbarui` : ''}`); keTab('peserta');
  const kb = [...olah.values()].filter(o => o.baru), buka = SOAL.filter(u => u.aktif);
  if (kb.length && buka.length) toast(`Kelas baru tersimpan. Centang kelasnya di tab Ujian agar bisa ikut ujian.`);
}

// ---------- Mulai ----------
function rute(u) {
  [...unsub, ...unsubUjian].forEach(f => f()); unsub = []; unsubUjian = []; ujianDipantau = ''; PENGUJI = null; sedang = ''; $('#atur').hidden = true; $('#nav').hidden = true; tutupSheet();
  if (u && !u.isAnonymous) return cekPenguji(u);
  if (mauPenguji) return viewLogin();
  if (kodeUjian) return mulaiPeserta();
  viewDepan();
}
(function mulai() {
  if (!window.firebase) return kartu('<h2>Tidak ada internet</h2><div class="mu">Sambungkan internet lalu muat ulang halaman ini.</div>');
  const bacaKode = () => { const m = location.hash.match(/k=([\w-]+)/); if (!m) return false; kodeUjian = m[1].toLowerCase(); history.replaceState(null, '', location.pathname); return true; };
  if (!bacaKode()) kodeUjian = localStorage.getItem('ujian-kode') || '';
  // Nama "ujian": login di sini terpisah dari login Catatan Tahsin di browser yang sama
  const app = firebase.initializeApp(window.FIREBASE_CONFIG, 'ujian');
  fb = { auth: app.auth(), db: app.firestore() };
  let pertama = true, uidTadi = null;
  fb.auth.onAuthStateChanged(u => {
    const uid = u ? u.uid : null; if (!pertama && uid === uidTadi) return;
    const masukAnonim = !pertama && u && u.isAnonymous; pertama = false; uidTadi = uid;
    if (!masukAnonim) rute(u); // login anonim dimulai oleh mulaiPeserta(), yang melanjutkan sendiri
  });
  window.addEventListener('hashchange', () => { if (bacaKode() && !PENGUJI) mulaiPeserta(); });
})();

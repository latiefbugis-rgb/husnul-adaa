/* Merekam, mengunggah, dan memutar audio. Audio disimpan di Firestore dalam potongan ±700 KB
   (koleksi ujianAudio), sama seperti Catatan Tahsin, agar tetap di paket gratis Firebase. */
const POTONG = 700000, MAKS_AUDIO = 15 * 1048576, MAKS_REKAM = 15 * 60;
const fmtDur = t => { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const fmtMB = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';

async function unggahAudio(blob, onProg) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (!bytes.length) throw new Error('Rekaman kosong. Silakan rekam ulang.');
  const n = Math.ceil(bytes.length / POTONG), ref = fb.db.collection('ujianAudio').doc();
  await ref.set({ uid: fb.auth.currentUser.uid, n, t: Date.now() });
  for (let i = 0; i < n; i++) {
    await ref.collection('potong').doc(String(i)).set({ d: firebase.firestore.Blob.fromUint8Array(bytes.slice(i * POTONG, (i + 1) * POTONG)) });
    onProg((i + 1) / n);
  }
  return { id: ref.id, type: blob.type || 'audio/mp4', size: bytes.length, n, dur: Math.round(blob._dur || 0) };
}
async function hapusAudio(a) {
  if (!a) return;
  const ref = fb.db.collection('ujianAudio').doc(a.id);
  for (let i = 0; i < a.n; i++) await ref.collection('potong').doc(String(i)).delete();
  await ref.delete();
}
let audioSimpan = { id: null, url: null }; // hanya rekaman yang sedang dinilai, agar memori HP tidak penuh
async function muatAudio(m) {
  if (audioSimpan.id === m.id) return audioSimpan.url;
  const ref = fb.db.collection('ujianAudio').doc(m.id);
  const parts = await Promise.all(Array.from({ length: m.n }, (_, i) => ref.collection('potong').doc(String(i)).get()));
  if (parts.some(p => !p.exists)) throw new Error('rekaman tidak lengkap');
  const asli = new Blob(parts.map(p => p.data().d.toUint8Array()), { type: m.type });
  let wav = null; // WAV: durasi tepat dan tidak melompat saat digeser (terutama di iPhone)
  try { wav = await keWav(asli); } catch (e) { }
  if (audioSimpan.url) URL.revokeObjectURL(audioSimpan.url);
  audioSimpan = { id: m.id, url: URL.createObjectURL(wav || asli) };
  return audioSimpan.url;
}
async function keWav(blob) {
  const AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!AC || !OAC) return null;
  const data = await blob.arrayBuffer(), ac = new AC();
  let buf;
  try { buf = await new Promise((res, rej) => { const p = ac.decodeAudioData(data, res, rej); if (p && p.then) p.then(res, rej); }); }
  finally { try { ac.close(); } catch (e) { } }
  if (!buf || !buf.duration || buf.duration > 20 * 60) return null;
  const sr = 24000, oac = new OAC(1, Math.ceil(buf.duration * sr), sr), src = oac.createBufferSource();
  src.buffer = buf; src.connect(oac.destination); src.start(0);
  const pcm = (await new Promise((res, rej) => { const p = oac.startRendering(); if (p && p.then) p.then(res, rej); else oac.oncomplete = e => res(e.renderedBuffer); })).getChannelData(0);
  const out = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const tulis = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  tulis(0, 'RIFF'); out.setUint32(4, 36 + pcm.length * 2, true); tulis(8, 'WAVE'); tulis(12, 'fmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true); out.setUint32(24, sr, true);
  out.setUint32(28, sr * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); tulis(36, 'data'); out.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) { const v = Math.max(-1, Math.min(1, pcm[i])); out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
  return new Blob([out], { type: 'audio/wav' });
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
function bantuanMikrofon(e) {
  const n = (e && e.name) || '', ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  sheet(`<h2>Mikrofon tidak bisa dipakai</h2>
    ${n === 'NotFoundError' ? '<div>Perangkat ini tidak memiliki mikrofon.</div>' : `<ol style="padding-left:20px;margin:6px 0">
      <li>Pastikan tidak sedang telepon atau video call.</li>
      <li>${ios ? 'Di Safari: ketuk ikon di kiri kolom alamat → <b>Pengaturan Situs Web</b> → <b>Mikrofon</b> → <b>Izinkan</b>.' : 'Di Chrome: ketuk ikon di kiri alamat situs → <b>Izin</b> → <b>Mikrofon</b> → <b>Izinkan</b>.'}</li>
      <li>Bila link dibuka dari dalam WhatsApp atau Instagram, buka lewat ${ios ? 'Safari' : 'Chrome'}.</li></ol>`}
    <div class="mu">Anda juga bisa merekam dengan aplikasi lain, lalu mengirimnya lewat <b>Pilih file suara</b>.</div>
    <button class="w100 mt" data-tutup>Mengerti</button>`);
}
// Perekam: rekam langsung (seperti voice note) atau pilih file suara yang sudah jadi
function pasangPerekam(el, onBlob) {
  let blob = null, rec = null, stream = null, mulai = 0, akum = 0, jam = null, url = null, batal = false;
  const bisaRekam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const pakai = b => { blob = b; onBlob(b); gambar(); };
  const gambar = () => {
    if (url) { URL.revokeObjectURL(url); url = null; }
    if (blob) {
      url = URL.createObjectURL(blob);
      el.innerHTML = `<div class="aud"><b>Rekaman siap dikirim</b> <span class="mu">${blob._dur ? fmtDur(blob._dur) + ' · ' : ''}${fmtMB(blob.size)}</span>
        <audio controls src="${url}"></audio><div class="ab"><button class="o sm" data-x>Hapus dan rekam ulang</button></div></div>`;
      el.querySelector('[data-x]').onclick = () => { if (confirm('Hapus rekaman ini?')) pakai(null); };
      return;
    }
    el.innerHTML = `${bisaRekam ? '<button class="w100 mt" data-rec style="min-height:56px;font-size:17px">🎙️ Rekam suara</button>' : ''}
      <label class="filebtn mt">📂 Pilih file suara<input type="file" accept="audio/*,.opus,.ogg,.oga,.m4a,.mp3,.aac,.amr,.wav,.webm" hidden></label>`;
    el.querySelector('input').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      if (f.size > MAKS_AUDIO) return toast(`File terlalu besar (${fmtMB(f.size)}). Maksimal ${fmtMB(MAKS_AUDIO)}.`);
      f._dur = await ukurDurasi(f); pakai(f);
    };
    if (bisaRekam) el.querySelector('[data-rec]').onclick = mulaiRekam;
  };
  const mulaiRekam = async e => {
    e.target.disabled = true;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (err) { gambar(); bantuanMikrofon(err); return; }
    if (!el.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
    const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
    const parts = [];
    try { rec = new MediaRecorder(stream, Object.assign({ audioBitsPerSecond: 48000 }, mime ? { mimeType: mime } : {})); } catch (err) { rec = new MediaRecorder(stream); }
    akum = 0;
    const durasi = () => (akum + (mulai ? Date.now() - mulai : 0)) / 1000;
    rec.ondataavailable = ev => ev.data && ev.data.size && parts.push(ev.data);
    rec.onstop = () => {
      const d = durasi(); clearInterval(jam); stream.getTracks().forEach(t => t.stop());
      if (batal) return;
      const b = new Blob(parts, { type: (rec.mimeType || mime || 'audio/mp4').split(';')[0] });
      b._dur = d; pakai(b);
    };
    rec.start(1000); mulai = Date.now();
    el.innerHTML = `<div class="aud"><span class="recdot"></span><b class="tm" data-t>0:00</b> <span class="mu" data-st>merekam…</span>
      <div class="ab"><button class="o" data-jeda>Jeda</button><button class="d" data-stop>Selesai</button></div></div>`;
    el.querySelector('[data-stop]').onclick = () => rec.state !== 'inactive' && rec.stop();
    el.querySelector('[data-jeda]').onclick = ev => {
      const jalan = rec.state === 'recording';
      if (jalan) { rec.pause(); akum += Date.now() - mulai; mulai = 0; } else { rec.resume(); mulai = Date.now(); }
      ev.target.textContent = jalan ? 'Lanjut' : 'Jeda';
      el.querySelector('.recdot').classList.toggle('p', jalan); el.querySelector('[data-st]').textContent = jalan ? 'dijeda' : 'merekam…';
    };
    jam = setInterval(() => {
      const t = el.querySelector('[data-t]'); if (t) t.textContent = fmtDur(durasi());
      if (durasi() >= MAKS_REKAM && rec.state !== 'inactive') { rec.stop(); toast('Rekaman maksimal 15 menit'); }
    }, 300);
  };
  gambar();
  return { merekam: () => !!rec && rec.state !== 'inactive', berhenti: () => { batal = true; if (rec && rec.state !== 'inactive') rec.stop(); if (url) URL.revokeObjectURL(url); } };
}

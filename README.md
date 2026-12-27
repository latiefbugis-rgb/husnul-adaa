# Catatan Tahsin Husnul Adaa – Setoran & Penilaian Bacaan Al-Qur'an

Aplikasi HP untuk kelas tahsin **Husnul Adaa**:

- **Murid** mengirim setoran langsung dari aplikasi: nama, hari & tanggal, bacaan (per halaman Mushaf Madinah, atau surah & ayat), dan **suara bacaan**: direkam langsung seperti voice note, atau dipilih dari file suara yang sudah ada (misal voice note WhatsApp).
- **Ustadz/ustadzah** mendengarkan setoran di aplikasi, mengetuk kata yang salah pada teks Al-Qur'an, menulis/mendikte koreksinya, dan **merekam koreksi suara**. Nilai & hurufnya dihitung otomatis.
- **Murid menerima dua informasi:** **koreksi suara** dari guru (bisa diputar ulang, juga lebih lambat) dan **koreksi teks** (daftar kesalahan + teks Al-Qur'an dengan kata yang salah ditandai). Laporan teks juga bisa dikirim ke grup WhatsApp, lengkap dengan link ke hasilnya.

Alamat aplikasi: `https://latiefbugis-rgb.github.io/husnul-adaa/`

Aplikasi kedua, **[Ujian Bacaan](ujian/README.md)**: `https://latiefbugis-rgb.github.io/husnul-adaa/ujian/` (peserta mengirim rekaman, penguji menilai dengan tombol −1 sampai −5, rekap PDF/Word).

Data (murid, setoran, nilai, audio) disimpan di **Firebase** milik Anda sendiri (paket gratis *Spark*). Aplikasi ini tidak memakai AI.

## Pengaturan awal (sekali saja, ±15 menit, sebaiknya dari laptop)

### 1. Buat proyek Firebase
1. Buka <https://console.firebase.google.com> → **Create a project / Buat proyek** → beri nama, misal `husnul-adaa` → Google Analytics boleh dimatikan → **Create**.
2. Di halaman proyek, klik ikon **Web `</>`** → nama aplikasi `tahsin` → **Register app**. Akan muncul `firebaseConfig = { apiKey: ..., authDomain: ..., ... }`. Biarkan halaman ini terbuka (dipakai di langkah 4).

### 2. Nyalakan login
**Build → Authentication → Get started → Sign-in method**, lalu aktifkan:
- **Email/Password** (untuk guru),
- **Google** (opsional, untuk guru),
- **Anonymous** (untuk murid; murid masuk cukup dengan kode kelas + memilih nama).

Lalu **Authentication → Settings → Authorized domains → Add domain** → `latiefbugis-rgb.github.io`.

### 3. Buat database & pasang aturan keamanan
1. **Build → Firestore Database → Create database** → lokasi `asia-southeast2 (Jakarta)` → **Start in production mode**.
2. Buka tab **Rules**, hapus isinya, lalu tempel seluruh isi file [`firestore.rules`](firestore.rules) dari repo ini.
3. Pada baris `['ganti@gmail.com']`, ganti dengan email ustadz/ustadzah (huruf kecil semua). Lebih dari satu guru: `['a@gmail.com', 'b@gmail.com']`. → **Publish**.

### 4. Isi `config.js` di repo ini
Di GitHub, buka file `config.js` → ikon ✏️ (Edit) → ganti setiap `GANTI` dengan nilai dari `firebaseConfig` (langkah 1), dan isi `GURU_EMAILS` dengan email guru yang sama seperti di aturan → **Commit changes**. Nilai `firebaseConfig` memang boleh terlihat publik; keamanannya dijaga oleh aturan di langkah 3.

### 5. Masuk sebagai guru & siapkan kelas
1. Buka alamat aplikasi → **Saya ustadz/ustadzah** → isi email & password → **Daftar akun baru** (atau *Masuk dengan Google*). Verifikasi email lewat link yang dikirim.
2. **⚙️ Atur → Kode kelas**: buat kode, misal `adaa2026` → **Simpan kode**.
3. **👥 Murid → + Tambah murid → Tambah banyak**: tulis semua nama murid, satu per baris.
4. **⚙️ Atur → Kirim undangan ke grup WhatsApp**: pesan berisi link aplikasi dan kode kelas langsung terbuka di WhatsApp.
5. (Bila ada) **⚙️ Atur → 👥 Ustadz/ustadzah**: tulis nama & email ustadz/ustadzah lain → **+ Tambah**. Mereka lalu membuka aplikasi → **Saya ustadz/ustadzah** → masuk dengan email itu (*Masuk dengan Google*, atau *Daftar akun baru*) → verifikasi email. Mereka bisa menilai semua setoran; hanya guru utama (email di `config.js`) yang bisa menambah/menghapus ustadz. Nama di daftar ini dipakai sebagai tanda tangan laporan dan tampil sebagai *Dinilai oleh …* pada hasil setoran. Email guru tambahan tersimpan di database, tidak di repo publik.
6. (Opsional) **⚙️ Atur → 📺 Video panduan**: tempel link YouTube video tutorial → **Simpan video**. Tombol **📺 Video panduan** lalu muncul di halaman awal aplikasi (sebelum masuk) dan di menu **👤 Akun** murid.
7. (Opsional) **⚙️ Atur → 🏷️ Jenis kesalahan tambahan**: tambahkan jenis kesalahan sendiri (misal *Hukum nabr*) beserta tingkat bawaannya. Jenis ini muncul sebagai tombol saat mencatat kesalahan dan ikut dihitung di rekap.
8. (Opsional) **⚙️ Atur → 💳 Tagihan bulanan**: centang *Aktifkan*, isi nominal, tanggal batas bayar (bawaan 3), masa percobaan (bawaan 3 hari), cara pembayaran, dan nomor WhatsApp konfirmasi. Murid baru mendapat masa percobaan gratis sejak pertama membuka aplikasi; setelah itu akun terkunci sampai pembayaran ditandai lunas. Setiap bulan, murid yang lunas bulan lalu masih bisa memakai aplikasi sampai tanggal batas. Tandai pembayaran di **👥 Murid → (nama murid) → 💳 Pembayaran** (ketuk bulannya). Penguncian dijaga oleh aturan Firestore (`firestore.rules`), jadi pasang ulang aturan itu setelah memperbarui aplikasi.

Data dari versi sebelumnya (yang tersimpan di HP) bisa dipindahkan lewat **⚙️ Atur → Pindahkan data lama ke Firebase**. Tombol ini muncul di HP yang menyimpan data lama.

## Kelas 🔤 Penyempurnaan Huruf
Saat aplikasi dibuka, pengguna memilih **📖 Kelas Setoran Tahsin** atau **🔤 Kelas Penyempurnaan Huruf** (tombol **🏠 Menu** di kanan atas untuk kembali ke pilihan ini). Kelas **Kualitas Huruf** menilai makhraj & sifat setiap huruf hijaiyah per peserta (peserta & kelasnya terpisah dari murid tahsin):
- **👥 Peserta**: buat kelas (folder), tambah peserta, lalu ketuk peserta untuk melihat kisi 28 huruf dan progresnya.
- Ketuk huruf: status *huruf tunggal* dan *dalam kata* (belum dinilai / perlu latihan / dikuasai), kualitas penyebutan (%), catatan, penjelasan makhraj & sifat, serta latihan (harakat, tanwin, sukun, tasydid, mad, pembeda huruf mirip, dan kata dari Al-Fatihah & Juz 30).
- **⚡ Tandai cepat**: ketuk huruf langsung mengubah statusnya.
- **⬇️ Unduh rekap**: tabel Excel/CSV per kelas.
- **🔑 Kode kelas peserta**: setiap kelas punya kode sendiri (tombol *Buat kode / Bagikan*). Peserta membuka **Kelas Penyempurnaan Huruf → Saya peserta**, memasukkan kode (atau membuka link `?huruf=KODE`), memilih nama, lalu bisa melihat penilaian dirinya dan teman sekelas (baca saja). Kelas lain tidak terlihat. Mengganti kode membuat akses lama tidak berlaku.
- **🧑‍🏫 Perwakilan kelas**: guru menambahkan nama & email perwakilan per kelas (*Perwakilan: Atur*). Perwakilan masuk lewat *Saya ustadz/ustadzah atau perwakilan* (email terverifikasi) dan hanya bisa melihat & menilai kelas yang diberikan.
- **📊 Ringkasan huruf** per kelas: huruf yang paling perlu latihan, status setiap huruf (jumlah peserta yang menguasai / perlu latihan), rincian per peserta, serta penilaian per makhraj dan per sifat.
- **🎯 Penilaian makhraj & sifat**: di lembar huruf, tandai makhraj dan setiap sifat huruf itu (✓ tepat / ✗ perlu latihan). Hasilnya dirangkum per makhraj dan per sifat (per peserta dan per kelas), dan setiap makhraj/sifat punya latihan sendiri (termasuk membedakan sifat dengan lawannya).
- **🔗 Link progres**: link baca-saja untuk peserta (tanpa login) berisi progres, catatan, makhraj & sifat, dan latihan. Bisa dimatikan kapan saja.
- **📖 Materi**: 5 bab makhraj (Al-Jauf, Al-Halq, Al-Lisan, Asy-Syafatain, Al-Khaisyum) dan 13 bab sifat. Setiap bab berisi penjelasan, daftar huruf yang bisa diceklis (tepat) dan diberi nilai 0–100 untuk peserta yang dipilih, catatan bab, lalu latihan bertingkat. Hasilnya ikut ke ringkasan makhraj & sifat.

Fitur ini memakai koleksi `hKelas`, `hPeserta`, `hProgres`, `hKode`, `hAkses`, dan `hWakil`; pasang ulang `firestore.rules` agar bisa dipakai.

## Alur pakai

### Alur setoran

1. **Murid setor**: kirim rekaman halaman/surah yang dibaca.
2. **Guru menilai**: tandai kesalahan, koreksi teks & suara, lalu simpan. Centang **Murid wajib mengirim rekaman perbaikan** (otomatis tercentang bila ada kesalahan).
3. **Murid mengirim rekaman perbaikan**: membaca ulang bagian yang dikoreksi. Sebelum rekaman perbaikan dikirim, menu *Kirim setoran* terkunci.
4. Setelah rekaman perbaikan **terkirim**, murid **langsung boleh menyetor halaman berikutnya**, tanpa menunggu guru menyimak.
5. **Guru menyimak perbaikan** (📥 Setoran → *Perbaikan menunggu disimak*): beri catatan/koreksi suara bila perlu, lalu **✅ Terima** atau **🔁 Minta ulang**. Jika diminta ulang, murid harus mengirim perbaikan lagi sebelum setoran berikutnya.

Di setiap langkah, guru maupun murid bisa mengirim **laporan teks** ke grup WhatsApp (tanpa rekaman).

### Murid
1. Buka link → **Saya murid** → masukkan **kode kelas** → pilih nama (sekali saja; berikutnya langsung masuk).
2. **🎙️ Kirim setoran**: tanggal (hari terisi otomatis), bacaan (**Per halaman** atau **Per surah & ayat**), lalu suara:
   - **🎙️ Rekam suara**: rekam langsung (bisa **⏸ Jeda** lalu **▶ Lanjut**), ketuk **■ Selesai**, dengarkan ulang, lalu kirim; atau
   - **📂 Pilih file suara**: pilih voice note/rekaman yang sudah ada (mp3, m4a, opus, ogg, aac, amr, wav).
3. Setelah terkirim, murid bisa mengabarkan ke grup dengan tombol **WhatsApp** (teks saja).
4. **🗂️ Setoran saya**: buka setoran yang sudah dinilai untuk **mendengar koreksi suara guru**, membaca **koreksi teks**, dan bila diminta, **mengirim rekaman perbaikan** di bagian *🔁 Rekaman perbaikan*. Ketuk **📊 Rekap kesalahan saya** untuk melihat jenis kesalahan yang pernah dilakukan, diurutkan dari yang paling sering.
5. **👂 Simak kelas**: dengarkan bacaan teman sekelas yang **sudah dinilai**, lengkap dengan koreksi teks & suara dari ustadz/ustadzah, untuk belajar dari kesalahan mereka. Bisa disaring per murid, per halaman, dan per jenis kesalahan (misal hanya kesalahan *Mad*). Setoran yang belum dinilai tidak terlihat oleh teman.

### Ustadz/ustadzah
1. **📥 Setoran**: *Perbaikan menunggu disimak* dan *Setoran menunggu dinilai*.
2. **📝 Penilaian**: putar **audio bacaan murid** (bisa diperlambat, dan ada tombol **⏪ 3 dtk / 3 dtk ⏩** untuk mundur/maju 3 detik), lalu:
   - ketuk kata yang salah pada teks Al-Qur'an (boleh beberapa kata) → **Catat kesalahan** → pilih jenis & tingkat → tulis koreksi (frasa siap pakai, ketik, atau dikte lewat 🎤 di keyboard);
   - kutip dari aplikasi Al-Qur'an lain: **📋 Tempel kutipan** → **Cari**;
   - **🎙️ Koreksi suara untuk murid**: rekam penjelasan/contoh bacaan yang benar (atau pilih file suara);
   - tulis catatan/nasihat, atur **wajib perbaikan** → **Simpan penilaian**.
3. Hasil langsung terlihat oleh murid. Laporan teks bisa dikirim ke grup lewat **WhatsApp / Bagikan / Salin**.

4. **🗂️ Riwayat → 📊 Rekap kesalahan**: semua kesalahan yang tercatat dikelompokkan per jenis dan **diurutkan dari yang paling sering sampai paling jarang** (jumlah, persen, grafik batang). Ketuk satu jenis untuk melihat daftar kesalahannya (nama, tanggal, ayat, kata, koreksi). Juga ada jumlah jali/khafi, **kata yang paling sering salah**, dan jenis yang belum pernah salah. Bisa dipilih **per murid atau seluruh kelas** dan **per periode** (7 hari, 30 hari, 3 bulan, 1 tahun). **Unduh rekap** memberi tabel Excel: jumlah kesalahan tiap murid per jenis. Rekap per murid juga ada di **👥 Murid → (nama)**.

Setoran yang masuk lewat WhatsApp tetap bisa dinilai: **📥 Setoran → + Penilaian tanpa setoran**, lalu lampirkan voice note murid bila mau.

Contoh laporan:

```
*HASIL SETORAN TAHSIN*
Husnul Adaa

Nama: Fatimah
Hari/tanggal: Selasa, 8 Des 2026
Bacaan: Halaman 49–50 (QS Al-Baqarah 283–286, Ali 'Imran 1–9)

*Catatan kesalahan (2):*
_QS Al-Baqarah_
1. [ayat 283] Makhraj huruf – jali −3
    تَجِدُواْ
    ➜ keluarkan dari makhraj yang benar
2. [ayat 284] Mad (panjang-pendek) – khafi −2
    تُبۡدُواْ

*Perlu diperbaiki:* Makhraj huruf 1×, Mad (panjang-pendek) 1×

*Nilai: 95 (A)*

Catatan: Perbanyak latihan.

🎧 Dengarkan koreksi suara & lihat kata yang ditandai: https://latiefbugis-rgb.github.io/husnul-adaa/#s=...
```

## Aturan nilai (bisa diubah di ⚙️ Atur)

| | Bawaan |
|---|---|
| Nilai awal | 100 |
| Kesalahan **jali** (berat: makhraj, harakat, huruf tertukar/hilang) | −3 |
| Kesalahan **khafi** (ringan: mad, ghunnah, dengung, qalqalah, tafkhim, waqaf, kelancaran, dll.) | −2 |
| Nilai terendah | 0 |

| Huruf | Rentang nilai |
|---|---|
| A | 91–100 |
| B | 81–90 |
| C | 71–80 |
| D | 61–70 |
| E | 0–60 |

## Batas paket gratis Firebase

- **Penyimpanan ±1 GB.** Rekaman 1 menit ≈ 0,3–0,5 MB, jadi cukup untuk ±2.000 menit audio. Satu file maksimal 15 MB / 15 menit. Pantau di **⚙️ Atur → Hitung pemakaian**, dan bersihkan dengan **Hapus audio lama** (nilai & koreksi teks tetap tersimpan).
- **Unduhan ±10 GB/bulan**; setiap kali audio diputar, audio diunduh. Untuk satu kelas biasanya jauh di bawah batas.
- Bila batas terlampaui, Firebase berhenti sementara hingga hari/bulan berikutnya. Tidak ada tagihan selama memakai paket Spark.

## Cadangan

**⚙️ Atur → Unduh cadangan data** menyimpan murid, nilai, dan koreksi teks (tanpa audio) sebagai file JSON. **🗂️ Riwayat → Unduh rekap** menghasilkan file untuk Excel.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html`, `app.js` | Tampilan & cara kerja aplikasi |
| `config.js` | Pengaturan Firebase & email guru (diisi sendiri) |
| `firestore.rules` | Aturan keamanan database (ditempel di Firebase Console) |
| `ujian/` | Aplikasi Ujian Bacaan (memakai Firebase, akun guru, dan teks Al-Qur'an yang sama; datanya terpisah) |
| `quran.json`, `scheherazade-new.woff2` | Teks & huruf Al-Qur'an |
| `sw.js`, `manifest.json`, `icon-*.png` | Supaya bisa dipasang di HP dan menerima voice note yang dibagikan (Android) |

## Sumber

- Teks Al-Qur'an: Rasm Utsmani riwayat Hafs dari *The Noble Qur'an Encyclopedia* (quranenc.com) melalui proyek [quran-json](https://github.com/risan/quran-json), lisensi CC BY-SA 4.0.
- Pembagian halaman Mushaf Madinah: [quran-meta](https://www.npmjs.com/package/quran-meta) (MIT).
- Huruf: [Scheherazade New](https://software.sil.org/scheherazade/) dari SIL, SIL Open Font License (`LICENSE-font.txt`).

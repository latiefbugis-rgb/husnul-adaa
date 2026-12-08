# Catatan Tahsin Husnul Adaa – Penilaian Bacaan Al-Qur'an

Aplikasi HP untuk ustadz/ustadzah tahsin: pilih halaman yang disetor, ketuk kata yang salah dibaca pada teks Al-Qur'an, tulis/dikte koreksinya, lalu nilai dan hurufnya dihitung otomatis dan laporannya siap dikirim ke grup WhatsApp.

- **Tidak perlu login, tidak perlu Firebase.** Data tersimpan di HP/laptop yang dipakai.
- **Bisa offline.** Teks Al-Qur'an (Rasm Utsmani, riwayat Hafs, 6.236 ayat) sudah ada di dalam aplikasi.
- **Alamat:** `https://latiefbugis-rgb.github.io/husnul-adaa/` (setelah GitHub Pages dinyalakan, lihat di bawah).

## Memasang di internet (sekali saja)

1. Repo ini perlu **public** agar GitHub Pages gratis bisa dipakai: **Settings → General → Danger Zone → Change visibility → Public**. Isinya hanya kode aplikasi; data murid tidak pernah masuk ke repo.
2. **Settings → Pages** → *Source: Deploy from a branch*, branch `main`, folder `/ (root)` → **Save**.
3. Tunggu 1–2 menit, lalu buka `https://latiefbugis-rgb.github.io/husnul-adaa/` di HP dan pasang ke layar utama (Android: Chrome → ⋮ → *Install app*; iPhone: Safari → Bagikan → *Tambah ke Layar Utama*).

## Alur pakai

1. **Murid & tanggal** – pilih murid (atau *+ Tambah murid baru…*).
2. **Bacaan yang disetor** – pilih **Per halaman** (nomor halaman Mushaf Madinah 1–604, boleh beberapa halaman sekaligus, maksimal 20) atau **Per surah & ayat**. Kalau satu halaman berisi dua surah (misal setengah halaman Al-Infithar, setengah Al-Muthaffifin), teksnya tampil lengkap dengan judul surah baru, dan laporan mencatat kedua surah. Tombol *Halaman berikutnya* memudahkan setoran berurutan.
3. **Dengarkan voice note murid di WhatsApp** seperti biasa.
4. **Tandai kesalahan** – ketuk kata yang salah (boleh beberapa kata sekaligus), ketuk **Catat kesalahan**, pilih jenis dan tingkatnya, lalu tulis koreksinya:
   - ketuk **frasa siap pakai** (misal *panjangkan 2 harakat*, *ع dari tengah tenggorokan*), dan/atau
   - **dikte** koreksi Anda: ketuk ikon 🎤 mikrofon di keyboard HP lalu bicara, seperti saat merekam voice note. Hasilnya langsung jadi teks.
   - **Kutip dari aplikasi Al-Qur'an:** salin kata dari aplikasi Al-Qur'an mana pun, buka *📋 Tempel kutipan*, tempel, ketuk **Cari**. Kata langsung ditemukan dan dipilih; halaman ikut pindah bila perlu.
   - **Kesalahan umum** (misal tersendat) pakai tombol *+ Kesalahan umum*.
5. **Catatan / nasihat untuk murid** – ketik, dikte, atau ketuk frasa cepat.
6. **Simpan penilaian** – muncul laporan rapi yang siap dikirim ke grup lewat **WhatsApp**, **Bagikan**, atau **Salin**. Laporan dikelompokkan per surah dan diakhiri ringkasan *Perlu diperbaiki* serta nilai & hurufnya.

Contoh laporan:

```
*HASIL SETORAN TAHSIN*
Husnul Adaa

Nama: Fatimah
Tanggal: 8 Des 2026
Bacaan: Halaman 49–50 (QS Al-Baqarah 283–286, Ali 'Imran 1–9)

*Catatan kesalahan (3):*
_QS Al-Baqarah_
1. [ayat 286] Makhraj huruf – jali −3
    لَا
    ➜ ع dari tengah tenggorokan
_QS Ali 'Imran_
2. [ayat 2] Mad (panjang-pendek) – khafi −2
    ٱللَّهُ لَآ
    ➜ panjangkan 2 harakat
_Umum_
3. Kelancaran – khafi −2

*Perlu diperbaiki:* Makhraj huruf 1×, Mad (panjang-pendek) 1×, Kelancaran 1×

*Nilai: 93 (A)*
```

Aplikasi ini **tidak memakai AI dan tidak mengirim data ke mana pun**; semua tersimpan di HP Anda.

## Aturan nilai (bisa diubah di ⚙️ Pengaturan)

| | Bawaan |
|---|---|
| Nilai awal | 100 |
| Kesalahan **jali** (berat: makhraj, harakat, huruf tertukar/hilang) | −3 |
| Kesalahan **khafi** (ringan: mad, ghunnah, dengung, qalqalah, tafkhim, waqaf, kelancaran, dll.) | −2 |
| Nilai terendah | 0 |

Tingkat jali/khafi terisi otomatis sesuai jenis kesalahan, tapi bisa diganti per kesalahan.

| Huruf | Rentang nilai |
|---|---|
| A | 91–100 |
| B | 81–90 |
| C | 71–80 |
| D | 61–70 |
| E | 0–60 |

Huruf dan batasnya bisa ditambah/diubah (misal A+, A, B+…).

## Menu lain

- **👥 Murid** – daftar murid, jumlah setoran, rata-rata nilai, dan riwayat per murid.
- **🗂️ Riwayat** – semua penilaian; bisa dibuka ulang, diubah, dihapus, dikirim lagi ke WhatsApp, atau diunduh sebagai **rekap Excel (CSV)**.
- **⚙️ Pengaturan** – nama ustadz & kelas (muncul di laporan; bawaan: *Husnul Adaa*), aturan nilai, dan **cadangan data**.

## Penting: cadangan data

Karena data hanya ada di perangkat ini, **unduh cadangan secara berkala** (⚙️ Pengaturan → *Unduh cadangan*) lalu simpan, misalnya kirim ke WhatsApp sendiri atau Google Drive. File yang sama dipakai untuk memindahkan data ke HP baru (*Pulihkan*). Menghapus data browser/riwayat situs akan menghapus data aplikasi.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Tampilan |
| `app.js` | Cara kerja aplikasi |
| `quran.json` | Teks Al-Qur'an |
| `amiri-quran.woff2` | Huruf Arab Al-Qur'an |
| `sw.js`, `manifest.json`, `icon-*.png` | Supaya bisa dipasang di HP dan jalan offline |

## Sumber

- Teks Al-Qur'an: Rasm Utsmani riwayat Hafs dari *The Noble Qur'an Encyclopedia* (quranenc.com) melalui proyek [quran-json](https://github.com/risan/quran-json), lisensi CC BY-SA 4.0.
- Pembagian halaman Mushaf Madinah: [quran-meta](https://www.npmjs.com/package/quran-meta) (MIT).
- Huruf: [Amiri Quran](https://github.com/aliftype/amiri), SIL Open Font License (`LICENSE-font.txt`).

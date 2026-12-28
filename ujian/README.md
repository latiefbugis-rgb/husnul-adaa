# Ujian Bacaan Al-Qur'an

Alamat: `https://latiefbugis-rgb.github.io/husnul-adaa/ujian/`

Memakai proyek Firebase dan akun ustadz/ustadzah yang sama dengan Catatan Tahsin. Datanya terpisah (koleksi berawalan `ujian`), jadi murid dan nilai tahsin tidak tercampur. Tidak memakai AI; foto dan file daftar peserta dibaca di HP/laptop penguji, tidak dikirim ke mana pun.

## Sekali saja sebelum dipakai

Pasang aturan keamanan yang baru: buka `https://latiefbugis-rgb.github.io/husnul-adaa/salin-aturan.html` → **Salin semua aturan** → tempel di Firebase Console → **Publish**.

## Penguji

1. Buka alamat aplikasi → **Masuk sebagai penguji**.
2. **👥 Peserta**: ambil daftar dari **foto absen**, **Word (.docx) / Excel / CSV**, atau **ketik/tempel**. Periksa hasilnya, lalu simpan. Mengimpor daftar yang sama lagi hanya memperbarui nomor absen dan menambah nama baru.
3. **📖 Ujian → Buat ujian**: nama, tanggal, ayat yang dibaca (boleh beberapa surah), dan kelasnya. Lalu bagikan **link peserta** ke grup.
4. **📝 Penilaian**: pilih kelas dan nama, putar rekamannya, dan ketuk **−1 … −5** di bawah pemutar setiap kali mendengar kesalahan: nilai langsung berkurang tanpa mengisi apa pun (**↶** membatalkan yang terakhir). Bila ingin menandai letaknya, tekan dulu **kata yang salah** pada teks ayat. Jenis dan catatan bisa ditambahkan lewat **Beri catatan**, atau belakangan dengan mengetuk kesalahannya di daftar. Tersimpan otomatis. Ketuk **Selesai** untuk lanjut ke peserta berikutnya.
5. **📊 Rekap**: tabel urut nomor absen, unduh **PDF** atau **Word**, per kelas atau semua kelas.
6. **📋 Laporan belum mengirim** (di Penilaian dan Rekap): daftar peserta yang belum mengirim rekaman, semua kelas atau satu kelas, siap **disalin** atau dikirim ke **WhatsApp**.

Nama penguji di dokumen diatur di **⚙️ Atur**.

## Peserta

Buka link → pilih kelas → pilih nama → **Rekam suara** atau **Pilih file suara** → **Kirim**. Satu rekaman per ujian; untuk mengirim ulang, penguji membuka nama itu → **Hapus rekaman dan izinkan kirim ulang**. Peserta tidak melihat nilai.

## Penilaian

Setiap peserta mulai dari 100, dikurangi poin setiap kesalahan. Kesalahan bisa diberi jenis (makhraj huruf, sifat huruf, hukum-hukum bacaan, waqaf & ibtida'); yang tanpa jenis masuk kolom **Umum** di rekap. Posisi katanya ikut tertulis di rekap. Nilai terendah 0.

## Batasan

- Satu rekaman maksimal 15 MB / 15 menit. Penyimpanan gratis Firebase ±1 GB, dipakai bersama Catatan Tahsin. Setelah rekap selesai: **📖 Ujian → (nama ujian) → Hapus rekaman saja**.
- Foto: tulisan cetak, lurus, dan terang terbaca baik. Tulisan tangan sering salah baca.
- Siapa pun yang memegang link bisa melihat daftar nama dan memilih nama mana saja. Bagikan hanya ke grup peserta; kodenya bisa diganti di **⚙️ Atur**.

## Pustaka di `vendor/`

| Pustaka | Kegunaan | Lisensi |
|---|---|---|
| [Tesseract.js](https://github.com/naptha/tesseract.js) 7.0.0 + data `ind` | Membaca foto | Apache-2.0 |
| [SheetJS CE](https://sheetjs.com) 0.20.3 (`@e965/xlsx`) | Membaca Excel/CSV | Apache-2.0 |
| [jsPDF](https://github.com/parallax/jsPDF) 4.2.1 + AutoTable 5.0.9 | Membuat PDF | MIT |
| [fflate](https://github.com/101arrowz/fflate) 0.8.4 | Membaca & membuat .docx | MIT |
| [DejaVu Sans](https://dejavu-fonts.github.io) (subset) | Huruf Arab di PDF | Bitstream Vera / domain publik |

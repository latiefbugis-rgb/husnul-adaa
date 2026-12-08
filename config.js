/*
  PENGATURAN APLIKASI – isi sesuai panduan di README.md (bagian "Pengaturan awal").
  Isi file ini boleh terlihat publik; yang melindungi data adalah aturan di firestore.rules.
*/

// 1) Salin dari Firebase Console > Project settings > Your apps > firebaseConfig
window.FIREBASE_CONFIG = {
  apiKey: "GANTI",
  authDomain: "GANTI.firebaseapp.com",
  projectId: "GANTI",
  storageBucket: "GANTI.firebasestorage.app",
  messagingSenderId: "GANTI",
  appId: "GANTI"
};

// 2) Email ustadz/ustadzah (boleh lebih dari satu). Hanya email ini yang bisa menilai.
//    Email yang sama harus ditulis juga di file firestore.rules.
window.GURU_EMAILS = ["GANTI@gmail.com"];

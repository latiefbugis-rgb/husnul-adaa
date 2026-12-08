/*
  PENGATURAN APLIKASI – isi sesuai panduan di README.md (bagian "Pengaturan awal").
  Isi file ini boleh terlihat publik; yang melindungi data adalah aturan di firestore.rules.
*/

// 1) Salin dari Firebase Console > Project settings > Your apps > firebaseConfig
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCf2UIm7a4C8kLZRiNYMrR2cIMx_6kK4mU",
  authDomain: "husnul-adaa.firebaseapp.com",
  projectId: "husnul-adaa",
  storageBucket: "husnul-adaa.firebasestorage.app",
  messagingSenderId: "39666918682",
  appId: "1:39666918682:web:44788693c47f41092a38a3"
};

// 2) Email ustadz/ustadzah (boleh lebih dari satu). Hanya email ini yang bisa menilai.
//    Email yang sama harus ditulis juga di file firestore.rules.
window.GURU_EMAILS = ["thahirlatief92@gmail.com"];

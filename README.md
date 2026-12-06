# Match Friends

Aplikasi cari teman ala Tinder — **profil, swipe, match, dan chat** — dengan
frontend gaya iOS (clean, responsif, animasi swipe halus) dan **tanpa server
sama sekali**: frontend berbicara langsung ke **Firestore + Firebase Auth**
lewat Firebase Web SDK.

Jalan di **paket Spark (gratis) Firebase — tanpa kartu kredit**. Tidak ada
Cloud Functions (butuh paket Blaze), tidak ada Express, tidak ada Render.

## Fitur

- **Login / Register** — email + kata sandi dan **Masuk dengan Google**
  (Firebase Auth). Satu akun per email. Ada tombol Keluar di tab Profil.
- **Profil** — buat & edit profil: nama, umur, jenis kelamin, kota, pekerjaan,
  bio, minat (chip), dan "lagi cari teman untuk…".
- **Lokasi** — browser meminta izin GPS; jarak ke setiap profil dihitung
  (haversine) dan ditampilkan di kartu (mis. "Bekasi · 3,2 km"), deck
  diurutkan dari yang terdekat. Setiap profil menyimpan kota + koordinat
  lat/lng yang bisa diisi/diubah di halaman Profil (ada tombol "Gunakan
  Lokasi Saya (GPS)"). Filter jarak: **Terdekat (≤25 km)** atau
  **Semua lokasi** — matching TIDAK dibatasi satu kota, jadi bisa match
  dengan orang dari lokasi berbeda. Profil tanpa koordinat tidak muncul di
  "Terdekat", tapi tetap muncul di "Semua lokasi". Kalau GPS tidak
  diizinkan, aplikasi memakai kota dan koordinat yang diisi manual di profil.
- **Swipe** — deck kartu yang bisa diseret (drag) dengan stempel SUKA/LEWAT,
  rotasi kartu, tombol Lewat / Super Like / Suka.
- **Match** — match tercipta saat like bersifat **timbal balik**: kedua pihak
  saling like. Ada overlay perayaan "Kamu Match!" dan daftar match dengan
  pratinjau pesan terakhir.
- **Chat** — thread per match dengan bubble gaya iMessage, update **real-time**
  (listener Firestore, tanpa polling), dan fitur unmatch.
- **Pro + $MATCH** — langganan Pro Rp25.000/bulan (simulasi): badge emas,
  batas match 100/hari (gratis 10/hari), kirim $MATCH di chat (1 $MATCH =
  Rp1.000), tukar ke IDR, tarik ke bank (simulasi). Dompet $MATCH & IDR,
  riwayat transaksi, top up.
- **Keamanan** — verifikasi email, 2FA TOTP (Google Authenticator/Authy,
  secret ditampilkan sebagai teks), verifikasi liveness 4 langkah (hadap
  kamera, kedip, tengok kiri/kanan — deteksi MediaPipe di perangkat),
  ubah kata sandi/email, blokir pengguna (dua arah), last seen, riwayat
  Like & Match, toggle "hanya tampilkan pengguna terverifikasi".
- **Chat media** — kirim foto, video, file, voice note, lokasi GPS (peta
  OpenStreetMap), emoji; background chat 8 warna; detail profil di chat.
- **Stories 24 jam** — foto story yang hilang sendiri setelah 24 jam,
  viewer fullscreen, dan daftar siapa saja yang melihat story-mu.
- **Live Room (ala Discord)** — siaran langsung WebRTC mesh: grid tile
  peserta (bukan fullscreen), mode Live Video / Voice Only, sharescreen
  (+ fallback Bagikan Gambar kalau browser tidak mendukung), live bareng
  (penonton minta gabung, host setujui, maks 4 publisher), offcam/offmic,
  speaking indicator, komentar, love, hadiah $MATCH, jumlah penonton.
- **Hadiah virtual** — kirim Mawar, Kopi, Cokelat, Berlian, Mahkota, Roket
  (1–50 $MATCH) di chat dan di live, khusus Pro.
- **Truth or Dare** — game di chat antar match: kartu Jujur/Tantangan
  diacak dari deck 30+30, giliran bergantian.
- **Beranda super-app** — hub Beranda dengan kartu dompet, grid Layanan,
  Match Baru, dan CTA swipe; tab Profil 6 kategori yang bisa dibuka-tutup.
- **Pengguna asli saja** — tidak ada profil demo di database. Discover, swipe,
  dan match hanya menampilkan orang yang benar-benar mendaftar lewat aplikasi.
  Kalau belum ada pengguna lain, aplikasi menampilkan "Belum ada pengguna
  lain", bukan profil palsu.

## Struktur

```
public/index.html  Frontend satu file (HTML/CSS/JS, gaya iOS) + Firebase SDK
firebase.json      Hosting (public dir, SPA fallback) + Firestore rules
firestore.rules    Aturan keamanan Firestore
.firebaserc        Project Firebase: match-friends-516902
```

Tidak ada `package.json` / `server.js` — tidak ada dependensi Node di repo ini.
Firebase CLI (`firebase-tools`) diinstal global di mesin yang mendeploy.

## Model data (Firestore)

- `users/{uid}` — profil. `uid` = uid Firebase Auth. Field: `name`, `age`,
  `gender`, `city`, `occupation`, `bio`, `interests[]`, `lookingFor`,
  `color`, `lat`, `lng`, `createdAtMs`, `updatedAtMs`.
- `swipes/{swiperId}_{targetId}` — riwayat swipe: `swiperId`, `targetId`,
  `direction` (`like` / `pass` / `super`), `createdAtMs`.
- `matches/{uidA_uidB}` — match. Id deterministik (dua uid diurutkan) supaya
  tidak dobel saat kedua pihak swipe hampir bersamaan. Field: `userA`,
  `userB`, `createdAtMs`.
- `matches/{id}/messages/{msgId}` — pesan: `senderId`, `text`, `createdAtMs`.
- `stories/{id}` — story 24 jam + `stories/{id}/views/{uid}` (siapa melihat).
- `lives/{id}` — live room (+ `participants/`, `viewers/`, `comments/`,
  `signals/`, `requests/` untuk co-live).
- `users/{uid}/history/{targetId}` — riwayat Like & Match.
- Wallet & status di dokumen user: `matchBalance`, `idrBalance`, `isPro`,
  `proUntil`, `livenessVerified`, `blockedIds[]`, `lastSeenMs`.

Aturan (`firestore.rules`): hanya pengguna login yang bisa membaca profil;
pengguna hanya bisa menulis profilnya sendiri; swipe bisa dibaca pengirim
dan penerimanya (penerima perlu membaca swipe itu untuk mendeteksi match
timbal balik); match dan pesan hanya bisa diakses kedua pesertanya.

## Persiapan (sekali saja, di Firebase Console)

Project sudah ada: **match-friends-516902** (project Google Cloud
"match-friends"). Yang masih harus disiapkan:

1. **Firestore** — Firebase Console → Build → Firestore Database → Create
   database → mode **production** → lokasi `asia-southeast1` (Singapura,
   terdekat). Setelah database jadi, rules di `firestore.rules` akan
   diterapkan saat `firebase deploy`.
2. **Authentication** — Build → Authentication → Sign-in method → aktifkan
   **Email/Password** dan **Google**.
3. **Web app + config** — Project settings → Your apps → tambah Web app
   (`</>`) → salin config-nya → tempel ke objek `firebaseConfig` di
   `public/index.html` (ganti `ISI_API_KEY_DARI_FIREBASE_CONSOLE`,
   `ISI_MESSAGING_SENDER_ID`, dan `ISI_APP_ID`). `projectId`,
   `authDomain`, dan `storageBucket` sudah benar (`match-friends-516902`).
   Sampai config ini diisi, aplikasi menampilkan layar
   "Konfigurasi Firebase belum diisi".
4. **Test user Google sign-in** — OAuth consent screen project ini masih
   berstatus **Testing**, jadi login Google hanya bisa dipakai akun yang
   terdaftar sebagai test user: APIs & Services → OAuth consent screen →
   Test users → tambahkan akun Google kamu (mis. `zicomarchellino99@gmail.com`).
   Tanpa ini, login Google ditolak.
5. **Authorized domains** — domain Hosting (`match-friends-516902.web.app`
   dan `match-friends-516902.firebaseapp.com`) otomatis diizinkan untuk
   Firebase Auth. `localhost` juga diizinkan untuk preview lokal.

## Deploy

```bash
npm i -g firebase-tools   # sekali saja, kalau belum ada
firebase login            # sekali saja
firebase use match-friends-516902   # sudah tertulis di .firebaserc
firebase deploy           # deploy Hosting + Firestore rules
```

Setelah deploy, aplikasi live di:

- https://match-friends-516902.web.app

Untuk deploy sebagian saja:

```bash
firebase deploy --only hosting
firebase deploy --only firestore:rules
```

## Preview lokal

```bash
firebase serve            # http://localhost:5000
```

Geolocation API butuh konteks aman: di `localhost` diizinkan, di Hosting
(HTTPS) juga diizinkan. Kalau dibuka lewat `file://` atau HTTP biasa, GPS
tidak jalan dan aplikasi memakai fallback kota manual.

## Catatan

- **Paket Spark gratis, tanpa kartu.** Firestore gratis: ±50.000 baca,
  20.000 tulis, 20.000 hapus per hari, penyimpanan 1 GiB. Auth email +
  Google gratis di Spark. Kalau kuota terlampaui, baca/tulis ditolak sampai
  reset harian — tidak ada tagihan mendadak.
- **Tidak ada profil demo.** Versi Express dulu punya 12 profil demo dengan
  sapaan dan balasan otomatis. Di versi ini semuanya dihapus: chat dimulai
  kosong ("Belum ada pesan. Sapa duluan yuk!") dan balasan datang dari orang
  aslinya secara real-time.
- **Passkeys tidak ada di versi standalone ini** — passkeys (WebAuthn) hanya
  ada di versi artifact Muse. Versi ini memakai email + kata sandi dan Google.
- **Privasi lokasi:** koordinat di profilmu bisa dibaca pengguna lain yang
  sudah login (dipakai untuk menghitung jarak). Isi kota saja tanpa koordinat
  kalau tidak mau membagikan posisi persis — jarak tidak akan tampil.
- **Dulu di Render:** versi Express + `render.yaml`/`server.js` sudah dihapus
  dari repo ini. Repo GitHub `zicomarchellinos/match-friends` berisi versi
  Firebase-native ini (commit 6 Des 2026).

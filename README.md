# Match Friends

Aplikasi cari teman ala Tinder — **profil, swipe, match, dan chat** — dengan
frontend gaya iOS (clean, responsif, animasi swipe halus) dan backend
**Express + Firebase Firestore**.

## Fitur

- **Profil** — buat & edit profil: nama, umur, jenis kelamin, kota, pekerjaan,
  bio, minat (chip), dan "lagi cari teman untuk…".
- **Swipe** — deck kartu yang bisa diseret (drag) dengan stempel SUKA/LEWAT,
  rotasi kartu, tombol Lewat / Super Like / Suka, dan dukungan tombol panah
  keyboard di desktop.
- **Match** — match tercipta saat like bersifat timbal balik; ada overlay
  perayaan "Kamu Match!" dan daftar match dengan pratinjau pesan terakhir.
- **Chat** — thread per match dengan bubble gaya iMessage, polling 3 detik,
  pesan sambutan otomatis saat match, satu balasan demo dari lawan bicara,
  dan fitur unmatch.

## Menjalankan lokal

```bash
npm install
npm start          # http://localhost:3000 (atau $PORT)
```

Tanpa kredensial Firebase, server jalan dengan penyimpanan **in-memory**
(fallback — data hilang saat restart) dan mencetak peringatan di log.

## Firebase (Firestore)

1. Firebase Console → buat project → **Firestore Database** → Create database.
2. Project settings → **Service accounts** → Generate new private key.
3. Isi environment variable (di Render: tab **Environment**):

| Variable | Isi |
|---|---|
| `FIREBASE_PROJECT_ID` | Project ID |
| `FIREBASE_CLIENT_EMAIL` | `client_email` dari file JSON service account |
| `FIREBASE_PRIVATE_KEY` | `private_key` dari file JSON (boleh berisi literal `\n`) |

Alternatif: set `GOOGLE_APPLICATION_CREDENTIALS` ke path file JSON service
account.

Koleksi Firestore yang dipakai:

- `users/{id}` — profil (id `me` = pengguna, `p1`–`p12` = pool discovery)
- `swipes/{swiperId_targetId}` — riwayat swipe
- `matches/{id}` — match, dengan subkoleksi `matches/{id}/messages/{msgId}`

## Deploy ke Render

Repo ini sudah berisi `render.yaml` (Blueprint):

1. Push repo ke GitHub.
2. Render Dashboard → **New** → **Blueprint** → pilih repo → Apply.
3. Isi env var Firebase di tab Environment service `match-friends`.
4. Render mengisi `PORT` otomatis; server membaca `process.env.PORT` dan
   menjalankan `npm start`. Health check di `/healthz`.

Catatan free plan: service bisa spin down saat idle (request pertama
berikutnya lebih lambat).

## Struktur

```
server.js          Backend Express + adapter Firestore / in-memory
public/index.html  Frontend satu file (HTML/CSS/JS, gaya iOS)
render.yaml        Blueprint Render
package.json       start script: node server.js
```

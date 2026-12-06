# Match Friends — Design System (MASTER)

Sumber: ui-ux-pro-max skill — baris **Dating App (#28)** di `products.csv`
+ palet #28 di `colors.csv` + tipografi **Friendly SaaS (#13)** di
`typography.csv`, dipadukan dengan pola **mobile app Tinder** (kartu swipe)
dan pola **super app mobile** (Gojek/Grab: hub Beranda + grid layanan +
dompet + bottom nav).
Diterapkan ke `public/index.html` 6 Des 2026 (redesign Tinder ~16:35,
redesign super app ~17:0x).
(Catatan: file skill-nya TIDAK di-install lewat setup otomatis — kontennya
gagal execution-risk check; sistem ini disalin manual dari data CSV-nya.
Skill kemudian di-install atas persetujuan user ke
`~/workspace/custom-skills/ui-ux-pro-max/`.)

## Produk
- **Product type:** Dating App — Primary style: Vibrant & Block-based +
  Motion-Driven; Secondary: Aurora UI, Glassmorphism.
- **Landing pattern:** Social Proof-Focused.
- **Key considerations:** Profile cards. Swipe interactions. Match
  animations. Safety features. Video chat.
- **Referensi visual:** kartu swipe ala Tinder + cangkang super app
  (Beranda hub, grid layanan, kartu dompet, bottom nav).

## Token warna
| Token | Nilai | Dipakai sebagai |
|---|---|---|
| Primary (Tinder pink) | #FD267D | `--accent` |
| Tinder red-orange | #FF4458 | `--nope`, gradien tengah |
| Tinder orange | #FF7854 | `--accent2`, gradien akhir |
| Like green | #2DF2A8 | `--like` (stempel LIKE) |
| Super Like blue | #2FB8FF | `--super` (tombol bintang) |
| Rewind yellow | #FFD12F | `--rewind` (cadangan) |
| Background | #FFF1F2 | `--bg` |
| Foreground | #881337 | `--text` |
| Card | #FFFFFF | `--surface` |
| Muted | #F0ECF2 | `--surface2` |
| Muted Foreground | #475569 | `--dim` |
| Border | #FECDD3 | `--border` |
| Ring | #FD267D | `--ring` (focus) |
| Gradien merek | `linear-gradient(135deg,#FD267D,#FF4458 55%,#FF7854)` | `--grad` (CTA, dompet, logo, layar match) |

Mode gelap: bg #120A0D, surface #221218, surface2 #2E1A21, text #FFF1F2,
border #3D222B, accent #FB7185, accent2 #FB923C.

## Tipografi
- **Plus Jakarta Sans** (400/500/600/700/800) via Google Fonts, fallback
  sistem. Satu keluarga untuk heading + body (Friendly SaaS #13).
- Nama di kartu: 32px, weight 800, putih + text-shadow.
- Saldo dompet: 32px, weight 800, putih di atas gradien.

## Pola layar (super app + Tinder)
- **Bottom nav** (`nav.tabbar`, fixed bawah, blur): 4 tab — Beranda
  (ikon rumah), Jelajahi (logo api), Match (ikon chat + badge), Profil
  (ikon orang). Tab aktif berwarna aksen. Top bar Tinder SUDAH dihapus.
- **Beranda (tab default)**: sapaan menurut jam ("Selamat pagi/siang/
  sore/malam, {nama}") + avatar → Profil; **kartu dompet $MATCH**
  gradien (saldo $MATCH besar, ≈ IDR, saldo IDR, tombol Top Up / Tukar
  ke IDR / Riwayat); kartu Upgrade ke Pro (atau banner Pro aktif);
  **grid Layanan 4 kolom × 2 baris** (Jelajahi, Match, Top Up,
  Verifikasi, Keamanan, Riwayat, Premium, Profil — ikon di kotak
  gradien warna-warni); deretan "Match Baru" (avatar bundar 64px);
  tombol CTA "Mulai Swipe — Cari Teman Baru".
- **Jelajahi (layanan dating, pola Tinder)**: kartu foto penuh
  `min(600px, 64dvh)`, radius 16px, nama 32px menumpuk di bawah foto,
  kartu berikut mengintip di belakang; stempel LIKE hijau / NOPE merah /
  SUPER LIKE biru mengikuti arah drag.
- **Tombol aksi swipe (super app)**: pill berlabel, bukan lingkaran —
  "Lewati" (X merah, putih), "Super Like" (bintang biru, putih),
  "Suka" (hati putih, **gradien penuh** sebagai CTA utama).
- **Layar match**: overlay gradien penuh (`matchov`), judul
  "It's a Match!" 44px putih, dua foto bundar bertumpuk + hati,
  tombol "Kirim Pesan" putih dan "Lanjut Swipe" outline putih.
- **Tab Match**: deretan "Match Baru" + daftar pesan (foto, nama,
  cuplikan, jam).
- **Live streaming (6 Des, v1 DEPLOYED live 2026-12-06 ~18:08 WIB — hosting + rules, 213.125 byte; E2E 14/14 LOLOS) → v2 Live Room ala Discord (DEPLOYED live 2026-12-06 ~18:2x WIB — hosting + rules, 230.284 byte, file live identik dengan lokal)**: room sebagai tab "live" (bukan fullscreen), grid tile peserta, mode Live Video / Voice Only, sharescreen (replaceTrack), live bareng (request → host setujui, maks 4 publisher), offcam/offmic, speaking indicator (cincin hijau). Mesh penuh via Firestore signaling. Rules baru: participants + requests. E2E v2 sedang berjalan. **Bug audio (6 Des ~18:31 WIB, "tidak ada suaranya") — DIPERBAIKI + DEPLOYED live ~18:36 WIB (hosting saja, 231.158 byte)**: `setTileStream` tidak memasang stream ke elemen apa pun karena tile sempat avatar saat stream belum tiba (tidak ada re-render); kini tile avatar punya `<audio>` tersembunyi, grid dibangun ulang saat stream tiba, `muted=false` + `play()` dipaksa, dan ketukan di room memutar ulang media yang ter-pause.
- **Truth or Dare (6 Des, coded ~18:3x WIB, DEPLOYED live 2026-12-06 ~18:40 WIB — hosting saja, 239.994 byte, file live identik dengan lokal)**: game di chat antar match — Lampiran (+) → pilih Jujur/Tantangan → kartu diacak (deck 30+30) → pratinjau + Ganti kartu → Kirim sebagai pesan type "tod" (bubble ungu). Giliran = yang tidak mengirim kartu terakhir. Tanpa ubah rules.
- **Sharescreen fix (6 Des ~18:4x WIB, coded, DEPLOYED live 2026-12-06 ~18:43 WIB — hosting saja, 240.998 byte, file live identik dengan lokal)**: `setTileStream` sempat melewati stream sendiri (regresi perbaikan audio) → preview kamera/layar sendiri hitam; tile layar tidak tampil saat kamera mati/voice mode. Kini video dipasang untuk semua orang termasuk diri sendiri, audio hanya untuk peserta lain, dan audio lama digabung kalau stream baru tidak membawa audio.
- **Hadiah virtual (6 Des, coded, DEPLOYED live 2026-12-06 ~18:01 WIB — hosting saja, 188.945 byte)**: kirim
  hadiah di chat dari sheet lampiran (+) → pilih → konfirmasi → bubble
  emas. 6 hadiah (SVG): Mawar 1, Kopi 3, Cokelat 5, Berlian 10, Mahkota
  25, Roket 50 $MATCH. Pengirim membayar; penerima menerima nilainya
  saat membuka chat/daftar match (pola Kirim $MATCH). KHUSUS PRO
  (supaya hadiah tidak jadi jalan pintas kirim uang); saldo kurang →
  tombol Top Up di sheet konfirmasi. Riwayat dompet mencatatnya.
- **Warna teal (6 Des, coded, DEPLOYED live 2026-12-06 ~17:55 WIB — hosting + rules, 181.629 byte)**: seluruh aplikasi pindah dari
  pink (Tinder #FD267D→#FF4458→#FF7854) ke teal skill #16 — primer #0D9488,
  gradien #0F766E→#0D9488→#14B8A6, aksen oranye #F97316, latar #F0FDFA,
  teks #134E4A, border #99F6E4; mode gelap ikut diubah. Warna aksi swipe
  tetap (Nope merah, Like hijau, Super Like biru); badge Pro dan pilihan
  warna avatar pengguna tetap.
- **Penonton story (6 Des, coded, DEPLOYED live 2026-12-06 ~17:55 WIB — hosting + rules, 181.629 byte)**:
  tiap kali seseorang membuka story orang lain, tercatat di subkoleksi
  `stories/{id}/views/{uid}` (satu orang satu catatan). Pemilik story
  melihat tombol "Dilihat oleh N" di bawah story-nya sendiri; ketuk →
  sheet daftar penonton (foto, nama, umur, "dilihat X mnt/jam lalu").
  Hanya pemilik story yang bisa membaca daftarnya. Rules baru
  `match /views/{viewerId}`. Story yang dilihat sebelum fitur ini live
  tidak tercatat.
- **Accordion kategori Profil (6 Des, coded, DEPLOYED live 2026-12-06 ~17:47 WIB — hosting only, 178.328 byte)**: keenam kategori
  tab Profil (Profil Saya, Premium, Dompet, Keamanan, Privasi, Akun) bisa
  dibuka-tutup dengan mengetuk header-nya — isi form disembunyikan saat
  tertutup (`.cat.closed > :not(.cat-head){ display:none }`), ada panah
  chevron di ujung kanan header yang berputar saat tertutup, header bisa
  diakses keyboard (tabindex + Enter/Spasi) + aria-expanded. State
  buka/tutup disimpan di `openCats` (Set, selama sesi, tetap bertahan saat
  halaman di-render ulang); default hanya Profil Saya yang terbuka.
  sekarang 4 langkah terpandu — hadap kamera, kedipkan mata, tengok kiri,
  tengok kanan — dideteksi otomatis di perangkat via MediaPipe Face
  Landmarker (blendshape mata + posisi hidung vs pipi; dimuat dinamis dari
  CDN saat sheet dibuka, fallback GPU→CPU). Tiap langkah harus bertahan
  600 ms sebelum lanjut; ada hint kalau arah tengok terbalik, wajah tidak
  terdeteksi, atau cahaya kurang. Kalau model gagal dimuat → fallback foto
  langsung (aliran lama). Preview kamera di-mirror. Catatan jujur: arah
  kiri/kanan dihitung dari koordinat mentah kamera; belum diuji dengan
  wajah asli (tidak ada kamera di VM) — pengguna pertama yang mencoba
  akan membuktikan arahnya.
- **Permintaan Like (6 Des, coded, DEPLOYED live 2026-12-06 ~17:44 WIB — hosting only, 176.054 byte)**: tab Match menampilkan
  "Yang Menyukaimu" — orang yang sudah like kamu tapi belum kamu swipe.
  "Suka Balik" → match + layar "It's a Match!" + langsung bisa chat;
  "Lewati" → swipe pass, tidak match, tidak bisa chat. Tidak butuh ubah
  rules (target sudah bisa membaca swipe ke dirinya).
  kirim **foto** (kompres otomatis max 1024px JPEG), **video**,
  **voice note** (rekam via mic, timer + Batal/Kirim), **file**
  (kartu file + unduh), **lokasi GPS** (peta OpenStreetMap embed +
  link Google Maps), dan **emoji** (panel 50 emoji). Tombol + (lampiran)
  dan mic di chatbar; mic ganti tombol kirim saat mengetik. Semua media
  disimpan sebagai data URL di dokumen pesan (maks ~900 KB, batas
  dokumen Firestore 1 MB); preview di daftar Match memakai label
  "📷 Foto" / "🎥 Video" / "🎤 Voice note" / "📎 nama file" / "📍 Lokasi".
  Rekaman dihentikan otomatis saat chat ditutup.
- **Background chat (6 Des, coded, BELUM deploy)**: tombol tetesan di
  header chat → sheet 8 warna (Default, Putih, Krem, Biru, Hijau, Pink,
  Ungu, Gelap); tersimpan di `users/{uid}.chatBg`, berlaku di semua chat.
- **Stories 24 jam (6 Des, coded, BELUM deploy — butuh rules baru)**:
  deretan story di atas Beranda (lingkaran + tombol "Story Saya"),
  upload foto (kompres otomatis), `stories/{id}` = {ownerId, dataUrl,
  createdAtMs, expiresAtMs = +24 jam}; viewer fullscreen (progress bar
  per story, auto-lanjut 5 dtk, ketuk kiri/kanan, sisa waktu "X jam lagi",
  hapus story sendiri); ring gradien = belum dilihat, abu-abu = sudah
  (localStorage `mf_viewed_stories`); story kedaluwarsa tidak tampil dan
  story sendiri yang kedaluwarsa dibersihkan saat Beranda dimuat.
  Rules baru `match /stories/{storyId}` (baca: login; buat/hapus:
  pemilik) — deploy rules bersama hosting.
  border putih (biru kalau Pro), nama + umur + badge di bawahnya
  (badge emas Pro & badge biru liveness di samping nama + pill badge
  "★ PRO · Terverifikasi" / "✓ Terverifikasi" di bawah nama), lalu
  kota, bio & minat rata tengah; di bawahnya **6 kategori rapi** (header ikon + judul
  + kartu): **Profil Saya** (edit profil), **Premium** (langganan Pro),
  **Dompet** ($MATCH & IDR), **Keamanan** (verifikasi email, 2FA,
  verifikasi liveness + toggle hanya-terverifikasi, ubah kata sandi,
  ubah email), **Privasi** (daftar blokir), **Akun** (email, keluar,
  mulai ulang). Redesign kategori 6 Des malam; judul di dalam kartu
  Premium/Dompet dihapus supaya tidak dobel dengan header kategori.
- **Chat**: header avatar + nama + status last seen; bubble saya
  gradien biru→indigo.

## Aturan UX (dari skill — checklist pre-delivery)
- **Tanpa emoji sebagai ikon** — semua ikon pakai SVG inline (`ICONS.*`:
  pin, shield, lock, key, mail, clock, camera, wallet, sparkle, warn,
  flame, home).
- **Touch target:** min 44px (iOS 44pt); jarak antar target min 8px.
- **Kontras:** teks 4.5:1 minimum (`--dim` #475569 di #FFF1F2 lolos);
  teks putih di atas foto selalu pakai text-shadow + gradien bawah.
- **Focus terlihat:** `:focus-visible { outline: 2px solid var(--ring) }`.
- **Reduced motion:** `prefers-reduced-motion` mematikan animasi.
- **Teks reflow:** chips/badges wrap, tidak terpotong di layar sempit.
- **Responsif:** utama 375px (mobile), cek 768/1024/1440.

## Yang TIDAK dipakai dari skill
- Gradien rose #E11D48 → diganti gradien khas Tinder
  #FD267D → #FF4458 → #FF7854 (permintaan user 6 Des sore).
- Bottom tab bar (floating pill) versi pertama — diganti bottom nav
  super app full-width (redesign 6 Des malam).
- Font sistem saja — diganti Plus Jakarta Sans.
- Emoji di chrome UI — diganti SVG (lihat `ICONS`).

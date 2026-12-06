"use strict";
/**
 * Match Friends — backend Express + Firebase Firestore.
 *
 * Database utama: Firestore (koleksi users / swipes / matches / messages).
 * Kredensial dibaca dari environment variable:
 *   FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY
 * (private key boleh berisi literal \n, akan dinormalisasi), atau
 * GOOGLE_APPLICATION_CREDENTIALS yang menunjuk file service account JSON.
 *
 * Jika kredensial belum diisi, server tetap jalan dengan adapter in-memory
 * (fallback supaya service bisa boot di Render sebelum secret diset) —
 * data fallback TIDAK persisten antar restart.
 *
 * PORT diambil dari process.env.PORT (Render mengisinya otomatis).
 */

const express = require("express");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ME = "me";

/* ------------------------------------------------------------------ */
/* Discovery pool (profil demo yang bisa di-swipe)                     */
/* ------------------------------------------------------------------ */
const POOL = [
  { id: "p1", name: "Nadia Prameswari", age: 24, gender: "Perempuan", city: "Jakarta", occupation: "Product Designer", bio: "Suka eksplor kafe baru, galeri seni, dan foto pakai kamera analog. Weekend biasanya dihabiskan buat hunting foto di kota tua.", interests: ["Kopi", "Fotografi", "Seni", "Traveling"], lookingFor: "Teman ngopi & hunting foto", color: "#FF6B81", likesMe: true, greeting: "Hai! Senang bisa match sama kamu. Kamu suka kopi juga? Kemarin aku nemu kafe enak banget di Kemang.", reply: "Wah seru! Aku biasanya ngopi sambil bawa kamera analog. Kapan-kapan hunting foto bareng yuk." },
  { id: "p2", name: "Rizky Ramadhan", age: 26, gender: "Laki-laki", city: "Bekasi", occupation: "Software Engineer", bio: "Backend developer yang hobi gaming dan nonton anime. Lagi belajar masak biar nggak jajan terus.", interests: ["Gaming", "Ngoding", "Anime", "Kuliner"], lookingFor: "Teman mabar & diskusi tech", color: "#007AFF", likesMe: false, greeting: "Halo! Akhirnya match juga. Main game apa akhir-akhir ini?", reply: "Boleh banget, mabar weekend ini gimana? Aku biasanya main malam habis pulang kerja." },
  { id: "p3", name: "Sinta Maharani", age: 23, gender: "Perempuan", city: "Depok", occupation: "Barista", bio: "Barista part-time, mahasiswa full-time. Bisa bikin latte art hati (kadang gagal jadi daun). Pecinta musik indie lokal.", interests: ["Kopi", "Musik", "Sketsa", "Film"], lookingFor: "Teman nongkrong & nonton gigs", color: "#AF52DE", likesMe: true, greeting: "Hai hai! Aku Sinta. Kamu tim kopi susu atau americano?", reply: "Haha iya, latte art itu seni gagal yang indah. Mampir ke kedai tempatku kerja ya, aku bikinin spesial." },
  { id: "p4", name: "Bima Aditya", age: 27, gender: "Laki-laki", city: "Jakarta", occupation: "Fotografer Lepas", bio: "Motret wedding di weekend, motret jalanan di hari biasa. Lagi nabung buat trip ke Bromo bulan depan.", interests: ["Fotografi", "Traveling", "Alam", "Kuliner"], lookingFor: "Teman trip & motret", color: "#FF9500", likesMe: true, greeting: "Halo! Bima di sini. Kamu suka jalan-jalan juga? Lagi rencana ke Bromo nih.", reply: "Serius? Bromo itu wishlist-ku dari lama. Ceritain rencananya dong, siapa tahu bisa barengan." },
  { id: "p5", name: "Ayu Lestari", age: 25, gender: "Perempuan", city: "Tangerang", occupation: "Content Creator", bio: "Bikin konten kuliner dan daily vlog. Motto: tidak ada makanan enak yang boleh dilewatkan.", interests: ["Kuliner", "Film", "Traveling", "Musik"], lookingFor: "Teman kulineran", color: "#FFCC00", likesMe: false, greeting: "Hai! Kamu suka kulineran juga? Aku baru nemu sate enak banget di Blok M.", reply: "Gas! Aku ada list 10 tempat makan yang mau aku review bulan ini. Kamu mau ikut yang mana dulu?" },
  { id: "p6", name: "Dimas Prakoso", age: 28, gender: "Laki-laki", city: "Bekasi", occupation: "Analis Keuangan", bio: "Siang ngurus angka, malam touring tipis-tipis sama komunitas motor. Minggu pagi wajib futsal.", interests: ["Olahraga", "Motor", "Musik", "Film"], lookingFor: "Teman futsal & touring", color: "#34C759", likesMe: false, greeting: "Broo, halo! Kamu anak futsal juga? Timku lagi kurang pemain nih.", reply: "Setiap Minggu jam 8 pagi di lapangan dekat stasiun. Bawa sepatu aja, sisanya aman." },
  { id: "p7", name: "Putri Ayudia", age: 24, gender: "Perempuan", city: "Jakarta", occupation: "Penulis & Mahasiswa S2", bio: "Nulis puisi dan cerpen, lagi tesis (doakan). Klub buku kecil-kecilan tiap bulan, member baru selalu diterima.", interests: ["Buku", "Film", "Kopi", "Seni"], lookingFor: "Teman diskusi buku", color: "#FF3B5C", likesMe: true, greeting: "Hai, salam kenal! Lagi baca buku apa sekarang?", reply: "Klub bukuku bulan ini bahas novel fiksi sejarah. Kalau kamu mau gabung, aku kirim detailnya ya." },
  { id: "p8", name: "Fajar Nugroho", age: 26, gender: "Laki-laki", city: "Bogor", occupation: "Koki Rumahan", bio: "Eks karyawan kantoran yang banting setir jualan makanan online. Rendang buatanku kata orang-orang juara.", interests: ["Kuliner", "Musik", "Gaming", "Film"], lookingFor: "Teman masak & icip-icip", color: "#5AC8FA", likesMe: false, greeting: "Halo! Kamu suka masak atau suka makan aja? Dua-duanya valid kok.", reply: "Aku lagi eksperimen menu baru tiap minggu. Kamu bisa jadi tester pertama kalau mau." },
  { id: "p9", name: "Maya Kusuma", age: 23, gender: "Perempuan", city: "Jakarta", occupation: "Ilustrator", bio: "Gambar karakter dan komik pendek. Meja kerja penuh stiker dan kopi yang selalu keburu dingin.", interests: ["Seni", "Anime", "Gaming", "Buku"], lookingFor: "Teman gambar & art trade", color: "#FF6482", likesMe: false, greeting: "Haiii! Kamu suka anime juga? Lagi ngikutin judul apa musim ini?", reply: "Aku lagi buka art trade bulan ini! Kamu gambar juga atau penikmat aja?" },
  { id: "p10", name: "Andi Wijaya", age: 27, gender: "Laki-laki", city: "Bekasi", occupation: "Guru Olahraga", bio: "Ngajar olahraga di sekolah, weekend jadi wasit futsal. Percaya teman baik ditemukan di lapangan.", interests: ["Olahraga", "Alam", "Musik", "Kuliner"], lookingFor: "Teman olahraga bareng", color: "#30D158", likesMe: true, greeting: "Halo! Andi di sini. Kamu biasanya olahraga apa?", reply: "Aku tiap Sabtu pagi jogging di CFD. Ikut yuk, habis itu kita sarapan bubur ayam langganan." },
  { id: "p11", name: "Dewi Anggraini", age: 25, gender: "Perempuan", city: "Jakarta", occupation: "Penyiar Radio", bio: "Siaran pagi-pagi, jadi jangan heran kalau aku melek jam 4. Kolektor playlist untuk semua suasana hati.", interests: ["Musik", "Podcast", "Film", "Kopi"], lookingFor: "Teman tukar playlist", color: "#64D2FF", likesMe: false, greeting: "Hai! Aku Dewi. Kirim satu lagu yang lagi kamu putar terus dong.", reply: "Wah taste kamu bagus! Aku bikinin playlist balasan ya, isinya lagu-lagu yang mirip vibes-nya." },
  { id: "p12", name: "Yoga Saputra", age: 26, gender: "Laki-laki", city: "Depok", occupation: "Pendaki & Pegiat Alam", bio: "Sudah 14 gunung. Lagi latih fisik buat Semeru. Di kota tetap anak nongkrong biasa yang suka mie instan di basecamp.", interests: ["Alam", "Traveling", "Fotografi", "Olahraga"], lookingFor: "Teman naik gunung", color: "#0A84FF", likesMe: false, greeting: "Halo! Kamu pernah naik gunung? Atau baru mau coba-coba?", reply: "Buat pemula aku saranin Papandayan dulu, jalurnya ramah dan pemandangannya nggak main-main." },
];

function publicProfile(p) {
  if (!p) return null;
  return {
    id: p.id, name: p.name, age: p.age, gender: p.gender || "", city: p.city || "",
    occupation: p.occupation || "", bio: p.bio || "", interests: p.interests || [],
    lookingFor: p.lookingFor || "", color: p.color || "#FF3B5C", isMe: p.id === ME,
  };
}

/* ------------------------------------------------------------------ */
/* Storage adapters — Firestore (utama) / in-memory (fallback)         */
/* ------------------------------------------------------------------ */
function memoryAdapter() {
  const profiles = new Map(POOL.map((p) => [p.id, { ...p }]));
  const swipes = new Map(); // `${swiperId}_${targetId}` -> swipe
  const matches = new Map(); // id -> match
  const messages = new Map(); // matchId -> [msg]
  let matchSeq = 0;
  let msgSeq = 0;
  return {
    kind: "memory",
    async getProfile(id) { return profiles.get(id) || null; },
    async putProfile(p) { profiles.set(p.id, { ...p }); },
    async listProfiles() { return [...profiles.values()]; },
    async getSwipe(swiperId, targetId) { return swipes.get(`${swiperId}_${targetId}`) || null; },
    async putSwipe(s) { swipes.set(`${s.swiperId}_${s.targetId}`, { ...s }); },
    async listSwipesBy(swiperId) { return [...swipes.values()].filter((s) => s.swiperId === swiperId); },
    async createMatch(userA, userB) {
      const m = { id: String(++matchSeq), userA, userB, createdAt: new Date().toISOString() };
      matches.set(m.id, m); messages.set(m.id, []);
      return m;
    },
    async listMatches() { return [...matches.values()].sort((a, b) => Number(b.id) - Number(a.id)); },
    async getMatch(id) { return matches.get(String(id)) || null; },
    async deleteMatch(id) { matches.delete(String(id)); messages.delete(String(id)); },
    async addMessage(matchId, senderId, text) {
      const msg = { id: String(++msgSeq), senderId, text, createdAt: new Date().toISOString() };
      if (!messages.has(String(matchId))) messages.set(String(matchId), []);
      messages.get(String(matchId)).push(msg);
      return msg;
    },
    async listMessages(matchId) { return [...(messages.get(String(matchId)) || [])]; },
    async reset() { swipes.clear(); matches.clear(); messages.clear(); },
  };
}

function firestoreAdapter(admin, db) {
  const TS = admin.firestore.FieldValue.serverTimestamp;
  const iso = (t) => (t && typeof t.toDate === "function" ? t.toDate().toISOString() : new Date().toISOString());
  const users = db.collection("users");
  const swipesCol = db.collection("swipes");
  const matchesCol = db.collection("matches");
  return {
    kind: "firestore",
    async getProfile(id) {
      const snap = await users.doc(id).get();
      return snap.exists ? { id: snap.id, ...snap.data() } : null;
    },
    async putProfile(p) { await users.doc(p.id).set(p, { merge: true }); },
    async listProfiles() {
      const snap = await users.get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    async getSwipe(swiperId, targetId) {
      const snap = await swipesCol.doc(`${swiperId}_${targetId}`).get();
      return snap.exists ? snap.data() : null;
    },
    async putSwipe(s) {
      await swipesCol.doc(`${s.swiperId}_${s.targetId}`).set({ ...s, createdAt: TS() });
    },
    async listSwipesBy(swiperId) {
      const snap = await swipesCol.where("swiperId", "==", swiperId).get();
      return snap.docs.map((d) => d.data());
    },
    async createMatch(userA, userB) {
      const ref = matchesCol.doc();
      const data = { userA, userB, createdAt: new Date().toISOString() };
      await ref.set({ ...data, createdAtTs: TS() });
      return { id: ref.id, ...data };
    },
    async listMatches() {
      const snap = await matchesCol.get();
      return snap.docs
        .map((d) => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt || iso(d.data().createdAtTs) }))
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    },
    async getMatch(id) {
      const snap = await matchesCol.doc(String(id)).get();
      if (!snap.exists) return null;
      const d = snap.data();
      return { id: snap.id, ...d, createdAt: d.createdAt || iso(d.createdAtTs) };
    },
    async deleteMatch(id) {
      const ref = matchesCol.doc(String(id));
      const msgs = await ref.collection("messages").get();
      const batch = db.batch();
      msgs.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(ref);
      await batch.commit();
    },
    async addMessage(matchId, senderId, text) {
      const data = { senderId, text, createdAt: new Date().toISOString() };
      const ref = await matchesCol.doc(String(matchId)).collection("messages").add({ ...data, createdAtTs: TS() });
      return { id: ref.id, ...data };
    },
    async listMessages(matchId) {
      const snap = await matchesCol.doc(String(matchId)).collection("messages").get();
      return snap.docs
        .map((d) => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt || iso(d.data().createdAtTs) }))
        .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    },
    async reset() {
      for (const col of ["swipes", "matches"]) {
        const snap = await db.collection(col).get();
        const batch = db.batch();
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    },
  };
}

function initStore() {
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, GOOGLE_APPLICATION_CREDENTIALS } = process.env;
  try {
    if (FIREBASE_PROJECT_ID && FIREBASE_CLIENT_EMAIL && FIREBASE_PRIVATE_KEY) {
      const admin = require("firebase-admin");
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: FIREBASE_PROJECT_ID,
          clientEmail: FIREBASE_CLIENT_EMAIL,
          privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
        }),
      });
      console.log("[match-friends] Firestore aktif (project: %s)", FIREBASE_PROJECT_ID);
      return firestoreAdapter(admin, admin.firestore());
    }
    if (GOOGLE_APPLICATION_CREDENTIALS) {
      const admin = require("firebase-admin");
      admin.initializeApp();
      console.log("[match-friends] Firestore aktif (GOOGLE_APPLICATION_CREDENTIALS)");
      return firestoreAdapter(admin, admin.firestore());
    }
  } catch (err) {
    console.error("[match-friends] Gagal inisialisasi Firestore, pakai fallback in-memory:", err.message);
  }
  console.warn("[match-friends] Kredensial Firebase belum diisi — memakai penyimpanan in-memory (data hilang saat restart). Isi FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY untuk Firestore persisten.");
  return memoryAdapter();
}

const store = initStore();

async function ensurePool() {
  const existing = await store.getProfile(POOL[0].id);
  if (existing) return;
  for (const p of POOL) await store.putProfile({ ...p });
}

async function buildMatchList() {
  const all = await store.listMatches();
  const mine = all.filter((m) => m.userA === ME || m.userB === ME);
  const out = [];
  for (const m of mine) {
    const otherId = m.userA === ME ? m.userB : m.userA;
    const prof = await store.getProfile(otherId);
    if (!prof) continue;
    const msgs = await store.listMessages(m.id);
    const last = msgs[msgs.length - 1];
    out.push({
      id: m.id,
      profile: publicProfile(prof),
      createdAt: m.createdAt,
      lastMessage: last ? last.text : "",
      lastMessageAt: last ? last.createdAt : null,
    });
  }
  out.sort((a, b) => String(b.lastMessageAt || b.createdAt).localeCompare(String(a.lastMessageAt || a.createdAt)));
  return out;
}

/* ------------------------------------------------------------------ */
/* HTTP API                                                            */
/* ------------------------------------------------------------------ */
const app = express();
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/healthz", (_req, res) => res.json({ ok: true, store: store.kind }));

app.get("/api/me", async (_req, res) => {
  await ensurePool();
  res.json({ profile: publicProfile(await store.getProfile(ME)) });
});

app.post("/api/me", async (req, res) => {
  await ensurePool();
  const b = req.body || {};
  const name = String(b.name || "").trim();
  const city = String(b.city || "").trim();
  const age = Number(b.age);
  if (!name || !city || !Number.isInteger(age) || age < 18 || age > 99) {
    return res.status(400).json({ error: "Nama dan kota wajib diisi, umur harus 18–99." });
  }
  const interests = Array.isArray(b.interests) ? b.interests.filter((x) => typeof x === "string").slice(0, 8) : [];
  await store.putProfile({
    id: ME, name, age, gender: String(b.gender || "").slice(0, 20), city,
    occupation: String(b.occupation || "").slice(0, 60), bio: String(b.bio || "").slice(0, 500),
    interests, lookingFor: String(b.lookingFor || "").slice(0, 120),
    color: "#FF3B5C", likesMe: false, greeting: "", reply: "",
  });
  res.json({ profile: publicProfile(await store.getProfile(ME)) });
});

app.get("/api/discover", async (_req, res) => {
  await ensurePool();
  const all = await store.listProfiles();
  const swiped = new Set((await store.listSwipesBy(ME)).map((s) => s.targetId));
  const deck = all
    .filter((p) => p.id !== ME && !swiped.has(p.id))
    .sort((a, b) => Number(String(a.id).replace(/\D/g, "")) - Number(String(b.id).replace(/\D/g, "")))
    .map(publicProfile);
  res.json({ profiles: deck });
});

app.post("/api/swipe", async (req, res) => {
  await ensurePool();
  const { targetId, direction } = req.body || {};
  if (!["like", "pass", "super"].includes(direction)) {
    return res.status(400).json({ error: "Direction tidak valid." });
  }
  const target = await store.getProfile(String(targetId));
  if (!target || target.id === ME) return res.status(404).json({ error: "Profil tidak ditemukan." });
  if (await store.getSwipe(ME, target.id)) return res.json({ matched: false, match: null });
  await store.putSwipe({ swiperId: ME, targetId: target.id, direction });

  let match = null;
  const isRight = direction === "like" || direction === "super";
  if (isRight && target.likesMe) {
    // Reciprocal-like dicek dalam transaksi di Firestore agar tidak dobel.
    const created = await store.createMatch(ME, target.id);
    if (target.greeting) await store.addMessage(created.id, target.id, target.greeting);
    const list = await buildMatchList();
    match = list.find((m) => String(m.id) === String(created.id)) || null;
  }
  res.json({ matched: match !== null, match });
});

app.get("/api/matches", async (_req, res) => {
  await ensurePool();
  res.json({ matches: await buildMatchList() });
});

app.get("/api/matches/:id/messages", async (req, res) => {
  await ensurePool();
  const m = await store.getMatch(req.params.id);
  if (!m) return res.status(404).json({ error: "Match tidak ditemukan." });
  const otherId = m.userA === ME ? m.userB : m.userA;
  const prof = await store.getProfile(otherId);
  const msgs = await store.listMessages(m.id);
  res.json({
    profile: publicProfile(prof),
    messages: msgs.map((x) => ({ id: x.id, senderId: x.senderId, text: x.text, createdAt: x.createdAt, mine: x.senderId === ME })),
  });
});

app.post("/api/matches/:id/messages", async (req, res) => {
  await ensurePool();
  const m = await store.getMatch(req.params.id);
  if (!m) return res.status(404).json({ error: "Match tidak ditemukan." });
  const text = String((req.body || {}).text || "").trim().slice(0, 1000);
  if (!text) return res.status(400).json({ error: "Pesan kosong." });
  const msg = await store.addMessage(m.id, ME, text);
  // Demo: profil membalas pesan pertama pengguna satu kali.
  const otherId = m.userA === ME ? m.userB : m.userA;
  const thread = await store.listMessages(m.id);
  const myCount = thread.filter((t) => t.senderId === ME).length;
  const theirCount = thread.filter((t) => t.senderId === otherId).length;
  if (myCount === 1 && theirCount <= 1) {
    const prof = await store.getProfile(otherId);
    if (prof && prof.reply) await store.addMessage(m.id, otherId, prof.reply);
  }
  res.json({ message: { ...msg, mine: true } });
});

app.delete("/api/matches/:id", async (req, res) => {
  const m = await store.getMatch(req.params.id);
  if (!m) return res.status(404).json({ error: "Match tidak ditemukan." });
  const otherId = m.userA === ME ? m.userB : m.userA;
  const msgs = await store.listMessages(m.id);
  void msgs;
  await store.deleteMatch(m.id);
  await store.putSwipe({ swiperId: ME, targetId: otherId, direction: "pass" });
  res.json({ ok: true });
});

app.post("/api/reset", async (_req, res) => {
  await store.reset();
  res.json({ ok: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[match-friends] Listening on port ${PORT} (store: ${store.kind})`);
});

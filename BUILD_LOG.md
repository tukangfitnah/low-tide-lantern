# BUILD_LOG — The Lantern of Low Tide

- **Lomba:** make.fun `best-point-and-click-game-20261206-2000` — "Make the best point and click game" ($100, 50 tempat, fee $0)
- **Entri / repo:** **The Lantern of Low Tide** → repo baru `tukangfitnah/low-tide-lantern` (nama segar, dipilih setelah lomba dibuka 7 Des 2026 03:00 WIB; tidak ada di claim-codes.md)
- **Dibangun:** 7 Des 2026, ~03:12–03:35 WIB (sesi builder; deadline entri 8 Des 2026 03:00 WIB)
- **Status:** BUILD SELESAI — menunggu audit independen. Belum di-push, belum di-submit, belum ada bundle (parent: buat repo GitHub + About + bundle dengan --muse-usage + kit check penuh + submit setelah audit).

## Keputusan desain

Nara, murid penjaga mercusuar Low Tide, harus menyalakan kembali lampu besar sebelum air pasang naik (12 menit). Tiga scene: lamp room, cottage, rocky shore. Semua gambar dilukis prosedural di canvas — tanpa file gambar.

Pelajaran Glimmergrove yang diterapkan:
- (a) Tujuan terlihat: spanduk "RELIGHT THE GREAT LAMP — n/4" + skor selalu di HUD, plus checklist 4 langkah dan timer pasang (12:00 → 00:00).
- (b) 3 rintangan, 3 counter berbeda: karat (crank/drawer macet → Oil Can), gull Pip & Moss (curi crumbs → beri crumbs, atau usir dengan Storm Lantern), dingin/gelap (Warmth turun di lamp room & shore → lentera menyala atau api cottage).
- (c) Upgrade + sink berulang: 3 brass gear → Storm Lantern di workbench Bram (oil setengah, usir gull); sink: minyak lentera (0,9/dtk, 0,45/dtk storm) + crumbs untuk gull + isi ulang oil can di drum.
- (d) 4 screenshot komposisi BERBEDA: title (mercusuar senja), cottage (dialog Bram + inventaris penuh), shore (gull berlabel + mischief bar + lentera menyala + oil rendah), win (lampu menyala + skor akhir 1.450).
- (e) ≥3 sistem di HUD: skor, timer pasang, warmth, lantern oil, objectives, event log, inventory strip.

Teknik: fixed timestep 60 Hz, mulberry32 (?seed=N, default 1), staging ?shot= lewat fungsi aksi game yang sama dengan clock beku (deterministik — retake title byte-identik), suara synth WebAudio prosedural, localStorage best score.

## Verifikasi (headless Chrome 155, CDP driver `~/workspace/makefun/low-tide-cdp.mjs`)

Playtest interaktif (7 Des 2026 ~03:25 WIB), semua lewat keyboard + mouse asli:
- Title → Enter → play; klik Bram → Nara berjalan ke 436 lalu dialog terbuka; Enter memajukan dialog; Tab cycle hotspot (highlight bram); Esc pause ↔ lanjut.
- Pantry: crumbs 2→4, pantry 6→4. Drawer: "Stuck fast" → pilih Oil Can (tombol 2) → klik drawer → oiled (can 50→45) → klik lagi → gear 1 (+25). Stairs → lamp room; oil crank (can 45→35, +50, skor 75).
- Toggle lentera (klik slot): lit=true; oil 100→95 dalam 5 dtk (0,9/dtk); warmth 100 di cottage; tide 720→711.
- Logika (node, tanpa browser): jalur menang lengkap — wick → oil crank → feed Pip 3× (fled, +key) → flint + gear di tide pool → feed Moss 2× (fled, +gear) → chest (+spyglass) → strike flint → WIN, skor 1.450. Kalah: tide habis → LOSE.
- 0 console error, 0 unhandled rejection, 0 request eksternal di semua run.
- `main.ts` 2× ke direktori berbeda → `dossier.json` byte-identik (sha256 `4b4781030d24de25ab69052771fc848f3ba5353c1f25ba1c95b9362191e6039b`, 419.972 byte).
- Screenshot final: 1280×720 JPEG, 63.688 / 75.411 / 73.122 / 47.656 byte (batas 256 KiB).

## Kit check (CLI token-radar lama, --worktree, tanpa bundle)

`node cli/makefun.mjs check --kit <kit-lomba> --repo <entry> --worktree` — **4 passed, 1 failed, 15 skipped, 5 at submission**:
- Pass: competition_open, snapshot (47 file, 1.900.100 byte), license_osi (MIT SPDX), entrypoint (main.ts node22).
- FAIL (ditunggu): transcripts_present — belum ada bundle; parent bundle dengan --muse-usage setelah audit.
- At submission (ditunggu repo GitHub): repo_public, repo_owner (.makefun/owner.json bila perlu), repo_created_after_open, commit_in_repo, duplicate_snapshot.
- Catatan check: 324 baris starter kit dikenali dan dikeluarkan dari hitungan authorship; 0 baris authored karena belum ada transkrip — akan terisi setelah bundle.

## Perbaikan selama build (ditemukan dari screenshot / playtest, bukan teori)

- **[B1] Shot cottage ter-render sebagai title.** `stageShot` mengembalikan screen tapi main.js tidak memakainya. Perbaikan: `state.screen = staged.screen`.
- **[B2] Klik lamp tanpa flint langsung menang.** Cabang lamp mengeset flint+light tanpa memeriksa. Perbaikan: menang hanya bila flint dipilih & dimiliki.
- **[B3] Kotak dialog menutupi Bram & Nara + menabrak event log.** Perbaikan: kotak dialog dipindah ke kanan-bawah (x 620–1260, tinggi 100), event log pindah ke kiri-atas saat dialog terbuka.
- **[B4] Semua hotspot bergaris putus-putus terus-menerus (wireframe).** Perbaikan: hanya glint emas kecil berdenyut; outline penuh hanya saat hover/highlight.
- **[B5] Label bar (WARMTH/OIL) tertutup fill terang.** Perbaikan: label di kiri bar, nilai di kanan bar.
- **[B6] Menara mercusuar di shore melayang.** Perbaikan: baseY 340→480.
- **[B7] Win screen terlalu gelap, berkas lampu nyaris tak terlihat.** Perbaikan: dim 0,72→0,35 (win), alpha berkas 0,20→0,45, warm wash saat lampu menyala.

## Perbaikan fixer pasca-audit (7 Des 2026 ~03:40–04:10 WIB, audit LOLOS DENGAN CATATAN)

Semua temuan audit diperbaiki dan diverifikasi ulang (play-test klik-asli + simulasi node + re-render + main.ts 2× + kit check). Belum di-push, belum di-submit, belum ada bundle.

- **[F1 — T1] Item tidak lagi bisa dipakai jarak jauh.** `main.js` `onPointer` (dan konfirmasi keyboard Enter pada hotspot yang di-highlight) kini memakai `world.js` `clickHotspotWithItem`: bila Nara jauh dari hotspot (>110 px), ia berjalan dulu dan item baru dipakai saat tiba (`state.pendingItem`, dieksekusi di `step()` saat jalan selesai). Klik lantai kosong / ganti pilihan item / klik hotspot lain membatalkan pemakaian yang tertunda. Bukti play-test klik-asli: klik crank dari x=120 dengan oilcan terpilih → crank tetap belum di-minyaki dan skor 0 sampai Nara tiba di x=885 (+50); hal yang sama untuk drawer (x=640→248).
- **[F2 — T1b] Mekanisme curi crumbs gull kini hidup.** Di play-test, Nara berdiam ~9,5 dtk di dekat sarang Pip → crumbs 6→5 (Pip mencuri 1). Sebelum perbaikan, memberi makan dari jauh membuat mekanisme ini tidak pernah terpicu.
- **[F3 — T2] Skor staged screenshot kini mungkin tercapai** (dihitung dari fungsi skor game sendiri, simulasi node jalur optimal: maks aksi 655 + light 200 + bonus tide; maks mutlak 1.575): cottage 340→**75** (crank 50 + gear drawer 25), shore 615→**200** (crank 50 + wick 75 + gear 25 + Pip diberi makan 2× 50), win 1850→**1.450** (655 + 200 + bonus tide 595; `wonAt` 125 dtk, tide 595 — konsisten). Inkonsistensi staging lain ikut dibetulkan: gear dipegang cottage/shore 2→1 (hanya gear drawer yang mungkin), `oilInCan` cottage 40→35 dan shore 12→35 (50−10 crank−5 drawer), crumbs shore 3→2 (2 awal + 2 pantry − 2 dimakan Pip), pantry shore 6→4, mischief Pip shore 40→32 (100−34−34, persis 2× makan), tide cottage 12:00→11:00.
- **[F4 — T3] Penghitung GEARS tidak lagi double-count.** `render.js` kini menampilkan hanya jumlah gear di inventaris (`itemCount`, sumber kebenaran tunggal seperti logika upgrade). Label di shot 2 kini "GEARS 1/3" (sebelumnya "3/3" dengan gear ×2). `flags.gearMoss` kini di-set `true` di `calmGull` saat Moss pergi (sebelumnya tidak pernah di-set di mana pun); diverifikasi: Moss fled → `gearMoss=true`, gear 3, label 3/3.
- **[F5 — T6] `SCORE.strikeFlint=100` dihapus dari `config.js`** — konstanta mati, tidak pernah dipakai (kemenangan memakai `lightLamp` 200 + bonus tide; tidak ada alur yang memberi +100 flint).
- **[F6 — T5] Kartu win tidak lagi menutupi lampu besar.** `drawEnd` kini kartu rendah (y 470–650, tinggi 180) sehingga kubah lampu (y ~138–354) + berkas cahaya terlihat penuh di atasnya; Nara di shot win dipindah ke x=200 agar tetap terlihat di samping kartu. Shot 4 baru menunjukkan lampu menyala penuh + "FINAL SCORE 1450".
- **[F7] Dialog Bram shot 2 disesuaikan state.** `dialogue.idx` 1→3: baris 4/6 "Three brass gears and I'll fit you a storm lantern…" — konsisten dengan crank sudah ✓ (baris 2/6 "Crank's rusted solid" kontradiktif dengan state).
- **Administrasi:** klaim seksi 165→**166** (165 = "Roast Your Codebase").

### Verifikasi fixer (7 Des 2026 ~04:00 WIB)

- Play-test klik-asli headless Chrome 155 (driver `~/workspace/makefun/low-tide-cdp.mjs` + skrip `/tmp/low-tide-playtest.mjs`): jalur menang lengkap tercapai — drawer gear, pantry, wick, dialog Bram 6 baris, crank, wick, curi Pip, feed Pip 3× (fled + key), pool flint + gear, feed Moss 2× (fled + gear, `gearMoss=true`), chest +150, upgrade storm lantern +100, flint → **WIN, finalScore 1.526** (= 655 aksi + 200 + bonus tide 671; menang di 49 dtk). **0 console error, 0 unhandled rejection, 0 request eksternal.** (Tiga baris FAIL di log play-test adalah salah hitung ekspektasi skrip — 380/530/630 — bukan bug game: skor benar 405/555/655 karena gear Moss +25 ikut terhitung.)
- Screenshot re-render (staging `?shot=` deterministik): title tidak berubah (sha256 sama `28b540e1…`), cottage/shore/win baru — sha256 baru:
  - `1-title.jpg` `28b540e1cb54ac5d07a236fd243d9e3c2602196781d5eeed61b63f744c8a8b60` (63.688 byte)
  - `2-cottage.jpg` `c36acce040321147d2101805a61719eaeb5b9b83d6a380f56e91316e320ebec7` (75.411 byte, SCORE 75, GEARS 1/3, dialog 4/6)
  - `3-shore.jpg` `26fba828fc7e7e4c28c86d1769eb096d17d696cee5bf6741f8d33989be228a50` (73.122 byte, SCORE 200, PIP mischief ~32%)
  - `4-win.jpg` `b3ce84b0812941b031790e59abbdd4e90a68a78cb97fbf77a09e874d7a032eee` (47.656 byte, FINAL SCORE 1450, lampu terlihat penuh)
- `main.ts` 2× ke direktori berbeda → `dossier.json` byte-identik, sha256 `1eab9297368426ba34581323749662319d42489270b01fc324613c8f58ccacbc` (431.545 byte; berubah dari `4b478103…` karena kode + screenshot berubah).
- Kit check (CLI token-radar lama, `--worktree`, tanpa bundle): **4 passed, 1 failed, 15 skipped, 5 at submission** — sama seperti audit. FAIL hanya `transcripts_present` (belum ada bundle; parent membuat bundle setelah ini).

## Yang belum dilakukan (untuk parent / audit)

1. Buat repo GitHub `tukangfitnah/low-tide-lantern` (setelah lomba dibuka — sudah), SATU push, isi About (description + homepage bounty + topics makefun, ai-agents, bounties, games) SEBELUM submit. Tambah `.makefun/owner.json` bila check repo_owner memintanya.
2. Bundle dari top-level agent dengan --muse-usage (sesi builder ini + parent chain), --redact hanya untuk detail pribadi Bos bila ada — jangan redact kode/file/command/reasoning.
3. Kit check penuh dengan bundle (target 14/0), lalu submit. Klaim ke `~/workspace/makefun/claim-codes.md` seksi 166 (seksi 165 sudah dipakai "Roast Your Codebase", diterima 7 Des 03:31 WIB).
4. Catatan: kit lomba ini level 61 (di bawah level situs 142) tapi check menyatakan ini kit yang dilayani untuk lomba ini — current, tidak perlu unduh ulang.

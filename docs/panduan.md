# Panduan membuat video

Aturan untuk setiap video yang dibuat dari boilerplate ini. Cara kerja teknisnya ada di `docs/guide.md`.

## Urutan kerja: suara dulu, baru adegan

1. **Spec + naskah final** (`spec.md`, `dubbing/naskah-elevenlabs.md`). Naskah dikunci di sini.
2. **Storyboard per adegan** (`storyboard.js`, `pnpm storyboard <video>`), disetujui dulu sebelum apa pun dibangun.
3. **Rekam suara** di ElevenLabs, satu take per adegan.
4. **`pnpm cues <video>`**: waktu tiap kalimat dibaca dari rekaman lalu ditulis ke `cues.js` (detik film asli, 1x).
5. **Bangun adegan** sesuai storyboard di detik-detik itu; animasi penting ditempel ke kalimatnya dengan `cue(n)`.
6. **Render** potongan, lalu render penuh.

Kenapa: cara lama membangun adegan dulu lalu meregangkannya 0,6x-1x supaya pas dengan suara butuh tuning bolak-balik dan bagian yang diperlambat terasa lamban. Dengan suara dulu, adegan langsung dibangun di waktu yang benar.

Adegan dulu (`pnpm voice <video>`) hanya untuk video tanpa narasi, atau kalau visualnya perlu dicoba sebelum naskah pasti. Lihat bagian 6.

## 1. Cerita dan bahasa

Berlaku untuk semua jenis video (penjelas, promo, tutorial). Penonton, gaya, dan panjangnya ditentukan di spec tiap video; video yang sudah ada hanya contoh.

- Fakta dan alur cerita harus sama dengan sumbernya (artikel, catatan, brief). Jangan menambah fakta yang tidak ada di sumber.
- Tulis untuk diucapkan: kalimat pendek, maksimal sekitar 10 kata per baris subtitle.
- Sesuaikan istilah dengan penonton. Untuk penonton umum, istilah teknis dijelaskan dengan bahasa sehari-hari atau dibuang; angka hanya kalau memang perlu.
- Satu ide inti per video. Kalau topiknya perlu dijelaskan, pakai satu perumpamaan atau gambaran yang terus dipakai dari awal sampai akhir (contoh: "RAM itu meja belajar komputer").
- Struktur: pembuka yang bikin penasaran, penjelasan, lalu penutup yang jelas (kesimpulan, hal positif, atau ajakan). Jangan berhenti menggantung.
- Logo asli (SVG di `assets/logos/`) hanya kalau mereknya memang dibahas; selain itu tetap generik.

## 2. Spec dan naskah

`pnpm new <video> "<Judul>"` membuat foldernya (3D clay); tambahkan `--style flat` untuk gaya flat vector ala Kurzgesagt, `--style whiteboard` untuk gaya papan tulis, `--style vox` untuk kolase jurnalistik ala Vox, `--style asmr` untuk gaya cozy anime ASMR potret 9:16 tanpa narasi (`pnpm clips`), `--style toon` untuk gaya 3D cel-shaded toon / diorama anime (aturan visualnya di `art-direction.md` masing-masing skill), atau `--size 1080x1920` untuk potret 9:16 (`3d`, `toon`, dan bawaan `asmr`). Repo ini hanya master & boilerplate; video produksi dibuat di repo hasil clone atau di repo aplikasi lain (lewat `AM_VIDEOS` ke folder video tujuan). Lalu tulis `videos/<video>/spec.md` dan setujui dulu. Yang belum jelas, tanyakan; kalau tidak ada jawaban, pakai nilai bawaan:

- **Tujuan dan sumber**: apa yang penonton pahami/lakukan setelah menonton, dan sumbernya.
- **Penonton dan gaya**: siapa yang menonton (bawaan: umum, tanpa latar belakang) dan nada suaranya (bawaan: santai, hangat). Bahasa bawaan Indonesia.
- **Format**: panjang (bawaan 60-90 detik), rasio (bawaan 16:9, 1920x1080), tempat tayang.
- **Ide inti** dan perumpamaannya (kalau ada).
- **Tabel adegan**: nomor, visual, baris subtitle. Satu adegan = satu take; jumlah adegan mengikuti cerita (kira-kira 6-12 detik per adegan).
- **Tampilan**: gaya visual, warna, maskot/pemandu (opsional), logo yang muncul.
- Bagian "Status" berisi checklist, dan catatan pelajaran setelah video selesai.

Naskah: teks tiap baris masuk ke `CUES` di `cues.js` (waktunya biarkan dulu) dan ke `dubbing/naskah-elevenlabs.md`, dikelompokkan per adegan. **Satu adegan = satu take = satu file suara.**

### Storyboard

Sebelum rekam dan sebelum membangun adegan, buat gambaran tiap adegan di `videos/<video>/storyboard.js` (template sudah berisi contoh), lalu `pnpm storyboard <video>`: satu lembar PNG per adegan berisi sketsa pensil 1-3 panel, baris naskah yang diucapkan, shot, gerak kamera, aksi, teks di layar, plus transisi dan mood adegan.

- Satu panel per momen penting (biasanya satu per baris atau per perubahan gambar). Sketsa cukup kasar: kotak, figur, panah gerak, bingkai kamera (`s.camera`), pan (`s.pan`). Hindari pita subtitle di bawah panel.
- Tulis aksi sebagai "siapa melakukan apa saat kata apa", termasuk apa yang digambar tangan dan apa yang muncul sendiri (whiteboard) atau warna latar dan objek utama (3D).
- Tunjukkan lembarnya ke user dan revisi sampai setuju. Kalau naskah berubah karena storyboard, ubah sekarang, sebelum rekam.
- Setelah `pnpm cues`, jalankan lagi: waktu di lembar mengikuti rekaman asli. Saat membangun, adegan harus sesuai panelnya; perubahan besar diperbarui di storyboard dulu.

## 3. Dubbing (ElevenLabs)

- **Satu take per adegan**, bukan per baris. Take terpisah per baris membuat nada serta energinya jadi beda-beda antar baris.
- Nama file sesuai nomor baris di `cues.js`, dua digit: `vo-05.mp3` (satu baris) atau `vo-12-15.mp3` (baris 12 sampai 15). Semua baris harus masuk ke salah satu take.
- Saat generate, tulis satu kalimat per baris supaya ada jeda jelas (±0,2 detik). Jeda ini dipakai untuk menemukan awal tiap kalimat.
- Model Eleven v3/v4. Pakai satu suara dan setting yang sama untuk semua take.
- Audio tag bahasa Inggris (`[curious]`, `[whispers]`, `[sighs]`, `[excited]`, `[warmly]`, `[playfully]`), teks tetap dalam bahasa videonya. Satu atau dua tag per kalimat cukup; satu tag berpengaruh ke sekitar 4-5 kata sesudahnya.
- Biaya: 1 kredit per karakter. Tulis jumlah karakter di naskah.
- Kalau satu adegan kurang pas, generate ulang take adegan itu saja, lalu `pnpm cues` lagi.
- Simpan di `videos/<video>/dubbing/voice/`, jalankan `pnpm cues <video>`, dan baca bagian "Perlu dicek":
  - "baris N belum ada rekamannya": ada baris yang belum masuk take mana pun.
  - "diperkirakan dari panjang teks": jeda antar kalimat kurang jelas, generate ulang dengan baris baru per kalimat.

`pnpm cues` menulis `TOTAL`, `CUES` dan `SCENE_TIMES` (awal dan durasi tiap adegan, satu per take) di `cues.js`, plus SRT, tag audio dan durasi video. Teks di `cues.js` boleh diedit; waktunya akan ditimpa.

## 4. Adegan

- Urutan modul di `SCENES` (`main.js`) = urutan take. Waktunya diambil dari `SCENE_TIMES`, jangan ditulis manual.
- Animasi yang harus pas dengan kalimat pakai `cue(n)` (awal baris n), misalnya `tl.to(label, {...}, cue(3) + 0.2)`. Animasi bebas pakai `at(detik dalam adegan)`. Kalau take direkam ulang, `pnpm cues` lagi dan animasinya ikut bergeser.
- Bangun dan cek satu adegan sekaligus, jangan langsung semuanya.
- Tiap adegan punya `<section id="s-<id>">` di `index.html` dan satu file di `scenes/`.
- Pembuka tiap adegan: pastikan objek utama (dan maskot, kalau ada) ada di dalam frame.
- Label/teks DOM tidak boleh menutupi objek 3D yang sedang dibicarakan. Sembunyikan elemen lama sebelum elemen baru muncul di tempat yang sama.
- Ganti adegan pakai wipe berwarna (`WIPES`, otomatis di tiap potongan adegan).
- Gambar harus selalu sama untuk detik yang sama: jangan pakai `Math.random` atau jam sistem, pakai `rng(seed)`.

### Gaya visual (default: 3D clay ala Duolingo; untuk flat lihat skill `kurzgesagt-video`)

Detail dan angka ada di `.agents/skills/learn-3d-video/art-direction.md` (satu objek utama besar per shot; hindari shot lebar penuh properti kecil).

- Satu objek utama per shot, besar (40-60% tinggi frame), kamera dekat. Maksimal 3-5 objek; kalau butuh lebih, pecah jadi dua shot.
- Latar belakang satu warna cerah (gradien radial CSS), beda warna tiap adegan. Bukan ruangan/kota 3D penuh properti.
- Bentuk bulat dan empuk (sphere, rounded box dengan sudut besar), warna flat jenuh, 2-3 tone per objek.
- Maskot bermata besar dengan ekspresi (kedip, alis, lirikan, squash saat mendarat) dan minimal satu close-up.
- Kartu UI (chat, kalender, harga) besar, putih, sudut bulat, sedikit miring 3D; teks tetap terbaca di layar HP.
- Semua bergerak pelan: kamera dolly, objek melayang, awan bergeser.

## 5. Render

- `pnpm lint <video>` harus bersih sebelum render.
- Bottleneck render adalah **capture frame** (seek + WebGL + screenshot di Chrome/SwiftShader), bukan encode. CUDA/NVENC/`--browser-gpu` biasanya **tidak** mempercepat capture di laptop hybrid; encode sudah ~0 s. `--experimental-fast-capture` tidak dipakai (fallback kalau ada WebGL). Biarkan `--workers` di `auto` (jangan paksa naikkan di atas 3; kalibrasi HyperFrames sudah memperhitungkan biaya page WebGL).
- Iterasi cepat (layout/timing): potongan + draft + fast + 24 fps:
  - `pnpm render <video> --start=<s> --end=<s> -q draft --fast -f 24`
  - Preview di browser: tambah `?fast=1` di URL (matikan shadow map WebGL).
  - Cek layout tanpa video: `pnpm sheet <video>` atau `pnpm snapshot <video>`.
- `--fast` / `?fast=1` hanya untuk draft: bayangan 3D dimatikan (~40% lebih cepat). Render final **tanpa** `--fast`, default 30 fps, supaya bayangan clay tetap ada.
- Selalu tes potongan dulu: `pnpm render <video> --start=0 --end=10 -q draft` (tambah `--fast -f 24` saat masih iterasi).
- Sebelum render, `pnpm sheet <video>`: satu gambar per baris subtitle. Lihat tanpa suara: gambar harus menunjukkan apa yang diucapkan saat itu (tidak mendahului), objek utuh di frame, dan `phone.jpg` masih terbaca di lebar HP.
- Setelah render, `pnpm qa <video>`: tidak boleh ada FAIL (frame hitam, kilatan putih, lompatan gambar); tiap WARN dilihat dulu.
- Cek beberapa detik dari file `.srt`: gambar, subtitle, dan suara harus cocok.
- Render penuh baru setelah potongan aman: `pnpm render <video>` (tanpa `--fast`).
- Re-render penuh yang sering: `HF_SEGMENTED_CAPTURE=true` + `--resume` memakai ulang segmen yang belum berubah.
- Render tidak masuk git. Simpan versi final di GitHub Releases. Jangan hapus render lama sebelum yang baru dicek.

## 6. Adegan dulu (cara lama)

Kalau adegan sudah dibangun sebelum ada suara, pakai `pnpm voice <video>`. Adegan ditulis di "detik story", lalu tiap baris diregangkan 0,6x-1x supaya pas dengan rekamannya (plus napas 0,7 detik); baris tanpa rekaman diputar 0,68x. Peringatan "butuh kecepatan >1.25x" berarti adegannya terlalu pendek untuk suaranya: perpanjang di `cues.js`/`SCENES`.

Jangan campur: satu video pakai `pnpm cues` atau `pnpm voice`, bukan dua-duanya.

## 7. Kode

- Jangan pernah mengubah `timing.js` dengan tangan.
- Kode bersama hanya diedit di `shared/`. `videos/*/_shared/` adalah salinan otomatis dan akan tertimpa.
- Helper khusus satu video (maskot, properti) taruh di `videos/<video>/lib/`. Kalau dipakai video kedua, pindahkan ke `shared/`.
- Biarkan baris `window.__timelines["<video>"] = tl` di `main.js`; lint HyperFrames mencarinya di sana.
- Jangan pasang API TTS atau `.env` kecuali memang diminta.
- `pnpm verify` harus bersih sebelum commit (CI menjalankan yang sama).

# Spec: Video 3D "Kenapa RAM makin mahal di era AI"

Type: task
Status: claimed

Video kedua (awalnya untuk `/learn-3d` di pgk-web), komposisi HyperFrames di `videos/hbm/`. Sumber fakta: artikel blog `memori-hbm.mdx` di repo pgk-web, diringkas untuk penonton awam.

## Aturan bahasa

- Jelaskan seperti ke anak SMP: kalimat pendek dan santai, maksimal sekitar 10 kata per baris subtitle.
- Tanpa istilah teknis: tidak ada wafer, bit, HBM, DRAM, harga kontrak, atau persentase.
- Satu perumpamaan: **RAM itu meja belajar komputer**. Makin luas mejanya, makin banyak kerjaan yang muat.
- Satu gambaran yang terus dipakai: **pabrik memori** dengan produksi terbatas dan **antrean pembeli** di loketnya.
- Logo dipakai untuk perusahaan (OpenAI, Anthropic, Google, Samsung, SK hynix, Micron). Toko dan merek RAM konsumen tetap generik.

## Rantai cerita (harus sama dengan artikel)

AI meledak, lalu AI butuh memori sangat banyak. Pabrik memori cuma sedikit dan tidak bisa langsung ditambah. Pabrik melayani perusahaan AI dulu karena pesanannya besar dan kontraknya panjang. Sisanya baru untuk pengguna PC dan laptop, jadi stok di toko menipis dan harga naik. Ini fase, bukan permanen.

## Adegan (~70 detik, subtitle saja)

| # | Waktu | Visual | Subtitle |
|---|---|---|---|
| 1 | 0-6s | Rak toko RAM. Maskot keping RAM duduk dengan label harga; label membalik naik dua kali dengan panah merah, maskot kaget. Bubble chat AI ("Halo! Ada yang bisa dibantu?") muncul di sampingnya. | "Kok harga RAM naik terus, ya?" / "Jangan-jangan... gara-gara AI?" |
| 2 | 6-15s | Bubble chat keluar dari HP dan laptop, terbang ke kota gedung server 3D. Tiap gedung punya papan logo menyala: OpenAI, Anthropic, Google. | "Sekarang semua orang pakai AI." / "Biar AI-nya pintar, perusahaannya bikin komputer super gede." |
| 3 | 15-24s | Maskot di samping meja belajar kecil; komputer AI menarik meja raksasa yang memenuhi ruangan, peti RAM tertelan makin cepat. | "RAM itu kayak meja belajar buat komputer." / "Komputer AI butuh meja yang guede banget. Jadi RAM-nya diborong." |
| 4 | 24-32s | Tiga pabrik besar dengan papan logo di atap: Samsung, SK hynix, Micron. Kamera mundur, hampir tidak ada pabrik lain. | "Masalahnya, yang bisa bikin RAM di dunia cuma sedikit." |
| 5 | 32-41s | Pabrik kerja penuh dengan meteran "Maksimal"; di sebelahnya pabrik baru dibangun, kalender berganti tahun pelan-pelan. | "Pabriknya sudah kerja sekuat tenaga." / "Bikin pabrik baru? Lama banget, bisa bertahun-tahun." |
| 6 | 41-53s | Antrean di loket pabrik: troli besar berlogo perusahaan AI dengan kontrak tebal di depan, pembeli PC di belakang. Petugas mengecap kontrak dan mendorong sebagian besar peti ke troli AI. | "Jadi pabrik harus pilih: siapa duluan?" / "Perusahaan AI belinya paling banyak, dan janji beli bertahun-tahun." / "Ya jelas mereka duluan." |
| 7 | 53-63s | Troli pembeli PC cuma dapat sedikit. "Toko RAM" menurunkan rolling door setengah dengan papan "Stok habis"; label harga naik. | "Kita? Kebagian sisanya." / "Barangnya sedikit, yang mau banyak. Harganya jadi naik." |
| 8 | 63-70s | Pembeli mengembalikan RAM; maskot mengangkat bahu, lalu ceria lagi. Kartu akhir. | "Jadi bukan AI-nya yang salah..." / "...tapi antreannya." Kartu akhir: "Tenang, nanti pabrik baru jadi. Ini nggak selamanya." |

## Status

- [x] Script disetujui.
- [x] Adegan 1 (hook) dibangun.
- [x] Adegan 2 (kota AI, logo OpenAI/Anthropic/Google) dibangun.
- [x] Adegan 3 (meja belajar kecil vs meja raksasa komputer AI) dibangun.
- [x] Adegan 4-8 (pabrik sedikit, nggak bisa ngebut, antrean, kebagian sisa + stok habis, penutup) dibangun.
- [x] Diperlambat 0.8x untuk ruang dubbing (`SPEED` di `main.js`).
- [x] Adegan 9 (harga turun lagi, main game dengan lancar) ditambahkan; film 100 detik.
- [x] Semua bahan dubbing di `videos/hbm/dubbing/` (naskah ElevenLabs, `hbm.srt`, `voice/`); cue di `cues.js`.
- Pelajaran: 22 take per baris bikin nada antar take nggak konsisten. Video berikutnya: satu take per adegan (`vo-12-15.mp3`); `pnpm voice hbm` memecah take dari jeda heningnya. Panduan: `docs/guide.md` dan skill `.agents/skills/learn-3d-video/`.
- [x] Dubbing ElevenLabs 22 baris (`dubbing/voice/vo-NN.mp3`); `pnpm voice hbm` mengatur kecepatan per baris (0.6x-1x) ke `timing.js`. Film 90.5 detik.

## Comments

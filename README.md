# animation-motion

Master untuk video animasi (HyperFrames + GSAP) dengan dubbing ElevenLabs: penjelas, promo, tutorial. Isinya kode bersama, template, skrip, skill dan panduan; video produksi dan eksperimen gaya dibuat di repo yang memakainya.

| Gaya | Template | Skill |
|---|---|---|
| 3D clay ala Duolingo (three.js) | `template/` | `learn-3d-video` |
| Flat vector ala Kurzgesagt (SVG) | `template-flat/` | `kurzgesagt-video` |
| Whiteboard, digambar tangan (SVG) | `template-whiteboard/` | `whiteboard-video` |
| Kolase jurnalistik ala Vox (SVG) | `template-vox/` | `vox-video` |

Video contoh (tanpa render): `videos/hbm` (Kenapa RAM makin mahal di era AI, 3D), `videos/duolingo` (Duolingo: lima menit sehari, 3D), `videos/hbm-flat`, `videos/hbm-whiteboard` dan `videos/hbm-vox` (2 adegan pertama HBM dalam gaya Kurzgesagt, whiteboard dan Vox).

## Mulai

Butuh Node 22+, pnpm, dan ffmpeg (`winget install Gyan.FFmpeg`).

```bash
pnpm install
pnpm preview hbm        # buka studio HyperFrames
pnpm render hbm         # render MP4 ke videos/hbm/renders/
```

## Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm new <video> "<Judul>"` | Buat video baru 3D dari `template/` |
| `pnpm new <video> "<Judul>" --style flat` | Buat video baru flat dari `template-flat/` |
| `pnpm new <video> "<Judul>" --style whiteboard` | Buat video baru whiteboard dari `template-whiteboard/` |
| `pnpm new <video> "<Judul>" --style vox` | Buat video baru Vox dari `template-vox/` |
| `pnpm preview <video>` | Studio untuk melihat dan scrub video |
| `pnpm lint <video>` | Cek komposisi |
| `pnpm cues <video>` | Suara dulu: ambil waktu tiap kalimat dari rekaman, tulis ke `cues.js` |
| `pnpm voice <video>` | Adegan dulu (cara lama, HBM): regangkan video agar pas dengan rekaman |
| `pnpm render <video>` | Render penuh |
| `pnpm render <video> --start=0 --end=10 -q draft` | Render potongan untuk tes |
| `pnpm sheet <video> [--to=detik]` | Beat sheet: satu gambar per baris subtitle + versi lebar HP, tanpa render |
| `pnpm qa <video> [file.mp4]` | Cek render: frame hitam/putih/diam, lompatan gambar, loudness, sunyi panjang |
| `pnpm verify` | Cek seluruh repo (juga dijalankan CI): sintaks, tanpa render, lint semua video dan template |

## Alur video baru

Suara dulu, baru adegan:

1. `pnpm new <video> "<Judul>"`, tulis spec (`videos/<video>/spec.md`) dan naskah (`cues.js` + `dubbing/naskah-elevenlabs.md`).
2. Generate **satu take per adegan** di ElevenLabs, simpan sebagai `dubbing/voice/vo-01-02.mp3` dst.
3. `pnpm cues <video>`: waktu kalimat dan adegan diambil dari rekaman.
4. Bangun adegan mengikuti waktu itu (`cue(n)` untuk animasi yang pas dengan kalimat), `pnpm lint`.
5. Render potongan, lalu render penuh.

Aturan lengkap (bahasa, adegan, dubbing, render): `docs/panduan.md`. Detail teknis: `docs/guide.md`. Untuk agen AI: `AGENTS.md` dan skill `.agents/skills/learn-3d-video/` (3D) serta `.agents/skills/kurzgesagt-video/` (flat) `.agents/skills/whiteboard-video/` (whiteboard) dan `.agents/skills/vox-video/` (Vox).

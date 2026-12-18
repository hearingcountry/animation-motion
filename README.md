# animation-motion

Master & boilerplate siap clone untuk video animasi (HyperFrames + GSAP) dengan dubbing ElevenLabs atau ASMR tanpa narasi: penjelas, promo, tutorial, cozy shorts. Isinya kode bersama (`shared/`), 6 template gaya (`template*/`), skrip CLI, skill agen, dan panduan; folder `videos/` dimulai kosong agar siap dipakai ulang.

| Gaya | Template | Skill |
|---|---|---|
| 3D clay ala Duolingo (three.js) | `template/` | `learn-3d-video` |
| Flat vector ala Kurzgesagt (SVG) | `template-flat/` | `kurzgesagt-video` |
| Whiteboard, digambar tangan (SVG) | `template-whiteboard/` | `whiteboard-video` |
| Kolase jurnalistik ala Vox (SVG) | `template-vox/` | `vox-video` |
| Cozy anime ASMR ala Ghibli (9:16 klip + ambience) | `template-asmr/` | `anime-asmr-video` |
| 3D cel-shaded / toon diorama (three.js + GLB) | `template-toon/` | `toon-3d-video` |

## Mulai

Butuh Node 22+, pnpm, dan ffmpeg (`winget install Gyan.FFmpeg`).

```bash
pnpm install
pnpm new demo "Judul video"         # buat video baru di videos/demo/
pnpm preview demo                   # buka studio HyperFrames
pnpm render demo --start=0 --end=10 -q draft --fast -f 24  # tes potongan cepat
pnpm render demo                    # render MP4 penuh ke videos/demo/renders/
```

Untuk memakai repo ini sebagai master bagi folder video di repo lain (misalnya `apps/web/public/learn-3d`):

```bash
AM_VIDEOS=../repo-lain/public/videos pnpm lint <video>
AM_VIDEOS=../repo-lain/public/videos pnpm render <video> --start=0 --end=10 -q draft --fast -f 24
```

Untuk format potret 9:16 (Shorts/Reels/TikTok), `--style asmr` sudah 1080x1920 secara bawaan; untuk gaya `3d` dan `toon`, tambahkan `--size 1080x1920` pada `pnpm new`.

## Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm new <video> "<Judul>"` | Buat video baru 3D dari `template/` |
| `pnpm new <video> "<Judul>" --style flat` | Buat video baru flat dari `template-flat/` |
| `pnpm new <video> "<Judul>" --style whiteboard` | Buat video baru whiteboard dari `template-whiteboard/` |
| `pnpm new <video> "<Judul>" --style vox` | Buat video baru Vox dari `template-vox/` |
| `pnpm new <video> "<Judul>" --style asmr` | Buat video baru cozy anime ASMR (9:16) dari `template-asmr/` |
| `pnpm new <video> "<Judul>" --style toon` | Buat video baru 3D cel-shaded toon dari `template-toon/` |
| `pnpm preview <video>` | Studio untuk melihat dan scrub video |
| `pnpm lint <video>` | Cek komposisi |
| `pnpm cues <video>` | Suara dulu: ambil waktu tiap kalimat dari rekaman, tulis ke `cues.js` |
| `pnpm clips <video>` | Klip dulu (`asmr`): susun klip `assets/clips/` + `assets/audio/ambient.*` ke timeline |
| `pnpm voice <video>` | Adegan dulu (cara lama): regangkan video agar pas dengan rekaman |
| `pnpm render <video>` | Render penuh |
| `pnpm render <video> --start=0 --end=10 -q draft --fast -f 24` | Render potongan draft cepat tanpa shadow WebGL |
| `pnpm snapshot <video>` | Tangkap frame still tertentu tanpa render penuh |
| `pnpm storyboard <video>` | Lembar storyboard per adegan (sketsa + naskah + shot/kamera/aksi) dari `storyboard.js`, sebelum build |
| `pnpm sheet <video> [--to=detik]` | Beat sheet: satu gambar per baris subtitle + versi lebar HP, tanpa render |
| `pnpm qa <video> [file.mp4]` | Cek render: frame hitam/putih/diam, lompatan gambar, loudness, sunyi panjang |
| `pnpm verify` | Cek seluruh repo (juga dijalankan CI): sintaks, tanpa render, lint semua video dan template |

## Alur video baru

Storyboard dan suara dulu, baru adegan:

1. `pnpm new <video> "<Judul>"`, tulis spec (`videos/<video>/spec.md`) dan naskah (`cues.js` + `dubbing/naskah-elevenlabs.md`).
2. Tulis `storyboard.js`, `pnpm storyboard <video>`, dan setujui lembar storyboard per adegan.
3. Generate **satu take per adegan** di ElevenLabs, simpan sebagai `dubbing/voice/vo-01-02.mp3` dst.
4. `pnpm cues <video>`: waktu kalimat dan adegan diambil dari rekaman.
5. Bangun adegan sesuai storyboard di waktu itu (`cue(n)` untuk animasi yang pas dengan kalimat), `pnpm lint`, `pnpm sheet`.
6. Render potongan, `pnpm qa`, lalu render penuh.

Aturan lengkap (bahasa, adegan, dubbing, render): `docs/panduan.md`. Detail teknis: `docs/guide.md`. Untuk agen AI: `AGENTS.md` dan skill `.agents/skills/learn-3d-video/` (3D clay), `.agents/skills/kurzgesagt-video/` (flat), `.agents/skills/whiteboard-video/` (whiteboard), `.agents/skills/vox-video/` (Vox), `.agents/skills/anime-asmr-video/` (anime ASMR), serta `.agents/skills/toon-3d-video/` (3D cel-shaded toon).

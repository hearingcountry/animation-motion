# Prompt Pack — __TITLE__

Gunakan **Style Anchor** dan **Audio Anchor** yang sama di semua shot supaya konsisten antar-klip (baju, pencahayaan, warna sungai, dan garis anime tidak berubah-ubah).

## Style Anchor (salin ke setiap prompt)

> 2D hand-drawn Studio Ghibli anime aesthetic, lush gouache-painted forest stream background with soft sunlit bokeh, crisp warm sepia-ink cel-shaded foreground, hands wearing a rolled-up warm orange long sleeve, natural dappled morning sunlight, 24fps, vertical 9:16 close-up cooking ASMR, rich tactile textures, no text, no subtitles, no watermark.

## Audio Anchor (salin ke setiap prompt I2V dengan native audio)

> Crisp close-up ASMR cooking foley and gentle forest river ambience with soft distant birds. No background music, no dialogue, no voiceover.

---

## Alur Kerja

1. Generate **1 gambar kunci (*master reference*)** di generator gambar (Muse Image / Nano Banana / Flux Kontext / GPT Image) dengan Style Anchor di atas.
2. Untuk tiap shot di tabel bawah, generate keyframe dengan referensi gambar master agar lokasi & pakaian terkunci, lalu ubah menjadi klip 2–4 detik via **Image-to-Video** (Muse Video 2 / Veo 3 / Kling 3.0 / Seedance 2.0).
3. Simpan klip berurutan di `assets/clips/` (`shot-01.mp4`, `shot-02.mp4`, ...) dan opsional audio sungai kontinu di `assets/audio/ambient.mp3`.
4. Jalankan:
   ```bash
   pnpm clips __ID__
   pnpm preview __ID__
   pnpm render __ID__ -f 24
   pnpm qa __ID__
   ```

---

## Daftar Shot

| # | File | Durasi | Aksi Visual | Foley ASMR | Prompt I2V (tambahkan Style + Audio Anchor) |
|---|---|---|---|---|---|
| 01 | `shot-01.mp4` | 3.0s | Angkat bahan segar dari sungai dalam keranjang bambu, air menetes | Gemericik air, tetesan deras | Close-up overhead 45-degree shot of hands lifting a woven bamboo basket of fresh river ingredients out of a crystal-clear forest stream, sparkling water dripping back into ripples. |
| 02 | `shot-02.mp4` | 2.5s | Potong / siapkan bahan di talenan kayu di atas batu berlumut | Ketukan pisau renyah di kayu | Tight close-up on a weathered wooden cutting board resting on a mossy river stone, clean decisive knife cuts, subtle sunlit leaf shadows moving gently. |
| 03 | `shot-03.mp4` | 3.5s | Masak di atas bara arang / wajan cast-iron, uap naik | Desis bara, minyak meletup, api kecil | Close-up of food sizzling over glowing orange charcoal embers on a rustic stone stove by the stream, golden steam rising slowly toward blurred emerald water. |
| 04 | `shot-04.mp4` | 3.5s | Hero plating di atas tikar bambu / batu berlumut | Desis pelan, aliran sungai tenang | Final hero composition placing the steaming dish beside fresh garnish on a mossy river rock, gentle steam drifting upward, sunlit emerald river flowing in the background. |

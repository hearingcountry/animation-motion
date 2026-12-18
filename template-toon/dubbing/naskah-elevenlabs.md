# Naskah dubbing ElevenLabs: __TITLE__

Isi folder `dubbing/`: naskah ini, `__ID__.srt` (subtitle dengan timing final, dibuat `pnpm cues __ID__`), `voice/` (rekaman).
Kalau membuat video cozy ASMR tanpa narasi, abaikan folder ini, kosongkan `CUES = []` di `cues.js`, dan taruh SFX/ambience sebagai `<audio class="clip">` di `index.html`.

Model: **Eleven v3** atau **Eleven v4** (dua-duanya membaca audio tag `[...]`).
Suara: satu suara yang sama untuk semua take, setting sama (Stability "Natural" atau "Creative").

Tag selalu bahasa Inggris, teks tetap bahasa Indonesia. Tag berlaku untuk sekitar 4-5 kata sesudahnya.

Total: <N> karakter (1 kredit per karakter).

## Cara rekam

1. **Satu take per adegan**, jangan per baris. Take terpisah per baris bikin nada dan energinya beda-beda.
2. Tempel teks satu adegan dari bawah, **satu kalimat per baris**, supaya ada jeda jelas (±0,2 detik) di antara kalimat.
3. Download, rename sesuai nama file di judul adegan, taruh di `videos/__ID__/dubbing/voice/`.
4. `pnpm cues __ID__`: waktu tiap kalimat diambil dari rekaman. Baca bagian "Perlu dicek" kalau muncul.
5. Baru setelah itu adegan dibangun mengikuti waktu di `cues.js`.

Kalau satu adegan hasilnya kurang pas, cukup generate ulang take adegan itu saja, lalu `pnpm cues __ID__` lagi.

## Take per adegan

### 1. Intro · `vo-01-02.mp3`

```text
[cheerfully] Halo! Ini baris pertama.
[warmly] Dan ini baris kedua.
```

<!-- Satu bagian per adegan. Nomor baris = urutan di cues.js, dua digit. -->

## Sekali tempel (untuk coba suara dulu)

Untuk dengar nuansanya dalam satu generate; timing belum dipakai untuk video.

```text
[cheerfully] Halo! Ini baris pertama. [warmly] Dan ini baris kedua.
```

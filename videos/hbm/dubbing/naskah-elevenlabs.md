# Naskah dubbing ElevenLabs: Kenapa RAM makin mahal

Isi folder `dubbing/`: naskah ini, `hbm.srt` (subtitle dengan timing final), `voice/` (rekaman per baris).

Model: **Eleven v3** atau **Eleven v4** (dua-duanya membaca audio tag `[...]`).
Suara: pilih suara Indonesia yang ceria/hangat dari Voice Library. Stability "Natural" atau "Creative" supaya tag-nya terasa.

Rekaman video ini dibuat per baris (22 take). Hasilnya jalan, tapi nada dan energi antar take bisa beda.
Untuk video berikutnya: **satu take per adegan** (lihat bagian "Take per adegan" di bawah).

Tag selalu bahasa Inggris, teks tetap bahasa Indonesia. Tag berlaku untuk sekitar 4-5 kata sesudahnya.

## Menyimpan & mengetes hasil

1. Rename file sesuai nomor baris: `vo-05.mp3` (baris 5), `vo-13-14.mp3` (baris 13 sampai 14 dalam satu take).
2. Taruh di `videos/hbm/dubbing/voice/`.
3. `pnpm voice hbm` (pasang ke video + cek kepanjangan), lalu tes potongan:
   `pnpm render hbm --start=0 --end=10 -q draft`
   (`--start/--end` dalam detik film; lihat `hbm.srt`).

Take gabungan (`vo-12-15.mp3`) aman: `pnpm voice hbm` mencari jeda hening di dalam rekaman untuk menemukan awal tiap kalimat, lalu subtitle dan animasinya dipasang di situ. Syaratnya ada jeda yang jelas (minimal ±0,2 detik) di antara kalimat; tulis tiap kalimat di baris baru saat generate.

`pnpm voice hbm` juga mengatur kecepatan video per baris mengikuti panjang rekaman (0.6x-1x), jadi detik "Mulai" di tabel bawah hanya perkiraan awal. Timing final ada di `dubbing/hbm.srt` dan `timing.js`.

## Take per adegan (disarankan)

| Take | Baris | Adegan |
|---|---|---|
| `vo-01-02.mp3` | 1-2 | Hook |
| `vo-03-04.mp3` | 3-4 | Semua pakai AI |
| `vo-05-07.mp3` | 5-7 | Meja belajar |
| `vo-08-09.mp3` | 8-9 | Pabriknya sedikit |
| `vo-10-11.mp3` | 10-11 | Nggak bisa ngebut |
| `vo-12-15.mp3` | 12-15 | Siapa duluan? |
| `vo-16.mp3` | 16 | Kebagian sisa |
| `vo-17-18.mp3` | 17-18 | Stok habis |
| `vo-19-20.mp3` | 19-20 | Penutup |
| `vo-21-22.mp3` | 21-22 | Main lagi |

Tempel teks semua baris adegan itu (kolom kanan tabel "Per baris"), satu kalimat per baris, dengan suara dan setting yang sama untuk semua take.

## Per baris

| # | Mulai | Jeda | Teks untuk ElevenLabs |
|---|---|---|---|
| 1 | 0:00.6 | 4.3s | [curious] Kok harga RAM naik terus, ya? |
| 2 | 0:05.2 | 3.3s | [suspicious] Jangan-jangan... [whispers] gara-gara AI? |
| 3 | 0:09.6 | 5.5s | [cheerfully] Sekarang semua orang pakai AI. |
| 4 | 0:15.5 | 6.3s | Biar AI-nya pintar, perusahaannya bikin komputer... [excited] super gede. |
| 5 | 0:22.9 | 4.9s | [warmly] RAM itu kayak meja belajar buat komputer. |
| 6 | 0:28.3 | 3.7s | Komputer AI butuh meja yang [excited] guede banget. |
| 7 | 0:32.3 | 2.7s | [sighs] Jadi RAM-nya diborong. |
| 8 | 0:36.0 | 5.2s | [thoughtful] Masalahnya, yang bisa bikin RAM di dunia... |
| 9 | 0:41.4 | 5.4s | [whispers] ...cuma sedikit. [playfully] Bisa dihitung jari. |
| 10 | 0:47.8 | 5.3s | [serious] Pabriknya sudah kerja sekuat tenaga. |
| 11 | 0:53.7 | 6.4s | [curious] Bikin pabrik baru? [sighs] Lama banget, bisa bertahun-tahun. |
| 12 | 1:01.1 | 4.9s | Jadi pabrik harus pilih: [curious] siapa duluan? |
| 13 | 1:06.4 | 3.5s | Perusahaan AI belinya paling banyak, |
| 14 | 1:10.1 | 3.8s | dan janji beli bertahun-tahun. |
| 15 | 1:14.3 | 3.7s | [matter-of-fact] Ya jelas mereka duluan. |
| 16 | 1:18.8 | 5.2s | [curious] Kita? [sighs] Kebagian sisanya. |
| 17 | 1:24.5 | 3.7s | Barangnya sedikit, yang mau banyak. |
| 18 | 1:28.5 | 4.1s | [sadly] Harganya jadi naik. |
| 19 | 1:33.5 | 3.5s | [warmly] Jadi bukan AI-nya yang salah... |
| 20 | 1:37.4 | 2.8s | [playfully] ...tapi antreannya. |
| 21 | 1:44.0 | 4.7s | [happily] Pelan-pelan, harga RAM turun lagi. |
| 22 | 1:49.6 | 4.9s | [excited] Kita bisa main game kesukaan lagi, dengan lancar! [laughs] |

Baris 13 dan 14 boleh digenerate jadi satu kalimat supaya intonasinya nyambung; taruh di 1:06.4.

## Sekali tempel (untuk coba suara dulu)

Kalau mau dengar nuansanya dulu dalam satu kali generate (timing belum pas dengan video):

```text
[curious] Kok harga RAM naik terus, ya? [suspicious] Jangan-jangan... [whispers] gara-gara AI?

[cheerfully] Sekarang semua orang pakai AI. Biar AI-nya pintar, perusahaannya bikin komputer... [excited] super gede.

[warmly] RAM itu kayak meja belajar buat komputer. Komputer AI butuh meja yang [excited] guede banget. [sighs] Jadi RAM-nya diborong.

[thoughtful] Masalahnya, yang bisa bikin RAM di dunia... [whispers] cuma sedikit. [playfully] Bisa dihitung jari.

[serious] Pabriknya sudah kerja sekuat tenaga. [curious] Bikin pabrik baru? [sighs] Lama banget, bisa bertahun-tahun.

Jadi pabrik harus pilih: [curious] siapa duluan? Perusahaan AI belinya paling banyak, dan janji beli bertahun-tahun. [matter-of-fact] Ya jelas mereka duluan.

[curious] Kita? [sighs] Kebagian sisanya. Barangnya sedikit, yang mau banyak. [sadly] Harganya jadi naik.

[warmly] Jadi bukan AI-nya yang salah... [playfully] tapi antreannya.

[happily] Pelan-pelan, harga RAM turun lagi. [excited] Kita bisa main game kesukaan lagi, dengan lancar! [laughs]
```

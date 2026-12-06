// Film timing and subtitle lines. Plain data only: no DOM, no imports.

// Story length in seconds; scenes and cues are authored on this clock.
// How story time maps to film time lives in timing.js (`pnpm voice hbm`).
export const TOTAL = 80

// [start, end, line] in story seconds.
export const CUES = [
  [0.4, 3.3, "Kok harga RAM naik terus, ya?"],
  [3.5, 5.75, "Jangan-jangan... gara-gara AI?"],
  [6.5, 10.2, "Sekarang semua orang pakai AI."],
  [10.5, 14.75, "Biar AI-nya pintar, perusahaannya bikin komputer super gede."],
  [15.5, 18.8, "RAM itu kayak meja belajar buat komputer."],
  [19.2, 21.7, "Komputer AI butuh meja yang guede banget."],
  [21.9, 23.75, "Jadi RAM-nya diborong."],
  [24.4, 27.9, "Masalahnya, yang bisa bikin RAM di dunia..."],
  [28.1, 31.75, "...cuma sedikit. Bisa dihitung jari."],
  [32.4, 36.0, "Pabriknya sudah kerja sekuat tenaga."],
  [36.4, 40.75, "Bikin pabrik baru? Lama banget, bisa bertahun-tahun."],
  [41.4, 44.7, "Jadi pabrik harus pilih: siapa duluan?"],
  [45.0, 47.4, "Perusahaan AI belinya paling banyak,"],
  [47.5, 50.1, "dan janji beli bertahun-tahun."],
  [50.4, 52.9, "Ya jelas mereka duluan."],
  [53.4, 56.9, "Kita? Kebagian sisanya."],
  [57.3, 59.8, "Barangnya sedikit, yang mau banyak."],
  [60.0, 62.8, "Harganya jadi naik."],
  [63.4, 65.8, "Jadi bukan AI-nya yang salah..."],
  [66.0, 67.9, "...tapi antreannya."],
  [70.5, 73.7, "Pelan-pelan, harga RAM turun lagi."],
  [74.3, 77.6, "Kita bisa main game kesukaan lagi, dengan lancar!"],
]

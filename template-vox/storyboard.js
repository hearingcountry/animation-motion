// Storyboard: one entry per scene (one per take), 1-3 panels per voice beat. Plain data plus draw
// functions that receive the sketch helpers (`s`), so no imports. Render with `pnpm storyboard __ID__`
// and get it approved before building scenes. Panel coordinates are the 1920x1080 frame; keep the
// bottom 140 px (subtitle band) clear. Every claim needs its evidence on screen: name the source.

export const STORYBOARD = [
  {
    id: "intro",
    title: "__TITLE__",
    colors: ["#ece4d4", "#ffd400"],
    mood: "Serius, investigatif",
    transition: "Wipe hitam ke adegan berikutnya",
    notes: "Sumber kliping dan angka grafik: tulis di sources.md",
    panels: [
      {
        line: 1,
        shot: "Medium, kliping koran di kiri, kartu grafik di kanan, di atas meja kertas",
        camera: "Zoom-out pelan 1.06 → 1, grain berkedip",
        action: "Kliping ditempel (slap), kalimat pertama distabilo; kartu grafik ditempel, garis grafik tergambar.",
        text: "__TITLE__",
        draw: (s) => [s.box(150, 220, 860, 520, { label: "__TITLE__", fill: "#ffffff", size: 64 }), s.chart(1130, 180, 640, 420, [0.1, 0.35, 0.85], { label: "Contoh grafik" })],
      },
      {
        line: 2,
        shot: "Sama",
        camera: "Tetap",
        action: "Label kuning mendarat saat baris 2 mulai (cue(2)); judul kliping dilingkari merah.",
        text: "CONTOH LABEL",
        draw: (s) => [
          s.box(150, 220, 860, 520, { label: "__TITLE__", fill: "#ffffff", size: 64 }),
          s.path("M180,330 Q580,250 990,330 Q580,420 180,330", { color: "#d9412b", width: 7 }),
          s.chart(1130, 180, 640, 420, [0.1, 0.35, 0.85]),
          s.box(1150, 700, 480, 110, { label: "CONTOH LABEL", fill: "#ffd400", size: 52 }),
        ],
      },
    ],
  },
]

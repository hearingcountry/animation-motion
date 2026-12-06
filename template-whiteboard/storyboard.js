// Storyboard: one entry per scene (one per take), 1-3 panels per voice beat. Plain data plus draw
// functions that receive the sketch helpers (`s`), so no imports. Render with `pnpm storyboard __ID__`
// and get it approved before building scenes. Panel coordinates are the 1920x1080 frame; keep the
// bottom 140 px (subtitle band) clear. Say per panel what the hand draws and what inks in by itself.

export const STORYBOARD = [
  {
    id: "intro",
    title: "__TITLE__",
    colors: ["#f4f2ec", "#fff1a8"],
    mood: "Ide muncul",
    transition: "Wipe biru ke adegan berikutnya",
    panels: [
      {
        line: 1,
        shot: "Medium, judul di atas, bohlam di tengah",
        camera: "Zoom-out pelan 1.05 → 1",
        action: "Tangan menulis judul, lalu menggambar bohlam; warna kuning mengisi bohlam. Tangan keluar.",
        text: "__TITLE__",
        draw: (s) => [s.label(960, 230, "__TITLE__", { size: 96 }), s.circle(960, 560, 120, { fill: "#fff1a8" }), s.box(910, 680, 100, 70, { r: 8 })],
      },
      {
        line: 2,
        shot: "Sama",
        camera: "Tetap",
        action: "Sinar biru muncul sendiri di sekitar bohlam saat baris 2 mulai (cue(2)), tanpa tangan.",
        draw: (s) => [
          s.circle(960, 560, 120, { fill: "#fff1a8" }),
          s.box(910, 680, 100, 70, { r: 8 }),
          s.path("M960,380 V330 M800,440 L760,410 M1120,440 L1160,410 M770,580 H720 M1150,580 H1200", { color: "#1f4fbf", width: 8 }),
        ],
      },
    ],
  },
]

// Storyboard: one entry per scene (one per take), 1-3 panels per voice beat. Plain data plus draw
// functions that receive the sketch helpers (`s`), so no imports. Render with `pnpm storyboard __ID__`
// and get it approved before building scenes. Panel coordinates are the 1920x1080 frame; keep the
// bottom 140 px (subtitle band) clear.

export const STORYBOARD = [
  {
    id: "intro",
    title: "__TITLE__",
    colors: ["#bfe6ff", "#1d9bf0"],
    mood: "Ceria",
    transition: "Wipe ungu ke adegan berikutnya",
    panels: [
      {
        line: 1,
        shot: "Medium, satu objek utama di tengah (40-60% tinggi frame)",
        camera: "Dolly-in pelan sepanjang adegan",
        action: "Kotak biru membulat muncul dengan back.out dan berputar pelan; judul turun dari atas.",
        text: "__TITLE__",
        draw: (s) => [s.label(960, 140, "__TITLE__", { size: 80 }), s.box(760, 340, 400, 400, { r: 60 }), s.camera(560, 260, 800, 520, { label: "dolly-in" })],
      },
      {
        line: 2,
        shot: "Sama",
        camera: "Lanjut dolly-in",
        action: "Kotak melompat tepat saat baris 2 mulai (cue(2)), mendarat dengan squash.",
        draw: (s) => [s.box(760, 260, 400, 400, { r: 60 }), s.move(960, 760, 960, 680, { bend: 0, label: "lompat" })],
      },
    ],
  },
]

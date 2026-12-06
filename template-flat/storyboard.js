// Storyboard: one entry per scene (one per take), 1-3 panels per voice beat. Plain data plus draw
// functions that receive the sketch helpers (`s`), so no imports. Render with `pnpm storyboard __ID__`
// and get it approved before building scenes. Panel coordinates are the 1920x1080 frame; keep the
// bottom 140 px (subtitle band) clear.

export const STORYBOARD = [
  {
    id: "intro",
    title: "__TITLE__",
    colors: ["#3a2390", "#3fb6ff"],
    mood: "Kagum, luas",
    transition: "Wipe ungu ke adegan berikutnya",
    panels: [
      {
        line: 1,
        shot: "Wide, planet bercahaya di tengah, bukit di depan, langit berbintang",
        camera: "Push-in pelan 1 → 1.06",
        action: "Planet muncul (back.out), debu melayang naik, judul turun dari atas.",
        text: "__TITLE__",
        draw: (s) => [s.label(960, 120, "__TITLE__", { size: 80 }), s.circle(960, 520, 170), s.path("M0,860 Q500,700 1000,820 T1920,800", { width: 6 }), s.camera(620, 300, 680, 440, { label: "push-in" })],
      },
      {
        line: 2,
        shot: "Sama",
        camera: "Lanjut push-in",
        action: "Planet berdenyut sekali tepat saat baris 2 mulai (cue(2)).",
        draw: (s) => [s.circle(960, 520, 190), s.path("M0,860 Q500,700 1000,820 T1920,800", { width: 6 }), s.label(1260, 360, "denyut!", { size: 56, color: "#d9412b" })],
      },
    ],
  },
]

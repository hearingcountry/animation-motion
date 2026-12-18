// Storyboard: one entry per scene, 1-3 panels per beat. Render with `pnpm storyboard __ID__`
// and get it approved before building scenes. Panel coordinates follow `s.W` x `s.H`.

export const STORYBOARD = [
  {
    id: "intro",
    title: "__TITLE__",
    colors: ["#2c6d73", "#f4be3c"],
    mood: "Hangat, cozy, cel-shaded ala anime",
    transition: "Wipe hijau sungai ke adegan berikutnya (atau hard cut untuk ASMR)",
    panels: [
      {
        line: 1,
        shot: "Medium 3/4, wajan cast-iron di atas batu berlumut dan aliran sungai",
        camera: "Dolly-in pelan sepanjang adegan",
        action: "Diorama cel-shaded muncul lembut, air sungai beriak, uap naik dari wajan; judul turun di atas.",
        text: "__TITLE__",
        draw: (s) => [
          s.label(s.W * 0.5, s.H * 0.12, "__TITLE__", { size: 74 }),
          s.ground(s.H * 0.72),
          s.circle(s.W * 0.5, s.H * 0.55, Math.min(s.W, s.H) * 0.2, { label: "wajan + batu" }),
          s.move(s.W * 0.5, s.H * 0.44, s.W * 0.5, s.H * 0.24, { bend: -40, label: "uap" }),
        ],
      },
      {
        line: 2,
        shot: "Sama, lebih dekat",
        camera: "Lanjut dolly-in",
        action: "Wajan sedikit melompat/mendesis saat baris 2 mulai (cue(2)), cahaya bara berkedip hangat.",
        draw: (s) => [
          s.ground(s.H * 0.74),
          s.circle(s.W * 0.5, s.H * 0.54, Math.min(s.W, s.H) * 0.23, { label: "wajan mendesis" }),
          s.camera(s.W * 0.24, s.H * 0.22, s.W * 0.52, s.H * 0.56, { label: "dolly-in" }),
        ],
      },
    ],
  },
]

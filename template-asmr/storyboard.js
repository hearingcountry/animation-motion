// Storyboard: 9:16 portrait shot list for cozy anime ASMR (no voiceover lines).
// Render with `pnpm storyboard __ID__` and approve the shot chain before generating AI video clips.

export const STORYBOARD = [
  {
    id: "prep",
    title: "__TITLE__ · Persiapan",
    colors: ["#2c6d73", "#e87838"],
    mood: "Tenang, hangat, ASMR tepi sungai",
    sound: "Gemericik sungai kontinu + bilas air + pisau di talenan kayu",
    transition: "Hard cut (tanpa wipe)",
    notes: "Kunci style anchor di prompts/shots.md sebelum generate klip",
    panels: [
      {
        shot: "Close-up, keranjang bambu diangkat dari air sungai jernih",
        camera: "Statis sedikit miring ke bawah (overhead 45°)",
        action: "Tangan berbaju lengan oranye mengangkat bahan segar dari aliran sungai, air menetes deras.",
        draw: (s) => [
          s.ground(s.H * 0.62),
          s.circle(s.W * 0.5, s.H * 0.44, 210, { label: "keranjang" }),
          s.move(s.W * 0.5, s.H * 0.62, s.W * 0.5, s.H * 0.48, { bend: 0, label: "angkat" }),
          s.label(s.W * 0.5, s.H * 0.72, "tetes air + riak"),
        ],
      },
      {
        shot: "Close-up talenan kayu di atas batu berlumut",
        camera: "Statis",
        action: "Bahan diiris rapi dengan pisau dapur dan dibumbui di cobek kayu.",
        draw: (s) => [
          s.box(s.W * 0.14, s.H * 0.34, s.W * 0.72, 460, { r: 30, label: "talenan kayu" }),
          s.arrow(s.W * 0.75, s.H * 0.25, s.W * 0.52, s.H * 0.45, { label: "pisau" }),
        ],
      },
      {
        shot: "Close-up wajan cast-iron / panggangan bara arang",
        camera: "Push-in sangat pelan",
        action: "Bara menyala oranye, bahan mendesis berubah warna, uap naik ke bokeh sungai hijau.",
        draw: (s) => [
          s.circle(s.W * 0.5, s.H * 0.52, 240, { label: "wajan / bara" }),
          s.move(s.W * 0.46, s.H * 0.44, s.W * 0.44, s.H * 0.2, { bend: -40, label: "uap" }),
          s.key(s.W * 0.5, s.H * 0.75, "desis ASMR", { size: 72 }),
        ],
      },
    ],
  },
]

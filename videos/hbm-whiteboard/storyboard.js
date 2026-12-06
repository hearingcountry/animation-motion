// Storyboard: one entry per scene, 1-3 panels per voice beat. Plain data plus draw functions that
// receive the sketch helpers (`s`), so no imports. Render with `pnpm storyboard hbm-whiteboard`.
// Panel coordinates are the 1920x1080 frame; keep the bottom 140 px (subtitle band) clear.

export const STORYBOARD = [
  {
    id: "hook",
    title: "Kok harga RAM naik?",
    colors: ["#f4f2ec", "#9fe3b0"],
    mood: "Penasaran, sedikit kaget",
    transition: "Wipe biru #2f6fe0 ke adegan 2",
    panels: [
      {
        line: 1,
        shot: "Medium, RAM di kiri, label harga di kanan",
        camera: "Zoom-out pelan 1.05 → 1 sepanjang adegan",
        action: "Tangan menggambar badan RAM dan mata; pin dan kaki muncul sendiri. Label harga 'Rp1,6 jt' ditulis.",
        text: "RAM · Rp1,6 jt",
        draw: (s) => [s.mascot(580, 560, { w: 640, hh: 300, label: "RAM" }), s.box(1110, 300, 540, 290, { label: "Rp1,6 jt", fill: "#ffffff" })],
      },
      {
        line: 1,
        shot: "Sama",
        camera: "Tetap",
        action: "Harga dicoret merah, 'Rp2,4 jt' ditulis di bawah, panah naik. RAM kaget (pupil melirik ke harga, mulut 'o').",
        text: "Rp2,4 jt ↑",
        draw: (s) => [
          s.mascot(580, 560, { w: 640, hh: 300, mood: "shock" }),
          s.box(1110, 300, 540, 290, { label: "Rp1,6 jt", fill: "#ffffff" }),
          s.path("M1240,450 Q1420,420 1600,430", { color: "#d9412b", width: 10 }),
          s.key(1395, 690, "Rp2,4 jt", { size: 120 }),
          s.arrow(1720, 790, 1720, 580, { color: "#d9412b", width: 10 }),
        ],
      },
      {
        line: 2,
        shot: "Sama, awan pikiran di atas RAM",
        camera: "Tetap",
        action: "Alis cemas digambar, pupil melirik ke atas; tangan menggambar awan pikiran dan menulis 'AI?' biru, lalu keluar frame.",
        text: "AI?",
        draw: (s) => [
          s.mascot(580, 560, { w: 640, hh: 300, mood: "think" }),
          s.circle(560, 360, 12, { fill: "#ffffff" }),
          s.circle(600, 316, 20, { fill: "#ffffff" }),
          s.box(640, 90, 400, 220, { label: "AI?", fill: "#dfeaff", r: 100, size: 110 }),
          s.box(1110, 300, 540, 290, { label: "Rp2,4 jt", fill: "#ffffff" }),
        ],
      },
    ],
  },
  {
    id: "ai-city",
    title: "Semua orang pakai AI",
    colors: ["#f4f2ec", "#d6e4ff"],
    mood: "Ramai, lalu megah",
    transition: "Wipe kuning #f6d36b ke adegan 3",
    notes: "Menara diberi papan nama tulisan tangan, bukan logo asli",
    panels: [
      {
        line: 3,
        shot: "Wide, papan lebar (3840 px), empat orang berjajar",
        camera: "Tetap di kiri papan",
        action: "Tangan menggambar kepala dan badan tiap orang; tangan, kaki, ponsel muncul sendiri. Gelembung 'AI' muncul kanan ke kiri dan ditulis tangan.",
        text: "AI (x4)",
        draw: (s) => [
          s.ground(900),
          ...[300, 700, 1100, 1500].map((x) => s.person(x, 900, { s: 0.9, hold: "phone" })),
          ...[340, 740, 1140, 1540].map((x, i) => s.bubble(x, 330 - (i % 2) * 40, "AI", { w: 200, hh: 100 })),
        ],
      },
      {
        line: 3,
        shot: "Sama",
        camera: "Pan ke kanan 1920 px (1.1 s, ease in-out) di akhir baris",
        action: "Garis putus-putus biru mengalir dari tiap gelembung ke kanan, ke arah pusat data. Tangan keluar.",
        draw: (s) => [
          s.ground(900),
          ...[300, 700, 1100, 1500].map((x) => s.person(x, 900, { s: 0.9, hold: "phone" })),
          ...[340, 740, 1140, 1540].map((x, i) => s.move(x + 80, 320 - (i % 2) * 40, 1880, 260 + i * 40, { color: "#1f4fbf", bend: -160 })),
          s.pan("right"),
        ],
      },
      {
        line: 4,
        shot: "Wide, tiga pusat data (OpenAI, Anthropic, Google)",
        camera: "Tetap setelah pan",
        action: "Tangan menggambar tiap menara dan kipasnya; rak dan LED muncul sendiri. Nama ditulis, menara membesar (back.out), panah merah naik, 'SUPER GEDE!' ditulis.",
        text: "OpenAI · Anthropic · Google · SUPER GEDE!",
        draw: (s) => [
          s.ground(900),
          s.building(410, 900, 380, 500, { label: "OpenAI" }),
          s.building(960, 900, 440, 580, { label: "Anthropic" }),
          s.building(1510, 900, 380, 540, { label: "Google" }),
          s.key(960, 120, "SUPER GEDE!", { size: 110 }),
          s.arrow(140, 860, 140, 300, { color: "#d9412b", width: 10 }),
          s.arrow(1780, 860, 1780, 300, { color: "#d9412b", width: 10 }),
        ],
      },
    ],
  },
]


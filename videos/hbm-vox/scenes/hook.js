import { g, h } from "../_shared/lib/svg.js"
import { RED, chartCard, clipping, desk, fitTags, frame, grainFlicker, highlight, ink, place, scribble, slap, sticker, tag, tape } from "../_shared/lib/vox.js"

export const id = "hook"

function ramArt() {
  const pins = Array.from({ length: 24 }, (_, i) => (i === 15 ? null : h("rect", { x: 22 + i * 13.5, y: 150, width: 8, height: 34, rx: 2, fill: "#e8b93c" })))
  return g({},
    h("rect", { width: 360, height: 200, rx: 8, fill: "#e9eef0" }),
    h("rect", { x: 10, y: 14, width: 340, height: 172, rx: 10, fill: "#1f8a4c" }),
    h("rect", { x: 10, y: 14, width: 340, height: 30, rx: 10, fill: "#27a65d" }),
    ...[0, 1, 2, 3].map((i) => h("rect", { x: 26 + i * 82, y: 62, width: 66, height: 66, rx: 5, fill: "#20242b" })),
    ...[0, 1, 2, 3].map((i) => h("rect", { x: 32 + i * 82, y: 68, width: 54, height: 6, fill: "#3a404a" })),
    ...pins.filter(Boolean),
  )
}

export function build({ tl, at, el }) {
  const b = desk(el, id)

  const a = clipping(b, {
    w: 820,
    masthead: "KABAR TEKNO",
    headline: ["Harga RAM", "Naik Lagi"],
    body: ["Harga memori komputer terus naik", "dari bulan ke bulan, dan belum", "ada tanda-tanda turun."],
    seed: 2,
  })
  const clipA = place(a.root, 130, 120, -2.5)

  const chart = chartCard(b, { title: "Harga RAM per keping", points: [["Rp1,6 jt", 1.6], ["Rp2,4 jt", 2.4], ["Rp3,2 jt", 3.2]], min: 1.0, max: 3.5 })
  const chartP = place(g({}, chart.root, tape(350, 4, 3)), 1080, 110, 2)

  const ram = place(g({}, sticker(b, ramArt(), 360, 200), tape(40, -10, -30, 110)), 210, 640, -7)

  const c = clipping(b, {
    w: 660,
    masthead: "EKONOMI",
    headline: ["Permintaan Chip", [["AI", true], " Melonjak"]],
    hsize: 60,
    seed: 7,
  })
  const clipC = place(c.root, 1040, 640, -1.5)

  const why = tag("GARA-GARA AI?", { size: 44, color: "#ffd400" })
  const whyP = place(why, 1420, 604, -3)
  const arrow = h("path", { d: "M1090,700 Q1000,620 1120,520 M1080,527 L1120,520 L1106,558", fill: "none", stroke: RED, "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" })

  b.cam.append(clipA.outer, chartP.outer, ram.outer, clipC.outer, arrow, whyP.outer)
  fitTags(b.cam)

  // Line 1: "Kok harga RAM naik terus, ya?"
  slap(tl, clipA.inner, at(0.1))
  slap(tl, ram.inner, at(0.55))
  highlight(tl, a.lines[0], at(1.0), 0.45)
  slap(tl, chartP.inner, at(1.3))
  ink(tl, chart.line, at(1.7), 1.2)
  chart.dots.forEach((d, i) => {
    gsap.set([d, chart.labels[i]], { opacity: 0 })
    const t = at(1.7 + i * 0.58)
    tl.fromTo(d, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, t)
    tl.fromTo(chart.labels[i], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25, immediateRender: false }, t + 0.05)
  })

  // Line 2: "Jangan-jangan... gara-gara AI?"
  slap(tl, clipC.inner, at(3.45))
  scribble(tl, c.marks[0], at(3.95), 0.5)
  ink(tl, arrow, at(4.5), 0.4)
  slap(tl, whyP.inner, at(4.95))

  gsap.set(b.cam, { svgOrigin: "0 0", ...frame(620, 380, 1.18) })
  const shots = [[at(0), 3.3, "power1.inOut", [620, 380, 1.18], [900, 470, 1.04]], [at(3.35), 1.0, "power2.inOut", [900, 470, 1.04], [1060, 560, 1.0]], [at(4.35), 1.7, "none", [1060, 560, 1.0], [1080, 580, 1.03]]]
  for (const [t, duration, ease, from, to] of shots) tl.fromTo(b.cam, frame(...from), { ...frame(...to), duration, ease, immediateRender: false }, t)
  grainFlicker(tl, b, at(0), 6)
}

import { mouth, ramChar } from "../lib/chars.js"
import { canvas, drift, g, h, rng, shade, specks, stars, text } from "../_shared/lib/svg.js"

export const id = "hook"

const PRICES = ["Rp1,6 jt", "Rp2,4 jt", "Rp3,2 jt"]
const BOX = ["#ff5f8f", "#46c2ff", "#ffcf3f", "#9a6bff", "#38dba0", "#ff8a4c"]
const FLOOR = 830

/** Product box with a lit top face and a tiny RAM stick on the front. */
function box(c, x, y, w, hh, color) {
  const top = shade(color, 0.35)
  const side = shade(color, -0.28)
  return g({},
    h("path", { d: `M${x},${y} L${x + 12},${y - 14} H${x + w + 12} L${x + w},${y} Z`, fill: top }),
    h("path", { d: `M${x + w},${y} L${x + w + 12},${y - 14} V${y + hh - 14} L${x + w},${y + hh} Z`, fill: side }),
    h("rect", { x, y, width: w, height: hh, fill: c.lit(color, 0.1) }),
    h("rect", { x: x + w * 0.16, y: y + hh * 0.42, width: w * 0.68, height: hh * 0.2, rx: 4, fill: "#2fcf7a" }),
    h("rect", { x: x + w * 0.16, y: y + hh * 0.56, width: w * 0.68, height: hh * 0.06, fill: "#f7c64e" }),
    h("rect", { x: x + w * 0.16, y: y + hh * 0.14, width: w * 0.5, height: 8, rx: 4, fill: "#ffffff", opacity: 0.75 }),
  )
}

function shelf(c, x, y, w, seed) {
  const r = rng(seed)
  const items = []
  let cx = x + 22
  while (cx < x + w - 100) {
    const bw = 64 + r() * 26
    const bh = 96 + r() * 44
    items.push(box(c, cx, y - bh, bw, bh, BOX[Math.floor(r() * BOX.length)]))
    cx += bw + 22 + r() * 12
  }
  return g({},
    h("rect", { x: x + 30, y: y + 30, width: 14, height: 40, fill: "#3a2580" }),
    h("rect", { x: x + w - 44, y: y + 30, width: 14, height: 40, fill: "#3a2580" }),
    ...items,
    h("rect", { x, y, width: w, height: 22, rx: 6, fill: "#9c74ee" }),
    h("rect", { x, y: y + 18, width: w, height: 14, rx: 5, fill: "#5d3cb0" }),
    ...[0.2, 0.55].map((k) => g({},
      h("rect", { x: x + w * k, y: y + 4, width: 70, height: 26, rx: 5, fill: "#fff6d8" }),
      h("rect", { x: x + w * k + 10, y: y + 13, width: 40, height: 7, rx: 3.5, fill: "#e3263b" }),
    )),
  )
}

function windowView(c) {
  const sky = c.linear([[0, "#0b1450"], [0.65, "#3b2a90"], [1, "#b05bb8"]])
  const city = (seed, base, color, lit) => {
    const r = rng(seed)
    const parts = []
    let x = 92
    while (x < 610) {
      const w = 40 + r() * 60
      const hh = 60 + r() * 150
      parts.push(h("rect", { x, y: base - hh, width: w, height: hh + 10, fill: color }))
      for (let wy = base - hh + 14; wy < base - 10; wy += 22) {
        for (let wx = x + 8; wx < x + w - 12; wx += 16) {
          if (r() < 0.35) parts.push(h("rect", { x: wx, y: wy, width: 7, height: 9, rx: 1.5, fill: lit, opacity: 0.85 }))
        }
      }
      x += w + 4
    }
    return g({}, ...parts)
  }
  return g({},
    h("rect", { x: 58, y: 128, width: 584, height: 512, rx: 34, fill: "#7a55cc" }),
    h("rect", { x: 80, y: 150, width: 540, height: 468, rx: 22, fill: sky }),
    stars(7, 70, { x: 80, y: 150, w: 540, h: 260 }),
    c.glow(480, 250, 150, "#ffe7b0", 0.5),
    h("circle", { cx: 480, cy: 250, r: 48, fill: "#fff1c9" }),
    h("circle", { cx: 498, cy: 238, r: 42, fill: "#1b1c62" }),
    h("path", { d: "M140,330 q30,-34 64,-10 q26,-24 52,0 q24,2 22,22 h-150 q-12,-6 12,-12 z", fill: "#5a4bb0", opacity: 0.7 }),
    city(31, 560, "#2a1f78", "#ffcf6b"),
    city(57, 618, "#1a1250", "#ffb347"),
    h("rect", { x: 344, y: 150, width: 12, height: 468, fill: "#7a55cc" }),
    h("rect", { x: 80, y: 376, width: 540, height: 12, fill: "#7a55cc" }),
    h("rect", { x: 40, y: 626, width: 620, height: 30, rx: 10, fill: "#9c74ee" }),
    // Plant on the sill.
    h("path", { d: "M100,626 l10,-62 h64 l10,62 z", fill: "#ff8a4c" }),
    h("path", { d: "M142,566 q-60,-40 -46,-120 q40,40 46,120 z", fill: "#27b56a" }),
    h("path", { d: "M142,566 q50,-50 30,-130 q-36,50 -30,130 z", fill: "#3fd98a" }),
    h("path", { d: "M142,566 q-8,-80 30,-150", stroke: "#1d8a52", "stroke-width": 6, fill: "none" }),
  )
}

function poster(c) {
  const p = g({ transform: "translate(700 190) rotate(-4)" },
    h("rect", { x: 0, y: 10, width: 210, height: 280, rx: 14, fill: "#120a30", opacity: 0.35 }),
    h("rect", { x: 0, y: 0, width: 210, height: 280, rx: 14, fill: c.linear([[0, "#ff5f8f"], [1, "#ff9a4c"]]) }),
    h("circle", { cx: 105, cy: 112, r: 70, fill: "#ffd06b", opacity: 0.55 }),
    h("rect", { x: 40, y: 92, width: 130, height: 46, rx: 8, fill: "#2fcf7a" }),
    h("rect", { x: 40, y: 128, width: 130, height: 10, fill: "#f7c64e" }),
    ...[0, 1, 2, 3].map((i) => h("rect", { x: 50 + i * 30, y: 100, width: 22, height: 18, rx: 4, fill: "#24174a" })),
    h("path", { d: "M150,40 l-30,44 h22 l-16,40 l40,-56 h-22 z", fill: "#ffffff" }),
    text(105, 214, "SUPER", { size: 40, fill: "#ffffff" }),
    text(105, 250, "CEPAT!", { size: 30, fill: "#fff1c9" }),
    h("circle", { cx: 105, cy: 14, r: 8, fill: "#e3263b" }),
  )
  return p
}

function priceTag(c) {
  const prices = PRICES.map((p, i) => text(0, -308, p, { size: 74, fill: i === 0 ? "#24174a" : "#e3263b", opacity: i === 0 ? 1 : 0 }))
  const card = g({ class: "card" },
    h("rect", { x: -174, y: -416, width: 348, height: 206, rx: 28, fill: "#120a30", opacity: 0.3 }),
    h("rect", { x: -174, y: -426, width: 348, height: 206, rx: 28, fill: "#ffffff" }),
    h("path", { d: "M-174,-370 V-398 Q-174,-426 -146,-426 H146 Q174,-426 174,-398 V-370 Z", fill: "#ffcf3f" }),
    h("path", { d: "M120,-426 H146 Q174,-426 174,-398 V-232 Q174,-220 160,-220 H120 Z", fill: "#e9e3fb", opacity: 0.6 }),
    text(0, -398, "RAM", { size: 34, fill: "#6b4400" }),
    ...prices,
    text(0, -250, "per keping", { size: 24, weight: 800, fill: "#8a84a8" }),
  )
  const root = g({},
    h("ellipse", { cx: 0, cy: 0, rx: 80, ry: 14, fill: "#120a30", opacity: 0.4 }),
    h("rect", { x: -10, y: -226, width: 20, height: 226, rx: 10, fill: c.linear([[0, "#e6e1fb"], [1, "#9d95c9"]], { x1: 0, y1: 0, x2: 1, y2: 0 }) }),
    h("path", { d: "M-74,0 Q-74,-22 0,-22 Q74,-22 74,0 Z", fill: "#c8c1ec" }),
    card,
  )
  gsap.set(card, { svgOrigin: "0 -323" })
  return { root, card, prices }
}

function upArrow() {
  const a = g({},
    h("rect", { x: -50, y: -92, width: 100, height: 100, rx: 28, fill: "#a8182a" }),
    h("rect", { x: -50, y: -100, width: 100, height: 100, rx: 28, fill: "#ff3b4f" }),
    h("path", { d: "M0,-80 L-28,-46 H-11 V-20 H11 V-46 H28 Z", fill: "#ffffff" }),
  )
  gsap.set(a, { scale: 0, svgOrigin: "0 0" })
  return a
}

function chatCard(c) {
  const dots = [0, 1, 2].map((i) => h("circle", { cx: 96 + i * 30, cy: 188, r: 9, fill: "#8a94a6" }))
  const msg = text(64, 188, "Halo! Ada yang bisa dibantu?", { size: 38, weight: 800, fill: "#24174a", anchor: "start", opacity: 0 })
  const badge = c.linear([[0, "#8b5cff"], [1, "#1d9bf0"]], { x1: 0, y1: 0, x2: 1, y2: 1 })
  const card = g({ class: "chat" },
    c.pool(350, 150, 460, 240, "#8fd0ff", 0.35),
    h("rect", { x: 0, y: 16, width: 700, height: 270, rx: 40, fill: "#120a30", opacity: 0.35 }),
    h("rect", { x: 0, y: 0, width: 700, height: 270, rx: 40, fill: "#ffffff" }),
    h("circle", { cx: 74, cy: 70, r: 38, fill: badge }),
    h("path", { d: "M74,46 C76,62 84,70 98,72 C84,74 76,82 74,98 C72,82 64,74 50,72 C64,70 72,62 74,46 Z", fill: "#ffffff" }),
    text(132, 56, "Asisten AI", { size: 36, fill: "#24174a", anchor: "start" }),
    h("circle", { cx: 140, cy: 92, r: 7, fill: "#20c46b" }),
    text(156, 93, "Online", { size: 24, weight: 800, fill: "#20a35a", anchor: "start" }),
    h("rect", { x: 40, y: 140, width: 620, height: 96, rx: 30, fill: "#eef0fa" }),
    ...dots,
    msg,
  )
  return { card, dots, msg }
}

function foreground() {
  const leaf = (d, fill) => h("path", { d, fill })
  return g({},
    // Plant silhouette, bottom-right.
    leaf("M1960,1100 Q1800,880 1700,860 Q1820,960 1880,1100 Z", "#140b36"),
    leaf("M1960,1100 Q1900,820 1790,760 Q1860,900 1900,1100 Z", "#1a0f42"),
    leaf("M1960,1100 Q1960,860 1880,800 Q1920,940 1920,1100 Z", "#140b36"),
    // Counter edge, bottom-left.
    h("path", { d: "M-40,960 H300 Q330,960 330,990 V1100 H-40 Z", fill: "#1a0f42" }),
    h("rect", { x: -40, y: 950, width: 380, height: 18, rx: 9, fill: "#2c1b66" }),
  )
}

export function build({ tl, at, el }) {
  const c = canvas(el, "hook")

  const wallStripes = []
  for (let x = 0; x < 1920; x += 160) wallStripes.push(h("rect", { x, y: 0, width: 80, height: FLOOR, fill: "#ffffff", opacity: 0.025 }))
  const wall = g({},
    h("rect", { x: -200, y: -200, width: 2320, height: FLOOR + 200, fill: c.linear([[0, "#1f1452"], [1, "#4b2d95"]]) }),
    ...wallStripes,
    h("rect", { x: -200, y: 700, width: 2320, height: FLOOR - 700, fill: "#2a1a66" }),
    h("rect", { x: -200, y: 692, width: 2320, height: 12, fill: "#5d3cb0" }),
  )

  const tiles = []
  for (let i = -12; i <= 12; i++) tiles.push(h("path", { d: `M${960 + i * 70},${FLOOR} L${960 + i * 260},1100`, stroke: "#2c1b66", "stroke-width": 3 }))
  for (const y of [870, 930, 1010]) tiles.push(h("path", { d: `M-200,${y} H2120`, stroke: "#2c1b66", "stroke-width": 3 }))
  const floor = g({},
    h("rect", { x: -200, y: FLOOR, width: 2320, height: 400, fill: c.linear([[0, "#24165a"], [1, "#150c3a"]]) }),
    ...tiles,
    h("path", { d: `M90,${FLOOR} L620,${FLOOR} L760,1100 L-60,1100 Z`, fill: "#6f7bff", opacity: 0.08 }),
    c.pool(1000, 900, 520, 90, "#ffd27a", 0.4),
  )

  const lamp = g({},
    c.glow(1000, 230, 700, "#ffc96b", 0.32),
    h("path", { d: "M1000,-10 V118", stroke: "#150c38", "stroke-width": 6 }),
    h("path", { d: "M920,176 Q1000,86 1080,176 Z", fill: "#ffcf3f" }),
    h("path", { d: "M1040,126 Q1070,146 1080,176 H1046 Z", fill: "#e0a018" }),
    h("ellipse", { cx: 1000, cy: 178, rx: 34, ry: 10, fill: "#fff6d8" }),
    h("path", { d: "M924,178 L700,880 H1300 L1076,178 Z", fill: c.linear([[0, "#ffe7a8", 0.34], [1, "#ffe7a8", 0]]) }),
  )
  const dust = specks(5, 40, { x: 800, y: 200, w: 400, h: 620, color: "#fff1c4", max: 3.5 })

  const neonGlow = c.pool(1510, 140, 330, 110, "#ff5fb8", 0.45)
  const neon = g({},
    neonGlow,
    text(1510, 142, "Toko RAM", { size: 92, fill: "none", stroke: "#ff5fb8", "stroke-width": 16, opacity: 0.35 }),
    text(1510, 142, "Toko RAM", { size: 92, fill: "#ffe3f3" }),
  )

  const ram = ramChar(c)
  ram.root.setAttribute("transform", "translate(700 905) scale(1.32)")
  const tag = priceTag(c)
  tag.root.setAttribute("transform", "translate(1110 905)")
  const arrows = [upArrow(), upArrow()]
  const arrowWrap = g({},
    g({ transform: "translate(1046 466)" }, arrows[0]),
    g({ transform: "translate(1174 466)" }, arrows[1]),
  )
  const chat = chatCard(c)
  const chatWrap = g({ transform: "translate(100 110)" }, chat.card)
  gsap.set(chat.card, { scale: 0, svgOrigin: "600 270" })

  c.cam.append(
    wall,
    windowView(c),
    poster(c),
    g({}, shelf(c, 1190, 350, 660, 11), shelf(c, 1190, 560, 660, 23)),
    neon,
    floor,
    lamp,
    dust.group,
    tag.root,
    ram.root,
    arrowWrap,
    chatWrap,
    foreground(),
  )

  // Camera: slow push-in toward the mascot and tag.
  gsap.set(c.cam, { svgOrigin: "960 640" })
  tl.fromTo(c.cam, { scale: 1 }, { scale: 1.07, duration: 6, ease: "none", immediateRender: false }, at(0))
  drift(tl, dust, at(0), 6, 90)
  tl.to(neon, { opacity: 0.55, duration: 0.06, yoyo: true, repeat: 3 }, at(2.0))

  // Idle breathing.
  tl.to(ram.body, { scaleY: 0.97, scaleX: 1.015, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 3 }, at(0))

  // Price flips up twice; the host gets more alarmed each time.
  for (const [i, t] of [[1, 1.2], [2, 2.4]]) {
    tl.to(tag.card, { scaleY: 0, duration: 0.12, ease: "power2.in" }, at(t))
    tl.set(tag.prices[i - 1], { opacity: 0 }, at(t + 0.12))
    tl.set(tag.prices[i], { opacity: 1 }, at(t + 0.12))
    tl.to(tag.card, { scaleY: 1, duration: 0.22, ease: "back.out(2.5)" }, at(t + 0.12))
    tl.to(arrows[i - 1], { scale: 1, duration: 0.35, ease: "back.out(2.6)" }, at(t + 0.18))
  }
  mouth(tl, ram, "o", at(1.3))
  tl.to(ram.pupils, { x: 10, duration: 0.2 }, at(1.3))
  tl.to(ram.brows, { y: -14, duration: 0.2, ease: "back.out(3)" }, at(1.3))
  tl.to(ram.body, { y: -46, duration: 0.18, ease: "power2.out" }, at(2.5))
  tl.to(ram.body, { y: 0, duration: 0.3, ease: "bounce.out" }, at(2.68))
  tl.to(ram.arms[0], { rotation: 40, duration: 0.18 }, at(2.5))
  tl.to(ram.arms[1], { rotation: -40, duration: 0.18 }, at(2.5))
  tl.to(ram.arms, { rotation: 0, duration: 0.3 }, at(3.0))

  // "Jangan-jangan... gara-gara AI?": the chat pops up, the host squints at it.
  tl.to(chat.card, { scale: 1, duration: 0.5, ease: "back.out(1.8)" }, at(3.4))
  tl.to(ram.pupils, { x: -12, y: -6, duration: 0.25 }, at(3.6))
  tl.to(ram.lids, { scaleY: 0.5, duration: 0.25 }, at(3.7))
  tl.to(ram.brows[0], { y: 4, rotation: 12, duration: 0.25 }, at(3.7))
  tl.to(ram.brows[1], { y: -18, rotation: -6, duration: 0.25 }, at(3.7))
  mouth(tl, ram, "flat", at(3.7))
  chat.dots.forEach((d, i) => {
    tl.to(d, { y: -10, duration: 0.18, ease: "sine.out", yoyo: true, repeat: 3 }, at(3.75 + i * 0.1))
  })
  tl.set(chat.dots, { opacity: 0 }, at(4.5))
  tl.to(chat.msg, { opacity: 1, duration: 0.2 }, at(4.5))
}

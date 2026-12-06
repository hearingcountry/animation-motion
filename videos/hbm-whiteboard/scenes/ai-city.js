import { g } from "../_shared/lib/svg.js"
import { BLUE, GREEN, RED, board, circ, fillShape, hand, pen, rr, stroke } from "../_shared/lib/board.js"

export const id = "ai-city"

const GROUND = 900
const PEOPLE = [
  { x: 300, shirt: "#ffb08a" },
  { x: 700, shirt: "#9cc8ff" },
  { x: 1100, shirt: "#ffe08a" },
  { x: 1500, shirt: "#f7a8c8" },
]
const TOWERS = [
  { x: 2330, w: 380, h: 500, name: "OpenAI" },
  { x: 2880, w: 440, h: 580, name: "Anthropic" },
  { x: 3430, w: 380, h: 540, name: "Google" },
]

function person({ x, shirt }) {
  const body = rr(x - 80, 650, 160, 190, 56)
  const lines = [
    stroke(circ(x, 570, 70), { width: 6 }),
    stroke(body, { width: 6 }),
    stroke(`M${x - 34},840 V${GROUND} M${x + 34},840 V${GROUND}`, { width: 6 }),
    stroke(`M${x - 74},700 Q${x - 60},750 ${x - 26},748 M${x + 74},700 Q${x + 60},750 ${x + 26},748`, { width: 6 }),
    stroke(rr(x - 30, 690, 60, 100, 10), { width: 5 }),
    stroke(`M${x - 22},560 h0.1 M${x + 22},560 h0.1`, { width: 14 }),
    stroke(`M${x - 22},592 Q${x},610 ${x + 22},592`, { width: 5 }),
  ]
  const washes = [
    fillShape(body, shirt),
    fillShape(circ(x, 570, 70), "#f6d2b4"),
    fillShape(rr(x - 30, 690, 60, 100, 10), "#bfe6ff", 1),
  ]
  return { lines, washes }
}

function bubble({ x }, i) {
  const bx = x + 40
  const by = 380 - (i % 2) * 40
  return {
    line: stroke(`M${bx - 60},${by - 50} H${bx + 60} Q${bx + 80},${by - 50} ${bx + 80},${by - 30} V${by + 20} Q${bx + 80},${by + 40} ${bx + 60},${by + 40} H${bx - 10} L${bx - 40},${by + 70} L${bx - 34},${by + 40} H${bx - 60} Q${bx - 80},${by + 40} ${bx - 80},${by + 20} V${by - 30} Q${bx - 80},${by - 50} ${bx - 60},${by - 50} Z`, { color: BLUE, width: 5 }),
    text: hand(bx, by - 4, "AI", { size: 72, color: BLUE, anchor: "middle" }),
    trail: stroke(`M${bx + 80},${by - 10} Q${bx + 500},${by - 260 + i * 30} 1980,${260 + i * 40}`, { color: BLUE, width: 4, dash: "14 14" }),
  }
}

function tower({ x, w, h, name }) {
  const left = x - w / 2
  const top = GROUND - h
  const racks = []
  for (let y = top + 100; y < GROUND - 40; y += 46) racks.push(`M${left + 40},${y} H${left + w - 40}`)
  const lines = [
    stroke(rr(left, top, w, h, 18), { width: 7 }),
    stroke(racks.join(" "), { width: 4 }),
    stroke(`${circ(left + w * 0.3, top - 34, 30)} ${circ(left + w * 0.7, top - 34, 30)}`, { width: 5 }),
    stroke(`M${left + w * 0.3 - 20},${top - 34} H${left + w * 0.3 + 20} M${left + w * 0.7 - 20},${top - 34} H${left + w * 0.7 + 20}`, { width: 4 }),
  ]
  const leds = stroke(
    Array.from({ length: Math.floor((h - 140) / 46) }, (_, k) => `M${left + w - 70},${top + 100 + k * 46 + 14} h0.1 M${left + w - 100},${top + 100 + k * 46 + 14} h0.1`).join(" "),
    { color: GREEN, width: 12 },
  )
  const wash = fillShape(rr(left, top, w, h, 18), "#d6e4ff")
  const label = hand(x, top + 50, name, { size: 62, anchor: "middle" })
  const group = g({}, wash, ...lines, leds, label)
  gsap.set(group, { svgOrigin: `${x} ${GROUND}` })
  return { lines, leds, wash, label, group }
}

export function build({ tl, at, el }) {
  const b = board(el, id, { width: 3840 })
  const p = pen(tl, b)

  // Only the part in view is drawn by hand; the rest is already there when the camera pans.
  const ground = stroke(`M40,${GROUND} H1900`, { width: 5 })
  const groundFar = stroke(`M1900,${GROUND} H3800`, { width: 5 })
  const people = PEOPLE.map(person)
  const bubbles = PEOPLE.map(bubble)
  const towers = TOWERS.map(tower)
  const big = hand(2880, 118, "SUPER GEDE!", { size: 110, color: RED, anchor: "middle" })
  const arrows = stroke("M2060,860 V300 M2020,350 L2060,296 L2100,350 M3700,860 V300 M3660,350 L3700,296 L3740,350", { color: RED, width: 10 })

  b.ink.append(
    ground,
    groundFar,
    ...people.flatMap((pp) => [...pp.washes, ...pp.lines]),
    ...bubbles.flatMap((bb) => [bb.line, bb.text, bb.trail]),
    ...towers.map((tw) => tw.group),
    big, arrows,
  )

  // Line 3: "Sekarang semua orang pakai AI."
  // The hand draws each head and body; limbs, phone and face ink in behind it.
  let t = p.draw([ground], at(0.1), 0.25)
  for (const pp of people) {
    t = p.draw(pp.lines.slice(0, 2), t, 0.5)
    p.ink(pp.lines.slice(2), t - 0.12, 0.3)
    p.wash(pp.washes, t)
  }
  // Bubbles pop in right to left, starting at the one nearest the hand, which writes "AI" in each.
  const rtl = [...bubbles].reverse()
  p.ink(rtl.map((bb) => bb.line), t - 0.05, 0.9)
  t = p.write(rtl.map((bb) => bb.text), t + 0.1, 1.1)
  p.ink(bubbles.map((bb) => bb.trail), t, 0.45)
  p.away(t)

  // Pan to the AI companies.
  const pan = { duration: 1.1, ease: "power2.inOut" }
  tl.fromTo(b.cam, { x: 0 }, { x: -1920, ...pan, immediateRender: false }, at(4.2))

  // Line 4: "Biar AI-nya pintar, perusahaannya bikin komputer super gede."
  t = at(5.35)
  // The hand draws each shell and its fans; racks, fan blades and LEDs ink in.
  for (const tw of towers) {
    const [shell, racks, fans, blades] = tw.lines
    t = p.draw([shell, fans], t, 0.55)
    p.ink([racks, blades, tw.leds], t - 0.15, 0.4)
    p.wash([tw.wash], t)
  }
  t = p.write(towers.map((tw) => tw.label), t, 0.6)
  towers.forEach((tw, i) => {
    tl.fromTo(tw.group, { scale: 1 }, { scale: 1.1, duration: 0.6, ease: "back.out(2)", immediateRender: false }, t + 0.1 + i * 0.08)
  })
  p.ink([arrows], t + 0.1, 0.35)
  t = p.write([big], t + 0.1, 0.55)
  p.away(t + 0.05)
}

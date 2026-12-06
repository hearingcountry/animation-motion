import { person } from "../lib/chars.js"
import { logoSign, markWidth } from "../lib/logos.js"
import { canvas, drift, g, h, rng, shade, specks, stars } from "../_shared/lib/svg.js"

export const id = "ai-city"

const GROUND = 930
const PEOPLE = [
  { x: 270, shirt: "#ff6b3d", hair: "#2a1a3d", style: "buns", device: "phone" },
  { x: 690, shirt: "#3fb6ff", hair: "#5a2a1a", style: "short", device: "laptop" },
  { x: 1110, shirt: "#ffcf3f", hair: "#1a1a2e", style: "curly", device: "phone" },
  { x: 1530, shirt: "#ff5c8a", hair: "#3d2a1a", style: "pony", device: "laptop" },
]
const TOWERS = [
  { x: 2330, w: 380, h: 560, logo: "openai", tint: "#5fd0ff" },
  { x: 2930, w: 460, h: 680, logo: "anthropic", tint: "#ffb36b" },
  { x: 3540, w: 380, h: 620, logo: "google", tint: "#7dff9a" },
]

function cloud(x, y, s, fill) {
  return g({ transform: `translate(${x} ${y}) scale(${s})` },
    h("path", { d: "M-120,20 Q-130,-20 -86,-24 Q-80,-70 -30,-64 Q-6,-100 44,-80 Q90,-90 100,-44 Q140,-40 132,0 Q130,20 110,20 Z", fill }),
  )
}

function house(c, x, w, hh, color, r) {
  const roof = shade(color, -0.3)
  const wins = []
  for (let wy = GROUND - hh + 34; wy < GROUND - 40; wy += 54) {
    for (let wx = x + 22; wx < x + w - 40; wx += 52) {
      const on = r() < 0.7
      wins.push(h("rect", { x: wx, y: wy, width: 28, height: 32, rx: 6, fill: on ? "#ffd27a" : "#2a2070" }))
      if (on) wins.push(h("rect", { x: wx, y: wy + 14, width: 28, height: 3, fill: "#e0a040" }))
    }
  }
  return g({},
    h("rect", { x, y: GROUND - hh, width: w, height: hh, fill: c.lit(color, 0.08) }),
    h("rect", { x: x + w * 0.78, y: GROUND - hh, width: w * 0.22, height: hh, fill: roof, opacity: 0.45 }),
    h("path", { d: `M${x - 14},${GROUND - hh} L${x + w / 2},${GROUND - hh - w * 0.42} L${x + w + 14},${GROUND - hh} Z`, fill: roof }),
    h("rect", { x: x + w * 0.66, y: GROUND - hh - w * 0.4, width: 22, height: w * 0.3, fill: roof }),
    ...wins,
  )
}

function tree(x, s, fill) {
  return g({ transform: `translate(${x} ${GROUND}) scale(${s})` },
    h("rect", { x: -8, y: -90, width: 16, height: 90, rx: 8, fill: "#2a1a55" }),
    h("circle", { cx: 0, cy: -130, r: 58, fill }),
    h("circle", { cx: -34, cy: -104, r: 40, fill }),
    h("circle", { cx: 36, cy: -100, r: 38, fill: shade(fill, -0.2) }),
    h("circle", { cx: -18, cy: -150, r: 22, fill: shade(fill, 0.18), opacity: 0.7 }),
  )
}

function streetLamp(c, x) {
  return g({},
    c.pool(x + 30, GROUND, 160, 30, "#ffd27a", 0.5),
    c.glow(x + 30, GROUND - 260, 120, "#ffd27a", 0.5),
    h("rect", { x: x - 6, y: GROUND - 270, width: 12, height: 270, rx: 6, fill: "#2a1a55" }),
    h("path", { d: `M${x},${GROUND - 266} Q${x},${GROUND - 290} ${x + 30},${GROUND - 288}`, stroke: "#2a1a55", "stroke-width": 10, fill: "none" }),
    h("ellipse", { cx: x + 30, cy: GROUND - 272, rx: 22, ry: 14, fill: "#fff1c4" }),
  )
}

function bubble(fill) {
  return g({},
    h("circle", { cx: 0, cy: 0, r: 70, fill, opacity: 0.18 }),
    h("path", { d: "M-46,-30 H46 Q60,-30 60,-16 V14 Q60,28 46,28 H-10 L-30,44 L-26,28 H-46 Q-60,28 -60,14 V-16 Q-60,-30 -46,-30 Z", fill }),
    h("path", { d: "M-46,-24 H30", stroke: "#ffffff", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.35 }),
    ...[-22, 0, 22].map((x) => h("circle", { cx: x, cy: 2, r: 6.5, fill: "#ffffff" })),
  )
}

function fan(cx, cy, r) {
  const blades = g({ class: "blades" },
    ...[0, 90, 180, 270].map((a) => h("path", { d: `M0,0 Q${r * 0.3},${-r * 0.5} 0,${-r * 0.9} Q${-r * 0.2},${-r * 0.45} 0,0 Z`, fill: "#8a80d0", transform: `rotate(${a})` })),
  )
  const root = g({ transform: `translate(${cx} ${cy})` },
    h("circle", { r, fill: "#241a5c" }),
    h("circle", { r: r * 0.92, fill: "#2f2470" }),
    blades,
    h("circle", { r: r * 0.16, fill: "#b8b0ee" }),
  )
  gsap.set(blades, { svgOrigin: "0 0" })
  return { root, blades }
}

function tower(c, { x, w, h: hh, logo, tint }, r) {
  const left = x - w / 2
  const top = GROUND - hh
  const racks = []
  const cols = Math.floor((w - 70) / 54)
  for (let col = 0; col < cols; col++) {
    const rx = left + 40 + col * 54
    racks.push(h("rect", { x: rx, y: top + 70, width: 40, height: hh - 110, rx: 6, fill: "#1c144c" }))
    for (let ly = top + 86; ly < GROUND - 50; ly += 22) {
      const on = r() < 0.7
      racks.push(h("rect", { x: rx + 6, y: ly, width: on ? 18 : 10, height: 6, rx: 3, fill: on ? tint : "#3a2f86", opacity: on ? (0.6 + r() * 0.4).toFixed(2) : 1 }))
      if (r() < 0.25) racks.push(h("circle", { cx: rx + 32, cy: ly + 3, r: 3, fill: "#ff5f7a" }))
    }
  }
  const fans = [fan(left + w * 0.28, top - 18, 30), fan(left + w * 0.62, top - 18, 30)]
  const light = h("circle", { cx: x + w * 0.44, cy: top - 140, r: 9, fill: "#ff3b4f" })
  // Rooftop sign sized so the brand reads like a subtitle on a phone (mark 80 px, name ~50 px).
  const signH = 134
  const signW = markWidth(logo, signH * 0.6) + 72
  const body = g({ class: "tower" },
    h("path", { d: `M${x - w * 0.3},${top} L${x - w * 0.9},-200 H${x + w * 0.9} L${x + w * 0.3},${top} Z`, fill: c.linear([[0, tint, 0], [1, tint, 0.22]]) }),
    c.glow(x, GROUND - hh * 0.4, w * 1.3, tint, 0.3),
    h("rect", { x: left, y: top, width: w, height: hh + 30, rx: 26, fill: c.lit("#3b2f8a", 0.1) }),
    h("rect", { x: left + w * 0.82, y: top, width: w * 0.18, height: hh + 30, fill: "#231a5e", opacity: 0.6 }),
    h("rect", { x: left + 20, y: top + 50, width: w - 40, height: hh - 70, rx: 14, fill: "#140d3a" }),
    ...racks,
    h("path", { d: `M${left + 14},${top + 14} H${left + w * 0.6}`, stroke: "#6d60cc", "stroke-width": 8, "stroke-linecap": "round" }),
    h("rect", { x: left + 10, y: top - 40, width: w - 20, height: 44, rx: 10, fill: "#2a2068" }),
    ...fans.map((f) => f.root),
    h("rect", { x: x + w * 0.44 - 4, y: top - 136, width: 8, height: 96, fill: "#2a2068" }),
    c.glow(x + w * 0.44, top - 140, 40, "#ff3b4f", 0.6),
    light,
    g({ transform: `translate(${x - w * 0.12} ${top - 120})` }, logoSign(logo, signW, signH, { mark: 0.6 })),
  )
  gsap.set(body, { svgOrigin: `${x} ${GROUND}` })
  return { body, fans, light }
}

export function build({ tl, at, el }) {
  const c = canvas(el, "city")
  const r = rng(42)

  const sky = g({},
    h("rect", { x: -100, y: -100, width: 4400, height: 1300, fill: c.linear([[0, "#090a35"], [0.55, "#2d1f7e"], [0.85, "#8a4fc8"], [1, "#ff8fa8"]]) }),
    stars(3, 300, { x: 0, y: 0, w: 4200, h: 620 }),
    c.glow(420, 200, 300, "#c9b8ff", 0.5),
    h("circle", { cx: 420, cy: 200, r: 92, fill: "#efe8ff" }),
    h("circle", { cx: 392, cy: 176, r: 22, fill: "#d8ceff" }),
    h("circle", { cx: 452, cy: 232, r: 15, fill: "#d8ceff" }),
    cloud(900, 260, 1.3, "#4a3a9e"),
    cloud(1700, 180, 1, "#3d2f8f"),
    cloud(2600, 300, 1.5, "#4a3a9e"),
    cloud(3500, 220, 1.1, "#3d2f8f"),
  )
  const far = g({},
    h("path", { d: `M-100,${GROUND - 120} Q300,${GROUND - 300} 800,${GROUND - 160} T1800,${GROUND - 200} T2800,${GROUND - 150} T3800,${GROUND - 230} T4800,${GROUND - 150} V1200 H-100 Z`, fill: "#3d2b8e" }),
    h("path", { d: `M-100,${GROUND - 60} Q500,${GROUND - 190} 1100,${GROUND - 90} T2300,${GROUND - 110} T3500,${GROUND - 80} T4700,${GROUND - 120} V1200 H-100 Z`, fill: "#33247c" }),
  )

  const houses = g({},
    house(c, 40, 230, 260, "#5b3fb0", r),
    tree(330, 1, "#2fae74"),
    house(c, 440, 260, 320, "#6a4ac2", r),
    house(c, 760, 210, 240, "#5040a8", r),
    tree(1020, 1.2, "#27a06a"),
    house(c, 1130, 280, 300, "#6a4ac2", r),
    house(c, 1460, 220, 250, "#5b3fb0", r),
    tree(1740, 1.1, "#2fae74"),
    streetLamp(c, 560),
    streetLamp(c, 1300),
  )
  const people = PEOPLE.map((p) => {
    const who = person(c, p)
    return { ...p, who, wrap: g({ transform: `translate(${p.x} ${GROUND + 70}) scale(0.9)` }, who.root) }
  })
  const towers = TOWERS.map((t) => tower(c, t, r))
  const campus = g({},
    ...towers.map((t) => t.body),
    h("path", { d: `M1980,${GROUND - 40} H3960`, stroke: "#5a4bb0", "stroke-width": 6 }),
    ...Array.from({ length: 40 }, (_, i) => h("rect", { x: 1990 + i * 50, y: GROUND - 64, width: 6, height: 64, fill: "#5a4bb0" })),
  )
  const ground = g({},
    h("path", { d: `M-100,${GROUND + 10} H4400 V1300 H-100 Z`, fill: c.linear([[0, "#24175e"], [1, "#130a36"]]) }),
    h("rect", { x: -100, y: GROUND, width: 4500, height: 16, fill: "#5d47b8" }),
    h("rect", { x: -100, y: GROUND + 16, width: 4500, height: 10, fill: "#3a2a8a" }),
  )

  const bubbles = []
  const fills = ["#8b5cff", "#1d9bf0", "#ff5c8a", "#20c46b", "#ff8a3d"]
  for (let i = 0; i < 24; i++) {
    const b = bubble(fills[i % fills.length])
    gsap.set(b, { opacity: 0 })
    bubbles.push(b)
  }
  const dust = specks(9, 60, { x: 0, y: 200, w: 4000, h: 700, color: "#cfe9ff", max: 3 })
  const main = g({}, houses, campus, ground, ...people.map((p) => p.wrap), dust.group, ...bubbles)
  const fg = g({},
    ...[[-60, 1.6], [900, 1.3], [1900, 1.7], [2900, 1.4], [3900, 1.6], [4700, 1.5]].map(([x, s]) =>
      g({ transform: `translate(${x} 1110) scale(${s})` },
        h("circle", { cx: 0, cy: -40, r: 110, fill: "#0e0730" }),
        h("circle", { cx: 120, cy: -10, r: 90, fill: "#120a38" }),
        h("circle", { cx: -110, cy: 0, r: 80, fill: "#120a38" }),
      ),
    ),
  )
  c.cam.append(sky, far, main, fg)

  // Bubbles pop out of devices and drift up; after the pan they stream into the towers.
  bubbles.forEach((b, i) => {
    const p = people[i % people.length]
    const sx = p.x + (r() - 0.5) * 60
    const sy = GROUND - 200 + (p.device === "phone" ? -40 : 0)
    const dest = TOWERS[i % TOWERS.length]
    const dx = dest.x + (r() - 0.5) * dest.w * 0.6
    const dy = GROUND - dest.h * (0.3 + r() * 0.45)
    const t0 = 0.5 + i * 0.15
    const t1 = Math.max(t0 + 1.1, 4.3) + (i % 6) * 0.12
    tl.fromTo(b, { x: sx, y: sy, opacity: 0, scale: 0.3 }, { x: sx + (r() - 0.3) * 220, y: sy - 240 - r() * 220, opacity: 1, scale: 1, duration: 1.1, ease: "back.out(1.4)", immediateRender: false }, at(t0))
    tl.to(b, { x: dx, y: dy, scale: 0.5, duration: 2.6, ease: "power1.inOut" }, at(t1))
    tl.to(b, { opacity: 0, scale: 0.15, duration: 0.25 }, at(t1 + 2.5))
  })
  people.forEach((p, i) => {
    tl.to(p.who.head, { rotation: i % 2 ? 5 : -5, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 3 }, at(0.2 + i * 0.2))
  })
  drift(tl, dust, at(0), 9, 120)

  // Pan right to the AI companies, with parallax.
  const pan = { duration: 1.9, ease: "power2.inOut" }
  tl.to(main, { x: -1920, ...pan }, at(3.8))
  tl.to(fg, { x: -2500, ...pan }, at(3.8))
  tl.to(far, { x: -1150, ...pan }, at(3.8))
  tl.to(sky, { x: -480, ...pan }, at(3.8))

  // Fans spin, antenna lights blink.
  towers.forEach((t, i) => {
    t.fans.forEach((f) => tl.fromTo(f.blades, { rotation: 0 }, { rotation: 720, duration: 9, ease: "none", immediateRender: false }, at(0)))
    tl.to(t.light, { opacity: 0.2, duration: 0.4, yoyo: true, repeat: 9, ease: "steps(1)" }, at(i * 0.2))
  })

  // "Super gede": the towers swell.
  gsap.set(towers.map((t) => t.body), { scaleY: 0.6, scaleX: 0.88 })
  towers.forEach((t, i) => {
    tl.fromTo(t.body, { scaleY: 0.6, scaleX: 0.88 }, { scaleY: 1, scaleX: 1, duration: 0.9, ease: "back.out(1.6)", immediateRender: false }, at(6.2 + i * 0.15))
  })
  gsap.set(c.cam, { svgOrigin: "960 700" })
  tl.fromTo(c.cam, { scale: 1.05 }, { scale: 1, duration: 9, ease: "none", immediateRender: false }, at(0))
}

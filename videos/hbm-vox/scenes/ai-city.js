import { logoSign } from "../lib/logos.js"
import { g, h, rng } from "../_shared/lib/svg.js"
import { INK, RED, YELLOW, desk, dotMap, fitTags, frame, grainFlicker, ink, place, slap, sticker, tag, tape } from "../_shared/lib/vox.js"

export const id = "ai-city"

const CHATS = [
  ["Bantu jelasin fotosintesis dong", "Tentu! Tumbuhan bikin makanan dari cahaya..."],
  ["Bikinin caption buat jualan", "Siap! Ini tiga pilihan caption..."],
  ["Resep makan malam simpel?", "Coba nasi goreng telur, 15 menit..."],
]

function phone([ask, reply]) {
  const bubble = (x, y, w, text, fill, color) => g({},
    h("rect", { x, y, width: w, height: 74, rx: 18, fill }),
    h("text", { x: x + 16, y: y + 37, "font-family": "Archivo, sans-serif", "font-size": 17, "font-weight": 600, fill: color, "dominant-baseline": "middle", text }),
  )
  return g({},
    h("rect", { width: 230, height: 440, rx: 34, fill: "#1b1b1f" }),
    h("rect", { x: 12, y: 14, width: 206, height: 412, rx: 24, fill: "#f6f4ef" }),
    h("rect", { x: 85, y: 22, width: 60, height: 12, rx: 6, fill: "#1b1b1f" }),
    h("text", { x: 30, y: 66, "font-family": "Archivo, sans-serif", "font-size": 20, "font-weight": 800, fill: INK, "dominant-baseline": "middle", text: "Asisten AI" }),
    h("circle", { cx: 196, cy: 66, r: 9, fill: "#2fa35a" }),
    bubble(36, 100, 172, ask.length > 18 ? `${ask.slice(0, 17)}…` : ask, "#dcd6ca", INK),
    bubble(22, 196, 186, reply.length > 19 ? `${reply.slice(0, 18)}…` : reply, "#2f6fe0", "#ffffff"),
    h("rect", { x: 22, y: 360, width: 186, height: 46, rx: 23, fill: "#e6e1d6" }),
  )
}

/** Datacenter "photo": dusk sky, long grey hall with cooling units. */
function dcPhoto(w, hh, seed) {
  const r = rng(seed)
  const sky = `dc-sky-${seed}`
  const units = []
  for (let x = 40; x < w - 60; x += 58) units.push(h("rect", { x, y: hh * 0.38 - 26, width: 44, height: 26, rx: 3, fill: "#8f969e" }), h("circle", { cx: x + 22, cy: hh * 0.38 - 13, r: 9, fill: "#5d646c" }))
  const windows = []
  for (let x = 30; x < w - 30; x += 36) windows.push(h("rect", { x, y: hh * 0.5, width: 20, height: 10, fill: r() < 0.6 ? "#ffe39a" : "#4a525b" }))
  return g({},
    h("defs", {}, h("linearGradient", { id: sky, x1: 0, y1: 0, x2: 0, y2: 1 }, h("stop", { offset: 0, "stop-color": "#6f93c9" }), h("stop", { offset: 1, "stop-color": "#f2c9a0" }))),
    h("rect", { width: w, height: hh, fill: `url(#${sky})` }),
    h("path", { d: `M0,${hh * 0.42} L${w * 0.3},${hh * 0.34} L${w * 0.6},${hh * 0.4} L${w},${hh * 0.33} V${hh} H0 Z`, fill: "#7d8a8f", opacity: 0.5 }),
    h("rect", { x: 14, y: hh * 0.38, width: w - 28, height: hh * 0.36, fill: "#c4c9ce" }),
    h("rect", { x: 14, y: hh * 0.38, width: w - 28, height: 10, fill: "#e4e7ea" }),
    h("rect", { x: w * 0.72, y: hh * 0.38, width: w * 0.28 - 14, height: hh * 0.36, fill: "#a9afb5" }),
    ...units, ...windows,
    h("rect", { y: hh * 0.74, width: w, height: hh * 0.26, fill: "#6d7a5f" }),
    h("path", { d: `M0,${hh * 0.8} H${w}`, stroke: "#9aa38c", "stroke-width": 4, "stroke-dasharray": "6 10" }),
  )
}

function polaroid(b, brand, seed) {
  const w = 440
  const ph = 330
  return g({},
    sticker(b, g({}, dcPhoto(w, ph, seed), g({ transform: `translate(${w / 2} ${ph + 62})` }, logoSign(brand, 260, 70))), w, ph + 110, { border: 18, r: 4 }),
    tape(w / 2, -12, (seed % 2 ? 4 : -5), 150),
  )
}

export function build({ tl, at, el }) {
  const b = desk(el, id, { width: 3840 })
  const r = rng(21)

  // Board 1: everyone uses AI.
  const map = dotMap({ w: 1600, hh: 700 })
  const mapP = place(map.root, 160, 140)
  const lit = map.dots
    .filter(() => r() < 0.3)
    .map((d) => [r(), d])
    .sort((a, b) => a[0] - b[0])
    .map(([, d]) => d)
  const pulses = lit.map((d) => {
    const ring = h("circle", { cx: d.getAttribute("cx"), cy: d.getAttribute("cy"), r: 6.5, fill: "none", stroke: RED, "stroke-width": 3, opacity: 0 })
    d.after(ring)
    return ring
  })
  const phones = CHATS.map((c, i) => place(phone(c), [140, 1560, 860][i], [300, 240, 520][i], [-8, 7, -3][i]))
  const users = place(tag("PENGGUNA AI", { size: 46, color: YELLOW }), 180, 110, -2)

  // Board 2: the companies build giant computers.
  const brands = ["openai", "anthropic", "google"]
  const pols = brands.map((brand, i) => place(polaroid(b, brand, i + 3), 2000 + i * 600, [210, 170, 230][i], [-4, 2.5, -2][i]))
  const big = place(tag("SUPER GEDE", { size: 60, color: YELLOW }), 2700, 840, -3)
  const bracket = h("path", { d: "M3740,170 Q3790,170 3790,220 V720 Q3790,770 3740,770", fill: "none", stroke: RED, "stroke-width": 9, "stroke-linecap": "round" })
  const corp = place(tag("PERUSAHAAN AI", { size: 46 }), 2010, 96, -2)

  b.cam.append(mapP.outer, users.outer, ...phones.map((p) => p.outer), ...pols.map((p) => p.outer), bracket, corp.outer, big.outer)
  fitTags(b.cam)

  // Line 3: "Sekarang semua orang pakai AI."
  gsap.set(map.dots, { opacity: 0 })
  tl.fromTo(map.dots, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: { each: 0.0015, from: "center" }, immediateRender: false }, at(0.05))
  slap(tl, users.inner, at(0.4))
  lit.forEach((d, i) => {
    const t = at(0.7 + (i / lit.length) * 3.0)
    tl.set(d, { attr: { fill: YELLOW, r: 8 } }, t)
    tl.fromTo(pulses[i], { attr: { r: 6 }, opacity: 0.9 }, { attr: { r: 26 }, opacity: 0, duration: 0.6, ease: "power1.out", immediateRender: false }, t)
  })
  phones.forEach((p, i) => slap(tl, p.inner, at(1.1 + i * 0.6)))

  // Pan to the companies.
  gsap.set(b.cam, { svgOrigin: "0 0", ...frame(960, 520, 1.04) })
  tl.fromTo(b.cam, frame(960, 520, 1.04), { ...frame(960, 540, 1.0), duration: 3.8, ease: "none", immediateRender: false }, at(0))
  tl.fromTo(b.cam, frame(960, 540, 1.0), { ...frame(2880, 520, 1.0), duration: 1.2, ease: "power2.inOut", immediateRender: false }, at(3.9))

  // Line 4: "Biar AI-nya pintar, perusahaannya bikin komputer super gede."
  slap(tl, corp.inner, at(5.0))
  pols.forEach((p, i) => slap(tl, p.inner, at(5.3 + i * 0.4)))
  tl.fromTo(b.cam, frame(2880, 520, 1.0), { ...frame(2880, 500, 0.92), duration: 0.9, ease: "power2.inOut", immediateRender: false }, at(7.2))
  pols.forEach((p, i) => tl.fromTo(p.inner, { scale: 1 }, { scale: 1.08, duration: 0.5, ease: "back.out(2)", immediateRender: false }, at(7.3 + i * 0.06)))
  ink(tl, bracket, at(7.5), 0.4)
  slap(tl, big.inner, at(7.8))
  grainFlicker(tl, b, at(0), 9)
}

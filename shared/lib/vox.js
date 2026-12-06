import { g, h, rng } from "./svg.js"

/**
 * Vox-style collage kit: textured paper desk with film grain, torn newspaper
 * clippings, white-bordered cut-out stickers, tape, yellow highlighter,
 * red scribbles, black caption tags, chart cards and a dot map. Measuring
 * helpers (highlight, scribble, fitTags) need the elements in the document.
 */
export const INK = "#141414"
export const PAPER = "#ece4d4"
export const YELLOW = "#ffd400"
export const RED = "#e5332a"
export const SERIF = "'Playfair Display', Georgia, serif"
export const SANS = "Archivo, Arial, sans-serif"

export async function loadVoxFonts() {
  await Promise.all(
    ["800 40px 'Playfair Display'", "900 40px 'Playfair Display'", "600 30px Archivo", "800 30px Archivo"].map((f) => document.fonts.load(f)),
  )
}

export function desk(el, prefix, { width = 1920 } = {}) {
  const defs = h("defs")
  const id = (s) => `${prefix}-${s}`
  defs.append(
    h("filter", { id: id("shadow"), x: "-20%", y: "-20%", width: "140%", height: "150%" },
      h("feDropShadow", { dx: 0, dy: 12, stdDeviation: 12, "flood-color": "#3a2a12", "flood-opacity": 0.35 }),
    ),
    h("filter", { id: id("tex"), x: 0, y: 0, width: "100%", height: "100%" },
      h("feTurbulence", { type: "fractalNoise", baseFrequency: 0.6, numOctaves: 3, seed: 3 }),
      h("feColorMatrix", { values: "0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.15  0 0 0 0.22 0" }),
    ),
    h("filter", { id: id("grain"), x: 0, y: 0, width: "100%", height: "100%" },
      h("feTurbulence", { type: "fractalNoise", baseFrequency: 0.95, numOctaves: 1, seed: 9 }),
      h("feColorMatrix", { values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0" }),
    ),
    h("radialGradient", { id: id("vig"), cx: 0.5, cy: 0.5, r: 0.75 },
      h("stop", { offset: 0.6, "stop-color": "#2a1d08", "stop-opacity": 0 }),
      h("stop", { offset: 1, "stop-color": "#2a1d08", "stop-opacity": 0.4 }),
    ),
  )
  const cam = g({ class: "cam" },
    h("rect", { x: -400, y: -400, width: width + 800, height: 1880, fill: PAPER }),
    h("rect", { x: -400, y: -400, width: width + 800, height: 1880, filter: `url(#${id("tex")})` }),
  )
  const grain = h("rect", { x: -300, y: -300, width: 2520, height: 1680, filter: `url(#${id("grain")})`, "pointer-events": "none" })
  const svg = h("svg", { viewBox: "0 0 1920 1080", width: 1920, height: 1080, class: "art" },
    defs, cam, grain, h("rect", { width: 1920, height: 1080, fill: `url(#${id("vig")})`, "pointer-events": "none" }),
  )
  el.prepend(svg)
  return { svg, cam, grain, shadow: `url(#${id("shadow")})` }
}

/** Film grain flicker: shifts the noise 12 times a second. */
export function grainFlicker(tl, b, t0, duration) {
  const n = Math.round(duration * 12)
  for (let k = 0; k <= n; k++) tl.set(b.grain, { x: (k * 173) % 280, y: -((k * 97) % 260) }, t0 + k / 12)
}

/** Camera framing: centre (cx, cy) at scale s. */
export function frame(cx, cy, s) {
  return { x: 960 - cx * s, y: 540 - cy * s, scale: s }
}

function torn(w, hh, r, jag = 7) {
  let d = `M0,${(r() * jag).toFixed(1)}`
  for (let x = 22; x < w; x += 22) d += ` L${x},${(r() * jag).toFixed(1)}`
  d += ` L${w},${(r() * jag).toFixed(1)} L${w},${(hh - r() * jag).toFixed(1)}`
  for (let x = w - 22; x > 0; x -= 22) d += ` L${x},${(hh - r() * jag).toFixed(1)}`
  return `${d} L0,${(hh - r() * jag).toFixed(1)} Z`
}

/**
 * Newspaper clipping, local origin top-left. Headline lines are strings or
 * arrays of segments; a segment `[word, true]` is marked for scribbles.
 */
export function clipping(b, { w, masthead, headline, body = [], hsize = 76, seed = 1 }) {
  const r = rng(seed)
  const pad = 40
  const kids = []
  let y = 50
  kids.push(h("text", { x: pad, y, "font-family": SANS, "font-size": 24, "font-weight": 800, "letter-spacing": 5, fill: "#5a5248", "dominant-baseline": "middle", text: masthead }))
  y += 26
  kids.push(h("rect", { x: pad, y, width: w - pad * 2, height: 3, fill: INK }))
  y += 14 + hsize * 0.56
  const marks = []
  for (const line of headline) {
    const t = h("text", { x: pad, y, "font-family": SERIF, "font-size": hsize, "font-weight": 900, fill: INK, "dominant-baseline": "middle" })
    for (const seg of Array.isArray(line) ? line : [line]) {
      const [s, mark] = Array.isArray(seg) ? seg : [seg, false]
      const span = h("tspan", { text: s })
      if (mark) marks.push(span)
      t.append(span)
    }
    kids.push(t)
    y += hsize * 1.06
  }
  y += 8
  const lines = body.map((s) => {
    const t = h("text", { x: pad, y, "font-family": SANS, "font-size": 30, "font-weight": 600, fill: "#3b362f", "dominant-baseline": "middle", text: s })
    y += 44
    return t
  })
  const height = y + 16
  const root = g({ filter: b.shadow }, h("path", { d: torn(w, height, r), fill: "#fbf8f0" }), ...kids, ...lines)
  return { root, lines, marks, height }
}

/** Place `child` at (x, y) rotated by `rot` degrees; returns { outer, inner } (tween `inner`). */
export function place(child, x, y, rot = 0) {
  const inner = g({}, child)
  return { outer: g({ transform: `translate(${x} ${y}) rotate(${rot})` }, inner), inner }
}

/** Slap a sticker down: drops from a bigger, tilted scale onto the desk. */
export function slap(tl, inner, t) {
  gsap.set(inner, { transformOrigin: "50% 50%", opacity: 0 })
  tl.fromTo(inner, { scale: 1.35, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.32, ease: "back.out(2.2)", immediateRender: false }, t)
}

/** White-bordered cut-out sticker around content drawn in a w x hh box. */
export function sticker(b, content, w, hh, { border = 16, r = 14 } = {}) {
  return g({ filter: b.shadow },
    h("rect", { x: -border, y: -border, width: w + border * 2, height: hh + border * 2, rx: r + border / 2, fill: "#ffffff" }),
    content,
  )
}

export function tape(x, y, rot = -8, w = 130) {
  return h("rect", { x: x - w / 2, y: y - 18, width: w, height: 36, fill: "#f1e3b3", opacity: 0.85, transform: `rotate(${rot} ${x} ${y})` })
}

/** Yellow highlighter sweeping left to right behind a text element. */
export function highlight(tl, el, t, d = 0.4, color = YELLOW) {
  const bb = el.getBBox()
  const rect = h("rect", { x: bb.x - 8, y: bb.y + bb.height * 0.12, width: bb.width + 16, height: bb.height * 0.82, fill: color, opacity: 0.9 })
  el.parentNode.insertBefore(rect, el)
  gsap.set(rect, { transformOrigin: "0% 50%", scaleX: 0 })
  tl.fromTo(rect, { scaleX: 0 }, { scaleX: 1, duration: d, ease: "power2.inOut", immediateRender: false }, t)
  return t + d
}

/** Hand-drawn stroke that reveals itself (dash offset). */
export function ink(tl, path, t, d) {
  const len = path.getTotalLength()
  gsap.set(path, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len, opacity: 0 })
  tl.set(path, { opacity: 1 }, t)
  tl.fromTo(path, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: d, ease: "power1.inOut", immediateRender: false }, t)
  return t + d
}

/** Red scribbled loop around an element (e.g. a marked headline word). */
export function scribble(tl, el, t, d = 0.45, { color = RED, seed = 5 } = {}) {
  const r = rng(seed)
  const bb = el.getBBox()
  const cx = bb.x + bb.width / 2
  const cy = bb.y + bb.height / 2
  const rx = bb.width / 2 + 26
  const ry = bb.height / 2 + 12
  let d0 = ""
  for (let k = 0; k <= 44; k++) {
    const a = -2.4 + (k / 40) * Math.PI * 2
    const j = 1 + (r() - 0.5) * 0.06 + k * 0.002
    d0 += `${k ? " L" : "M"}${(cx + Math.cos(a) * rx * j).toFixed(1)},${(cy + Math.sin(a) * ry * j).toFixed(1)}`
  }
  const path = h("path", { d: d0, fill: "none", stroke: color, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" })
  el.closest("g").append(path)
  return ink(tl, path, t, d)
}

/** Black caption tag; call fitTags(root) after it is in the document. */
export function tag(value, { size = 40, bg = INK, color = "#ffffff", font = SANS, weight = 800 } = {}) {
  return g({ class: "vtag" },
    h("rect", { fill: bg }),
    h("text", { x: 0, y: 0, "font-family": font, "font-size": size, "font-weight": weight, fill: color, "dominant-baseline": "middle", text: value }),
  )
}

export function fitTags(root) {
  for (const t of root.querySelectorAll(".vtag")) {
    const text = t.querySelector("text")
    const bb = text.getBBox()
    const px = bb.height * 0.45
    const rect = t.querySelector("rect")
    for (const [k, v] of Object.entries({ x: bb.x - px, y: bb.y - px * 0.45, width: bb.width + px * 2, height: bb.height + px * 0.9 })) rect.setAttribute(k, v)
  }
}

/** Price chart card. points: [[label, value]]; returns { root, line, dots, labels }. */
export function chartCard(b, { w = 700, hh = 460, title, points, min = 0, max }) {
  const left = 70
  const top = 120
  const cw = w - left - 60
  const ch = hh - top - 70
  const xy = points.map(([, v], i) => [left + (cw * i) / (points.length - 1), top + ch - (ch * (v - min)) / (max - min)])
  const grid = [0.25, 0.5, 0.75, 1].map((k) => h("path", { d: `M${left},${top + ch - ch * k} H${left + cw}`, stroke: "#d9d2c3", "stroke-width": 2 }))
  const line = h("path", { d: xy.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" "), fill: "none", stroke: RED, "stroke-width": 9, "stroke-linecap": "round", "stroke-linejoin": "round" })
  const dots = xy.map(([x, y]) => g({}, h("circle", { cx: x, cy: y, r: 13, fill: RED }), h("circle", { cx: x, cy: y, r: 5, fill: "#ffffff" })))
  const labels = points.map(([label], i) => {
    const [x, y] = xy[i]
    return h("text", { x, y: y - 40, "font-family": SANS, "font-size": 34, "font-weight": 800, fill: INK, "text-anchor": "middle", "dominant-baseline": "middle", text: label })
  })
  dots.forEach((d) => gsap.set(d, { transformOrigin: "50% 50%" }))
  const root = g({ filter: b.shadow },
    h("rect", { width: w, height: hh, rx: 6, fill: "#ffffff" }),
    h("text", { x: 40, y: 58, "font-family": SANS, "font-size": 34, "font-weight": 800, fill: INK, "dominant-baseline": "middle", text: title }),
    h("rect", { x: 40, y: 84, width: 90, height: 6, fill: YELLOW }),
    ...grid,
    h("path", { d: `M${left},${top} V${top + ch} H${left + cw}`, fill: "none", stroke: INK, "stroke-width": 3 }),
    line, ...dots, ...labels,
  )
  return { root, line, dots, labels }
}

// Continents as [lat, lon, radius°] blobs (stylized, not geographic).
const LAND = [
  [50, -100, 14], [40, -92, 15], [28, -88, 11], [16, -94, 7], [8, -78, 7], [-2, -62, 13], [-16, -54, 14], [-30, -62, 10], [-44, -68, 6], [60, -120, 10], [64, -88, 11],
  [72, -40, 8],
  [50, 10, 10], [46, 26, 9], [56, 32, 10], [30, 18, 11], [22, 32, 11], [16, 8, 13], [6, 24, 15], [-10, 26, 12], [-26, 24, 8],
  [56, 80, 14], [50, 102, 16], [40, 88, 14], [30, 104, 12], [22, 80, 8], [60, 124, 12], [36, 136, 5], [10, 104, 5], [0, 112, 6], [-4, 120, 5], [-6, 106, 4],
  [-25, 134, 10], [-31, 146, 7],
]

/** Equirectangular dot map in a w x hh box; returns { root, dots }. */
export function dotMap({ w, hh, step = 3.2, color = "#cbbd9f" }) {
  const dots = []
  for (let lat = 76; lat > -56; lat -= step) {
    for (let lon = -170; lon < 180; lon += step) {
      const on = LAND.some(([la, lo, rad]) => {
        const dx = (lon - lo) * Math.cos((lat * Math.PI) / 180)
        return dx * dx + (lat - la) * (lat - la) < rad * rad
      })
      if (!on) continue
      dots.push(h("circle", { cx: (((lon + 180) / 360) * w).toFixed(1), cy: (((76 - lat) / 132) * hh).toFixed(1), r: 6.5, fill: color }))
    }
  }
  return { root: g({}, ...dots), dots }
}

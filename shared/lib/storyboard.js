/**
 * Storyboard sheets: one 1920x1080 sheet per scene with up to 3 panels, each a
 * pencil thumbnail (drawn with `sketch` helpers in the video's size: 1920x1080,
 * or 1080x1920 for portrait; `s.W` / `s.H` give it) plus
 * its voice line, shot, camera and action notes. Built by `pnpm storyboard`.
 *
 * videos/<video>/storyboard.js exports STORYBOARD:
 *   [{ id, title, lines?: [first, last], colors?: [bg, hero], transition?, mood?, sound?, notes?,
 *      panels: [{ line, shot, camera, action, text?, draw: (s) => [...] }] }]
 */
import { g, h } from "./svg.js"

const PENCIL = "#3b3b3b"
const SOFT = "#e8e6e1"
const MARK = "#d9412b"

let uid = 0
// Panel space = the video's composition size; set by renderSheets.
let PW = 1920
let PH = 1080

const line = (d, { color = PENCIL, width = 6, dash, fill = "none" } = {}) =>
  h("path", { d, fill, stroke: color, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": dash })

const rrPath = (x, y, w, hh, r) =>
  `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + hh - r} Q${x + w},${y + hh} ${x + w - r},${y + hh} H${x + r} Q${x},${y + hh} ${x},${y + hh - r} V${y + r} Q${x},${y} ${x + r},${y} Z`

const face = (x, y, r, mood) => {
  const eyes = [h("circle", { cx: x - r * 0.35, cy: y - r * 0.1, r: r * 0.09, fill: PENCIL }), h("circle", { cx: x + r * 0.35, cy: y - r * 0.1, r: r * 0.09, fill: PENCIL })]
  const mouths = {
    smile: line(`M${x - r * 0.3},${y + r * 0.3} Q${x},${y + r * 0.55} ${x + r * 0.3},${y + r * 0.3}`, { width: 5 }),
    sad: line(`M${x - r * 0.3},${y + r * 0.5} Q${x},${y + r * 0.28} ${x + r * 0.3},${y + r * 0.5}`, { width: 5 }),
    shock: h("ellipse", { cx: x, cy: y + r * 0.4, rx: r * 0.13, ry: r * 0.18, fill: PENCIL }),
    think: line(`M${x - r * 0.25},${y + r * 0.4} H${x + r * 0.25}`, { width: 5 }),
  }
  const brows = mood === "think" || mood === "sad" ? line(`M${x - r * 0.5},${y - r * 0.4} L${x - r * 0.2},${y - r * 0.32} M${x + r * 0.2},${y - r * 0.32} L${x + r * 0.5},${y - r * 0.4}`, { width: 5 }) : null
  return [...eyes, mouths[mood] ?? mouths.smile, brows]
}

const caption = (x, y, value, { size = 52, color = PENCIL, anchor = "middle", weight = 700 } = {}) =>
  h("text", { x, y, fill: color, "font-family": "Caveat, cursive", "font-size": size, "font-weight": weight, "text-anchor": anchor, "dominant-baseline": "middle", text: value })

/** Pencil thumbnail helpers. Coordinates are in the video's size (`W` x `H`). */
export const sketch = {
  get W() {
    return PW
  },
  get H() {
    return PH
  },
  /** Rounded box, optional label inside. */
  box: (x, y, w, hh, { label, fill = SOFT, r = 18, size } = {}) =>
    g({}, line(rrPath(x, y, w, hh, r), { fill }), label ? caption(x + w / 2, y + hh / 2, label, { size: size ?? Math.min(64, hh * 0.4) }) : null),
  circle: (x, y, r, { label, fill = SOFT } = {}) => g({}, h("circle", { cx: x, cy: y, r, fill, stroke: PENCIL, "stroke-width": 6 }), label ? caption(x, y, label) : null),
  /** Big-headed figure standing on y (feet). mood: smile | sad | shock | think. hold: phone | laptop. */
  person: (x, y, { s = 1, mood = "smile", hold, label } = {}) => {
    const r = 62 * s
    const hy = y - 300 * s
    return g({},
      line(`M${x - 26 * s},${y - 120 * s} V${y} M${x + 26 * s},${y - 120 * s} V${y}`),
      line(rrPath(x - 70 * s, y - 230 * s, 140 * s, 120 * s, 40 * s), { fill: SOFT }),
      h("circle", { cx: x, cy: hy, r, fill: "#ffffff", stroke: PENCIL, "stroke-width": 6 }),
      ...face(x, hy, r, mood),
      hold === "phone" ? line(rrPath(x - 22 * s, y - 210 * s, 44 * s, 74 * s, 8 * s), { fill: "#ffffff", width: 5 }) : null,
      hold === "laptop" ? line(`M${x - 80 * s},${y - 150 * s} H${x + 80 * s} L${x + 60 * s},${y - 215 * s} H${x - 60 * s} Z`, { fill: "#ffffff", width: 5 }) : null,
      label ? caption(x, y + 50 * s, label, { size: 44 * s }) : null,
    )
  },
  /** Object with a face (mascot), centred on (x, y). */
  mascot: (x, y, { w = 360, hh = 220, mood = "smile", label } = {}) =>
    g({},
      line(rrPath(x - w / 2, y - hh / 2, w, hh, 36), { fill: SOFT }),
      h("circle", { cx: x - w * 0.18, cy: y - hh * 0.12, r: hh * 0.15, fill: "#ffffff", stroke: PENCIL, "stroke-width": 5 }),
      h("circle", { cx: x + w * 0.18, cy: y - hh * 0.12, r: hh * 0.15, fill: "#ffffff", stroke: PENCIL, "stroke-width": 5 }),
      h("circle", { cx: x - w * 0.18 + 6, cy: y - hh * 0.1, r: hh * 0.06, fill: PENCIL }),
      h("circle", { cx: x + w * 0.18 + 6, cy: y - hh * 0.1, r: hh * 0.06, fill: PENCIL }),
      face(x, y + hh * 0.1, hh * 0.3, mood).slice(2),
      line(`M${x - w * 0.2},${y + hh / 2} V${y + hh / 2 + 60} M${x + w * 0.2},${y + hh / 2} V${y + hh / 2 + 60}`),
      label ? caption(x, y + hh / 2 + 110, label) : null,
    ),
  /** Handwritten note on the drawing (on-screen text or a label). */
  label: (x, y, value, opts) => caption(x, y, value, opts),
  /** Red emphasis text (prices, key words). */
  key: (x, y, value, { size = 96, anchor = "middle" } = {}) => caption(x, y, value, { size, color: MARK, anchor }),
  /** Straight arrow (direction, pointing). */
  arrow: (x1, y1, x2, y2, { color = PENCIL, width = 7, label } = {}) => {
    const a = Math.atan2(y2 - y1, x2 - x1)
    const k = 34
    const head = `M${x2 - k * Math.cos(a - 0.45)},${y2 - k * Math.sin(a - 0.45)} L${x2},${y2} L${x2 - k * Math.cos(a + 0.45)},${y2 - k * Math.sin(a + 0.45)}`
    return g({}, line(`M${x1},${y1} L${x2},${y2} ${head}`, { color, width }), label ? caption((x1 + x2) / 2, (y1 + y2) / 2 - 40, label, { color, size: 44 }) : null)
  },
  /** Dashed motion path: something moves from (x1, y1) to (x2, y2), bending by `bend`. */
  move: (x1, y1, x2, y2, { bend = -120, label, color = MARK } = {}) => {
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2 + bend
    const a = Math.atan2(y2 - my, x2 - mx)
    const k = 30
    return g({},
      line(`M${x1},${y1} Q${mx},${my} ${x2},${y2}`, { color, width: 5, dash: "18 14" }),
      line(`M${x2 - k * Math.cos(a - 0.5)},${y2 - k * Math.sin(a - 0.5)} L${x2},${y2} L${x2 - k * Math.cos(a + 0.5)},${y2 - k * Math.sin(a + 0.5)}`, { color, width: 5 }),
      label ? caption(mx, my - 30, label, { color, size: 44 }) : null,
    )
  },
  /** Where the camera ends up: a dashed frame with a label (push-in, zoom target). */
  camera: (x, y, w, hh, { label = "kamera akhir" } = {}) =>
    g({}, line(rrPath(x, y, w, hh, 6), { color: MARK, width: 5, dash: "26 16" }), caption(x + 14, y - 30, label, { color: MARK, size: 40, anchor: "start" })),
  /** Camera pan: a big arrow along the top edge. dir: left | right. */
  pan: (dir = "right", { label = "PAN" } = {}) => {
    const [a, b] = dir === "right" ? [PW * 0.68, PW * 0.95] : [PW * 0.32, PW * 0.05]
    return sketch.arrow(a, 80, b, 80, { color: MARK, width: 10, label })
  },
  /** Speech / chat bubble with short text. */
  bubble: (x, y, value, { w = 260, hh = 120, size = 52 } = {}) =>
    g({},
      line(`M${x - w / 2},${y - hh / 2} H${x + w / 2} V${y + hh / 2} H${x - w * 0.1} L${x - w * 0.28},${y + hh / 2 + 44} L${x - w * 0.26},${y + hh / 2} H${x - w / 2} Z`, { fill: "#ffffff", width: 5 }),
      caption(x, y, value, { size }),
    ),
  /** Building / tower with its base on y; optional sign. */
  building: (x, y, w, hh, { label, windows = true } = {}) => {
    const wins = []
    if (windows) for (let wy = y - hh + 50; wy < y - 50; wy += 60) for (let wx = x - w / 2 + 30; wx < x + w / 2 - 40; wx += 60) wins.push(h("rect", { x: wx, y: wy, width: 26, height: 30, fill: "#cfccc4" }))
    return g({}, line(rrPath(x - w / 2, y - hh, w, hh, 10), { fill: SOFT }), ...wins, label ? sketch.box(x - w * 0.4, y - hh - 90, w * 0.8, 70, { label, fill: "#ffffff", size: 44 }) : null)
  },
  /** Simple line chart in a box; points are 0..1 values left to right. */
  chart: (x, y, w, hh, points, { label } = {}) => {
    const d = points.map((p, i) => `${i ? "L" : "M"}${x + 40 + (i * (w - 80)) / (points.length - 1)},${y + hh - 40 - p * (hh - 80)}`).join(" ")
    return g({}, line(rrPath(x, y, w, hh, 14), { fill: "#ffffff", width: 5 }), line(d, { color: MARK, width: 8 }), label ? caption(x + w / 2, y - 34, label, { size: 44 }) : null)
  },
  /** Horizon / floor line. */
  ground: (y = PH * 0.83) => line(`M40,${y} H${PW - 40}`, { width: 5 }),
  /** Raw pencil path. */
  path: (d, opts) => line(d, opts),
}

/** Renders one sheet per scene (3 panels per sheet) into `root`; returns the sheet elements. */
export function renderSheets(root, board, lines, { width = 1920, height = 1080 } = {}) {
  PW = width
  PH = height
  const sheets = []
  board.forEach((scene, si) => {
    for (let p0 = 0; p0 < scene.panels.length; p0 += 3) {
      const panels = scene.panels.slice(p0, p0 + 3)
      const nums = scene.lines ? range(...scene.lines) : scene.panels.map((p) => p.line).filter(Boolean)
      const span = lineSpan(lines, nums)
      const sheet = div(PH > PW ? "sheet portrait" : "sheet")
      const head = div("head")
      head.append(
        div("scene-no", `ADEGAN ${si + 1}${scene.panels.length > 3 ? ` (${p0 / 3 + 1})` : ""}`),
        div("scene-title", `${scene.title ?? scene.id}`),
        div("scene-meta", `${scene.id} · ${span}`),
      )
      if (scene.colors) {
        const chips = div("chips")
        for (const c of scene.colors) {
          const chip = div("chip")
          chip.style.background = c
          chip.title = c
          chips.append(chip)
        }
        head.append(chips)
      }
      const row = div("row")
      panels.forEach((panel, i) => row.append(panelEl(panel, `${si + 1}${String.fromCharCode(65 + p0 + i)}`, lines)))
      sheet.append(head, row)
      const extra = [note("Transisi", scene.transition), note("Mood", scene.mood), note("Suara", scene.sound), note("Catatan", scene.notes)].filter(Boolean)
      if (extra.length) {
        const foot = div("foot")
        foot.append(...extra)
        sheet.append(foot)
      }
      root.append(sheet)
      sheets.push(sheet)
    }
  })
  return sheets
}

function panelEl(panel, tag, lines) {
  const id = `sb-rough-${uid++}`
  const art = panel.draw ? [panel.draw(sketch)].flat(Infinity).filter(Boolean) : []
  const [bandY, bandH] = PH > PW ? [PH - 380 - 170, 170] : [PH - 140, 140]
  const svg = h("svg", { viewBox: `0 0 ${PW} ${PH}`, class: "frame" },
    h("defs", {},
      h("filter", { id, x: "-5%", y: "-5%", width: "110%", height: "110%" },
        h("feTurbulence", { type: "fractalNoise", baseFrequency: 0.03, numOctaves: 2, seed: uid, result: "n" }),
        h("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: 5, xChannelSelector: "R", yChannelSelector: "G" }),
      ),
    ),
    h("rect", { width: PW, height: PH, fill: "#ffffff" }),
    line(`M${PW / 3},0 V${PH} M${(PW * 2) / 3},0 V${PH} M0,${PH / 3} H${PW} M0,${(PH * 2) / 3} H${PW}`, { color: "#efede8", width: 3 }),
    h("rect", { x: 0, y: bandY, width: PW, height: bandH, fill: "#f3f1ec" }),
    h("text", { x: PW / 2, y: bandY + bandH / 2 + 14, fill: "#c9c5bc", "font-size": 40, "font-family": "Nunito, sans-serif", "font-weight": 800, "text-anchor": "middle", text: "subtitle" }),
    g({ filter: `url(#${id})` }, art),
  )
  const box = div("panel")
  const cue = lines.find((l) => l.n === panel.line)
  const notes = div("notes")
  notes.append(
    ...[
      div("vo", cue ? `Baris ${cue.n} · ${cue.start.toFixed(1)}s: “${cue.text}”` : panel.line ? `Baris ${panel.line}` : "Tanpa suara"),
      note("Shot", panel.shot),
      note("Kamera", panel.camera),
      note("Aksi", panel.action),
      note("Teks layar", panel.text),
    ].filter(Boolean),
  )
  box.append(div("tag", tag), svg, notes)
  return box
}

const range = (a, b = a) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

function lineSpan(lines, nums) {
  const picked = lines.filter((l) => nums.includes(l.n))
  if (!picked.length) return "tanpa baris suara"
  const a = Math.min(...picked.map((l) => l.start))
  const b = Math.max(...picked.map((l) => l.end))
  const ns = picked.map((l) => l.n)
  return `baris ${Math.min(...ns)}-${Math.max(...ns)} · ${a.toFixed(1)}-${b.toFixed(1)}s (${(b - a).toFixed(1)}s)`
}

function note(label, value) {
  if (!value) return null
  const el = div("note")
  const b = document.createElement("b")
  b.textContent = `${label}: `
  el.append(b, document.createTextNode(value))
  return el
}

function div(cls, textValue) {
  const el = document.createElement("div")
  el.className = cls
  if (textValue !== undefined) el.textContent = textValue
  return el
}

export const STORYBOARD_CSS = `
.sheet { position: absolute; inset: 0; background: #fbfaf7; padding: 40px 40px 0; visibility: hidden; font-family: Nunito, sans-serif; color: #2a2a2a; }
.head { display: flex; align-items: baseline; gap: 28px; height: 110px; border-bottom: 3px solid #2a2a2a; }
.scene-no { font-size: 30px; font-weight: 900; letter-spacing: 0.08em; color: #d9412b; white-space: nowrap; }
.scene-title { font-size: 54px; font-weight: 900; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.scene-meta { font-size: 28px; font-weight: 700; color: #777; margin-left: auto; white-space: nowrap; }
.chips { display: flex; gap: 10px; align-self: center; }
.chip { width: 44px; height: 44px; border-radius: 10px; border: 3px solid #2a2a2a; }
.row { display: flex; gap: 32px; margin-top: 36px; }
.panel { width: 592px; position: relative; }
.frame { width: 592px; height: 333px; display: block; border: 4px solid #2a2a2a; border-radius: 6px; background: #fff; }
.tag { position: absolute; top: -18px; left: 14px; background: #2a2a2a; color: #fff; font-weight: 900; font-size: 24px; padding: 2px 12px; border-radius: 6px; z-index: 1; }
.notes { margin-top: 18px; font-size: 25px; line-height: 1.32; }
.vo { font-weight: 800; font-style: italic; margin-bottom: 10px; color: #1f4fbf; }
.note { margin-bottom: 6px; }
.note b { font-weight: 900; }
.sheet.portrait .panel { display: flex; gap: 18px; align-items: flex-start; }
.sheet.portrait .frame { width: 306px; height: 544px; flex: none; }
.sheet.portrait .notes { margin-top: 0; font-size: 20px; line-height: 1.27; }
.foot { position: absolute; left: 40px; right: 40px; bottom: 36px; border-top: 3px dashed #bbb; padding-top: 18px; font-size: 26px; line-height: 1.35; display: grid; grid-template-columns: 1fr 1fr; gap: 4px 40px; }
`

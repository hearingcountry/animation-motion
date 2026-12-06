import { g, h, rng } from "./svg.js"

/**
 * Whiteboard toolkit: a paper board with a camera group, marker strokes that
 * draw themselves, handwriting that writes itself, and a hand holding a marker
 * that follows the pen tip. Hand positions are sampled from the paths at build
 * time, so every frame is a pure function of the timeline.
 */
export const INK = "#1f2430"
export const RED = "#e2453c"
export const BLUE = "#2f6fe0"
export const GREEN = "#2fa35a"
export const HAND = "Caveat, cursive"

export async function loadHandFont() {
  await Promise.all(["600 40px Caveat", "700 40px Caveat"].map((f) => document.fonts.load(f)))
}

export function board(el, prefix, { width = 1920 } = {}) {
  const defs = h("defs")
  const rough = `${prefix}-rough`
  defs.appendChild(
    h("filter", { id: rough, x: "-5%", y: "-5%", width: "110%", height: "110%" },
      h("feTurbulence", { type: "fractalNoise", baseFrequency: 0.035, numOctaves: 2, seed: 4, result: "n" }),
      h("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: 3.2, xChannelSelector: "R", yChannelSelector: "G" }),
    ),
  )
  const paper = `${prefix}-paper`
  defs.appendChild(
    h("radialGradient", { id: paper, cx: 0.5, cy: 0.45, r: 0.8 },
      h("stop", { offset: 0, "stop-color": "#ffffff" }),
      h("stop", { offset: 1, "stop-color": "#eceae3" }),
    ),
  )
  const ink = g({ filter: `url(#${rough})` })
  const hand = handArt()
  const cam = g({ class: "cam" }, h("rect", { x: -200, y: -200, width: width + 400, height: 1480, fill: `url(#${paper})` }), ink, hand)
  const svg = h("svg", { viewBox: "0 0 1920 1080", width: 1920, height: 1080, class: "art" }, defs, cam)
  el.prepend(svg)
  gsap.set(hand, { x: width + 300, y: 1300 })
  return { svg, cam, ink, hand }
}

/** Hand from the bottom-right holding a marker; the pen tip is at (0, 0). */
function handArt() {
  const skin = "#f2c4a0"
  const line = { stroke: INK, "stroke-width": 4, "stroke-linejoin": "round" }
  return g({ class: "hand" },
    g({ transform: "rotate(-38)" },
      h("path", { d: "M0,0 L-9,22 H9 Z", fill: INK }),
      h("rect", { x: -13, y: 20, width: 26, height: 150, rx: 7, fill: "#3a3f4c" }),
      h("rect", { x: -13, y: 44, width: 26, height: 16, fill: RED }),
      h("path", { d: "M-34,92 Q-44,70 -22,64 L18,60 Q40,58 40,80 L48,140 Q90,150 110,200 L120,330 H-60 L-56,200 Q-60,150 -34,92 Z", fill: skin, ...line }),
      h("path", { d: "M-22,64 Q-40,96 -12,104 Q8,108 14,86", fill: skin, ...line }),
      h("path", { d: "M-46,150 Q-20,160 0,150 M-50,190 Q-24,200 -2,188", fill: "none", ...line, "stroke-linecap": "round" }),
      h("rect", { x: -78, y: 300, width: 220, height: 200, rx: 10, fill: "#5b7bd6", ...line }),
    ),
  )
}

/** Marker stroke (path d), not drawn until `draw` reveals it. */
export function stroke(d, { color = INK, width = 6, dash } = {}) {
  return h("path", { d, fill: "none", stroke: color, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": dash, "data-dash": dash })
}

/** Rounded rectangle as one path, starting top-left, clockwise. */
export function rr(x, y, w, hh, r = 16) {
  return `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + hh - r} Q${x + w},${y + hh} ${x + w - r},${y + hh} H${x + r} Q${x},${y + hh} ${x},${y + hh - r} V${y + r} Q${x},${y} ${x + r},${y} Z`
}

/** Circle as one path, starting at the top, clockwise. */
export function circ(cx, cy, r) {
  return `M${cx},${cy - r} A${r},${r} 0 1 1 ${cx - 0.01},${cy - r} Z`
}

/** Light marker wash behind an outline; fades in with `wash`. */
export function fillShape(d, color, opacity = 0.85) {
  const el = h("path", { d, fill: color, opacity: 0 })
  el.dataset.op = String(opacity)
  return el
}

/** Handwritten text, hidden until `write` reveals it left to right. */
export function hand(x, y, value, { size = 64, color = INK, weight = 700, anchor = "start" } = {}) {
  const t = h("text", { x, y, fill: color, "font-family": HAND, "font-size": size, "font-weight": weight, "text-anchor": anchor, "dominant-baseline": "middle", text: value })
  return g({ class: "hw" }, t)
}

let clipN = 0

/**
 * Timeline helpers bound to one board. Each call returns the time it ends,
 * so a scene reads as a script: `t = pen.draw([...], t, 0.8)`.
 */
export function pen(tl, b) {
  const r = rng(11)
  let pos = { x: 2300, y: 1300 }

  const toCam = (el) => b.cam.getCTM().inverse().multiply(el.getCTM())

  function move(to, t, d) {
    tl.fromTo(b.hand, { x: pos.x, y: pos.y }, { x: to.x, y: to.y, duration: d, ease: "power1.inOut", immediateRender: false }, t)
    pos = to
  }

  function follow(points, t, d) {
    const step = d / Math.max(1, points.length - 1)
    for (let i = 1; i < points.length; i++) {
      tl.fromTo(b.hand, { x: points[i - 1].x, y: points[i - 1].y }, { x: points[i].x, y: points[i].y, duration: step, ease: "none", immediateRender: false }, t + step * (i - 1))
    }
    pos = points[points.length - 1]
  }

  return {
    /** Reveal strokes one after another over `d` seconds, hand on the tip. */
    draw(paths, t, d) {
      const hop = 0.07
      const lens = paths.map((p) => p.getTotalLength())
      const total = lens.reduce((a, b) => a + b, 0)
      const drawTime = Math.max(0.05, d - hop * paths.length)
      let at = t
      paths.forEach((p, i) => {
        const len = lens[i]
        const dd = (drawTime * len) / total
        const m = toCam(p)
        const n = Math.max(2, Math.ceil(len / 36))
        const pts = Array.from({ length: n + 1 }, (_, k) => {
          const q = p.getPointAtLength((len * k) / n)
          return new DOMPoint(q.x, q.y).matrixTransform(m)
        })
        move(pts[0], at, hop)
        at += hop
        // Dashed strokes cannot use the dash-offset reveal; they fade in along the hand instead.
        if (p.dataset.dash) {
          gsap.set(p, { opacity: 0 })
          tl.fromTo(p, { opacity: 0 }, { opacity: 1, duration: dd, ease: "none", immediateRender: false }, at)
        } else {
          // Hidden until its turn: round caps and dot strokes (`h0.1`) show even at full dash offset.
          gsap.set(p, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len, opacity: 0 })
          tl.set(p, { opacity: 1 }, at)
          tl.fromTo(p, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: dd, ease: "none", immediateRender: false }, at)
        }
        follow(pts, at, dd)
        at += dd
      })
      return at
    },

    /** Write handwritten text groups (from `hand()`) left to right. */
    write(groups, t, d) {
      const texts = groups.map((gr) => gr.querySelector("text"))
      const boxes = texts.map((txt) => txt.getBBox())
      const total = boxes.reduce((a, bb) => a + bb.width, 0)
      const hop = 0.07
      const writeTime = Math.max(0.05, d - hop * groups.length)
      let at = t
      groups.forEach((gr, i) => {
        const bb = boxes[i]
        const dd = (writeTime * bb.width) / total
        const id = `clip-${clipN++}`
        const rect = h("rect", { x: bb.x - 4, y: bb.y - 20, width: 0, height: bb.height + 40 })
        gr.prepend(h("clipPath", { id, clipPathUnits: "userSpaceOnUse" }, rect))
        gr.setAttribute("clip-path", `url(#${id})`)
        const m = toCam(texts[i])
        const n = Math.max(2, Math.ceil(bb.width / 26))
        const pts = Array.from({ length: n + 1 }, (_, k) => {
          const x = bb.x + (bb.width * k) / n
          const y = bb.y + bb.height * (0.45 + (k % 2 ? 0.22 : -0.12) + (r() - 0.5) * 0.1)
          return new DOMPoint(x, y).matrixTransform(m)
        })
        move(pts[0], at, hop)
        at += hop
        tl.fromTo(rect, { attr: { width: 0 } }, { attr: { width: bb.width + 12 }, duration: dd, ease: "none", immediateRender: false }, at)
        follow(pts, at, dd)
        at += dd
      })
      return at
    },

    /** Fade in marker washes (from `fillShape`) without the hand. */
    wash(els, t, d = 0.35) {
      els.forEach((el, i) => tl.fromTo(el, { opacity: 0 }, { opacity: Number(el.dataset.op), duration: d, ease: "power1.out", immediateRender: false }, t + i * 0.05))
      return t + d
    },

    /** Hand leaves to the bottom-right of the current view. */
    away(t, d = 0.35) {
      move({ x: pos.x + 700, y: pos.y + 700 }, t, d)
      return t + d
    },
  }
}

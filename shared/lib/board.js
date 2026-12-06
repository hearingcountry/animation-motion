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

/**
 * Marker stroke (path d), not drawn until `draw` reveals it. Several subpaths (absolute `M`)
 * become a group of one path each, so the hand lifts between them (a dash reveal restarts on
 * every subpath of a single path).
 */
export function stroke(d, { color = INK, width = 6, dash } = {}) {
  const one = (dd) => h("path", { d: dd, fill: "none", stroke: color, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": dash, "data-dash": dash })
  const parts = d.trim().split(/(?=M)/).filter((s) => s.trim())
  return parts.length > 1 ? g({ class: "strokes" }, ...parts.map(one)) : one(d)
}

// Strokes as single paths (groups from `stroke` opened up).
const flat = (paths) => paths.flatMap((p) => (p.tagName === "g" ? [...p.querySelectorAll("path")] : [p]))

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

const STROKE_EASE = "power1.inOut"

// Time fraction at which STROKE_EASE reaches progress s.
function inverseEase(s) {
  const ease = gsap.parseEase(STROKE_EASE)
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (ease(mid) < s) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/**
 * Timeline helpers bound to one board. Each call returns the time it ends,
 * so a scene reads as a script: `t = pen.draw([...], t, 0.8)`.
 */
export function pen(tl, b) {
  const r = rng(11)
  let pos = { x: gsap.getProperty(b.hand, "x"), y: gsap.getProperty(b.hand, "y") }
  // When the hand's last tween ends; a new move never starts before it, so moves never fight.
  let free = -Infinity
  // Off the board (start, or after `away`): the next reach enters from just outside the frame.
  let offstage = true

  const toCam = (el) => b.cam.getCTM().inverse().multiply(el.getCTM())
  const dist = (a, c) => Math.hypot(a.x - c.x, a.y - c.y)
  // Spacing follows distance: a long reach takes longer than a hop to the next letter.
  const reachTime = (a, c) => Math.min(0.55, 0.14 + dist(a, c) / 2600)
  const hopTime = (a, c) => Math.min(0.45, 0.04 + dist(a, c) / 1800)

  function move(to, t, d, ease = "power2.inOut") {
    tl.fromTo(b.hand, { x: pos.x, y: pos.y }, { x: to.x, y: to.y, duration: d, ease, immediateRender: false }, t)
    pos = to
    free = t + d
  }

  // The tip eases into and out of every stroke (STROKE_EASE). Seeks skip onUpdate, so instead of
  // a progress proxy the time between samples follows the inverse of the ease.
  function follow(points, t, d) {
    const n = points.length - 1
    const at = (k) => t + d * inverseEase(k / n)
    for (let i = 1; i <= n; i++) {
      tl.fromTo(b.hand, { x: points[i - 1].x, y: points[i - 1].y }, { x: points[i].x, y: points[i].y, duration: at(i) - at(i - 1), ease: "none", immediateRender: false }, at(i - 1))
    }
    pos = points[n]
    free = t + d
  }

  function reveal(p, at, dd) {
    // Dashed strokes cannot use the dash-offset reveal; they fade in along the hand instead.
    if (p.dataset.dash) {
      gsap.set(p, { opacity: 0 })
      tl.fromTo(p, { opacity: 0 }, { opacity: 1, duration: dd, ease: STROKE_EASE, immediateRender: false }, at)
      return
    }
    // Hidden until its turn: round caps and dot strokes (`h0.1`) show even at full dash offset.
    const len = p.getTotalLength()
    gsap.set(p, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len, opacity: 0 })
    tl.set(p, { opacity: 1 }, at)
    tl.fromTo(p, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: dd, ease: STROKE_EASE, immediateRender: false }, at)
  }

  /**
   * Plans the hand over segments (each a list of points plus a weight) so the
   * whole call still ends at t + d. The first reach is led in before t when
   * the hand is idle, so the tip lands on the first point right at t.
   * Returns [start, duration] of each segment's drawing.
   */
  function route(segs, t, d) {
    const target = segs[0].pts[0]
    // An entrance starts below-right of the target (the tip is the hand's top-left point, so
    // +1000 y keeps the whole hand out of frame) and decelerates onto the first point.
    // No room to enter before t (the film's first moments): the hand is already poised on the first point.
    if (offstage && t - 0.5 < 0 && free === -Infinity) {
      pos = target
      gsap.set(b.hand, { x: pos.x, y: pos.y })
      offstage = false
    }
    const first = offstage ? 0.5 : reachTime(pos, target)
    const start = Math.max(free, t - first, 0)
    if (offstage) {
      pos = { x: target.x + 600, y: target.y + 1000 }
      tl.set(b.hand, { x: pos.x, y: pos.y }, start)
    }
    move(target, start, first, offstage ? "power3.out" : "power2.inOut")
    offstage = false
    let hops = segs.slice(1).map((s, i) => hopTime(segs[i].pts[segs[i].pts.length - 1], s.pts[0]))
    // Travel may take at most 40% of what is left; drawing keeps the rest.
    const left = t + d - (start + first)
    const travel = hops.reduce((a, c) => a + c, 0)
    if (travel > 0.4 * left) hops = hops.map((x) => (x * 0.4 * left) / travel)
    const work = Math.max(0.05, left - hops.reduce((a, c) => a + c, 0))
    const weight = segs.reduce((a, s) => a + s.w, 0)
    let at = start + first
    return segs.map((s, i) => {
      if (i > 0) {
        move(s.pts[0], at, hops[i - 1])
        at += hops[i - 1]
      }
      const dd = (work * s.w) / weight
      const slot = [at, dd]
      follow(s.pts, at, dd)
      at += dd
      return slot
    })
  }

  return {
    /** Reveal strokes one after another, ending at t + d, hand on the tip. */
    draw(strokes, t, d) {
      const paths = flat(strokes)
      const segs = paths.map((p) => {
        const len = p.getTotalLength()
        const m = toCam(p)
        const n = Math.max(2, Math.ceil(len / 36))
        const pts = Array.from({ length: n + 1 }, (_, k) => {
          const q = p.getPointAtLength((len * k) / n)
          return new DOMPoint(q.x, q.y).matrixTransform(m)
        })
        return { pts, w: Math.max(len, 1) }
      })
      route(segs, t, d).forEach(([at, dd], i) => reveal(paths[i], at, dd))
      return t + d
    },

    /** Write handwritten text groups (from `hand()`) left to right, ending at t + d. */
    write(groups, t, d) {
      const texts = groups.map((gr) => gr.querySelector("text"))
      const boxes = texts.map((txt) => txt.getBBox())
      const segs = groups.map((gr, i) => {
        const bb = boxes[i]
        const m = toCam(texts[i])
        const n = Math.max(2, Math.ceil(bb.width / 26))
        const pts = Array.from({ length: n + 1 }, (_, k) => {
          const x = bb.x + (bb.width * k) / n
          const y = bb.y + bb.height * (0.45 + (k % 2 ? 0.22 : -0.12) + (r() - 0.5) * 0.1)
          return new DOMPoint(x, y).matrixTransform(m)
        })
        return { pts, w: bb.width }
      })
      route(segs, t, d).forEach(([at, dd], i) => {
        const bb = boxes[i]
        const id = `clip-${clipN++}`
        const rect = h("rect", { x: bb.x - 4, y: bb.y - 20, width: 0, height: bb.height + 40 })
        groups[i].prepend(h("clipPath", { id, clipPathUnits: "userSpaceOnUse" }, rect))
        groups[i].setAttribute("clip-path", `url(#${id})`)
        tl.fromTo(rect, { attr: { width: 0 } }, { attr: { width: bb.width + 12 }, duration: dd, ease: STROKE_EASE, immediateRender: false }, at)
      })
      return t + d
    },

    /**
     * Secondary strokes that ink themselves in without the hand, staggered over d seconds.
     * Use it for details the voice does not point at, so the hand's time goes to what matters.
     */
    ink(strokes, t, d = 0.4) {
      const paths = flat(strokes)
      const each = Math.max(0.12, d * 0.55)
      const gap = paths.length > 1 ? (d - each) / (paths.length - 1) : 0
      paths.forEach((p, i) => reveal(p, t + gap * i, each))
      return t + d
    },

    /** Fade in marker washes (from `fillShape`) without the hand. */
    wash(els, t, d = 0.35) {
      els.forEach((el, i) => tl.fromTo(el, { opacity: 0 }, { opacity: Number(el.dataset.op), duration: d, ease: "power1.out", immediateRender: false }, t + i * 0.05))
      return t + d
    },

    /** Hand leaves to the bottom-right of the current view, accelerating out. */
    away(t, d = 0.45) {
      move({ x: pos.x + 600, y: pos.y + 1000 }, Math.max(free, t), d, "power2.in")
      offstage = true
      return t + d
    },
  }
}

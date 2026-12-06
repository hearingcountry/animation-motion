/**
 * Small SVG toolkit for the flat style: element builder, gradients, glows,
 * star fields. Everything is drawn in a 1920x1080 viewBox.
 */
const NS = "http://www.w3.org/2000/svg"

export const W = 1920
export const H = 1080

/** h("rect", { x: 0, fill: "#fff" }, child, ...) */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue
    if (k === "text") el.textContent = v
    else el.setAttribute(k, String(v))
  }
  for (const c of children.flat()) if (c) el.appendChild(c)
  return el
}

export const g = (attrs = {}, ...children) => h("g", attrs, ...children)

/** Deterministic PRNG (mulberry32); never use Math.random in a composition. */
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Root <svg> for a scene section. `prefix` keeps gradient ids unique across
 * scenes. Returns the svg, a `cam` group for camera moves, and gradient helpers.
 */
export function canvas(el, prefix) {
  const defs = h("defs")
  const cam = g({ class: "cam" })
  const svg = h("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "art" }, defs, cam)
  el.prepend(svg)
  let n = 0
  const id = () => `${prefix}-${n++}`

  // Soft dark vignette above the camera layer, so it never moves with it.
  const vid = id()
  defs.appendChild(h("radialGradient", { id: vid, cx: 0.5, cy: 0.48, r: 0.75 },
    h("stop", { offset: 0.55, "stop-color": "#0b0620", "stop-opacity": 0 }),
    h("stop", { offset: 1, "stop-color": "#0b0620", "stop-opacity": 0.55 }),
  ))
  svg.appendChild(h("rect", { width: W, height: H, fill: `url(#${vid})`, "pointer-events": "none" }))

  function stops(list) {
    return list.map(([offset, color, opacity = 1]) => h("stop", { offset, "stop-color": color, "stop-opacity": opacity }))
  }
  return {
    svg,
    cam,
    /** Vertical (default) or custom linear gradient; returns a url(#id) fill. */
    linear(list, { x1 = 0, y1 = 0, x2 = 0, y2 = 1 } = {}) {
      const i = id()
      defs.appendChild(h("linearGradient", { id: i, x1, y1, x2, y2 }, stops(list)))
      return `url(#${i})`
    },
    radial(list, { cx = 0.5, cy = 0.5, r = 0.5 } = {}) {
      const i = id()
      defs.appendChild(h("radialGradient", { id: i, cx, cy, r }, stops(list)))
      return `url(#${i})`
    },
    /** Soft round glow: a radial gradient fading to transparent. */
    glow(cx, cy, r, color, opacity = 0.6) {
      const fill = this.radial([
        [0, color, opacity],
        [0.45, color, opacity * 0.35],
        [1, color, 0],
      ])
      return h("circle", { cx, cy, r, fill })
    },
    /** Elliptical glow (light pools on floors, halos behind wide objects). */
    pool(cx, cy, rx, ry, color, opacity = 0.5) {
      const fill = this.radial([
        [0, color, opacity],
        [0.5, color, opacity * 0.4],
        [1, color, 0],
      ])
      return h("ellipse", { cx, cy, rx, ry, fill })
    },
    /** Body fill lit from the top-left: lighter top, darker bottom-right. */
    lit(color, amount = 0.14) {
      return this.linear([[0, shade(color, amount)], [1, shade(color, -amount)]], { x1: 0, y1: 0, x2: 0.6, y2: 1 })
    },
  }
}

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb color. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c) => Math.round(Math.min(255, Math.max(0, amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)))
  return `#${((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, "0")}`
}

/**
 * Floating dust/light specks. Returns the group and its specks so a scene can
 * drift them on the timeline (deterministic, unlike CSS animation).
 */
export function specks(seed, n, { x = 0, y = 0, w = W, h: hh = H, color = "#fff6d8", max = 4 } = {}) {
  const r = rng(seed)
  const list = []
  for (let i = 0; i < n; i++) {
    list.push(h("circle", {
      cx: (x + r() * w).toFixed(1),
      cy: (y + r() * hh).toFixed(1),
      r: (1 + r() * max).toFixed(1),
      fill: color,
      opacity: (0.2 + r() * 0.6).toFixed(2),
    }))
  }
  return { group: g({ class: "specks" }, ...list), list, r }
}

/** Drift specks upward with a little sway for `duration` seconds from t0. */
export function drift(tl, sp, t0, duration, rise = 80) {
  sp.list.forEach((s) => {
    tl.fromTo(s, { x: 0, y: 0 }, { x: (sp.r() - 0.5) * 60, y: -rise * (0.5 + sp.r()), duration, ease: "none", immediateRender: false }, t0)
  })
}

/** Star field of small dots with varied size and brightness. */
export function stars(seed, n, { x = 0, y = 0, w = W, h: hh = H, color = "#ffffff" } = {}) {
  const r = rng(seed)
  const group = g({ class: "stars" })
  for (let i = 0; i < n; i++) {
    const big = r() < 0.08
    group.appendChild(
      h("circle", {
        cx: (x + r() * w).toFixed(1),
        cy: (y + r() * hh).toFixed(1),
        r: big ? 2.6 + r() * 1.6 : 0.8 + r() * 1.4,
        fill: color,
        opacity: (0.25 + r() * 0.75).toFixed(2),
      }),
    )
  }
  return group
}

/**
 * Flat box with the signature two-tone shading: a lit face plus a darker
 * band on the right and a light strip on top.
 */
export function block(x, y, w, hh, { fill, shade, light, r = 18, shadeW = 0.22 } = {}) {
  const sw = Math.round(w * shadeW)
  return g(
    {},
    h("rect", { x, y, width: w, height: hh, rx: r, fill }),
    shade && h("path", { d: `M${x + w - sw},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + hh - r} Q${x + w},${y + hh} ${x + w - r},${y + hh} H${x + w - sw} Z`, fill: shade }),
    light && h("rect", { x: x + r * 0.6, y: y + 6, width: w - sw - r * 1.2, height: 8, rx: 4, fill: light, opacity: 0.7 }),
  )
}

/** Ground shadow ellipse under an object. */
export const shadow = (cx, cy, rx, ry = rx * 0.16, opacity = 0.28) =>
  h("ellipse", { cx, cy, rx, ry, fill: "#0b0620", opacity })

/** SVG text in the house font. */
export function text(x, y, value, { size = 48, weight = 900, fill = "#ffffff", anchor = "middle", ...rest } = {}) {
  return h("text", {
    x,
    y,
    "font-family": "Nunito, sans-serif",
    "font-size": size,
    "font-weight": weight,
    fill,
    "text-anchor": anchor,
    "dominant-baseline": "middle",
    text: value,
    ...rest,
  })
}

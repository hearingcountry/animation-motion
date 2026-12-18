/**
 * Cozy anime / Ghibli ASMR helpers for HyperFrames compositions (9:16 default).
 *
 * Works in two modes:
 * - Clip mode: AI-generated video shots (`<video class="clip shot">`) or still
 *   keyframes (`<img class="clip shot">`) live directly under #stage (generated
 *   by `pnpm clips <video>`), and `asmrOverlay()` layers a subtle warm sunlit
 *   grade, deterministic film grain, soft vignette and optional drifting motes.
 * - Preview / placeholder mode: when no clips exist yet, `cozyPlaceholder()`
 *   renders a sunlit Ghibli-inspired riverside SVG so a fresh scaffold previews
 *   and passes QA cleanly without binary video files in git.
 */
import { g, h } from "./svg.js"
import { H, rng, W } from "./util.js"

/** True when #stage already contains timed video or still shot clips. */
export function hasMediaClips(root = document.getElementById("stage")) {
  return Boolean(root?.querySelector("video.clip, img.clip, video.shot, img.shot"))
}

/**
 * Adds a deterministic atmospheric grade layer (warm sunlit tint, vignette,
 * film grain flicker, optional floating dust motes / steam) into `el`.
 * All motion is driven by `tl` with `rng(seed)` so seeking is deterministic.
 */
export function asmrOverlay(
  el,
  tl,
  duration,
  {
    prefix = "asmr",
    grain = 0.055,
    vignette = 0.26,
    warmth = 0.14,
    motes = 12,
    steam = false,
    seed = 42,
    start = 0,
  } = {},
) {
  const r = rng(seed)
  const grainId = `${prefix}-grain`
  const vigId = `${prefix}-vig`
  const sunId = `${prefix}-sun`
  const steamBlurId = `${prefix}-steam-blur`

  const defs = h(
    "defs",
    {},
    h(
      "filter",
      { id: grainId, x: "0%", y: "0%", width: "100%", height: "100%" },
      h("feTurbulence", { type: "fractalNoise", baseFrequency: 0.78, numOctaves: 2, seed: (seed % 97) + 1, stitchTiles: "stitch" }),
      h("feColorMatrix", { type: "saturate", values: "0" }),
    ),
    h(
      "radialGradient",
      { id: vigId, cx: "50%", cy: "50%", r: "70%" },
      h("stop", { offset: "52%", "stop-color": "#1a1410", "stop-opacity": 0 }),
      h("stop", { offset: "100%", "stop-color": "#1a1410", "stop-opacity": vignette }),
    ),
    h(
      "radialGradient",
      { id: sunId, cx: "22%", cy: "12%", r: "72%" },
      h("stop", { offset: "0%", "stop-color": "#ffe6a8", "stop-opacity": warmth }),
      h("stop", { offset: "55%", "stop-color": "#ffd180", "stop-opacity": warmth * 0.32 }),
      h("stop", { offset: "100%", "stop-color": "#ffd180", "stop-opacity": 0 }),
    ),
    h("filter", { id: steamBlurId, x: "-30%", y: "-30%", width: "160%", height: "160%" }, h("feGaussianBlur", { stdDeviation: 14 })),
  )

  const layers = [defs]

  if (warmth > 0) {
    layers.push(h("rect", { width: W, height: H, fill: `url(#${sunId})`, style: "mix-blend-mode: screen" }))
  }

  // Drifting warm sunlight motes.
  const moteGroup = g({ class: "asmr-motes" })
  for (let i = 0; i < motes; i++) {
    const cx = r() * W
    const cy = r() * H
    const rad = 2.5 + r() * 5.5
    const op = 0.16 + r() * 0.34
    const dot = h("circle", { cx, cy, r: rad, fill: "#fff6d6", opacity: 0 })
    moteGroup.append(dot)
    const dx = (r() - 0.5) * 110
    const dy = -(40 + r() * 95)
    const phase = r() * Math.min(3, duration * 0.5)
    const span = Math.max(2.5, duration - phase * 0.4)
    tl.fromTo(dot, { x: 0, y: 0, opacity: 0 }, { x: dx, y: dy, opacity: op, duration: span * 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }, start + phase * 0.25)
  }
  if (motes > 0) layers.push(moteGroup)

  // Optional soft rising steam wisps (for still keyframes or placeholder).
  if (steam) {
    const steamGroup = g({ class: "asmr-steam", filter: `url(#${steamBlurId})` })
    const count = 6
    const cx0 = W * 0.5
    const cy0 = H * 0.66
    for (let i = 0; i < count; i++) {
      const ox = (r() - 0.5) * W * 0.22
      const wisp = h("path", {
        d: `M${cx0 + ox},${cy0} Q${cx0 + ox - 36},${cy0 - 110} ${cx0 + ox + 14},${cy0 - 220} T${cx0 + ox - 12},${cy0 - 420}`,
        fill: "none",
        stroke: "#fffaf0",
        "stroke-width": 26 + r() * 18,
        "stroke-linecap": "round",
        opacity: 0,
      })
      steamGroup.append(wisp)
      const cycle = 3.2 + r() * 1.4
      const offset = (i / count) * cycle
      for (let t = start - offset; t < start + duration; t += cycle) {
        const s0 = Math.max(start, t)
        const remain = Math.min(cycle, start + duration - s0)
        if (remain <= 0.2) continue
        tl.fromTo(
          wisp,
          { y: 40, scaleX: 0.85, opacity: 0 },
          { y: -150, scaleX: 1.15, opacity: 0.22, duration: remain * 0.55, ease: "sine.out" },
          s0,
        )
        tl.to(wisp, { y: -260, opacity: 0, duration: remain * 0.45, ease: "sine.in" }, s0 + remain * 0.55)
      }
    }
    layers.push(steamGroup)
  }

  if (vignette > 0) {
    layers.push(h("rect", { width: W, height: H, fill: `url(#${vigId})` }))
  }

  let grainRect = null
  if (grain > 0) {
    grainRect = h("rect", {
      x: -60,
      y: -60,
      width: W + 120,
      height: H + 120,
      filter: `url(#${grainId})`,
      opacity: grain,
      style: "mix-blend-mode: overlay",
    })
    layers.push(grainRect)
  }

  const svg = h("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "asmr-grade", "aria-hidden": "true" }, ...layers)
  el.append(svg)

  // 8 Hz deterministic film grain shift (smooth cozy 24fps anime texture).
  if (grainRect) {
    const step = 0.125
    const gr = rng(seed + 101)
    for (let t = 0; t < duration; t += step) {
      tl.set(grainRect, { x: Math.round((gr() - 0.5) * 90), y: Math.round((gr() - 0.5) * 90) }, start + t)
    }
  }

  return { svg, grain: grainRect }
}

/**
 * Deterministic slow camera drift (Ken Burns) for still keyframes (`<img class="clip shot">`).
 */
export function kenBurns(
  tl,
  target,
  start,
  duration,
  { fromScale = 1.0, toScale = 1.07, fromX = 0, toX = 0, fromY = 0, toY = 0, ease = "none" } = {},
) {
  const el = typeof target === "string" ? document.querySelector(target) : target
  if (!el) return
  tl.fromTo(
    el,
    { scale: fromScale, x: fromX, y: fromY, transformOrigin: "50% 50%" },
    { scale: toScale, x: toX, y: toY, duration, ease, immediateRender: false },
    start,
  )
}

/**
 * Sunlit riverside Ghibli-inspired SVG placeholder shown ONLY when no media clips
 * are present yet, so `pnpm new ... --style asmr` previews and lints cleanly.
 */
export function cozyPlaceholder(el, tl, duration, { title = "", seed = 7, start = 0 } = {}) {
  const r = rng(seed)
  const skyId = "asmr-ph-sky"
  const waterId = "asmr-ph-water"
  const rockId = "asmr-ph-rock"
  const potId = "asmr-ph-pot"
  const fireId = "asmr-ph-fire"

  const defs = h(
    "defs",
    {},
    h(
      "linearGradient",
      { id: skyId, x1: "0%", y1: "0%", x2: "0%", y2: "100%" },
      h("stop", { offset: "0%", "stop-color": "#3d6b59" }),
      h("stop", { offset: "38%", "stop-color": "#5f9374" }),
      h("stop", { offset: "100%", "stop-color": "#265359" }),
    ),
    h(
      "linearGradient",
      { id: waterId, x1: "0%", y1: "0%", x2: "0%", y2: "100%" },
      h("stop", { offset: "0%", "stop-color": "#2c6d73" }),
      h("stop", { offset: "55%", "stop-color": "#1d525c" }),
      h("stop", { offset: "100%", "stop-color": "#153d47" }),
    ),
    h(
      "linearGradient",
      { id: rockId, x1: "0%", y1: "0%", x2: "0%", y2: "100%" },
      h("stop", { offset: "0%", "stop-color": "#8f9487" }),
      h("stop", { offset: "100%", "stop-color": "#585f57" }),
    ),
    h(
      "linearGradient",
      { id: potId, x1: "0%", y1: "0%", x2: "100%", y2: "100%" },
      h("stop", { offset: "0%", "stop-color": "#44413e" }),
      h("stop", { offset: "100%", "stop-color": "#232120" }),
    ),
    h(
      "radialGradient",
      { id: fireId, cx: "50%", cy: "50%", r: "50%" },
      h("stop", { offset: "0%", "stop-color": "#ffe17d", "stop-opacity": 0.95 }),
      h("stop", { offset: "45%", "stop-color": "#ff6a24", "stop-opacity": 0.8 }),
      h("stop", { offset: "100%", "stop-color": "#b8250b", "stop-opacity": 0 }),
    ),
  )

  // Soft forest foliage bokeh in the upper third.
  const foliage = g({ opacity: 0.72 })
  for (let i = 0; i < 18; i++) {
    const cx = r() * W
    const cy = r() * H * 0.34
    const rad = 50 + r() * 120
    const col = i % 3 === 0 ? "#8fc483" : i % 3 === 1 ? "#4e8762" : "#2d5c49"
    foliage.append(h("circle", { cx, cy, r: rad, fill: col, opacity: 0.55 + r() * 0.3 }))
  }

  // Animated shimmering stream ripples across the middle band.
  const ripples = g({ class: "ph-ripples" })
  const rippleEls = []
  for (let i = 0; i < 14; i++) {
    const y = H * 0.36 + (i / 14) * H * 0.24
    const x = r() * W * 0.7 + W * 0.05
    const w = 110 + r() * 220
    const line = h("rect", {
      x,
      y,
      width: w,
      height: 5 + r() * 4,
      rx: 4,
      fill: i % 2 === 0 ? "#a9e3da" : "#f7efc9",
      opacity: 0.24 + r() * 0.22,
    })
    ripples.append(line)
    rippleEls.push(line)
  }

  // Foreground mossy rock ledge, glowing charcoal fire and cast-iron skillet.
  const rockY = H * 0.62
  const cx = W * 0.5
  const skilletY = H * 0.68
  const ember = h("ellipse", { cx, cy: skilletY + 110, rx: W * 0.22, ry: 56, fill: `url(#${fireId})` })

  const cam = g(
    { class: "ph-cam" },
    h("rect", { width: W, height: H, fill: `url(#${skyId})` }),
    foliage,
    h("rect", { x: 0, y: H * 0.33, width: W, height: H * 0.36, fill: `url(#${waterId})` }),
    ripples,
    // Mossy riverbank rock.
    h("path", {
      d: `M-40,${rockY + 50} Q${W * 0.25},${rockY - 25} ${W * 0.55},${rockY + 18} T${W + 40},${rockY + 10} V${H + 40} H-40 Z`,
      fill: `url(#${rockId})`,
      stroke: "#2d302a",
      "stroke-width": 4,
    }),
    // Moss patches.
    h("ellipse", { cx: W * 0.16, cy: rockY + 75, rx: W * 0.14, ry: 28, fill: "#5f8c47", opacity: 0.85 }),
    h("ellipse", { cx: W * 0.84, cy: rockY + 60, rx: W * 0.16, ry: 26, fill: "#4f7c3c", opacity: 0.82 }),
    // Glowing charcoal bed.
    ember,
    // Cast-iron skillet with warm golden omelet & mushrooms.
    h("ellipse", { cx, cy: skilletY + 34, rx: W * 0.27, ry: 82, fill: "#1b1918", opacity: 0.45 }),
    h("ellipse", { cx, cy: skilletY, rx: W * 0.25, ry: 78, fill: `url(#${potId})`, stroke: "#1c1917", "stroke-width": 6 }),
    h("ellipse", { cx, cy: skilletY - 6, rx: W * 0.215, ry: 62, fill: "#f2b830", stroke: "#c47c18", "stroke-width": 4 }),
    h("ellipse", { cx: cx - 75, cy: skilletY - 12, rx: 34, ry: 16, fill: "#8c7a6b", stroke: "#2b241f", "stroke-width": 3 }),
    h("ellipse", { cx: cx + 65, cy: skilletY + 4, rx: 38, ry: 16, fill: "#7d6d60", stroke: "#2b241f", "stroke-width": 3 }),
    h("ellipse", { cx: cx + 5, cy: skilletY - 22, rx: 30, ry: 14, fill: "#9c8a79", stroke: "#2b241f", "stroke-width": 3 }),
    // Chopped green scallions.
    ...[
      [-35, 10],
      [25, -4],
      [-95, 12],
      [110, -14],
      [-10, 22],
      [55, 24],
    ].map(([dx, dy]) => h("circle", { cx: cx + dx, cy: skilletY + dy, r: 9, fill: "#3e8c40", stroke: "#1f4a21", "stroke-width": 2.5 })),
    // Subtle helper note at bottom (disappears once real clips are added).
    h("rect", { x: W * 0.14, y: H * 0.86, width: W * 0.72, height: 108, rx: 22, fill: "rgba(24, 22, 20, 0.56)" }),
    h("text", {
      x: cx,
      y: H * 0.86 + 44,
      fill: "#fff7e3",
      "font-family": "Nunito, sans-serif",
      "font-size": 30,
      "font-weight": 800,
      "text-anchor": "middle",
      text: title || "Anime ASMR Template",
    }),
    h("text", {
      x: cx,
      y: H * 0.86 + 82,
      fill: "#d9cdb4",
      "font-family": "Nunito, sans-serif",
      "font-size": 22,
      "font-weight": 700,
      "text-anchor": "middle",
      text: "Taruh klip di assets/clips/ lalu jalankan pnpm clips",
    }),
  )

  const svg = h("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "art asmr-placeholder" }, defs, cam)
  el.prepend(svg)

  // Gentle camera push-in + stream shimmer + ember glow.
  tl.fromTo(cam, { scale: 1.0, svgOrigin: `${cx} ${H * 0.55}` }, { scale: 1.045, duration, ease: "none" }, start)
  rippleEls.forEach((line, i) => {
    const dir = i % 2 === 0 ? 1 : -1
    tl.to(line, { x: dir * (28 + (i % 4) * 10), opacity: 0.52, duration: duration * 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }, start)
  })
  tl.to(ember, { opacity: 0.68, scale: 1.06, svgOrigin: `${cx} ${skilletY + 110}`, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: Math.max(1, Math.floor(duration / 0.9)) }, start)

  return { svg, cam }
}

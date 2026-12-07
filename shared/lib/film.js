import { createStage } from "./stage.js"
import { addSubtitles } from "./subtitles.js"

/**
 * Builds a video and returns its film timeline. Register it in main.js as
 * `window.__timelines["<id>"] = tl`: HyperFrames lint looks for that line there.
 *
 * Scenes, wipes and cues are authored in story seconds. `knots` ([story, film]
 * pairs from timing.js) map story time to film time; without them the film
 * plays the story at 1x. Story time is tweened inside the registered film
 * timeline, so however the renderer seeks the film, the story follows. Do not
 * drive the story from a render wrapper instead: the renderer bypasses it and
 * every frame freezes.
 *
 * scenes: [module, start, duration]; module exports `id` and `build({ tl, el, at, cue })`
 * returning `{ scene, camera, update(localTime) }` (scene optional for DOM-only).
 * `at(s)` is s seconds into the scene; `cue(n)` is where subtitle line n starts,
 * so animation keyed to a line follows its voice when the timing changes.
 * wipes: [cut time, color] panels that sweep across cuts.
 * cues: [start, end, text] subtitle lines.
 */
export async function mountFilm({ scenes, wipes = [], cues = [], total, film = total, knots = [[0, 0], [total, film]], before }) {
  fitToWindow()
  await Promise.all(["700 20px Nunito", "800 20px Nunito", "900 20px Nunito"].map((f) => document.fonts.load(f)))
  if (before) await before()

  const story = gsap.timeline({ paused: true })
  const stage = createStage(document.getElementById("gl"))
  const cue = (n) => {
    if (!cues[n - 1]) throw new Error(`cue(${n}): baris ${n} tidak ada di cues.js`)
    return cues[n - 1][0]
  }

  for (const [mod, start, duration] of scenes) {
    const el = document.getElementById(`s-${mod.id}`)
    if (!el) throw new Error(`<section id="s-${mod.id}"> tidak ada di index.html`)
    const def = mod.build({ tl: story, el, at: (s) => start + s, cue })
    stage.add({ ...def, el, start, duration })
  }
  addWipes(story, wipes)
  addSubtitles(story, document.getElementById("subs"), cues)
  story.to({ f: 0 }, { f: 1, duration: total, ease: "none" }, 0)

  const tl = gsap.timeline({ paused: true })
  // Driver tween fixes the film length.
  tl.to({ f: 0 }, { f: 1, duration: film, ease: "none" }, 0)
  for (let i = 1; i < knots.length; i++) {
    const [s0, f0] = knots[i - 1]
    const [s1, f1] = knots[i]
    tl.fromTo(story, { time: s0 }, { time: s1, duration: f1 - f0, ease: "none", immediateRender: false }, f0)
  }

  // Repaint WebGL on every film render: plays and seeks alike (seeks
  // suppress onUpdate, so a callback alone would miss scrubbing).
  const render = tl.render.bind(tl)
  tl.render = (...args) => {
    const out = render(...args)
    stage.renderAt(story.time())
    return out
  }

  // tl.seek already paints via the render wrapper above. Only force a
  // second pass when the film time did not move (same-frame refresh).
  window.addEventListener("hf-seek", (e) => {
    const t = e?.detail?.time
    if (typeof t === "number" && Math.abs(tl.time() - t) > 1e-6) tl.seek(t)
    else stage.renderAt(story.time(), true)
  })

  stage.renderAt(0, true)
  if (new URLSearchParams(location.search).has("autoplay")) tl.play(0)
  return tl
}

function addWipes(tl, wipes) {
  const root = document.getElementById("wipes")
  for (const [cut, color] of wipes) {
    const wrap = document.createElement("div")
    wrap.className = "wipe"
    const panel = document.createElement("div")
    panel.style.background = color
    wrap.appendChild(panel)
    root.appendChild(wrap)
    gsap.set(panel, { xPercent: -101 })
    tl.to(panel, { xPercent: 0, duration: 0.3, ease: "power3.in" }, cut - 0.3)
    tl.to(panel, { xPercent: 101, duration: 0.4, ease: "power3.out" }, cut)
  }
}

// Opened directly (not inside the player iframe): scale the stage to the window.
function fitToWindow() {
  if (window.parent !== window) return
  const root = document.getElementById("stage")
  const fit = () => {
    const k = Math.min(innerWidth / (Number(root.dataset.width) || 1920), innerHeight / (Number(root.dataset.height) || 1080))
    root.style.transformOrigin = "0 0"
    root.style.transform = k < 1 ? `scale(${k})` : ""
  }
  fit()
  window.addEventListener("resize", fit)
}

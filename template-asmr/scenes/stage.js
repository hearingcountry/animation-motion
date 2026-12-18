import { asmrOverlay, cozyPlaceholder, hasMediaClips, kenBurns } from "../_shared/lib/asmr.js"
import { SCENE_TIMES, TOTAL } from "../cues.js"

export const id = "stage"

export function build({ tl, el, at }) {
  const hasClips = hasMediaClips()

  // Before real clips exist in assets/clips/, render a cozy riverside Ghibli placeholder.
  if (!hasClips) {
    cozyPlaceholder(el, tl, TOTAL, { title: "__TITLE__", start: at(0), seed: 7 })
  } else {
    // Apply gentle Ken Burns camera drift to any still keyframes (`<img class="clip shot">`).
    const stills = document.querySelectorAll("#stage img.clip.shot")
    stills.forEach((img, i) => {
      const start = Number(img.dataset.start ?? SCENE_TIMES[i]?.[0] ?? 0)
      const dur = Number(img.dataset.duration ?? SCENE_TIMES[i]?.[1] ?? 3)
      kenBurns(tl, img, start, dur, {
        fromScale: i % 2 === 0 ? 1.0 : 1.06,
        toScale: i % 2 === 0 ? 1.06 : 1.0,
      })
    })
  }

  // Subtle cohesive Ghibli atmosphere across every hard-cut shot: warm sunlight, vignette, film grain.
  asmrOverlay(el, tl, TOTAL, {
    start: at(0),
    grain: 0.05,
    vignette: 0.24,
    warmth: hasClips ? 0.1 : 0.16,
    motes: hasClips ? 8 : 14,
    steam: !hasClips,
    seed: 42,
  })

  return {}
}

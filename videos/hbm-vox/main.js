import { mountFilm } from "./_shared/lib/film.js"
import { loadVoxFonts } from "./_shared/lib/vox.js"
import { CUES, TOTAL } from "./cues.js"
import { loadLogos } from "./lib/logos.js"
import * as aiCity from "./scenes/ai-city.js"
import * as hook from "./scenes/hook.js"
import { FILM, KNOTS } from "./timing.js"

// Same story as ../hbm (same cues, timing and voice), drawn as a Vox-style collage.
// Scenes first (legacy): [module, start, duration] in story seconds, timed by pnpm voice.
const SCENES = [
  [hook, 0, 6],
  [aiCity, 6, 9],
]

const WIPES = [
  [6, "#141414"],
  [15, "#ffd400"],
]

const before = async () => {
  await loadLogos()
  await loadVoxFonts()
}
const tl = await mountFilm({ scenes: SCENES, wipes: WIPES, cues: CUES, total: TOTAL, film: FILM, knots: KNOTS, before })
window.__timelines = window.__timelines || {}
window.__timelines["hbm-vox"] = tl
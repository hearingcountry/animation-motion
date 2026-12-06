import { mountFilm } from "./_shared/lib/film.js"
import { CUES, TOTAL } from "./cues.js"
import { loadLogos } from "./lib/logos.js"
import * as aiCity from "./scenes/ai-city.js"
import * as hook from "./scenes/hook.js"
import { FILM, KNOTS } from "./timing.js"

// Same story as ../hbm (same cues, timing and voice), drawn as flat SVG (Kurzgesagt style).
// Scenes first (legacy): [module, start, duration] in story seconds, timed by pnpm voice.
const SCENES = [
  [hook, 0, 6],
  [aiCity, 6, 9],
]

const WIPES = [
  [6, "#7a45ff"],
  [15, "#ffd23f"],
]

const tl = await mountFilm({ scenes: SCENES, wipes: WIPES, cues: CUES, total: TOTAL, film: FILM, knots: KNOTS, before: loadLogos })
window.__timelines = window.__timelines || {}
window.__timelines["hbm-flat"] = tl

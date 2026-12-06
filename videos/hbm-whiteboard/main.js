import { mountFilm } from "./_shared/lib/film.js"
import { loadHandFont } from "./_shared/lib/board.js"
import { CUES, TOTAL } from "./cues.js"
import * as aiCity from "./scenes/ai-city.js"
import * as hook from "./scenes/hook.js"
import { FILM, KNOTS } from "./timing.js"

// Same story as ../hbm (same cues, timing and voice), drawn as a whiteboard.
// Scenes first (legacy): [module, start, duration] in story seconds, timed by pnpm voice.
const SCENES = [
  [hook, 0, 6],
  [aiCity, 6, 9],
]

const WIPES = [
  [6, "#2f6fe0"],
  [15, "#f6d36b"],
]

const tl = await mountFilm({ scenes: SCENES, wipes: WIPES, cues: CUES, total: TOTAL, film: FILM, knots: KNOTS, before: loadHandFont })
window.__timelines = window.__timelines || {}
window.__timelines["hbm-whiteboard"] = tl
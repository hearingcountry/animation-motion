import { mountFilm } from "./_shared/lib/film.js"
import { CUES, TOTAL } from "./cues.js"
import { loadLogos } from "./lib/logo.js"
import * as aiCity from "./scenes/ai-city.js"
import * as cantBuild from "./scenes/cant-build.js"
import * as fewMakers from "./scenes/few-makers.js"
import * as happyEnd from "./scenes/happy-end.js"
import * as hook from "./scenes/hook.js"
import * as leftovers from "./scenes/leftovers.js"
import * as payoff from "./scenes/payoff.js"
import * as queue from "./scenes/queue.js"
import * as shopEmpty from "./scenes/shop-empty.js"
import * as studyDesk from "./scenes/study-desk.js"
import { FILM, KNOTS } from "./timing.js"

// [module, start, duration] in story seconds.
const SCENES = [
  [hook, 0, 6],
  [aiCity, 6, 9],
  [studyDesk, 15, 9],
  [fewMakers, 24, 8],
  [cantBuild, 32, 9],
  [queue, 41, 12],
  [leftovers, 53, 4],
  [shopEmpty, 57, 6],
  [payoff, 63, 7],
  [happyEnd, 70, 10],
]

// Color panel that sweeps across each cut: [cut time, color].
const WIPES = [
  [6, "#7a45ff"],
  [15, "#ffd23f"],
  [24, "#1d9bf0"],
  [32, "#ff6b3d"],
  [41, "#20c46b"],
  [57, "#e3161b"],
  [63, "#ffd23f"],
  [70, "#20c46b"],
]

const tl = await mountFilm({ scenes: SCENES, wipes: WIPES, cues: CUES, total: TOTAL, film: FILM, knots: KNOTS, before: loadLogos })
window.__timelines = window.__timelines || {}
window.__timelines["hbm"] = tl

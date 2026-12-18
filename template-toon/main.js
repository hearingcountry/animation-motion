import { mountFilm } from "./_shared/lib/film.js"
import { CUES, SCENE_TIMES, TOTAL } from "./cues.js"
import * as intro from "./scenes/intro.js"
import { FILM, KNOTS } from "./timing.js"

// One scene module per take (or per shot for silent cozy videos); times come from `pnpm cues`.
const SCENES = [intro].map((mod, i) => [mod, ...SCENE_TIMES[i]])

// Warm earthy wipe panels between scenes (set to [] for hard-cut cozy ASMR).
const COLORS = ["#2f6f68", "#e87838", "#4d7c4f", "#f0b43c"]
const WIPES = SCENE_TIMES.slice(1).map(([start], i) => [start, COLORS[i % COLORS.length]])

const tl = await mountFilm({ scenes: SCENES, wipes: WIPES, cues: CUES, total: TOTAL, film: FILM, knots: KNOTS })
window.__timelines = window.__timelines || {}
window.__timelines["__ID__"] = tl

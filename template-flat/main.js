import { mountFilm } from "./_shared/lib/film.js"
import { CUES, SCENE_TIMES, TOTAL } from "./cues.js"
import * as intro from "./scenes/intro.js"
import { FILM, KNOTS } from "./timing.js"

// One scene module per take, in order; times come from `pnpm cues`.
const SCENES = [intro].map((mod, i) => [mod, ...SCENE_TIMES[i]])

// Color panel that sweeps across each cut.
const COLORS = ["#7a45ff", "#ffd23f", "#1d9bf0", "#ff6b3d", "#20c46b"]
const WIPES = SCENE_TIMES.slice(1).map(([start], i) => [start, COLORS[i % COLORS.length]])

const tl = await mountFilm({ scenes: SCENES, wipes: WIPES, cues: CUES, total: TOTAL, film: FILM, knots: KNOTS })
window.__timelines = window.__timelines || {}
window.__timelines["__ID__"] = tl

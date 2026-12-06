import { mountFilm } from "./_shared/lib/film.js"
import * as comments from "./scenes/comments.js"
import * as globe from "./scenes/globe.js"
import * as hook from "./scenes/hook.js"
import * as months from "./scenes/months.js"
import * as owlCloseup from "./scenes/owl-closeup.js"
import * as ultraGuide from "./scenes/ultra-guide.js"
import * as videoCall from "./scenes/video-call.js"

const TOTAL = 54

// [module, start, duration]
const SCENES = [
  [hook, 0, 7],
  [globe, 7, 9],
  [videoCall, 16, 7],
  [months, 23, 9],
  [owlCloseup, 32, 6],
  [ultraGuide, 38, 8],
  [comments, 46, 8],
]

// Color panel that sweeps across each cut: [cut time, color].
const WIPES = [
  [7, "#a6e22e"],
  [16, "#ffb547"],
  [23, "#1d3a0b"],
  [32, "#58cc02"],
  [38, "#f3eee6"],
  [46, "#7a45ff"],
]

const CUES = [
  [0.4, 3.4, "Pengen belajar bahasa baru,"],
  [3.5, 6.8, "tapi merasa nggak punya waktu?"],
  [7.6, 11.3, "Satu dunia penuh bahasa."],
  [11.5, 15.7, "Dan kamu bisa ngobrol di semuanya."],
  [16.4, 19.6, "Ngobrol sama siapa aja,"],
  [19.8, 22.8, "pakai bahasa mereka."],
  [23.5, 27.2, "Sedikit demi sedikit, tiap hari."],
  [27.8, 31.7, "Dan tanpa sadar..."],
  [32.6, 35.0, "Cuma lima menit sehari."],
  [35.3, 37.8, "Udah, itu aja."],
  [46.4, 53.7, "Komen ULTRA untuk mendapatkan panduannya."],
]

const tl = await mountFilm({ scenes: SCENES, wipes: WIPES, cues: CUES, total: TOTAL })
window.__timelines = window.__timelines || {}
window.__timelines["duolingo"] = tl

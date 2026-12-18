/**
 * Reads a video's timing data (cues.js, timing.js, main.js) in Node and maps
 * story seconds to film seconds, so QA tools can point at the right frames.
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

export const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..")

// Videos live in videos/ here; a consumer repo points AM_VIDEOS at its own folder
// (e.g. ../my-app/public/videos) to run these scripts on its videos.
export const videosRoot = process.env.AM_VIDEOS ? resolve(process.env.AM_VIDEOS) : join(repo, "videos")

export function videoDir(video) {
  const dir = join(videosRoot, video)
  if (!existsSync(join(dir, "index.html"))) throw new Error(`${dir}\\index.html tidak ditemukan`)
  return dir
}

/** Composition size from index.html (data-width / data-height on #stage). */
export function videoSize(dir) {
  const html = readFileSync(join(dir, "index.html"), "utf8")
  const num = (name, fallback) => Number(html.match(new RegExp(`data-${name}="(\\d+)"`))?.[1] ?? fallback)
  return { width: num("width", 1920), height: num("height", 1080) }
}

export async function loadFilm(video) {
  const dir = videoDir(video)
  const cuesMod = await import(pathToFileURL(join(dir, "cues.js")).href)
  const timing = existsSync(join(dir, "timing.js")) ? await import(pathToFileURL(join(dir, "timing.js")).href) : {}
  const total = cuesMod.TOTAL
  const film = timing.FILM ?? total
  const knots = timing.KNOTS ?? [
    [0, 0],
    [total, film],
  ]
  const toFilm = (s) => {
    for (let i = 1; i < knots.length; i++) {
      const [s0, f0] = knots[i - 1]
      const [s1, f1] = knots[i]
      if (s <= s1 || i === knots.length - 1) return f0 + ((s - s0) / (s1 - s0 || 1)) * (f1 - f0)
    }
    return s
  }
  const cues = (cuesMod.CUES ?? []).map(([start, end, text], i) => ({ n: i + 1, start: toFilm(start), end: toFilm(end), text }))
  const sceneTimes = (cuesMod.SCENE_TIMES ?? []).map(([start, duration], i) => ({ n: i + 1, start: toFilm(start), end: toFilm(start + duration) }))
  const cuts = readCuts(dir, cuesMod).map(toFilm)
  return { dir, film, cues, sceneTimes, cuts, toFilm }
}

// Wipe/cut times in story seconds: SCENE_TIMES starts (voice-first & hard-cut clip videos) or the WIPES literal in main.js.
function readCuts(dir, cuesMod) {
  const main = readFileSync(join(dir, "main.js"), "utf8")
  if (/\bSCENE_TIMES\b/.test(main) && cuesMod.SCENE_TIMES?.length > 1) return cuesMod.SCENE_TIMES.slice(1).map(([start]) => start)
  const block = main.match(/const WIPES\s*=\s*\[([\s\S]*?)\n\]/)
  if (!block) return []
  return [...block[1].matchAll(/\[\s*([\d.]+)\s*,/g)].map((m) => Number(m[1]))
}

// Newest .mp4 under videos/<video>/renders (full or test render).
export function latestRender(dir) {
  const root = join(dir, "renders")
  if (!existsSync(root)) return null
  const files = []
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (e.name.endsWith(".mp4")) files.push(p)
    }
  }
  walk(root)
  files.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
  return files[0] ?? null
}

// Runs the local hyperframes CLI through node (no shell, works without pnpm).
export function hyperframes(args, opts = {}) {
  const cli = join(repo, "node_modules", "hyperframes", "bin", "hyperframes.mjs")
  return spawnSync(process.execPath, [cli, ...args], { cwd: repo, ...opts })
}

export function option(args, name) {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : undefined
}

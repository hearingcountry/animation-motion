#!/usr/bin/env node
/**
 * Clip-first timing for silent/ASMR videos (`--style asmr`): lays out the video
 * and still clips in `videos/<video>/assets/clips/` end to end, adds optional
 * continuous background ambience from `assets/audio/ambient.*`, and rewrites
 * index.html (`<!-- clips:start -->` .. `<!-- clips:end -->` + data-duration),
 * cues.js (`TOTAL`, `SCENE_TIMES`), and timing.js (1x).
 *
 * Optional per-clip trim/volume overrides live in `videos/<video>/clips.json`:
 *   { "shot-01.mp4": { "trimStart": 0.2, "duration": 2.8, "volume": 1, "fadeIn": 0.06, "fadeOut": 0.06 } }
 *
 * Usage: pnpm clips <video>
 */
import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { extname, join } from "node:path"
import { pathToFileURL } from "node:url"

import { round, writeTiming } from "./lib/dubbing.mjs"
import { videoDir } from "./lib/film-time.mjs"

const VIDEO_EXT = new Set([".mp4", ".mov", ".webm", ".mkv"])
const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp"])
const AUDIO_EXT = new Set([".mp3", ".wav", ".m4a", ".ogg"])

const video = process.argv[2]
if (!video) throw new Error("Pakai: pnpm clips <folder-video>, contoh: pnpm clips udang-bakar")
const root = videoDir(video)

const clipsDir = join(root, "assets", "clips")
if (!existsSync(clipsDir)) throw new Error(`${clipsDir} belum ada; taruh klip video/gambar di sana`)

const overridesPath = join(root, "clips.json")
const overrides = existsSync(overridesPath) ? JSON.parse(readFileSync(overridesPath, "utf8")) : {}

function probeMedia(file) {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "stream=codec_type:format=duration", "-of", "json", file],
    { encoding: "utf8" },
  )
  const data = JSON.parse(out)
  const duration = Number(data.format?.duration ?? 0)
  const hasAudio = (data.streams ?? []).some((s) => s.codec_type === "audio")
  return { duration, hasAudio }
}

const files = readdirSync(clipsDir)
  .filter((f) => !f.startsWith(".") && (VIDEO_EXT.has(extname(f).toLowerCase()) || IMAGE_EXT.has(extname(f).toLowerCase())))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

if (!files.length) {
  throw new Error(`Belum ada file klip (.mp4/.webm/.png/.jpg) di ${clipsDir}`)
}

const shots = []
let cursor = 0
for (let i = 0; i < files.length; i++) {
  const name = files[i]
  const ext = extname(name).toLowerCase()
  const isVideo = VIDEO_EXT.has(ext)
  const cfg = overrides[name] ?? {}
  const media = isVideo ? probeMedia(join(clipsDir, name)) : { duration: cfg.duration ?? 3, hasAudio: false }
  const trimStart = Number(cfg.trimStart ?? 0)
  const maxDur = Math.max(0.2, media.duration - trimStart)
  const duration = round(Math.min(Number(cfg.duration ?? maxDur), isVideo ? maxDur : Number(cfg.duration ?? 3)))
  const start = round(cursor)
  shots.push({
    index: i + 1,
    name,
    isVideo,
    start,
    duration,
    trimStart: round(trimStart),
    hasAudio: isVideo && media.hasAudio && cfg.muted !== true,
    volume: cfg.volume ?? 1,
    fadeIn: cfg.fadeIn ?? 0.06,
    fadeOut: cfg.fadeOut ?? 0.06,
  })
  cursor = round(cursor + duration)
}

const TOTAL = round(cursor)

// Optional continuous ambient audio bed (assets/audio/ambient.*) tiled across TOTAL.
const audioDir = join(root, "assets", "audio")
const ambientTags = []
let ambientFile = null
if (existsSync(audioDir)) {
  const candidate = readdirSync(audioDir)
    .filter((f) => !f.startsWith(".") && AUDIO_EXT.has(extname(f).toLowerCase()))
    .sort()
    .find((f) => /^ambient\./i.test(f))
  if (candidate) {
    ambientFile = candidate
    const cfg = overrides[candidate] ?? {}
    const ambLen = probeMedia(join(audioDir, candidate)).duration
    const vol = cfg.volume ?? 0.28
    if (ambLen > 0.2) {
      let t = 0
      let idx = 1
      while (t < TOTAL - 0.05) {
        const dur = round(Math.min(ambLen, TOTAL - t))
        const fadeIn = idx === 1 ? (cfg.fadeIn ?? 0.6) : 0.15
        const fadeOut = t + dur >= TOTAL - 0.05 ? (cfg.fadeOut ?? 1.2) : 0.15
        ambientTags.push(
          `      <audio id="ambient-${idx}" class="clip" src="./assets/audio/${candidate}" data-start="${t.toFixed(3)}" data-duration="${dur.toFixed(3)}" data-volume="${vol}" data-fade-in="${fadeIn}" data-fade-out="${fadeOut}" data-track-index="10"></audio>`,
        )
        t = round(t + dur)
        idx++
      }
    }
  }
}

const shotTags = shots.map((s) => {
  const trim = s.trimStart > 0 ? ` data-media-start="${s.trimStart.toFixed(3)}"` : ""
  if (s.isVideo) {
    const audioAttrs = s.hasAudio
      ? ` playsinline data-has-audio="true" data-volume="${s.volume}" data-fade-in="${s.fadeIn}" data-fade-out="${s.fadeOut}"`
      : " muted playsinline"
    return `      <video id="shot-${s.index}" class="clip shot" src="./assets/clips/${s.name}" data-start="${s.start.toFixed(3)}" data-duration="${s.duration.toFixed(3)}"${trim}${audioAttrs} data-track-index="1"></video>`
  }
  return `      <img id="shot-${s.index}" class="clip shot" src="./assets/clips/${s.name}" alt="" data-start="${s.start.toFixed(3)}" data-duration="${s.duration.toFixed(3)}" data-track-index="1" />`
})

const htmlPath = join(root, "index.html")
let html = readFileSync(htmlPath, "utf8")
const re = /(<!-- clips:start[^>]*-->)[\s\S]*?(\s*<!-- clips:end -->)/
if (!re.test(html)) throw new Error("Penanda <!-- clips:start --> tidak ditemukan di index.html")
const eol = html.includes("\r\n") ? "\r\n" : "\n"
const allTags = [...shotTags, ...ambientTags]
html = html.replace(re, (_, a, b) => `${a}${allTags.length ? eol + allTags.join(eol) : ""}${b}`)
html = html.replace(/(id="stage"[\s\S]*?data-duration=")[^"]*(")/, `$1${TOTAL}$2`)
writeFileSync(htmlPath, html)

// Preserve any optional subtitle lines in cues.js, rewrite TOTAL and SCENE_TIMES.
let existingCues = []
const cuesPath = join(root, "cues.js")
if (existsSync(cuesPath)) {
  const mod = await import(`${pathToFileURL(cuesPath).href}?t=${Date.now()}`)
  if (Array.isArray(mod.CUES)) existingCues = mod.CUES
}
const q = (s) => JSON.stringify(s)
writeFileSync(
  cuesPath,
  `// Shot timing (plain data only: no DOM, no imports).
// Rewritten by \`pnpm clips ${video}\` from assets/clips/ (CUES stays empty for pure ASMR).

// Film length in seconds.
export const TOTAL = ${TOTAL}

// Optional captions ([start, end, line]); empty by default for language-free ASMR.
export const CUES = [
${existingCues.map(([a, b, text]) => `  [${a}, ${b}, ${q(text)}],`).join("\n")}
]

// [start, duration] of each shot (used by pnpm qa for planned hard cuts and pnpm sheet).
export const SCENE_TIMES = [
${shots.map((s) => `  [${s.start}, ${s.duration}], // ${s.name}`).join("\n")}
]
`,
)

writeTiming(root, `pnpm clips ${video}`, TOTAL, [
  [0, 0],
  [TOTAL, TOTAL],
])

for (const s of shots) {
  const tag = s.isVideo ? (s.hasAudio ? "video+sfx" : "video    ") : "still    "
  console.log(`shot ${String(s.index).padEnd(3)} ${s.name.padEnd(20)} ${tag}  ${s.start.toFixed(2).padStart(6)}s - ${(s.start + s.duration).toFixed(2).padStart(6)}s (${s.duration.toFixed(2)}s)`)
}
if (ambientFile) console.log(`ambient  ${ambientFile} (${ambientTags.length} segmen sepanjang ${TOTAL}s)`)
console.log(`\nFilm ${TOTAL}s, ${shots.length} shot. index.html, cues.js, timing.js diperbarui.`)

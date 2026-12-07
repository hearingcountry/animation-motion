#!/usr/bin/env node
/**
 * Scenes first: stretches an already-built video to its recorded takes.
 * Usage: pnpm voice <video>
 *
 * Each line's stretch of story is played at the speed that fits its voice plus a
 * breath, clamped to [MIN_SPEED, MAX_SPEED]. Inside a multi-line take, pauses in
 * the audio locate each line so the subtitle and animation land on its voice.
 * Writes timing.js, dubbing/<video>.srt, the <audio> clips and data-duration.
 * For a new video, record first and use `pnpm cues` instead (docs/panduan.md).
 */
import { loadVideo, readTakes, report, round, writeAudio, writeSrt, writeTiming } from "./lib/dubbing.mjs"

const v = await loadVideo(process.argv[2], "Pakai: pnpm voice <folder-video>, contoh: pnpm voice demo")
const { CUES, TOTAL } = v

// Breath after each line, in film seconds.
const PAD = 0.7
// Never faster than the original animation, never slower than this.
const MAX_SPEED = 1
const MIN_SPEED = 0.6
// Lines without a recording yet.
const DEFAULT_SPEED = 0.68
const LEAD_SPEED = 0.8

const { byFirst, problems } = readTakes(v)

// Groups of consecutive lines: one per take, one per line still unrecorded.
const groups = []
for (let i = 1; i <= CUES.length; ) {
  const clip = byFirst.get(i)
  const last = clip ? clip.last : i
  groups.push({ first: i, last, clip })
  i = last + 1
}

const storyStart = (line) => (line <= CUES.length ? CUES[line - 1][0] : TOTAL)
const knots = [[0, 0]]
const rows = []
let f = round(storyStart(1) / LEAD_SPEED)
knots.push([storyStart(1), f])
for (const g of groups) {
  if (g.clip) g.clip.start = f
  // Line onsets from the file start; leading silence plays as part of the first line.
  const at = g.clip ? [0, ...g.clip.starts.slice(1)] : []
  for (let line = g.first; line <= g.last; line++) {
    const span = storyStart(line + 1) - storyStart(line)
    const start = f
    let len = span / DEFAULT_SPEED
    if (g.clip) {
      const j = line - g.first
      if (line < g.last) {
        // Inside a take the next line's voice is fixed, so the video follows it exactly.
        len = at[j + 1] - at[j]
        const speed = span / len
        if (speed > MAX_SPEED * 1.25 || speed < MIN_SPEED * 0.8) {
          problems.push(`${g.clip.name}: baris ${line} butuh kecepatan ${speed.toFixed(2)}x agar pas dengan suaranya`)
        }
      } else {
        const tail = g.clip.len - at[j]
        len = Math.min(span / MIN_SPEED, Math.max(span / MAX_SPEED, tail + PAD))
        if (tail > len) {
          problems.push(`${g.clip.name}: baris ${line} lebih panjang ${(tail - len).toFixed(2)}s dari bagian videonya walau sudah paling lambat`)
        }
      }
    }
    f = round(f + len)
    knots.push([storyStart(line + 1), f])
    rows.push({ line, clip: g.clip, start, speed: span / len })
  }
}
const FILM = f

function filmAt(s) {
  for (let i = 1; i < knots.length; i++) {
    const [s0, f0] = knots[i - 1]
    const [s1, f1] = knots[i]
    if (s <= s1) return f0 + ((f1 - f0) * (s - s0)) / (s1 - s0)
  }
  return FILM
}

const clips = [...byFirst.values()].sort((a, b) => a.first - b.first)
writeTiming(v.root, `pnpm voice ${v.video}`, FILM, knots)
writeSrt(v.root, v.video, CUES.map(([a, b, text]) => [filmAt(a), filmAt(b), text]))
writeAudio(v.root, clips, FILM)

for (const r of rows) {
  const what = r.clip ? r.clip.name : "(belum ada rekaman)"
  console.log(`baris ${String(r.line).padEnd(3)} ${what.padEnd(20)} mulai ${r.start.toFixed(2).padStart(6)}s  kecepatan ${r.speed.toFixed(2)}x`)
}
console.log(`\nFilm ${FILM}s, ${clips.length} klip suara. timing.js, dubbing/${v.video}.srt, index.html diperbarui.`)
report(problems)

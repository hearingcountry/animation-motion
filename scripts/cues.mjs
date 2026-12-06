#!/usr/bin/env node
/**
 * Voice first: lays the recorded takes end to end and writes the timing the
 * scenes are built on. Usage: pnpm cues <video>
 *
 * Needs one take per scene covering every line in cues.js (the text there is
 * the script; its times get overwritten). Takes play in line order with a
 * SCENE_GAP between them. Rewrites cues.js (TOTAL, CUES, SCENE_TIMES in film
 * seconds), a 1x timing.js, dubbing/<video>.srt, the <audio> clips and
 * data-duration. Scenes then use SCENE_TIMES[i] and `cue(n)`, so re-recording a
 * take and running this again moves the animation with the voice.
 */
import { writeFileSync } from "node:fs"
import { join } from "node:path"

import { loadVideo, readTakes, report, round, writeAudio, writeSrt, writeTiming } from "./lib/dubbing.mjs"

const v = await loadVideo(process.argv[2], "Pakai: pnpm cues <folder-video>, contoh: pnpm cues harga-gpu")
const { CUES } = v

// Silence before the first take, between takes (scene cut + wipe), after the last.
const LEAD = 0.5
const SCENE_GAP = 1.2
const TAIL = 1.5
// Subtitle stays this long after its voice ends.
const HOLD = 0.5

const { byFirst, problems } = readTakes(v)

const takes = []
const missing = []
for (let i = 1; i <= CUES.length; ) {
  const take = byFirst.get(i)
  if (!take) {
    missing.push(i)
    i++
    continue
  }
  takes.push(take)
  i = take.last + 1
}
if (missing.length) {
  report(problems)
  throw new Error(
    `Baris ${missing.join(", ")} belum ada rekamannya. Mode suara dulu butuh semua baris terekam; pakai \`pnpm voice ${v.video}\` kalau adegan dibangun lebih dulu.`,
  )
}

const cues = []
let f = LEAD
for (const t of takes) {
  t.start = round(f)
  for (let j = 0; j <= t.last - t.first; j++) {
    cues.push({ start: round(f + t.starts[j]), voiceEnd: round(f + t.ends[j]), text: CUES[t.first - 1 + j][2] })
  }
  f += t.len + SCENE_GAP
}
const TOTAL = round(f - SCENE_GAP + TAIL)
for (let i = 0; i < cues.length; i++) {
  const next = i + 1 < cues.length ? cues[i + 1].start - 0.1 : TOTAL
  cues[i].end = round(Math.min(cues[i].voiceEnd + HOLD, next))
}

// One scene per take; cuts sit in the middle of the gap between takes.
const cuts = [0, ...takes.slice(1).map((t) => round(t.start - SCENE_GAP / 2)), TOTAL]
const sceneTimes = takes.map((_, i) => [cuts[i], round(cuts[i + 1] - cuts[i])])

const q = (s) => JSON.stringify(s)
writeFileSync(
  join(v.root, "cues.js"),
  `// Script lines and film timing. Plain data only: no DOM, no imports.
// Edit the text freely; the times are rewritten by \`pnpm cues ${v.video}\` from dubbing/voice.

// Film length in seconds.
export const TOTAL = ${TOTAL}

// [start, end, line]. Line N is vo-NN in dubbing/voice.
export const CUES = [
${cues.map((c) => `  [${c.start}, ${c.end}, ${q(c.text)}],`).join("\n")}
]

// [start, duration] of each scene, one per take: ${takes.map((t) => t.name).join(", ")}.
export const SCENE_TIMES = [
${sceneTimes.map(([s, d], i) => `  [${s}, ${d}], // ${takes[i].name}`).join("\n")}
]
`,
)
writeTiming(v.root, `pnpm cues ${v.video}`, TOTAL, [
  [0, 0],
  [TOTAL, TOTAL],
])
writeSrt(v.root, v.video, cues.map((c) => [c.start, c.end, c.text]))
writeAudio(v.root, takes, TOTAL)

takes.forEach((t, i) => {
  const lines = t.first === t.last ? `baris ${t.first}` : `baris ${t.first}-${t.last}`
  console.log(`adegan ${String(i + 1).padEnd(3)} ${t.name.padEnd(16)} ${lines.padEnd(12)} ${sceneTimes[i][0].toFixed(2).padStart(6)}s - ${(sceneTimes[i][0] + sceneTimes[i][1]).toFixed(2).padStart(6)}s`)
})
console.log(`\nFilm ${TOTAL}s, ${takes.length} take. cues.js, timing.js, dubbing/${v.video}.srt, index.html diperbarui.`)
report(problems)

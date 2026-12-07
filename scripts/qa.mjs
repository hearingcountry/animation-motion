#!/usr/bin/env node
/**
 * Checks a rendered video without any AI: specs, loudness, long silences and
 * every frame for black / white / frozen spans and unplanned pops (a frame
 * that jumps much more than its neighbours). Wipes and scene cuts are planned
 * and skipped. Times are film seconds.
 *
 * Usage: pnpm qa <video> [file.mp4] [--start=<film s>]
 *   file.mp4 defaults to the newest render under videos/<video>/renders.
 *   --start is read from test render names (<video>_<start>-<end>s.mp4) when omitted.
 * Exit code 1 when a FAIL is found; WARN lines are for a human look.
 */
import { spawnSync } from "node:child_process"
import { basename } from "node:path"
import { latestRender, loadFilm, option, videoSize } from "./lib/film-time.mjs"

const W = 160
const H = 90
const args = process.argv.slice(2)
const [video, fileArg] = args.filter((a) => !a.startsWith("--"))
if (!video) throw new Error("Pakai: pnpm qa <video> [file.mp4] [--start=detik]")
const { dir, film, cuts } = await loadFilm(video)
const want = videoSize(dir)
const file = fileArg ?? latestRender(dir)
if (!file) throw new Error(`Belum ada render di videos/${video}/renders; kirim path mp4-nya`)
const named = basename(file).match(/_([\d.]+)-([\d.]+|end)s\.mp4$/)
const offset = Number(option(args, "start") ?? named?.[1] ?? 0)

const fails = []
const warns = []
const run = (cmd, a, opts = {}) => spawnSync(cmd, a, { encoding: "utf8", maxBuffer: 1 << 30, ...opts })
const sec = (t) => `${t.toFixed(2)}s`
const spans = (frames, fps) => {
  const out = []
  for (const f of frames) {
    const last = out[out.length - 1]
    if (last && f === last[1] + 1) last[1] = f
    else out.push([f, f])
  }
  return out.map(([a, b]) => (a === b ? sec(offset + a / fps) : `${sec(offset + a / fps)}-${sec(offset + (b + 1) / fps)}`))
}

// Specs
const probe = JSON.parse(run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration", "-of", "json", file]).stdout)
const v = probe.streams.find((s) => s.codec_type === "video")
const audio = probe.streams.find((s) => s.codec_type === "audio")
const [num, den] = v.r_frame_rate.split("/").map(Number)
const fps = num / den
const duration = Number(probe.format.duration)
console.log(`File     ${file}`)
console.log(`Specs    ${v.width}x${v.height} ${fps.toFixed(2)} fps ${duration.toFixed(3)} s, audio ${audio ? `${audio.codec_name} ${audio.sample_rate} Hz ${audio.channels}ch` : "tidak ada"}`)
if (v.width !== want.width || v.height !== want.height) warns.push(`ukuran ${v.width}x${v.height}, bukan ${want.width}x${want.height}`)
if (!audio) fails.push("tidak ada audio")
if (!named && !option(args, "start") && Math.abs(duration - film) > 0.2) warns.push(`durasi ${duration.toFixed(2)}s, film ${film.toFixed(2)}s`)

// Loudness and silences
if (audio) {
  const e = run("ffmpeg", ["-hide_banner", "-i", file, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
  const summary = e.slice(e.lastIndexOf("Summary:"))
  const I = Number(summary.match(/I:\s+(-?[\d.]+) LUFS/)?.[1])
  const peak = Number(summary.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1])
  console.log(`Loudness ${I} LUFS, true peak ${peak} dBFS (YouTube: sekitar -14 LUFS, peak di bawah -1)`)
  if (I < -20 || I > -10) warns.push(`loudness ${I} LUFS jauh dari -14`)
  if (peak > -1) warns.push(`true peak ${peak} dBFS (clipping di platform)`)
  const s = run("ffmpeg", ["-hide_banner", "-i", file, "-map", "0:a:0", "-af", "silencedetect=n=-45dB:d=2", "-f", "null", "-"]).stderr
  const starts = [...s.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]))
  const ends = [...s.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]))
  const gaps = starts.map((a, i) => [a, ends[i] ?? duration]).filter(([a, b]) => a > 0.5 && b < duration - 0.5)
  if (gaps.length) warns.push(`sunyi >2s di ${gaps.map(([a, b]) => `${sec(offset + a)}-${sec(offset + b)}`).join(", ")}`)
}

// Frames
const raw = run("ffmpeg", ["-v", "error", "-i", file, "-vf", `scale=${W}:${H}:flags=area,format=gray`, "-f", "rawvideo", "-"], { encoding: "buffer" }).stdout
const size = W * H
const n = Math.floor(raw.length / size)
const mean = new Float64Array(n)
const diff = new Float64Array(Math.max(0, n - 1))
for (let i = 0; i < n; i++) {
  let sum = 0
  let d = 0
  for (let p = i * size; p < (i + 1) * size; p++) {
    sum += raw[p]
    if (i > 0) d += Math.abs(raw[p] - raw[p - size])
  }
  mean[i] = sum / size / 255
  if (i > 0) diff[i - 1] = d / size
}

// Planned jumps: a wipe sweeps in 0.3 s before its cut and out 0.4 s after.
const planned = (f) => cuts.some((c) => {
  const t = offset + f / fps
  return t > c - 0.4 && t < c + 0.5
})
// White is a flash only when it is much brighter than the second around it (paper styles are white by design).
const black = []
const white = []
for (let i = 0; i < n; i++) {
  if (mean[i] < 0.03) black.push(i)
  const around = [...mean.slice(Math.max(0, i - 15), i + 16)].sort((a, b) => a - b)
  if (mean[i] > 0.93 && mean[i] - around[Math.floor(around.length / 2)] > 0.15 && !planned(i)) white.push(i)
}
const pops = []
for (let i = 0; i < diff.length; i++) {
  const win = [...diff.slice(Math.max(0, i - 8), i + 9)].sort((a, b) => a - b)
  const med = win[Math.floor(win.length / 2)]
  if (diff[i] > 3 * med + 4 && !planned(i + 1)) pops.push(i + 1)
}
const frozen = []
let held = 0
for (let i = 0; i <= diff.length; i++) {
  if (i < diff.length && diff[i] < 0.02) held++
  else {
    if (held >= 1.5 * fps) frozen.push(`${sec(offset + (i - held) / fps)}-${sec(offset + (i + 1) / fps)}`)
    held = 0
  }
}
const moving = diff.filter((d) => d >= 0.3).length
console.log(`Frames   ${n}, bergerak (diff >= 0.3) ${Math.round((100 * moving) / Math.max(1, diff.length))}%, wipe/cut dilewati di ${cuts.map(sec).join(", ") || "-"}`)
if (black.length) fails.push(`frame hitam di ${spans(black, fps).join(", ")}`)
if (white.length) fails.push(`frame putih tak terencana di ${spans(white, fps).join(", ")}`)
if (pops.length) fails.push(`lompatan gambar (pop) di ${spans(pops, fps).join(", ")}`)
if (frozen.length) warns.push(`gambar diam >=1,5s di ${frozen.join(", ")}`)

console.log("")
for (const f of fails) console.log(`FAIL  ${f}`)
for (const w of warns) console.log(`WARN  ${w}`)
console.log(fails.length ? `\n${fails.length} FAIL, ${warns.length} WARN` : `\nLolos (${warns.length} WARN)`)
process.exit(fails.length ? 1 : 0)

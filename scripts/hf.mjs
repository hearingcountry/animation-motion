#!/usr/bin/env node
/**
 * Syncs shared/ into a video, then runs a HyperFrames command on it.
 * Usage: node scripts/hf.mjs <preview|lint|check|render|snapshot> <video> [hyperframes options]
 *
 * Extra: `--fast` (render) turns off WebGL shadow maps via
 * `--variables '{"fast":true}'` for faster draft capture. Preview: open with `?fast=1`.
 *
 * render without -o writes renders/<video>_<date>.mp4 (full film) or
 * renders/test/<video>_<start>-<end>s.mp4 (with --start/--end) inside the video.
 */
import { spawnSync } from "node:child_process"
import { join, relative } from "node:path"
import { hyperframes, repo, videoDir } from "./lib/film-time.mjs"

const [command, video, ...rest] = process.argv.slice(2)
if (!command || !video) throw new Error("Pakai: pnpm <preview|lint|check|render|snapshot> <video> [opsi]")
if (rest.includes("--fast") && command !== "render") {
  throw new Error("--fast hanya untuk render (untuk preview buka URL dengan ?fast=1)")
}
const dir = videoDir(video)

const sync = spawnSync(process.execPath, [join(repo, "scripts", "sync-shared.mjs"), video], { stdio: "inherit" })
if (sync.status !== 0) process.exit(sync.status ?? 1)

const args = [command, relative(repo, dir), ...(command === "render" ? withFast(rest) : rest)]
if (command === "render" && !args.some((a) => a === "-o" || a.startsWith("--output") || a.startsWith("-o="))) {
  const opt = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1]
  const start = opt("start")
  const end = opt("end")
  const now = new Date()
  const p2 = (n) => String(n).padStart(2, "0")
  const stamp = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}_${p2(now.getHours())}-${p2(now.getMinutes())}-${p2(now.getSeconds())}`
  const out = start || end ? join("renders", "test", `${video}_${start ?? 0}-${end ?? "end"}s.mp4`) : join("renders", `${video}_${stamp}.mp4`)
  args.push("-o", relative(repo, join(dir, out)))
}

const r = hyperframes(args, { stdio: "inherit" })
process.exit(r.status ?? 1)

/** Strip `--fast` and merge `fast:true` into `--variables` for HyperFrames. */
function withFast(argv) {
  if (!argv.includes("--fast")) return argv
  const out = []
  let variables = { fast: true }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === "--fast") continue
    if (a === "--variables" || a.startsWith("--variables=")) {
      const raw = a.startsWith("--variables=") ? a.slice("--variables=".length) : argv[++i]
      try {
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) variables = { ...parsed, fast: true }
      } catch {
        throw new Error(`--variables harus JSON object, dapat: ${raw}`)
      }
      continue
    }
    out.push(a)
  }
  out.push("--variables", JSON.stringify(variables))
  return out
}

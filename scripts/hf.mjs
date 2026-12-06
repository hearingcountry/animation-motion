#!/usr/bin/env node
/**
 * Syncs shared/ into a video, then runs a HyperFrames command on it.
 * Usage: node scripts/hf.mjs <preview|lint|check|render|snapshot> <video> [hyperframes options]
 *
 * render without -o writes renders/<video>_<date>.mp4 (full film) or
 * renders/test/<video>_<start>-<end>s.mp4 (with --start/--end) inside the video.
 */
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const repo = join(dirname(fileURLToPath(import.meta.url)), "..")
const [command, video, ...rest] = process.argv.slice(2)
if (!command || !video) throw new Error("Pakai: pnpm <preview|lint|check|render> <video> [opsi]")
const dir = join(repo, "videos", video)
if (!existsSync(join(dir, "index.html"))) throw new Error(`videos/${video}/index.html tidak ditemukan`)

const sync = spawnSync(process.execPath, [join(repo, "scripts", "sync-shared.mjs"), video], { stdio: "inherit" })
if (sync.status !== 0) process.exit(sync.status ?? 1)

const args = [command, relative(repo, dir), ...rest]
if (command === "render" && !rest.some((a) => a === "-o" || a.startsWith("--output") || a.startsWith("-o="))) {
  const opt = (name) => rest.find((a) => a.startsWith(`--${name}=`))?.split("=")[1]
  const start = opt("start")
  const end = opt("end")
  const now = new Date()
  const p2 = (n) => String(n).padStart(2, "0")
  const stamp = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}_${p2(now.getHours())}-${p2(now.getMinutes())}-${p2(now.getSeconds())}`
  const out = start || end ? join("renders", "test", `${video}_${start ?? 0}-${end ?? "end"}s.mp4`) : join("renders", `${video}_${stamp}.mp4`)
  args.push("-o", relative(repo, join(dir, out)))
}

const r = spawnSync("hyperframes", args, { cwd: repo, stdio: "inherit", shell: process.platform === "win32" })
process.exit(r.status ?? 1)

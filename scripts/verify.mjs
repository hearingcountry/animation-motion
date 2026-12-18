#!/usr/bin/env node
/**
 * Whole-repo check, run by CI and before a commit:
 *  1. syntax of every tracked .js/.mjs (vendor excluded)
 *  2. no renders (mp4/mov/webm/mkv), no file over 5 MB, no personal drive paths
 *  3. hyperframes lint on every video
 *  4. every template scaffolds with pnpm new and lints clean (scaffold removed after)
 * Usage: pnpm verify
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { hyperframes, repo } from "./lib/film-time.mjs"

const problems = []
const step = (name) => console.log(`\n== ${name}`)
const cleanEnv = { ...process.env }
delete cleanEnv.AM_VIDEOS
const node = (args) => spawnSync(process.execPath, args, { cwd: repo, env: cleanEnv, encoding: "utf8" })
const tracked = spawnSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: repo, encoding: "utf8" })
  .stdout.split("\n")
  .filter((f) => f && existsSync(join(repo, f)))

step("Sintaks script")
const code = tracked.filter((f) => /\.(m?js)$/.test(f) && !/(^|\/)vendor\//.test(f))
for (const f of code) {
  const r = node(["--check", f])
  if (r.status !== 0) problems.push(`sintaks ${f}: ${r.stderr.trim().split("\n").slice(0, 4).join(" | ")}`)
}
console.log(`${code.length} file dicek`)

step("Render, file besar, path pribadi")
for (const f of tracked) {
  if (/\.(mp4|mov|webm|mkv)$/i.test(f)) problems.push(`render ikut masuk repo: ${f}`)
  if (statSync(join(repo, f)).size > 5 * 1024 * 1024) problems.push(`file >5 MB: ${f}`)
  if (/\.(m?js|html|css|json|md)$/.test(f) && !/(^|\/)vendor\//.test(f)) {
    const hit = readFileSync(join(repo, f), "utf8").match(/\b[A-Za-z]:[\\/]+(Users|Dev)[\\/]/)
    if (hit) problems.push(`path pribadi "${hit[0]}" di ${f}`)
  }
}
console.log(`${tracked.length} file dicek`)

// storyboard.js is optional; when present every scene needs an id and panels whose lines exist.
const checkStoryboard = async (video) => {
  const dir = join(repo, "videos", video)
  if (!existsSync(join(dir, "storyboard.js"))) return
  try {
    const { STORYBOARD } = await import(`${pathToFileURL(join(dir, "storyboard.js")).href}?t=${Date.now()}`)
    const { CUES } = await import(`${pathToFileURL(join(dir, "cues.js")).href}?t=${Date.now()}`)
    for (const s of STORYBOARD) {
      if (!s.id || !s.panels?.length) problems.push(`storyboard ${video}: adegan tanpa id atau panel`)
      for (const p of s.panels ?? []) {
        if (p.line && !CUES[p.line - 1]) problems.push(`storyboard ${video} (${s.id}): baris ${p.line} tidak ada di cues.js`)
        if (p.draw && typeof p.draw !== "function") problems.push(`storyboard ${video} (${s.id}): draw harus fungsi`)
      }
    }
  } catch (e) {
    problems.push(`storyboard ${video}: ${e.message}`)
  }
}

const lint = async (video) => {
  await checkStoryboard(video)
  const sync = node([join("scripts", "sync-shared.mjs"), video])
  if (sync.status !== 0) return problems.push(`sync ${video}: ${sync.stderr.trim()}`)
  const r = hyperframes(["lint", join("videos", video)], { encoding: "utf8" })
  const out = `${r.stdout}${r.stderr}`
  const summary = out.match(/(\d+) errors?, (\d+) warnings?/)
  console.log(`${video}: ${summary ? summary[0] : `exit ${r.status}`}`)
  if (r.status !== 0 || (summary && summary[1] !== "0")) problems.push(`lint ${video}:\n${out.trim()}`)
}

step("Lint video")
const videosDir = join(repo, "videos")
const videos = existsSync(videosDir)
  ? readdirSync(videosDir, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(videosDir, e.name, "index.html")))
  : []
if (!videos.length) console.log("0 video (boilerplate)")
for (const v of videos) await lint(v.name)

step("Template")
for (const style of ["3d", "flat", "whiteboard", "vox", "asmr", "toon"]) {
  const video = `zz-verify-${style}`
  const dir = join(repo, "videos", video)
  rmSync(dir, { recursive: true, force: true })
  try {
    const r = node([join("scripts", "new.mjs"), video, "Cek template", "--style", style])
    if (r.status !== 0) problems.push(`pnpm new --style ${style}: ${r.stderr.trim()}`)
    else await lint(video)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

console.log("")
for (const p of problems) console.log(`FAIL  ${p}`)
console.log(problems.length ? `\n${problems.length} masalah` : "Semua bersih")
process.exit(problems.length ? 1 : 0)

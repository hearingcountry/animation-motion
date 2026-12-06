#!/usr/bin/env node
/**
 * Copies shared/ into videos/<video>/_shared/ for every video (or the one named).
 *
 * The HyperFrames renderer only serves the composition folder, so each video
 * needs its own copy. Edit shared/, never _shared/ (gitignored, overwritten).
 * Usage: node scripts/sync-shared.mjs [video]
 */
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const repo = join(dirname(fileURLToPath(import.meta.url)), "..")
const shared = join(repo, "shared")
const videosDir = join(repo, "videos")

const only = process.argv[2]
const videos = only ? [only] : readdirSync(videosDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)

for (const video of videos) {
  const dir = join(videosDir, video)
  if (!existsSync(join(dir, "index.html"))) throw new Error(`videos/${video}/index.html tidak ditemukan`)
  const target = join(dir, "_shared")
  rmSync(target, { recursive: true, force: true })
  cpSync(shared, target, { recursive: true })
}
console.log(`shared/ disalin ke ${videos.map((v) => `videos/${v}/_shared`).join(", ")}`)

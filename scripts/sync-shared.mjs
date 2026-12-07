#!/usr/bin/env node
/**
 * Copies shared/ into videos/<video>/_shared/ for every video (or the one named).
 *
 * The HyperFrames renderer only serves the composition folder, so each video
 * needs its own copy. Edit shared/, never _shared/ (gitignored, overwritten).
 * With AM_VIDEOS set, a video name is required (other repos' folders are not all ours).
 * Usage: node scripts/sync-shared.mjs [video]
 */
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs"
import { join } from "node:path"
import { repo, videosRoot } from "./lib/film-time.mjs"

const shared = join(repo, "shared")

const only = process.argv[2]
if (!only && process.env.AM_VIDEOS) throw new Error("AM_VIDEOS aktif: sebutkan nama videonya")
if (!only && !existsSync(videosRoot)) {
  console.log("Belum ada folder videos/; lewati sync.")
  process.exit(0)
}
const videos = only ? [only] : readdirSync(videosRoot, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
if (!videos.length) {
  console.log("Belum ada video di videos/; lewati sync.")
  process.exit(0)
}

for (const video of videos) {
  const dir = join(videosRoot, video)
  if (!existsSync(join(dir, "index.html"))) throw new Error(`${dir}\\index.html tidak ditemukan`)
  const target = join(dir, "_shared")
  rmSync(target, { recursive: true, force: true })
  cpSync(shared, target, { recursive: true })
}
console.log(`shared/ disalin ke ${videos.map((v) => join(videosRoot, v, "_shared")).join(", ")}`)

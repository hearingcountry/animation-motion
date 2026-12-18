#!/usr/bin/env node
/**
 * Beat sheet: one still per subtitle line (at the middle of the line), straight
 * from the composition, no render needed. Plus a phone sheet (every still at
 * 320 px wide) to check what still reads on a phone.
 *
 * Usage: pnpm sheet <video> [--from=<film s>] [--to=<film s>] [--out=<dir>]
 * Output (default): <temp>/animation-motion/<video>/sheet/
 *   contact-sheet.jpg  stills labelled with their time (subtitles are in frame)
 *   phone.jpg          the same stills at phone width
 *   beats.md           line number, time and text per still
 *
 * Sound-off test: look at the sheet muted. For every line the picture must show
 * what the line says at that moment (not before), the subject must be whole and
 * in frame, and nothing may cover it or the subtitle.
 */
import { spawnSync } from "node:child_process"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"
import { hyperframes, loadFilm, option, repo } from "./lib/film-time.mjs"

const [video, ...rest] = process.argv.slice(2)
if (!video) throw new Error("Pakai: pnpm sheet <video> [--from=detik] [--to=detik] [--out=folder]")
const { dir, film, cues, sceneTimes } = await loadFilm(video)
const from = Number(option(rest, "from") ?? 0)
const to = Number(option(rest, "to") ?? film)
const out = option(rest, "out") ?? join(tmpdir(), "animation-motion", video, "sheet")

const source = cues.length ? cues : sceneTimes.map((s) => ({ n: s.n, start: s.start, end: s.end, text: `Shot ${s.n}` }))
const beats = source.map((c) => ({ ...c, at: Math.round(((c.start + c.end) / 2) * 1000) / 1000 })).filter((b) => b.at >= from && b.at <= to)
if (!beats.length) throw new Error(`Tidak ada baris subtitle atau shot di antara ${from}s dan ${to}s`)

const sync = spawnSync(process.execPath, [join(repo, "scripts", "sync-shared.mjs"), video], { stdio: "inherit" })
if (sync.status !== 0) process.exit(sync.status ?? 1)

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
const snap = hyperframes(["snapshot", relative(repo, dir), "--at", beats.map((b) => b.at).join(","), "--no-end", "-o", out, "--json"], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "inherit"],
})
if (snap.status !== 0) process.exit(snap.status ?? 1)
const result = JSON.parse(snap.stdout.slice(snap.stdout.indexOf("{")))
const frames = result.frames.map((f) => f.path)

const cols = Math.min(6, frames.length)
const inputs = frames.flatMap((f) => ["-i", f])
const chain = frames.map((_, i) => `[${i}:v]scale=320:-2[s${i}]`).join(";")
const concat = `${frames.map((_, i) => `[s${i}]`).join("")}concat=n=${frames.length}:v=1:a=0,tile=${cols}x${Math.ceil(frames.length / cols)}:padding=4:color=black`
const phone = join(out, "phone.jpg")
const ff = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", `${chain};${concat}`, "-frames:v", "1", phone], { stdio: "inherit" })
if (ff.status !== 0) console.warn("phone.jpg gagal dibuat (ffmpeg)")

const lines = [`# Beat sheet ${video}`, "", "| # | Film (s) | Line |", "|---|---|---|", ...beats.map((b) => `| ${b.n} | ${b.at} | ${b.text} |`), ""]
writeFileSync(join(out, "beats.md"), lines.join("\n"))

console.log(`\n${beats.length} baris -> ${out}`)
for (const s of [...result.contactSheets, phone, join(out, "beats.md")]) console.log(`  ${s}`)

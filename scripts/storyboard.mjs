#!/usr/bin/env node
/**
 * Storyboard sheets from videos/<video>/storyboard.js: one PNG per scene
 * (pencil thumbnails + voice line, shot, camera, action), before any scene is built.
 *
 * Usage: pnpm storyboard <video> [--out=<dir>]
 * Output (default): <temp>/animation-motion/<video>/storyboard/
 *   frame-NN-*.png  one sheet per scene (3 panels per sheet)
 *   contact-sheet.jpg
 *
 * The sheets are built as a throwaway HyperFrames composition in the temp folder
 * (one sheet per second) and captured with hyperframes snapshot.
 */
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { hyperframes, loadFilm, option, repo, videoSize } from "./lib/film-time.mjs"

const [video, ...rest] = process.argv.slice(2)
if (!video) throw new Error("Pakai: pnpm storyboard <video> [--out=folder]")
const { dir, cues } = await loadFilm(video)
const file = join(dir, "storyboard.js")
if (!existsSync(file)) throw new Error(`${file} belum ada (contoh ada di template)`)
const size = videoSize(dir)

const base = join(tmpdir(), "animation-motion", video)
const site = join(base, "storyboard-site")
const out = option(rest, "out") ?? join(base, "storyboard")
rmSync(site, { recursive: true, force: true })
mkdirSync(site, { recursive: true })
cpSync(join(repo, "shared"), join(site, "_shared"), { recursive: true })
cpSync(file, join(site, "storyboard.js"))

// Count sheets in Node (3 panels per sheet) to size the composition; draw functions are not called
// here, which is why storyboard.js takes the sketch helpers as an argument instead of importing them.
const { STORYBOARD } = await import(`${pathToFileURL(join(site, "storyboard.js")).href}?t=${Date.now()}`).catch((e) => {
  throw new Error(`storyboard.js tidak bisa dibaca: ${e.message}`)
})
const sheets = STORYBOARD.reduce((n, s) => n + Math.ceil(s.panels.length / 3), 0)
const lines = cues.map((c) => ({ n: c.n, start: c.start, end: c.end, text: c.text }))

const fonts = [
  ["Caveat", 700, "caveat-latin-700-normal"],
  ["Nunito", 700, "nunito-latin-700-normal"],
  ["Nunito", 800, "nunito-latin-800-normal"],
  ["Nunito", 900, "nunito-latin-900-normal"],
]
writeFileSync(
  join(site, "index.html"),
  `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>Storyboard ${video}</title>
    <script src="./_shared/vendor/gsap.min.js"></script>
    <style>
${fonts.map(([family, weight, f]) => `      @font-face { font-family: "${family}"; font-weight: ${weight}; font-display: block; src: url("./_shared/vendor/fonts/${f}.woff2") format("woff2"); }`).join("\n")}
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #fbfaf7; }
      #stage { position: relative; width: 1920px; height: 1080px; overflow: hidden; }
    </style>
  </head>
  <body>
    <div id="stage" data-composition-id="storyboard" data-start="0" data-duration="${sheets}" data-width="1920" data-height="1080"></div>
    <script type="module">
      import { STORYBOARD } from "./storyboard.js"
      import { STORYBOARD_CSS, renderSheets } from "./_shared/lib/storyboard.js"
      const style = document.createElement("style")
      style.textContent = STORYBOARD_CSS
      document.head.append(style)
      await Promise.all(${JSON.stringify(fonts.map(([family, weight]) => `${weight} 40px ${family}`))}.map((f) => document.fonts.load(f)))
      const sheets = renderSheets(document.getElementById("stage"), STORYBOARD, ${JSON.stringify(lines)}, ${JSON.stringify(size)})
      const tl = gsap.timeline({ paused: true })
      tl.to({ f: 0 }, { f: 1, duration: sheets.length, ease: "none" }, 0)
      sheets.forEach((s, i) => {
        tl.set(s, { visibility: "visible" }, i)
        tl.set(s, { visibility: "hidden" }, i + 1)
      })
      window.addEventListener("hf-seek", (e) => {
        if (typeof e?.detail?.time === "number") tl.seek(e.detail.time)
      })
      tl.seek(0)
      window.__timelines = window.__timelines || {}
      window.__timelines["storyboard"] = tl
    </script>
  </body>
</html>
`,
)

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
const at = Array.from({ length: sheets }, (_, i) => i + 0.5).join(",")
const snap = hyperframes(["snapshot", site, "--at", at, "--no-end", "-o", out, "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] })
if (snap.status !== 0) process.exit(snap.status ?? 1)
const result = JSON.parse(snap.stdout.slice(snap.stdout.indexOf("{")))
console.log(`\n${sheets} lembar storyboard -> ${out}`)
for (const f of [...result.frames.map((x) => x.path), ...result.contactSheets]) console.log(`  ${f}`)

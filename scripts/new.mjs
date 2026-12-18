#!/usr/bin/env node
/**
 * Scaffolds videos/<video> from template/ (3D clay), template-flat/ (flat SVG),
 * template-whiteboard/, template-vox/, template-asmr/ (9:16 anime ASMR), or
 * template-toon/ (3D cel-shaded toon).
 * Usage: pnpm new <video> "<Judul video>" [--style 3d|flat|whiteboard|vox|asmr|toon] [--size 1080x1920]
 *
 * --size sets the composition size (default 1080x1920 for asmr, 1920x1080 for others).
 * Custom sizes (e.g. 1080x1920 portrait) are supported by 3d, toon, and asmr.
 */
import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { repo, videosRoot } from "./lib/film-time.mjs"

const args = process.argv.slice(2)
const take = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args.splice(i, 2)[1] : fallback
}
const style = take("style", "3d")
const TEMPLATES = {
  "3d": "template",
  flat: "template-flat",
  whiteboard: "template-whiteboard",
  vox: "template-vox",
  asmr: "template-asmr",
  toon: "template-toon",
}
if (!TEMPLATES[style]) throw new Error(`--style harus ${Object.keys(TEMPLATES).join(", ")}, bukan "${style}"`)
const defaultSize = style === "asmr" ? "1080x1920" : "1920x1080"
const size = take("size", defaultSize)
const [video, title = video] = args
if (!video || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(video)) {
  throw new Error('Pakai: pnpm new <video> "<Judul>" [--style 3d|flat|whiteboard|vox|asmr|toon] [--size 1080x1920], nama folder huruf kecil-dan-strip, contoh: pnpm new harga-gpu "Kenapa GPU mahal"')
}
const [width, height] = size.split("x").map(Number)
if (!width || !height) throw new Error(`--size harus LEBARxTINGGI, contoh 1080x1920, bukan "${size}"`)
const FLEX_SIZE = new Set(["3d", "toon", "asmr"])
if (!FLEX_SIZE.has(style) && size !== "1920x1080") throw new Error("--size selain 1920x1080 baru didukung --style 3d, toon, atau asmr")
const dir = join(videosRoot, video)
if (existsSync(dir)) throw new Error(`${dir} sudah ada`)

cpSync(join(repo, TEMPLATES[style]), dir, { recursive: true })
if (style === "asmr") {
  mkdirSync(join(dir, "assets", "clips"), { recursive: true })
  mkdirSync(join(dir, "assets", "audio"), { recursive: true })
} else {
  mkdirSync(join(dir, "dubbing", "voice"), { recursive: true })
}

const fill = (path) => {
  for (const name of readdirSync(path)) {
    const p = join(path, name)
    if (statSync(p).isDirectory()) fill(p)
    else if (/\.(html|js|css|md)$/.test(name)) {
      let text = readFileSync(p, "utf8").replaceAll("__ID__", video).replaceAll("__TITLE__", title)
      if (name === "index.html") {
        text = text
          .replace(/content="width=\d+, height=\d+"/, `content="width=${width}, height=${height}"`)
          .replace(/data-width="\d+"/, `data-width="${width}"`)
          .replace(/data-height="\d+"/, `data-height="${height}"`)
          .replace(/(<canvas id="gl"\s+)width="\d+" height="\d+"/, `$1width="${width}" height="${height}"`)
      }
      if (name === "style.css" && path === dir && size !== defaultSize) {
        if (/--w:\s*\d+px;/.test(text)) {
          text = text.replace(/--w:\s*\d+px;/, `--w: ${width}px;`).replace(/--h:\s*\d+px;/, `--h: ${height}px;`)
          if (height <= width) text = text.replace(/\s*--sub-bottom:\s*380px;\s*--sub-size:\s*60px;/, "")
        } else {
          text = text.replace(
            '@import url("./_shared/base.css");',
            `@import url("./_shared/base.css");\n\n:root {\n  --w: ${width}px;\n  --h: ${height}px;${height > width ? "\n  /* Shorts/Reels: keep subtitles above the app's caption and button area. */\n  --sub-bottom: 380px;\n  --sub-size: 60px;" : ""}\n}`,
          )
        }
      }
      writeFileSync(p, text)
    }
  }
}
fill(dir)

const r = spawnSync(process.execPath, [join(repo, "scripts", "sync-shared.mjs"), video], { stdio: "inherit" })
if (r.status !== 0) process.exit(r.status ?? 1)
const next =
  style === "asmr"
    ? `tulis prompts/shots.md & storyboard.js, taruh klip di assets/clips/, lalu pnpm clips ${video}`
    : `tulis naskah, storyboard.js lalu pnpm storyboard ${video}`
console.log(`\n${dir} siap (${width}x${height}). Lanjut: ${next}`)

#!/usr/bin/env node
/**
 * Scaffolds videos/<video> from template/ (3D clay) or template-flat/ (flat SVG) template-whiteboard/ or template-vox/.
 * Usage: pnpm new <video> "<Judul video>" [--style 3d|flat|whiteboard|vox]
 */
import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const repo = join(dirname(fileURLToPath(import.meta.url)), "..")
const args = process.argv.slice(2)
const flag = args.indexOf("--style")
const style = flag >= 0 ? args.splice(flag, 2)[1] : "3d"
const [video, title = video] = args
if (!video || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(video)) {
  throw new Error('Pakai: pnpm new <video> "<Judul>" [--style 3d|flat|whiteboard|vox], nama folder huruf kecil-dan-strip, contoh: pnpm new harga-gpu "Kenapa GPU mahal"')
}
const TEMPLATES = { "3d": "template", flat: "template-flat", whiteboard: "template-whiteboard", vox: "template-vox" }
if (!TEMPLATES[style]) throw new Error(`--style harus ${Object.keys(TEMPLATES).join(", ")}, bukan "${style}"`)
const dir = join(repo, "videos", video)
if (existsSync(dir)) throw new Error(`videos/${video} sudah ada`)

cpSync(join(repo, TEMPLATES[style]), dir, { recursive: true })
mkdirSync(join(dir, "dubbing", "voice"), { recursive: true })

const fill = (path) => {
  for (const name of readdirSync(path)) {
    const p = join(path, name)
    if (statSync(p).isDirectory()) fill(p)
    else if (/\.(html|js|css|md)$/.test(name)) {
      writeFileSync(p, readFileSync(p, "utf8").replaceAll("__ID__", video).replaceAll("__TITLE__", title))
    }
  }
}
fill(dir)

const r = spawnSync(process.execPath, [join(repo, "scripts", "sync-shared.mjs"), video], { stdio: "inherit" })
if (r.status !== 0) process.exit(r.status ?? 1)
console.log(`\nvideos/${video} siap. Lanjut: tulis naskah di dubbing/naskah-elevenlabs.md, rekam, lalu pnpm cues ${video}`)

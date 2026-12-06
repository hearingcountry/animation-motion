import { canvasTexture, roundRect } from "../_shared/lib/util.js"

/**
 * Company logos for signboards. Icon paths are simple-icons SVGs (CC0,
 * 24x24 viewBox) in ../assets/logos; brands without one use a wordmark.
 */
const BRANDS = {
  openai: { name: "OpenAI", color: "#111111", icon: "openai.svg" },
  anthropic: { name: "Anthropic", color: "#191919", icon: "anthropic.svg" },
  google: { name: "Google", color: "#4285F4", icon: "google.svg" },
  samsung: { name: "Samsung", color: "#1428A0", icon: "samsung.svg", iconOnly: true },
  skhynix: { name: "SK hynix", color: "#EA002C" },
  micron: { name: "Micron", color: "#0067B1" },
}

const paths = new Map()

/** Load every icon path once; call before building scenes that use logos. */
export async function loadLogos() {
  const base = new URL("../assets/logos/", import.meta.url)
  await Promise.all(
    Object.entries(BRANDS)
      .filter(([, b]) => b.icon)
      .map(async ([key, b]) => {
        const svg = await (await fetch(new URL(b.icon, base))).text()
        const d = [...svg.matchAll(/\sd="([^"]+)"/g)].map((m) => m[1]).join(" ")
        paths.set(key, new Path2D(d))
      }),
  )
}

/** Draw a brand mark centred in a box of height `h` at (cx, cy). */
export function drawLogo(g, key, cx, cy, h, color) {
  const b = BRANDS[key]
  const fill = color ?? b.color
  const path = paths.get(key)
  g.save()
  if (path && b.iconOnly) {
    // Samsung's mark is a wide wordmark inside the 24-unit box.
    const k = (h * 3.2) / 24
    g.translate(cx - 12 * k, cy - 12 * k)
    g.scale(k, k)
    g.fillStyle = fill
    g.fill(path)
  } else if (path) {
    g.font = `900 ${h * 0.62}px Nunito, sans-serif`
    const tw = g.measureText(b.name).width
    const gap = h * 0.28
    const x0 = cx - (h + gap + tw) / 2
    g.translate(x0, cy - h / 2)
    g.scale(h / 24, h / 24)
    g.fillStyle = fill
    g.fill(path)
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = fill
    g.textBaseline = "middle"
    g.fillText(b.name, x0 + h + gap, cy + h * 0.04)
  } else {
    g.font = `900 ${h * 0.78}px Nunito, sans-serif`
    g.fillStyle = fill
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillText(b.name, cx, cy + h * 0.04)
  }
  g.restore()
}

/** Signboard texture: white rounded panel with the brand mark. */
export function logoTexture(key, { w = 1024, h = 320, bg = "#ffffff" } = {}) {
  return canvasTexture(w, h, (g) => {
    roundRect(g, 0, 0, w, h, h * 0.18)
    g.fillStyle = bg
    g.fill()
    drawLogo(g, key, w / 2, h / 2, h * 0.42)
  })
}

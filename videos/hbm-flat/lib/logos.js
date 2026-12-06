import { g, h, text } from "../_shared/lib/svg.js"

/**
 * Company marks for signboards. Icon paths are simple-icons SVGs (CC0, 24x24
 * viewBox) in ../assets/logos; brands without one use a wordmark.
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
        paths.set(key, [...svg.matchAll(/\sd="([^"]+)"/g)].map((m) => m[1]).join(" "))
      }),
  )
}

/** Brand mark centred on (0, 0), `size` px tall. */
export function logoMark(key, size, color) {
  const b = BRANDS[key]
  const fill = color ?? b.color
  const d = paths.get(key)
  if (d && b.iconOnly) {
    const k = (size * 3.2) / 24
    return g({ transform: `translate(${-12 * k},${-12 * k}) scale(${k})` }, h("path", { d, fill }))
  }
  const fs = size * (d ? 0.62 : 0.8)
  const tw = b.name.length * fs * 0.55
  if (!d) return text(0, size * 0.04, b.name, { size: fs, fill })
  const gap = size * 0.28
  const x0 = -(size + gap + tw) / 2
  return g(
    {},
    g({ transform: `translate(${x0},${-size / 2}) scale(${size / 24})` }, h("path", { d, fill })),
    text(x0 + size + gap, size * 0.04, b.name, { size: fs, fill, anchor: "start" }),
  )
}

/** Width of `logoMark(key, size)`. */
export function markWidth(key, size) {
  const b = BRANDS[key]
  const d = paths.get(key)
  if (d && b.iconOnly) return size * 3.2
  const fs = size * (d ? 0.62 : 0.8)
  const tw = b.name.length * fs * 0.55
  return d ? size + size * 0.28 + tw : tw
}

/** White rounded sign with a brand mark, centred on (0, 0). `mark` is the mark height as a share of the sign. */
export function logoSign(key, w, hh, { mark = 0.46 } = {}) {
  return g(
    {},
    h("rect", { x: -w / 2, y: -hh / 2 + 8, width: w, height: hh, rx: hh * 0.24, fill: "#0b0620", opacity: 0.25 }),
    h("rect", { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: hh * 0.24, fill: "#ffffff" }),
    logoMark(key, hh * mark),
  )
}

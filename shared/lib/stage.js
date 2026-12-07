import * as THREE from "three"

import { fastCapture, H, W } from "./util.js"

/**
 * One shared WebGL canvas for every scene. Each scene owns a THREE.Scene,
 * a camera, a DOM section, and `update(localTime)`; `renderAt(t)` picks the
 * active scene so the picture is a pure function of the timeline time.
 */
export function createStage(canvas) {
  const fast = fastCapture()
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    preserveDrawingBuffer: true,
  })
  renderer.setPixelRatio(1)
  renderer.setSize(W, H, false)
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping
  // BasicShadowMap is cheap under SwiftShader; `?fast=1` / --fast skips maps entirely.
  renderer.shadowMap.enabled = !fast
  renderer.shadowMap.type = THREE.BasicShadowMap

  const defs = []
  let last = NaN

  function end() {
    const d = defs[defs.length - 1]
    return d ? d.start + d.duration : 0
  }

  function renderAt(time, force = false) {
    if (!force && time === last) return
    last = time
    const t = Math.min(Math.max(time, 0), end() - 1e-4)
    let drew = false
    for (const d of defs) {
      const on = t >= d.start && t < d.start + d.duration
      d.el.style.visibility = on ? "visible" : "hidden"
      if (!on) continue
      d.update?.(t - d.start)
      if (d.scene) {
        renderer.render(d.scene, d.camera)
        drew = true
      }
    }
    if (!drew) renderer.clear()
  }

  return {
    renderer,
    add: (def) => defs.push(def),
    end,
    renderAt,
  }
}

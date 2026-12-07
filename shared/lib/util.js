import * as THREE from "three"

// Composition size from #stage data-width/height (1080x1920 for portrait videos).
const stageEl = globalThis.document?.getElementById("stage")
export const W = Number(stageEl?.dataset.width) || 1920
export const H = Number(stageEl?.dataset.height) || 1080

/**
 * Fast capture/preview: skip WebGL shadow maps (~40% faster under SwiftShader).
 * On: `?fast=1` in the URL, or HyperFrames `--variables '{"fast":true}'` / `pnpm render … --fast`.
 * Final renders keep shadows (default off).
 */
export function fastCapture() {
  if (typeof location !== "undefined") {
    const q = new URLSearchParams(location.search).get("fast")
    if (q === "" || q === "1" || q === "true") return true
  }
  try {
    const v = globalThis.__hyperframes?.getVariables?.()?.fast
    if (v === true || v === 1 || v === "1" || v === "true") return true
  } catch {
    /* runtime may not inject __hyperframes outside HyperFrames */
  }
  return false
}

/** Deterministic PRNG (mulberry32); never use Math.random in a composition. */
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a, b, k) => a + (b - a) * k
export const seg = (t, a, b) => clamp((t - a) / (b - a))
export const smooth = (k) => k * k * (3 - 2 * k)
export const outBack = (k, s = 1.70158) => {
  const x = k - 1
  return 1 + (s + 1) * x * x * x + s * x * x
}

export function mat(color, roughness = 0.55, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra })
}

export function shadowed(mesh) {
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

/**
 * Scene + camera with the shared soft "clay" lighting. `ground` adds a
 * shadow-only floor at y=0 so objects sit on the CSS background.
 */
export function makeScene({ fov = 35, pos = [0, 2, 10], target = [0, 1, 0], ground = 0.18, light = [4, 8, 6] } = {}) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200)
  camera.position.set(...pos)
  camera.lookAt(...target)

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7f3a, 1.9))
  const sun = new THREE.DirectionalLight(0xffffff, 2.4)
  sun.position.set(...light)
  sun.castShadow = true
  // 1024 + BasicShadowMap is much cheaper under SwiftShader than 2048 soft shadows;
  // clay look still holds at portrait 1080 width.
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.left = -12
  sun.shadow.camera.right = 12
  sun.shadow.camera.top = 12
  sun.shadow.camera.bottom = -12
  sun.shadow.bias = -0.0004
  scene.add(sun)
  const rim = new THREE.DirectionalLight(0xfff6d8, 0.9)
  rim.position.set(-6, 3, -4)
  scene.add(rim)

  if (ground) {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.ShadowMaterial({ opacity: ground }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)
  }
  return { scene, camera, sun }
}

export function canvasTexture(w, h, draw) {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext("2d")
  draw(g, w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

const _v = new THREE.Vector3()

/** Screen position (composition px) of an object's world origin + offset. */
export function project(obj, camera, offset = [0, 0, 0]) {
  obj.updateWorldMatrix(true, false)
  camera.updateMatrixWorld()
  _v.set(...offset).applyMatrix4(obj.matrixWorld).project(camera)
  return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, z: _v.z }
}

/** Puffy cloud built from overlapping spheres. */
export function cloud(seed, scale = 1) {
  const r = rng(seed)
  const g = new THREE.Group()
  const m = mat(0xffffff, 0.9, { emissive: 0xffffff, emissiveIntensity: 0.12 })
  const puffs = [
    [0, 0, 0, 0.75],
    [-0.75, -0.15, 0.05, 0.55],
    [0.75, -0.18, 0, 0.58],
    [0.3, 0.35, -0.1, 0.55],
    [-0.35, 0.25, 0.1, 0.5],
  ]
  for (const [x, y, z, s] of puffs) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(s * (0.92 + r() * 0.16), 28, 20), m)
    p.position.set(x, y, z)
    g.add(p)
  }
  g.scale.setScalar(scale)
  return g
}

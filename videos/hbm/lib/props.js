import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { logoTexture } from "./logo.js"
import { canvasTexture, cloud, mat, rng, roundRect, shadowed } from "../_shared/lib/util.js"

export function crateTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = "#d9a25a"
    g.fillRect(0, 0, w, h)
    g.strokeStyle = "#a8743a"
    g.lineWidth = 16
    g.strokeRect(8, 8, w - 16, h - 16)
    g.beginPath()
    g.moveTo(16, 16)
    g.lineTo(w - 16, h - 16)
    g.stroke()
    roundRect(g, 46, 86, 164, 84, 12)
    g.fillStyle = "#ffffff"
    g.fill()
    g.fillStyle = "#1fa45a"
    g.font = "900 58px Nunito, sans-serif"
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillText("RAM", w / 2, 130)
  })
}

let crateShared = null
/** Shared RAM crate mesh (0.9 cube by default, origin at its centre). */
export function crate(size = 0.9) {
  if (!crateShared) {
    crateShared = {
      geo: new RoundedBoxGeometry(1, 1, 1, 2, 0.07),
      mat: mat(0xffffff, 0.7, { map: crateTexture() }),
    }
  }
  const m = shadowed(new THREE.Mesh(crateShared.geo, crateShared.mat))
  m.scale.setScalar(size)
  return m
}

/** Plain signboard texture with centred text. */
export function textTexture(text, { w = 1024, h = 320, bg = "#ffffff", color = "#1f1f1f", size = 0.5 } = {}) {
  return canvasTexture(w, h, (g) => {
    roundRect(g, 0, 0, w, h, h * 0.18)
    g.fillStyle = bg
    g.fill()
    g.fillStyle = color
    g.font = `900 ${h * size}px Nunito, sans-serif`
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillText(text, w / 2, h / 2 + h * 0.03)
  })
}

function signBoard(tex, w, h, edgeColor = 0x3a4250) {
  const edge = mat(edgeColor, 0.5)
  const face = new THREE.MeshBasicMaterial({ map: tex })
  const board = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.08, 2, 0.035), [edge, edge, edge, edge, face, edge])
  board.castShadow = true
  return board
}

/**
 * Memory factory: sawtooth roof, chimney, logo sign. `smoke(t, speed)`
 * animates chimney puffs deterministically from time.
 */
export function factory({ brand = null, label = "Pabrik RAM", w = 3.6, seed = 1 } = {}) {
  const g = new THREE.Group()
  const wall = mat(0xe8ecf2, 0.6)
  const body = shadowed(new THREE.Mesh(new RoundedBoxGeometry(w, 1.8, 2.4, 2, 0.08), wall))
  body.position.y = 0.9
  g.add(body)

  const roofMat = mat(0x8e9bb3, 0.55)
  const teeth = 3
  for (let i = 0; i < teeth; i++) {
    const r = w / teeth / 1.7
    const prism = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2.3, 3), roofMat))
    prism.rotation.x = -Math.PI / 2
    prism.scale.set(1, 1, 0.8)
    prism.position.set(-w / 2 + (w / teeth) * (i + 0.5), 1.8 + r * 0.4, 0)
    g.add(prism)
  }

  const chimney = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.8, 20), mat(0xc75b4a, 0.6)))
  chimney.position.set(w / 2 - 0.5, 2.5, -0.7)
  g.add(chimney)
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.16, 20), mat(0xffffff, 0.6))
  band.position.set(w / 2 - 0.5, 3.1, -0.7)
  g.add(band)

  const door = new THREE.Mesh(new RoundedBoxGeometry(0.8, 1.0, 0.1, 2, 0.04), mat(0x3a4250, 0.5))
  door.position.set(0, 0.5, 1.2)
  g.add(door)
  const win = mat(0x9fd8ff, 0.2, { emissive: 0x6fc3ff, emissiveIntensity: 0.35 })
  for (const x of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const wdw = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.4, 0.08, 2, 0.03), win)
      wdw.position.set(x * (0.9 + i * 0.65), 1.05, 1.2)
      g.add(wdw)
    }
  }

  const sign = new THREE.Group()
  const tex = brand ? logoTexture(brand) : textTexture(label, { color: "#1fa45a" })
  const board = signBoard(tex, Math.min(w * 0.8, 2.9), Math.min(w * 0.8, 2.9) / 3.2)
  board.position.y = 0.55
  sign.add(board)
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), mat(0x8a94a6, 0.4))
    post.position.set(s * 0.8, -0.2, -0.05)
    sign.add(post)
  }
  sign.position.set(-0.3, 2.55, 0.8)
  g.add(sign)

  const puffs = []
  for (let i = 0; i < 4; i++) {
    const c = cloud(seed * 10 + i, 0.35)
    c.position.set(w / 2 - 0.5, 3.4, -0.7)
    g.add(c)
    puffs.push(c)
  }

  function smoke(t, speed = 0.4) {
    puffs.forEach((c, i) => {
      const k = (((t * speed + i / puffs.length) % 1) + 1) % 1
      c.position.y = 3.35 + k * 2.2
      c.position.x = w / 2 - 0.5 + k * 0.6
      c.scale.setScalar(Math.max(0.001, (0.18 + k * 0.4) * Math.sin(Math.PI * Math.min(1, k * 1.15))))
    })
  }
  smoke(0)

  return { g, body, sign, smoke }
}

/** Flatbed cart with a brand sign on the side facing the camera (+z). */
export function cart(brand, { w = 2.6 } = {}) {
  const g = new THREE.Group()
  const bodyMat = mat(0xf4f6fa, 0.5)
  const bed = shadowed(new THREE.Mesh(new RoundedBoxGeometry(w, 0.3, 1.5, 2, 0.08), bodyMat))
  bed.position.y = 0.5
  g.add(bed)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const wheel = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 24), mat(0x1d2128, 0.5)))
      wheel.rotation.x = Math.PI / 2
      wheel.position.set(sx * (w / 2 - 0.45), 0.24, sz * 0.7)
      g.add(wheel)
    }
  }
  if (brand) {
    const board = signBoard(logoTexture(brand), w * 0.86, (w * 0.86) / 3.2, 0xf4f6fa)
    board.position.set(0, 0.5, 0.8)
    g.add(board)
  }
  return { g, top: 0.65 }
}

/** Construction site with a crane. `set(progress, t)`: 0 bare slab, 1 frame done. */
export function site() {
  const g = new THREE.Group()
  const slab = shadowed(new THREE.Mesh(new RoundedBoxGeometry(4.2, 0.2, 3, 2, 0.06), mat(0xb8bec9, 0.8)))
  slab.position.y = 0.1
  g.add(slab)

  const steel = mat(0xff8a3d, 0.5)
  const colGeo = new THREE.BoxGeometry(0.18, 2, 0.18)
  colGeo.translate(0, 1, 0)
  const cols = []
  for (const x of [-1.9, 0, 1.9]) {
    for (const z of [-1.3, 1.3]) {
      const c = shadowed(new THREE.Mesh(colGeo, steel))
      c.position.set(x, 0.2, z)
      g.add(c)
      cols.push(c)
    }
  }
  const beams = []
  for (const z of [-1.3, 1.3]) {
    const b = shadowed(new THREE.Mesh(new THREE.BoxGeometry(3.98, 0.16, 0.16), steel))
    b.position.set(0, 2.2, z)
    g.add(b)
    beams.push(b)
  }

  const yellow = mat(0xffc83d, 0.5)
  const tower = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.2, 0.3), yellow))
  tower.position.set(2.7, 2.6, -1.4)
  g.add(tower)
  const jib = new THREE.Group()
  jib.position.set(2.7, 5.2, -1.4)
  const arm = shadowed(new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 0.22), yellow))
  arm.position.x = -1.4
  const weight = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.5), mat(0x3a4250, 0.6)))
  weight.position.set(0.8, -0.1, 0)
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.6, 6), mat(0x1d2128, 0.5))
  cable.position.set(-3.2, -0.8, 0)
  const hook = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.5), mat(0x1fa45a, 0.6)))
  hook.position.set(-3.2, -1.7, 0)
  jib.add(arm, weight, cable, hook)
  g.add(jib)

  for (const [x, z] of [
    [-2.4, 1.9],
    [-1.6, 2.1],
    [1.2, 2.0],
  ]) {
    const cone = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 18), mat(0xff6b3d, 0.5)))
    cone.position.set(x, 0.225, z)
    g.add(cone)
  }

  function set(p, t = 0) {
    cols.forEach((c, i) => {
      c.scale.y = Math.max(0.001, Math.min(1, p * 1.3 - (i % 3) * 0.08))
    })
    const bp = Math.max(0, (p - 0.75) / 0.25)
    beams.forEach((b) => {
      b.scale.x = Math.max(0.001, bp)
      b.visible = bp > 0
    })
    jib.rotation.y = Math.sin(t * 0.7) * 0.7
  }
  set(0)
  return { g, set }
}

/** Open shopping basket, origin on the floor. Inner floor at y=0.08. */
export function basket(color = 0x1d9bf0) {
  const g = new THREE.Group()
  const m = mat(color, 0.5)
  const floor = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.6), m))
  floor.position.y = 0.04
  g.add(floor)
  for (const [w, d, x, z] of [
    [0.9, 0.06, 0, 0.27],
    [0.9, 0.06, 0, -0.27],
    [0.06, 0.6, 0.42, 0],
    [0.06, 0.6, -0.42, 0],
  ]) {
    const wall = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, d), m))
    wall.position.set(x, 0.18, z)
    g.add(wall)
  }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 24, Math.PI), mat(0x3a4250, 0.5))
  handle.position.y = 0.32
  g.add(handle)
  return g
}

/** Small capsule person for crowds. */
export function person(color, skin = 0xf2c9a0) {
  const g = new THREE.Group()
  const body = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.5, 6, 16), mat(color, 0.55)))
  body.position.y = 0.55
  const head = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), mat(skin, 0.6)))
  head.position.y = 1.3
  g.add(body, head)
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), mat(0x161616, 0.3))
    eye.position.set(s * 0.09, 1.34, 0.23)
    g.add(eye)
  }
  return g
}

const BOX_COLORS = [0xff6b3d, 0x1d9bf0, 0x7a45ff, 0x20c46b, 0xffd23f, 0xff3b5c]

function packageTexture(color) {
  return canvasTexture(256, 360, (g, w, h) => {
    g.fillStyle = color
    g.fillRect(0, 0, w, h)
    g.fillStyle = "rgba(255,255,255,0.92)"
    roundRect(g, 22, 120, w - 44, 120, 14)
    g.fill()
    g.fillStyle = "#1fa45a"
    roundRect(g, 40, 150, w - 80, 46, 6)
    g.fill()
    g.fillStyle = "#1d2128"
    for (let i = 0; i < 4; i++) g.fillRect(52 + i * 40, 158, 28, 22)
    g.fillStyle = "#f2c14e"
    for (let i = 0; i < 12; i++) g.fillRect(48 + i * 14, 190, 8, 8)
    g.fillStyle = "#ffffff"
    g.font = "900 54px Nunito, sans-serif"
    g.textAlign = "center"
    g.fillText("RAM", w / 2, 80)
  })
}

/** Shop wall with two planks of retail RAM boxes; `fill` is the stock level. */
export function shelves({ fill = 0.78, seed = 11, back = 0x23477f } = {}) {
  const g = new THREE.Group()
  const wood = mat(0xc98a4b, 0.75)
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), mat(back, 0.95))
  wall.position.set(0, 3, -0.42)
  wall.receiveShadow = true
  g.add(wall)

  const r = rng(seed)
  const texes = BOX_COLORS.map((c) => packageTexture(`#${c.toString(16).padStart(6, "0")}`))
  for (const y of [1.6, 3.3]) {
    const plank = shadowed(new THREE.Mesh(new RoundedBoxGeometry(15, 0.16, 0.9, 2, 0.06), wood))
    plank.position.y = y
    g.add(plank)
    for (let x = -7; x <= 7; x += 0.72) {
      const keep = r() < fill
      const i = Math.floor(r() * BOX_COLORS.length)
      const jx = (r() - 0.5) * 0.12
      const jz = r() * 0.15
      const ry = (r() - 0.5) * 0.25
      if (!keep) continue
      const face = mat(0xffffff, 0.6, { map: texes[i] })
      const side = mat(BOX_COLORS[i], 0.6)
      const box = shadowed(
        new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.8, 0.16), [side, side, side, side, face, side]),
      )
      box.position.set(x + jx, y + 0.48, 0.05 + jz)
      box.rotation.y = ry
      g.add(box)
    }
  }
  return g
}

function priceTexture(price, hot) {
  return canvasTexture(640, 384, (g, w, h) => {
    roundRect(g, 0, 0, w, h, 40)
    g.fillStyle = hot ? "#fff1f1" : "#ffffff"
    g.fill()
    g.lineWidth = 14
    g.strokeStyle = hot ? "#ff3b3b" : "#ffd23f"
    roundRect(g, 7, 7, w - 14, h - 14, 34)
    g.stroke()
    g.beginPath()
    g.arc(70, 78, 20, 0, Math.PI * 2)
    g.fillStyle = "#c9ced8"
    g.fill()
    g.fillStyle = "#3a4250"
    g.font = "900 64px Nunito, sans-serif"
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillText("RAM", w / 2, 96)
    g.fillStyle = hot ? "#e3161b" : "#1f1f1f"
    g.font = "900 112px Nunito, sans-serif"
    g.fillText(price, w / 2, 236)
    g.fillStyle = "#8a94a6"
    g.font = "800 36px Nunito, sans-serif"
    g.fillText("per keping", w / 2, 326)
  })
}

/**
 * Price tag on a stand. `set(k, t)` spins through `prices` (k = index,
 * fractional while flipping); the face swaps while the back is showing.
 */
export function priceTag(prices, { hotFrom = 1, coolFrom = Infinity } = {}) {
  const stand = new THREE.Group()
  const base = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.1, 32), mat(0x3a4250, 0.5)))
  base.position.y = 0.05
  const pole = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 12), mat(0x8a94a6, 0.35)))
  pole.position.y = 0.7
  stand.add(base, pole)
  const pivot = new THREE.Group()
  pivot.position.y = 1.95
  stand.add(pivot)
  const texes = prices.map((p, i) => priceTexture(p, i >= hotFrom && i < coolFrom))
  const face = mat(0xffffff, 0.5, { map: texes[0] })
  const edge = mat(0xf4f1ea, 0.6)
  const tag = shadowed(new THREE.Mesh(new RoundedBoxGeometry(1.8, 1.08, 0.06, 2, 0.03), [edge, edge, edge, edge, face, edge]))
  pivot.add(tag)

  let shown = 0
  function set(k, t = 0) {
    const idx = Math.min(prices.length - 1, Math.max(0, Math.round(k)))
    if (idx !== shown) {
      face.map = texes[idx]
      face.needsUpdate = true
      shown = idx
    }
    pivot.rotation.y = k * Math.PI * 2
    pivot.position.y = 1.95 + Math.sin(t * 1.6) * 0.03
  }
  return { stand, pivot, set }
}

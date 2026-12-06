import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { logoTexture } from "../lib/logo.js"
import { canvasTexture, lerp, makeScene, mat, rng, roundRect, shadowed } from "../_shared/lib/util.js"

export const id = "ai-city"

const BRANDS = ["openai", "anthropic", "google"]
const BUILDING_X = [-4.3, 0, 4.3]
const BUILDING_H = 4.2

const ASKS = [
  "Bikinin pantun dong",
  "Jelasin PR mtk",
  "Ide nama kucing?",
  "Resep mi goreng",
  "Terjemahin ini",
  "Rangkum bab 3",
  "Bikin caption IG",
  "Ajarin ngoding",
  "Saran kado ultah",
  "Cerita sebelum tidur",
  "Bikinin puisi",
  "Jadwal belajar",
]

function rackTexture(seed) {
  const r = rng(seed)
  return canvasTexture(512, 896, (g, w, h) => {
    g.fillStyle = "#16224a"
    g.fillRect(0, 0, w, h)
    for (let row = 0; row < 14; row++) {
      for (let col = 0; col < 2; col++) {
        const x = 34 + col * 230
        const y = 40 + row * 60
        roundRect(g, x, y, 214, 46, 8)
        g.fillStyle = "#24346b"
        g.fill()
        for (let i = 0; i < 6; i++) {
          const on = r() < 0.75
          g.fillStyle = on ? ["#5ef08f", "#47c6ff", "#b48cff"][Math.floor(r() * 3)] : "#33437a"
          g.beginPath()
          g.arc(x + 22 + i * 18, y + 23, 5, 0, Math.PI * 2)
          g.fill()
        }
        g.fillStyle = "#2f4080"
        g.fillRect(x + 140, y + 14, 60, 18)
      }
    }
  })
}

function screenTexture() {
  return canvasTexture(320, 560, (g, w, h) => {
    g.fillStyle = "#ffffff"
    g.fillRect(0, 0, w, h)
    g.fillStyle = "#7a45ff"
    g.fillRect(0, 0, w, 70)
    g.fillStyle = "#ffffff"
    g.font = "900 30px Nunito, sans-serif"
    g.fillText("Asisten AI", 24, 46)
    const msgs = [
      [true, 120, 200],
      [false, 210, 220],
      [true, 300, 170],
      [false, 390, 230],
    ]
    for (const [mine, y, bw] of msgs) {
      roundRect(g, mine ? w - bw - 20 : 20, y, bw, 64, 22)
      g.fillStyle = mine ? "#1d63ed" : "#eef1f6"
      g.fill()
    }
  })
}

function bubbleTexture(text) {
  return canvasTexture(640, 200, (g, w) => {
    g.font = "900 54px Nunito, sans-serif"
    const tw = Math.min(w - 40, g.measureText(text).width + 80)
    const x = (w - tw) / 2
    roundRect(g, x, 20, tw, 130, 40)
    g.fillStyle = "#ffffff"
    g.fill()
    g.beginPath()
    g.moveTo(x + 50, 140)
    g.lineTo(x + 40, 190)
    g.lineTo(x + 100, 145)
    g.fill()
    g.fillStyle = "#1f1f1f"
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillText(text, w / 2, 88)
  })
}

function building(i) {
  const g = new THREE.Group()
  const rack = rackTexture(31 + i)
  const face = new THREE.MeshStandardMaterial({
    map: rack,
    emissiveMap: rack,
    emissive: 0xffffff,
    emissiveIntensity: 0.7,
    roughness: 0.5,
  })
  const side = mat(0x1b2b5e, 0.6)
  const geo = new RoundedBoxGeometry(2.7, BUILDING_H, 1.8, 3, 0.1)
  geo.translate(0, BUILDING_H / 2, 0)
  const body = shadowed(new THREE.Mesh(geo, [side, side, side, side, face, side]))
  g.add(body)

  const sign = new THREE.Group()
  const board = new THREE.Mesh(
    new RoundedBoxGeometry(2.5, 0.78, 0.1, 2, 0.04),
    [side, side, side, side, new THREE.MeshBasicMaterial({ map: logoTexture(BRANDS[i]) }), side],
  )
  board.castShadow = true
  board.position.y = 0.62
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 10), mat(0x8a94a6, 0.4))
    post.position.set(s * 0.8, 0.15, 0)
    sign.add(post)
  }
  sign.add(board)
  g.add(sign)

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xff4b4b }),
  )
  beacon.position.set(1.05, 0, 0.6)
  g.add(beacon)

  const state = { rise: 0, grow: 1, sign: 0, flash: 0 }
  return { g, body, face, sign, beacon, state }
}

function phone() {
  const g = new THREE.Group()
  const shell = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.8, 0.12, 3, 0.06), mat(0x1d2128, 0.35)))
  shell.position.y = 0.9
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.6), new THREE.MeshBasicMaterial({ map: screenTexture() }))
  screen.position.set(0, 0.9, 0.065)
  const foot = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.12, 0.6, 2, 0.05), mat(0xff6b3d, 0.5)))
  foot.position.set(0, 0.06, 0.05)
  g.add(shell, screen, foot)
  shell.rotation.x = screen.rotation.x = -0.12
  return g
}

function laptop() {
  const g = new THREE.Group()
  const base = shadowed(new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.08, 1.3, 2, 0.035), mat(0xc9ced8, 0.35)))
  base.position.y = 0.04
  const hinge = new THREE.Group()
  hinge.position.set(0, 0.08, -0.63)
  hinge.rotation.x = -0.22
  const lid = shadowed(new THREE.Mesh(new RoundedBoxGeometry(2.0, 1.3, 0.06, 2, 0.025), mat(0xc9ced8, 0.35)))
  lid.position.y = 0.65
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.14), new THREE.MeshBasicMaterial({ map: canvasTexture(560, 340, (c, w, h) => {
    c.fillStyle = "#ffffff"
    c.fillRect(0, 0, w, h)
    c.fillStyle = "#7a45ff"
    c.fillRect(0, 0, w, 52)
    c.fillStyle = "#ffffff"
    c.font = "900 28px Nunito, sans-serif"
    c.fillText("Asisten AI", 22, 36)
    for (const [mine, y, bw] of [[true, 80, 220], [false, 150, 300], [true, 230, 180]]) {
      roundRect(c, mine ? w - bw - 22 : 22, y, bw, 52, 18)
      c.fillStyle = mine ? "#1d63ed" : "#eef1f6"
      c.fill()
    }
  }) }))
  screen.position.set(0, 0.65, 0.032)
  hinge.add(lid, screen)
  g.add(base, hinge)
  return g
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 34, pos: [0, 2.6, 14], target: [0, 2.0, 0], ground: 0.22 })
  const target = new THREE.Vector3(0, 2.0, 0)

  const plaza = new THREE.Mesh(new THREE.CircleGeometry(11, 64), mat(0x3a4a8c, 0.9))
  plaza.rotation.x = -Math.PI / 2
  plaza.position.y = -0.003
  plaza.receiveShadow = true
  scene.add(plaza)

  const blds = BUILDING_X.map((x, i) => {
    const b = building(i)
    b.g.position.set(x, 0, -2)
    scene.add(b.g)
    return b
  })

  const ph = phone()
  ph.position.set(-5.3, 0, 1.9)
  ph.rotation.y = 0.45
  scene.add(ph)
  const lp = laptop()
  lp.position.set(5.2, 0, 1.7)
  lp.rotation.y = -0.5
  scene.add(lp)

  const sources = [new THREE.Vector3(-5.2, 2.1, 2.0), new THREE.Vector3(5.0, 1.6, 1.5)]
  const bubbles = ASKS.map((text, i) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 0.94),
      new THREE.MeshBasicMaterial({ map: bubbleTexture(text), transparent: true, depthWrite: false }),
    )
    m.visible = false
    scene.add(m)
    const k = { v: 0 }
    tl.to(k, { v: 1, duration: 1.35, ease: "power1.inOut" }, at(1.5 + i * 0.4))
    return { m, k, from: sources[i % 2], to: i % 3, lift: 0.5 + (i % 4) * 0.22 }
  })

  // Buildings rise, signs pop, then everything grows "super gede".
  blds.forEach((b, i) => {
    tl.to(b.state, { rise: 1, duration: 0.75, ease: "back.out(1.4)" }, at(0.2 + i * 0.18))
    tl.to(b.state, { sign: 1, duration: 0.45, ease: "back.out(2.4)" }, at(0.85 + i * 0.18))
    tl.to(b.state, { grow: 1.75, duration: 1.4, ease: "back.out(1.3)" }, at(4.8 + i * 0.15))
  })
  tl.to(camera.position, { z: 15.5, y: 3.4, duration: 2.2, ease: "power2.inOut" }, at(4.6))
  tl.to(target, { y: 3.3, duration: 2.2, ease: "power2.inOut" }, at(4.6))
  tl.fromTo(camera.position, { x: -0.6 }, { x: 0.6, duration: 9, ease: "none" }, at(0))

  const _p = new THREE.Vector3()
  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)

      const flash = [0, 0, 0]
      for (const b of bubbles) {
        const k = b.k.v
        b.m.visible = k > 0 && k < 1
        if (!b.m.visible) continue
        const bl = blds[b.to]
        const top = BUILDING_H * bl.state.grow * 0.45
        _p.set(bl.g.position.x, top, bl.g.position.z + 1.0)
        b.m.position.lerpVectors(b.from, _p, k)
        b.m.position.y += Math.sin(Math.PI * k) * b.lift
        const s = Math.min(1, k * 6) * (1 - Math.max(0, k - 0.82) / 0.18)
        b.m.scale.setScalar(Math.max(0.001, s))
        b.m.quaternion.copy(camera.quaternion)
        if (k > 0.8) flash[b.to] = Math.max(flash[b.to], 1 - Math.abs(k - 0.95) / 0.15)
      }

      blds.forEach((b, i) => {
        const h = Math.max(0.001, b.state.rise) * b.state.grow
        const wide = 1 + (b.state.grow - 1) * 0.35
        b.body.scale.set(wide, h, wide)
        b.sign.position.y = BUILDING_H * h
        b.sign.scale.setScalar(Math.max(0.001, b.state.sign))
        b.beacon.position.set(1.05 * wide, BUILDING_H * h + 0.02, 0.6 * wide)
        b.beacon.visible = Math.sin(t * 5 + i * 2) > 0
        b.face.emissiveIntensity = lerp(0.55, 0.75, 0.5 + 0.5 * Math.sin(t * 6 + i)) + flash[i] * 0.6
      })
    },
  }
}

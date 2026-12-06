import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { crateTexture } from "../lib/props.js"
import { createRam } from "../lib/ram.js"
import { canvasTexture, makeScene, mat, project, shadowed } from "../_shared/lib/util.js"

export const id = "study-desk"

const SMALL_TOP = 1.3
const BIG_TOP = 4.0
const CRATES = 11

function desk(w, d, h, top, legW, color) {
  const g = new THREE.Group()
  const wood = mat(color, 0.7)
  const slab = shadowed(new THREE.Mesh(new RoundedBoxGeometry(w, top, d, 2, top / 2 - 0.01), wood))
  slab.position.y = h - top / 2
  g.add(slab)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = shadowed(new THREE.Mesh(new THREE.BoxGeometry(legW, h - top, legW), mat(0x7a4f2a, 0.7)))
      leg.position.set(sx * (w / 2 - legW), (h - top) / 2, sz * (d / 2 - legW))
      g.add(leg)
    }
  }
  return g
}

function aiFaceTexture() {
  return canvasTexture(512, 640, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, "#2b1f6b")
    grad.addColorStop(1, "#0f1a3d")
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    const glow = g.createRadialGradient(w / 2, 250, 10, w / 2, 250, 220)
    glow.addColorStop(0, "rgba(140, 110, 255, 0.9)")
    glow.addColorStop(1, "rgba(140, 110, 255, 0)")
    g.fillStyle = glow
    g.fillRect(0, 0, w, h)
    g.fillStyle = "#ffffff"
    g.save()
    g.translate(w / 2, 250)
    g.scale(9, 9)
    g.translate(-12, -12)
    g.fill(new Path2D("M12 2.5c.5 4.2 2.8 6.6 7 7.2-4.2.6-6.5 3-7 7.3-.5-4.3-2.8-6.7-7-7.3 4.2-.6 6.5-3 7-7.2Z"))
    g.restore()
    g.font = "900 120px Nunito, sans-serif"
    g.textAlign = "center"
    g.fillText("AI", w / 2, 540)
    g.fillStyle = "#47c6ff"
    for (let i = 0; i < 8; i++) {
      g.beginPath()
      g.arc(70 + i * 53, 600, 8, 0, Math.PI * 2)
      g.fill()
    }
  })
}

function beltTexture() {
  const tex = canvasTexture(256, 64, (g, w, h) => {
    g.fillStyle = "#2a2f3a"
    g.fillRect(0, 0, w, h)
    g.fillStyle = "#3d4454"
    for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, h)
  })
  tex.wrapS = THREE.RepeatWrapping
  tex.repeat.set(8, 1)
  return tex
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 32, pos: [-4.7, 2.5, 8], target: [-4.7, 1.4, 0], ground: 0.2, light: [3, 10, 7] })
  const target = new THREE.Vector3(-4.7, 1.4, 0)

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), mat(0xf0d9b5, 0.95))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -0.003, 0)
  floor.receiveShadow = true
  scene.add(floor)

  // Small study desk: "komputer kamu".
  const small = desk(2.3, 1.2, SMALL_TOP, 0.12, 0.09, 0xe09a54)
  small.position.set(-3.6, 0, 0.4)
  small.scale.setScalar(1.3)
  scene.add(small)
  const items = []
  const put = (mesh, x, z, rotY = 0) => {
    shadowed(mesh)
    mesh.position.set(x, SMALL_TOP, z)
    mesh.rotation.y = rotY
    small.add(mesh)
    items.push(mesh)
    return mesh
  }
  const bookGeo = new RoundedBoxGeometry(0.62, 0.1, 0.46, 2, 0.04)
  bookGeo.translate(0, 0.05, 0)
  put(new THREE.Mesh(bookGeo, mat(0x1d9bf0, 0.6)), -0.65, 0.05, 0.2)
  const paperGeo = new THREE.BoxGeometry(0.5, 0.18, 0.4)
  paperGeo.translate(0, 0.09, 0)
  put(new THREE.Mesh(paperGeo, mat(0xffffff, 0.8)), 0.05, 0.1, -0.15)
  const mugGeo = new THREE.CylinderGeometry(0.13, 0.12, 0.28, 24)
  mugGeo.translate(0, 0.14, 0)
  put(new THREE.Mesh(mugGeo, mat(0xff4b4b, 0.5)), 0.72, -0.36)
  const cupGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.26, 20)
  cupGeo.translate(0, 0.13, 0)
  const cup = put(new THREE.Mesh(cupGeo, mat(0xffd23f, 0.5)), -0.2, -0.32)
  for (const [x, c] of [
    [-0.04, 0xff6b3d],
    [0.04, 0x20c46b],
  ]) {
    const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), mat(c, 0.5))
    pencil.position.set(x, 0.32, 0)
    pencil.rotation.z = x * 4
    cup.add(pencil)
  }
  const extra = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.36), mat(0xfff3c4, 0.8)))
  extra.position.set(0.05, SMALL_TOP + 0.2, 0.12)
  small.add(extra)

  const ram = createRam({ blinks: [1.6, 3.9, 7.7] })
  ram.root.position.set(-6.45, 0, 0.9)
  ram.root.rotation.y = 0.35
  ram.root.scale.setScalar(0.82)
  scene.add(ram.root)

  // Giant desk with the AI computer and a crate conveyor.
  const big = desk(10.5, 3.6, BIG_TOP, 0.34, 0.38, 0xc98a4b)
  big.position.set(4.6, 0, -1.2)
  scene.add(big)

  const pc = new THREE.Group()
  pc.position.set(7.4, BIG_TOP, -1.2)
  scene.add(pc)
  const side = mat(0x1b2440, 0.45)
  const face = new THREE.MeshBasicMaterial({ map: aiFaceTexture() })
  const tower = shadowed(new THREE.Mesh(new RoundedBoxGeometry(2.6, 3.6, 2.4, 3, 0.12), [side, side, side, side, face, side]))
  tower.position.y = 1.8
  pc.add(tower)
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 1.15), new THREE.MeshBasicMaterial({ color: 0x05070d }))
  slot.position.set(-1.31, 0.7, 0)
  pc.add(slot)

  const beltTex = beltTexture()
  const belt = shadowed(
    new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.16, 1.2), [side, side, mat(0xffffff, 0.6, { map: beltTex }), side, side, side]),
  )
  belt.position.set(3.1, BIG_TOP + 0.08, -1.2)
  scene.add(belt)
  const beltTop = BIG_TOP + 0.16

  const crateMat = mat(0xffffff, 0.7, { map: crateTexture() })
  const crateGeo = new RoundedBoxGeometry(0.9, 0.9, 0.9, 2, 0.06)
  const crates = []
  for (let i = 0; i < CRATES; i++) {
    const c = shadowed(new THREE.Mesh(crateGeo, crateMat))
    c.position.set(0.6, beltTop + 4, -1.2)
    scene.add(c)
    const start = 4.7 + i * 0.3 - i * i * 0.006
    tl.fromTo(c.position, { y: beltTop + 3.5 }, { y: beltTop + 0.45, duration: 0.4, ease: "bounce.out", immediateRender: false }, at(start))
    tl.fromTo(c.position, { x: 0.6 }, { x: 7.0, duration: 1.6, ease: "none", immediateRender: false }, at(start))
    crates.push({ c, start })
  }

  // Close-up on the small desk: things pile up, one paper falls off.
  items.forEach((m, i) => {
    tl.from(m.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.35, ease: "back.out(2.4)" }, at(0.7 + i * 0.32))
  })
  tl.from(extra.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.3, ease: "back.out(2)" }, at(2.1))
  tl.to(extra.position, { x: 1.5, duration: 0.5, ease: "power1.in" }, at(2.9))
  tl.to(extra.position, { y: 0.03, duration: 0.45, ease: "bounce.out" }, at(3.3))
  tl.to(extra.rotation, { z: -1.2, duration: 0.35, ease: "power1.in" }, at(3.15))
  tl.to(extra.rotation, { z: 0, y: 0.6, duration: 0.3 }, at(3.55))

  const s = ram.state
  tl.to(s, { lookX: 0.8, lookY: -0.25, duration: 0.3 }, at(0.6))
  tl.to(s, { arm: 0.6, mouth: 0.5, duration: 0.25, ease: "back.out(2)" }, at(1.2))
  tl.to(s, { arm: 0.1, mouth: 0.2, duration: 0.3 }, at(2.0))
  tl.to(s, { brow: -0.6, browY: 0.4, mouth: 0.6, duration: 0.2 }, at(3.15))
  tl.to(s, { lookX: 0.9, lookY: 0.7, brow: -0.8, browY: 0.9, mouth: 1, arm: 0.9, duration: 0.35, ease: "back.out(2)" }, at(4.6))
  tl.to(s, { squash: 0.5, duration: 0.1 }, at(4.6))
  tl.to(s, { squash: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" }, at(4.7))
  tl.to(s, { sweat: 1, duration: 0.3, ease: "back.out(2)" }, at(6.6))

  // Reveal: pull back to the giant desk.
  tl.to(camera.position, { x: 0.9, y: 5.4, z: 21, duration: 1.5, ease: "power3.inOut" }, at(3.9))
  tl.to(target, { x: 0.9, y: 4.4, duration: 1.5, ease: "power3.inOut" }, at(3.9))
  tl.to(camera.position, { x: 1.3, duration: 3.6, ease: "none" }, at(5.4))

  // DOM labels pinned to the two desks.
  const ui = el.querySelector(".ui")
  const pins = [...ui.querySelectorAll(".pin-wrap")]
  const anchors = [
    [small, [0, 2.0, 0]],
    [pc, [0, 4.0, 0]],
  ]
  tl.fromTo(pins[0].firstElementChild, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2.4)", immediateRender: true }, at(0.4))
  tl.fromTo(pins[1].firstElementChild, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(2.4)", immediateRender: true }, at(5.0))

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      ram.apply(t)
      beltTex.offset.x = -t * 1.2
      for (const { c, start } of crates) c.visible = t >= start
      tower.scale.set(1, 1 + Math.max(0, Math.sin(t * 9)) * 0.012 * (t > 5 ? 1 : 0), 1)
      pins.forEach((w, i) => {
        const [obj, off] = anchors[i]
        const p = project(obj, camera, off)
        w.style.transform = `translate(${p.x}px, ${p.y}px)`
      })
    },
  }
}

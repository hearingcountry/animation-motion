import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { createOwl } from "../lib/owl.js"
import { makeScene, mat, rng, shadowed } from "../_shared/lib/util.js"

export const id = "hook"

const DAYS = ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"]
const SLOTS = ["Pagi", "Siang", "Sore", "Malam"]
const BUSY = [
  ["Kerja", "#1cb0f6"],
  ["Rapat", "#ff9600"],
  ["Kuliah", "#ce82ff"],
  ["Gym", "#ff4b4b"],
  ["Lembur", "#2b70c9"],
  ["Arisan", "#ffc800"],
  ["Nugas", "#58cc02"],
]

function plant() {
  const g = new THREE.Group()
  const pot = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.85, 32), mat(0xd9733b, 0.7)))
  pot.position.y = 0.42
  const rimRing = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 32), mat(0xe58a4e, 0.7)))
  rimRing.position.y = 0.84
  g.add(pot, rimRing)
  const r = rng(7)
  for (let i = 0; i < 9; i++) {
    const leaf = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), mat(i % 2 ? 0x3f8f1a : 0x4fa524, 0.6)))
    const a = (i / 9) * Math.PI * 2
    const tilt = 0.35 + r() * 0.45
    leaf.scale.set(0.55, 2.6 + r(), 0.3)
    leaf.position.set(Math.sin(a) * 0.32, 1.35 + r() * 0.3, Math.cos(a) * 0.32)
    leaf.rotation.set(Math.cos(a) * tilt, a, -Math.sin(a) * tilt)
    g.add(leaf)
  }
  return g
}

function shelf() {
  const g = new THREE.Group()
  const slab = shadowed(new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.14, 0.7, 3, 0.05), mat(0x3a4617, 0.8)))
  g.add(slab)
  const bars = [
    [0.75, 0xc4f24a],
    [0.5, 0xff6b6b],
    [0.95, 0xfff6e8],
    [0.45, 0x9ed93a],
  ]
  bars.forEach(([h, c], i) => {
    const b = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.34, h, 0.34, 3, 0.06), mat(c, 0.6)))
    b.position.set(-0.85 + i * 0.52, 0.07 + h / 2, 0)
    g.add(b)
  })
  return g
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 32, pos: [0, 2.3, 12.5], target: [0, 1.7, 0], ground: 0.22 })
  const target = new THREE.Vector3(0, 1.7, 0)

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 18), mat(0x4b5b20, 0.95))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -0.002, 5)
  floor.receiveShadow = true
  scene.add(floor)

  const pl = plant()
  pl.position.set(-5.0, 0, 0.6)
  pl.scale.setScalar(1.15)
  scene.add(pl)

  const sh = shelf()
  sh.position.set(4.2, 3.6, -3.2)
  scene.add(sh)

  const owl = createOwl({ blinks: [1.7, 4.5, 6.3] })
  owl.root.position.set(3.55, 0, 1.6)
  owl.root.rotation.y = -0.38
  owl.root.scale.setScalar(0.92)
  scene.add(owl.root)

  // Owl drops in, lands with a squash, then studies the schedule.
  const s = owl.state
  tl.fromTo(s, { lift: 5 }, { lift: 0, duration: 0.5, ease: "power2.in" }, at(0.15))
  tl.to(s, { squash: 0.7, duration: 0.08, ease: "power1.out" }, at(0.65))
  tl.to(s, { squash: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" }, at(0.73))
  tl.to(s, { lookX: -0.75, lookY: -0.15, duration: 0.35, ease: "power2.out" }, at(1.1))
  tl.to(s, { brow: -0.7, browY: 0.4, duration: 0.4, ease: "power2.out" }, at(3.6))
  tl.to(s, { lookX: 0, lookY: 0, duration: 0.3, ease: "power2.out" }, at(5.3))
  tl.to(s, { lean: 0.07, mouth: 0.6, duration: 0.3, ease: "power2.out" }, at(5.4))
  tl.to(camera.position, { z: 11, y: 2.1, duration: 7, ease: "none" }, at(0))

  // DOM: "Hello" chip and the weekly schedule filling up.
  const ui = el.querySelector(".ui")
  const hello = ui.querySelector(".hello")
  tl.from(hello.firstElementChild, { scale: 0, rotation: -12, duration: 0.5, ease: "back.out(2.2)" }, at(0.5))

  const card = ui.querySelector(".sched")
  const grid = card.querySelector(".grid")
  grid.appendChild(document.createElement("span"))
  for (const d of DAYS) {
    const h = document.createElement("span")
    h.className = "day"
    h.textContent = d
    grid.appendChild(h)
  }
  const cells = []
  for (const slot of SLOTS) {
    const label = document.createElement("span")
    label.className = "slot"
    label.textContent = slot
    grid.appendChild(label)
    for (let i = 0; i < DAYS.length; i++) {
      const c = document.createElement("span")
      c.className = "cell"
      grid.appendChild(c)
      cells.push(c)
    }
  }

  const r = rng(42)
  const order = cells.map((c, i) => ({ c, k: r(), i })).sort((a, b) => a.k - b.k)
  const filled = order.slice(0, 22)
  filled.forEach(({ c, i }, n) => {
    const [label, color] = BUSY[(i * 5 + n) % BUSY.length]
    const b = document.createElement("span")
    b.className = "blk"
    b.style.background = color
    b.textContent = label
    c.appendChild(b)
    tl.from(b, { scale: 0, autoAlpha: 0, duration: 0.28, ease: "back.out(2.4)" }, at(1.5 + n * 0.17))
  })

  tl.from(card, { y: 120, rotationX: -35, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, at(0.35))
  const pill = card.querySelector(".free")
  const free = { v: 240 }
  tl.to(free, { v: 78, duration: 22 * 0.17 + 0.2, ease: "none" }, at(1.5))
  tl.to(pill, { backgroundColor: "#ffdfe0", color: "#ea2b2b", duration: 0.4 }, at(4.4))
  tl.to(card, { keyframes: { x: [0, -10, 9, -6, 4, 0] }, duration: 0.45, ease: "none" }, at(5.6))
  const freeNum = pill.querySelector("b")

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      owl.apply(t)
      pl.rotation.z = Math.sin(t * 1.3) * 0.02
      hello.style.transform = `translate(0, ${Math.sin(t * 1.8) * 8}px)`
      freeNum.textContent = String(Math.round(free.v))
    },
  }
}

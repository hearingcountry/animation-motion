import * as THREE from "three"

import { basket, cart, crate, factory } from "../lib/props.js"
import { createRam } from "../lib/ram.js"
import { canvasTexture, makeScene, mat, project, shadowed } from "../_shared/lib/util.js"

export const id = "queue"

const CARTS = [
  ["openai", -1.3],
  ["anthropic", 1.8],
  ["google", 4.9],
]
const CART_Z = 0.6
const CRATE = 0.72

function paperTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = "#ffffff"
    g.fillRect(0, 0, w, h)
    g.fillStyle = "#d5dbe6"
    for (let y = 10; y < h; y += 14) g.fillRect(0, y, w, 3)
  })
}

export function build({ tl, at, el }) {
  const { scene, camera, sun } = makeScene({ fov: 32, pos: [0.8, 3.2, 18.5], target: [0.8, 2.3, 0], ground: 0, light: [5, 12, 9] })
  const target = new THREE.Vector3(0.8, 2.3, 0)
  sun.shadow.camera.left = -16
  sun.shadow.camera.right = 16

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), mat(0xd6e8c0, 0.95))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(18, 2.4), mat(0xbfc8d6, 0.9))
  lane.rotation.x = -Math.PI / 2
  lane.position.set(2.5, 0.005, CART_Z)
  lane.receiveShadow = true
  scene.add(lane)

  const plant = factory({ label: "Pabrik RAM", seed: 21 })
  plant.g.position.set(-6.1, 0, -0.8)
  plant.g.rotation.y = 0.35
  scene.add(plant.g)

  // Crate pile next to the factory: 4 + 3 + 2.
  const pile = []
  ;[4, 3, 2].forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const c = crate(CRATE)
      c.position.set(-3.9 + (i - (n - 1) / 2) * (CRATE + 0.04), CRATE / 2 + row * CRATE, 1.0)
      scene.add(c)
      pile.push(c)
    }
  })

  const carts = CARTS.map(([brand, x]) => {
    const c = cart(brand)
    c.g.position.set(x, 0, CART_Z)
    scene.add(c.g)
    const paper = shadowed(
      new THREE.Mesh(new THREE.BoxGeometry(0.95, 1, 0.8).translate(0, 0.5, 0), mat(0xffffff, 0.8, { map: paperTexture() })),
    )
    paper.position.set(-0.6, c.top, 0)
    paper.scale.y = 0.12
    c.g.add(paper)
    return { ...c, x, paper }
  })

  const ram = createRam({ blinks: [3.4, 6.2, 10.4] })
  ram.root.position.set(7.7, 0, 1.0)
  ram.root.rotation.y = -0.35
  ram.root.scale.setScalar(0.72)
  scene.add(ram.root)
  const bk = basket()
  bk.position.set(6.5, 0, 1.7)
  scene.add(bk)

  // Arrivals.
  carts.forEach((c, i) => {
    tl.fromTo(c.g.position, { x: c.x + 15 }, { x: c.x, duration: 1.5, ease: "power2.out", immediateRender: true }, at(0.1 + i * 0.35))
  })
  tl.fromTo(ram.root.position, { x: 13 }, { x: 7.7, duration: 1.1, ease: "power2.out", immediateRender: true }, at(1.6))
  tl.fromTo(bk.position, { x: 11.7 }, { x: 6.5, duration: 1.1, ease: "power2.out", immediateRender: true }, at(1.6))
  const s = ram.state
  tl.to(s, { lift: 0.3, duration: 0.14, yoyo: true, repeat: 5, ease: "sine.inOut" }, at(1.6))
  tl.to(s, { lookX: -0.9, duration: 0.3 }, at(2.9))

  // Big orders and long promises pile up on the AI carts.
  carts.forEach((c, i) => {
    tl.to(c.paper.scale, { y: 2.3, duration: 2.2, ease: "power2.out" }, at(4.0 + i * 0.25))
  })
  tl.to(s, { lookY: 0.55, brow: -0.6, browY: 0.5, mouth: 0.5, duration: 0.35 }, at(4.6))
  tl.to(s, { sweat: 0.9, duration: 0.3, ease: "back.out(2)" }, at(7.0))

  // Factory picks: crates fly to the AI carts.
  const flights = pile
    .slice()
    .reverse()
    .map((c, j) => {
      const ci = j % 3
      const slot = Math.floor(j / 3)
      const k = { v: 0 }
      const from = c.position.clone()
      const lx = 0.45
      const lz = slot === 2 ? 0 : slot === 0 ? -0.36 : 0.36
      const ly = slot === 2 ? CRATE * 1.5 : CRATE / 2
      tl.to(k, { v: 1, duration: 0.55, ease: "power1.inOut" }, at(9.3 + j * 0.2))
      return { c, k, from, ci, local: new THREE.Vector3(lx, carts[ci].top + ly, lz) }
    })
  tl.to(s, { lookY: 0.1, lookX: -0.6, brow: -0.8, browY: 0.6, mouth: 0.25, lid: 0.3, arm: 0, duration: 0.4 }, at(10.9))
  tl.to(s, { lean: -0.06, duration: 0.6, ease: "power2.inOut" }, at(11.0))

  tl.to(camera.position, { z: 17.2, duration: 12, ease: "none" }, at(0))

  // DOM.
  const ui = el.querySelector(".ui")
  const ask = ui.querySelector(".ask-wrap")
  const promises = [...ui.querySelectorAll(".promise-wrap")]
  const stamp = ui.querySelector(".stamp-wrap")
  tl.fromTo(ask.firstElementChild, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(2.6)", immediateRender: true }, at(0.7))
  tl.to(ask.firstElementChild, { rotation: 8, duration: 0.25, yoyo: true, repeat: 5, ease: "sine.inOut" }, at(1.3))
  tl.to(ask.firstElementChild, { scale: 0, autoAlpha: 0, duration: 0.25 }, at(4.2))
  promises.forEach((p, i) => {
    tl.fromTo(p.firstElementChild, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2.4)", immediateRender: true }, at(6.4 + i * 0.25))
    tl.to(p.firstElementChild, { autoAlpha: 0, duration: 0.25 }, at(8.6))
  })
  tl.fromTo(stamp.firstElementChild, { scale: 3, autoAlpha: 0, rotation: -24 }, { scale: 1, autoAlpha: 1, rotation: -10, duration: 0.3, ease: "power4.in", immediateRender: true }, at(8.8))
  tl.to(stamp.firstElementChild, { autoAlpha: 0, duration: 0.3 }, at(11.4))

  const _w = new THREE.Vector3()
  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      ram.apply(t)
      plant.smoke(t, 0.5)

      for (const f of flights) {
        const k = f.k.v
        if (k <= 0) {
          f.c.position.copy(f.from)
          continue
        }
        const cg = carts[f.ci].g
        cg.updateWorldMatrix(true, false)
        _w.copy(f.local).applyMatrix4(cg.matrixWorld)
        f.c.position.lerpVectors(f.from, _w, k)
        f.c.position.y += Math.sin(Math.PI * k) * 2.6
        f.c.rotation.z = -k * Math.PI * 2 * (k < 1 ? 1 : 0)
      }

      ask.style.transform = toPx(project(plant.g, camera, [0, 4.4, 0]))
      promises.forEach((p, i) => {
        p.style.transform = toPx(project(carts[i].g, camera, [-0.6, 3.25, 0]))
      })
      stamp.style.transform = toPx(project(carts[1].g, camera, [0, 2.0, 0]))
    },
  }
}

function toPx(p) {
  return `translate(${p.x}px, ${p.y}px)`
}

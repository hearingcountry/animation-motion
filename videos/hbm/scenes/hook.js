import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { priceTag, shelves } from "../lib/props.js"
import { createRam } from "../lib/ram.js"
import { makeScene, mat, project, shadowed } from "../_shared/lib/util.js"

export const id = "hook"

const PRICES = ["Rp450 rb", "Rp900 rb", "Rp1,6 jt"]

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 32, pos: [0.6, 2.3, 11.5], target: [0.6, 1.5, 0], ground: 0 })
  const target = new THREE.Vector3(0.6, 1.5, 0)

  const counter = shadowed(new THREE.Mesh(new RoundedBoxGeometry(18, 0.5, 5, 2, 0.08), mat(0xe8b779, 0.7)))
  counter.position.set(0, -0.25, 1.2)
  scene.add(counter)

  const sh = shelves()
  sh.position.set(0, 0, -3.2)
  scene.add(sh)

  const ram = createRam({ blinks: [1.05, 4.05, 5.6] })
  ram.root.position.set(0.7, 0, 1.4)
  ram.root.rotation.y = 0.12
  ram.root.scale.setScalar(1.1)
  scene.add(ram.root)

  // Price tag on a little stand; flips through the prices.
  const tag = priceTag(PRICES)
  const stand = tag.stand
  stand.position.set(3.55, 0, 1.0)
  stand.rotation.y = -0.28
  scene.add(stand)

  const s = ram.state
  const tag$ = { flip: 0 }

  // Mascot hops in and lands.
  tl.fromTo(s, { lift: 4.5 }, { lift: 0, duration: 0.45, ease: "power2.in" }, at(0.1))
  tl.to(s, { squash: 0.8, duration: 0.07, ease: "power1.out" }, at(0.55))
  tl.to(s, { squash: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" }, at(0.62))
  tl.to(s, { lookX: 0.8, lookY: 0.05, duration: 0.3, ease: "power2.out" }, at(0.9))

  // Price climbs twice; mascot gets more and more shocked.
  tl.to(tag$, { flip: 1, duration: 0.55, ease: "back.out(1.6)" }, at(1.25))
  tl.to(s, { brow: -0.5, browY: 0.5, mouth: 0.45, duration: 0.25, ease: "power2.out" }, at(1.5))
  tl.to(tag$, { flip: 2, duration: 0.55, ease: "back.out(1.6)" }, at(2.3))
  tl.to(s, { squash: -0.45, lift: 0.35, duration: 0.14, ease: "power2.out" }, at(2.55))
  tl.to(s, { squash: 0, lift: 0, duration: 0.5, ease: "bounce.out" }, at(2.69))
  tl.to(s, { brow: -0.9, browY: 0.9, mouth: 1, arm: 1, duration: 0.22, ease: "back.out(2)" }, at(2.55))
  tl.to(s, { sweat: 1, duration: 0.3, ease: "back.out(2)" }, at(2.85))

  // Suspicion: turns to the AI chat.
  tl.to(s, { lookX: -0.95, lookY: 0.35, duration: 0.3, ease: "power2.out" }, at(3.75))
  tl.to(s, { arm: 0.15, mouth: 0.15, duration: 0.4, ease: "power2.out" }, at(3.8))
  tl.to(s, { lid: 0.38, brow: 0.6, browY: 0, duration: 0.35, ease: "power2.out" }, at(4.3))
  tl.to(s, { lean: 0.09, turn: -0.25, duration: 0.6, ease: "power2.inOut" }, at(4.5))

  tl.to(camera.position, { z: 10.6, y: 2.15, duration: 6, ease: "none" }, at(0))

  // DOM: shop sign, red arrows, AI chat card.
  const ui = el.querySelector(".ui")
  tl.from(ui.querySelector(".shop-sign span"), { rotation: -14, y: -160, duration: 0.7, ease: "back.out(1.8)" }, at(0.15))

  const ups = [...ui.querySelectorAll(".up-wrap")]
  const upOffsets = [
    [-0.45, 2.6, 0],
    [0.45, 2.6, 0],
  ]
  ups.forEach((w, i) => {
    const up = w.firstElementChild
    tl.fromTo(up, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2.6)", immediateRender: true }, at(1.55 + i * 1.05))
  })

  const chat = ui.querySelector(".ai-chat")
  const dots = [...chat.querySelectorAll(".typing i")]
  tl.fromTo(chat, { scale: 0.2, rotationY: 30, autoAlpha: 0 }, { scale: 1, rotationY: 0, autoAlpha: 1, duration: 0.55, ease: "back.out(1.7)", immediateRender: true }, at(3.45))
  dots.forEach((d, i) => {
    tl.fromTo(d, { y: 0 }, { y: -12, duration: 0.16, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, at(3.85 + i * 0.1))
  })
  tl.to(chat.querySelector(".typing"), { autoAlpha: 0, duration: 0.15 }, at(4.6))
  tl.to(chat.querySelector(".ai-text"), { opacity: 1, duration: 0.25 }, at(4.65))
  tl.to(chat, { y: -10, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 1 }, at(4.7))

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      ram.apply(t)
      tag.set(tag$.flip, t)

      ups.forEach((w, i) => {
        const p = project(stand, camera, upOffsets[i])
        w.style.transform = `translate(${p.x}px, ${p.y + Math.sin(t * 3 + i) * 6}px)`
      })
    },
  }
}

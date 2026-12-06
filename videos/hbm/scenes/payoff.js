import * as THREE from "three"

import { cart, crate, factory, site } from "../lib/props.js"
import { createRam } from "../lib/ram.js"
import { makeScene, mat } from "../_shared/lib/util.js"

export const id = "payoff"

export function build({ tl, at, el }) {
  const { scene, camera, sun } = makeScene({ fov: 32, pos: [0.6, 2.9, 13], target: [0.6, 2.0, 0], ground: 0, light: [5, 12, 9] })
  const target = new THREE.Vector3(0.6, 2.0, 0)
  sun.shadow.camera.left = -18
  sun.shadow.camera.right = 18

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), mat(0xcfe3b3, 0.95))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // The queue keeps rolling past in the back.
  const queue = ["openai", "anthropic", "google"].map((brand, i) => {
    const c = cart(brand)
    c.g.position.set(-12 - i * 3.6, 0, -5.5)
    for (const x of [-0.5, 0.3]) {
      const k = crate(0.72)
      k.position.set(x, c.top + 0.36, 0)
      c.g.add(k)
    }
    scene.add(c.g)
    tl.to(c.g.position, { x: `+=${17}`, duration: 5.2, ease: "power1.inOut" }, at(1.6))
    return c
  })

  const lot = site()
  lot.g.position.set(4.6, 0, -1.4)
  scene.add(lot.g)
  const fresh = factory({ label: "Pabrik baru", seed: 33 })
  fresh.g.position.set(4.6, 0, -1.4)
  fresh.g.scale.setScalar(0.001)
  scene.add(fresh.g)

  const ram = createRam({ blinks: [1.2, 3.6, 6.2] })
  ram.root.position.set(-2.6, 0, 1.4)
  ram.root.rotation.y = 0.2
  scene.add(ram.root)

  const prog = { v: 0.35 }
  tl.to(prog, { v: 1, duration: 3.6, ease: "power1.inOut" }, at(0.4))
  tl.to(lot.g.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.3, ease: "power2.in" }, at(4.2))
  tl.to(fresh.g.scale, { x: 1, y: 1, z: 1, duration: 0.7, ease: "back.out(1.8)" }, at(4.4))

  const s = ram.state
  tl.to(s, { arm: 1, brow: -0.45, browY: 0.5, mouth: 0.3, lean: 0.06, duration: 0.35, ease: "back.out(2)" }, at(0.4))
  tl.to(s, { lift: 0.15, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, at(0.5))
  tl.to(s, { arm: 0.15, lean: 0, duration: 0.35 }, at(2.2))
  tl.to(s, { lookX: 0.7, lookY: 0.35, turn: 0.35, brow: 0.2, browY: 0, mouth: 0.15, duration: 0.4, ease: "power2.out" }, at(2.9))
  tl.to(s, { lookX: 0, lookY: 0, turn: 0, lid: 0, brow: -0.25, browY: 0.4, mouth: 0, smile: 1, duration: 0.3 }, at(4.4))
  tl.to(s, { lift: 0.9, squash: -0.4, duration: 0.25, ease: "power2.out" }, at(4.5))
  tl.to(s, { lift: 0, squash: 0, duration: 0.45, ease: "bounce.out" }, at(4.75))
  tl.to(s, { arm: 0.75, duration: 0.3, ease: "back.out(2)" }, at(4.6))

  tl.to(camera.position, { z: 12, duration: 7, ease: "none" }, at(0))

  const ui = el.querySelector(".ui")
  const card = ui.querySelector(".end")
  tl.fromTo(card, { y: -60, autoAlpha: 0, scale: 0.9 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.8)", immediateRender: true }, at(4.5))
  const sparks = [...ui.querySelectorAll(".spark")]
  sparks.forEach((sp, i) => {
    tl.fromTo(sp, { scale: 0, rotation: 0 }, { scale: 1, rotation: 90, duration: 0.5, ease: "back.out(3)", immediateRender: true }, at(4.6 + i * 0.07))
  })

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      ram.apply(t)
      lot.set(prog.v, t)
      fresh.smoke(t, 0.4)
      queue.forEach((c, i) => {
        c.g.position.y = Math.abs(Math.sin(t * 10 + i)) * 0.02
      })
    },
  }
}

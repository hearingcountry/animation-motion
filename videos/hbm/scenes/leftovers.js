import * as THREE from "three"

import { basket, cart, crate, factory } from "../lib/props.js"
import { createRam } from "../lib/ram.js"
import { makeScene, mat } from "../_shared/lib/util.js"

export const id = "leftovers"

export function build({ tl, at }) {
  const { scene, camera } = makeScene({ fov: 30, pos: [0.4, 2.2, 7.6], target: [0.4, 1.15, 0], ground: 0, light: [4, 10, 8] })
  const target = new THREE.Vector3(0.4, 1.15, 0)

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), mat(0xd6e8c0, 0.95))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const plant = factory({ label: "Pabrik RAM", seed: 21 })
  plant.g.position.set(-4.2, 0, -1.6)
  plant.g.rotation.y = 0.35
  scene.add(plant.g)

  // AI carts leave in the back, loaded.
  const leaving = ["openai", "anthropic", "google"].map((brand, i) => {
    const c = cart(brand)
    c.g.position.set(1.5 + i * 3.4, 0, -4.5)
    for (const [x, y, z] of [
      [-0.5, 0.36, -0.36],
      [-0.5, 0.36, 0.36],
      [0.3, 0.36, -0.36],
      [0.3, 0.36, 0.36],
      [-0.1, 1.08, 0],
    ]) {
      const k = crate(0.72)
      k.position.set(x, c.top + y, z)
      c.g.add(k)
    }
    scene.add(c.g)
    tl.to(c.g.position, { x: `+=${12}`, duration: 3.4, ease: "power1.in" }, at(0.2 + i * 0.1))
    return c
  })

  const ram = createRam({ blinks: [0.6, 2.2] })
  ram.root.position.set(-0.2, 0, 0.6)
  ram.root.rotation.y = 0.2
  scene.add(ram.root)
  const bk = basket()
  bk.position.set(1.75, 0, 1.0)
  bk.rotation.y = -0.2
  scene.add(bk)

  const one = crate(0.42)
  one.position.set(1.75, 3.5, 1.0)
  scene.add(one)
  tl.fromTo(one.position, { y: 3.5 }, { y: 0.08 + 0.21, duration: 0.55, ease: "bounce.out", immediateRender: true }, at(0.9))
  tl.fromTo(one.rotation, { z: 0.8 }, { z: 0, duration: 0.55, ease: "power2.out", immediateRender: true }, at(0.9))

  const s = ram.state
  tl.set(s, { lookX: 0.6, lookY: 0.7, brow: -0.6, browY: 0.5, mouth: 0.3 }, at(0))
  tl.to(s, { lookX: 0.75, lookY: -0.55, duration: 0.3 }, at(1.0))
  tl.to(s, { squash: 0.3, duration: 0.08 }, at(1.45))
  tl.to(s, { squash: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" }, at(1.53))
  tl.to(s, { lookX: 0, lookY: 0, lid: 0.45, brow: 0.35, browY: 0, mouth: 0.05, duration: 0.35, ease: "power2.out" }, at(2.5))

  tl.to(camera.position, { z: 6.6, duration: 4, ease: "none" }, at(0))

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      ram.apply(t)
      plant.smoke(t, 0.5)
      leaving.forEach((c, i) => {
        c.g.position.y = Math.abs(Math.sin(t * 12 + i)) * 0.02
      })
    },
  }
}

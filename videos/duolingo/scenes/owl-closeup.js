import * as THREE from "three"

import { createOwl } from "../lib/owl.js"
import { makeScene } from "../_shared/lib/util.js"

export const id = "owl-closeup"

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 30, pos: [0, 1.3, 9.5], target: [0, 1.1, 0], ground: 0.3, light: [-3, 6, 7] })
  const glow = new THREE.PointLight(0xd8ff7a, 18, 12, 2)
  glow.position.set(2.5, 2.4, 2)
  scene.add(glow)

  const owl = createOwl({ blinks: [1.2] })
  scene.add(owl.root)
  const s = owl.state
  s.lookX = 0.45
  s.lookY = 0.1

  const cam = { z: 9.5, y: 1.3, ty: 1.1 }
  tl.to(cam, { z: 4.0, y: 1.36, ty: 1.3, duration: 2.6, ease: "power2.inOut" }, at(0))
  tl.to(cam, { z: 3.5, duration: 3.4, ease: "none" }, at(2.6))

  tl.to(s, { lookX: 0, lookY: 0, duration: 0.35, ease: "power2.out" }, at(1.6))
  tl.to(s, { lid: 0.48, brow: 0.55, browY: -0.2, duration: 0.55, ease: "power2.inOut" }, at(3.1))
  tl.to(s, { lean: 0.09, turn: -0.12, mouth: 0.25, duration: 0.6, ease: "power2.inOut" }, at(3.2))
  tl.to(s, { lookX: -0.25, duration: 0.4, ease: "power2.out" }, at(4.6))

  const rays = el.querySelector(".rays")
  return {
    scene,
    camera,
    update(t) {
      camera.position.set(Math.sin(t * 0.7) * 0.06, cam.y, cam.z)
      camera.lookAt(0, cam.ty, 0)
      owl.apply(t)
      rays.style.transform = `rotate(${(t * 4).toFixed(2)}deg)`
    },
  }
}

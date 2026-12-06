import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { makeScene, mat, shadowed } from "../_shared/lib/util.js"

export const id = "intro"

export function build({ tl, at, cue, el }) {
  const { scene, camera } = makeScene({ pos: [0, 2.4, 9], target: [0, 1, 0] })

  const box = shadowed(new THREE.Mesh(new RoundedBoxGeometry(2, 2, 2, 6, 0.3), mat(0x1d9bf0)))
  box.position.y = 1
  scene.add(box)

  const title = el.querySelector(".title")
  gsap.set(title, { opacity: 0, y: -30 })
  tl.to(title, { opacity: 1, y: 0, duration: 0.6, ease: "back.out(2)" }, at(0.3))
  tl.fromTo(box.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: "back.out(1.8)" }, at(0.2))
  // Keyed to line 2: the box jumps when its voice starts.
  tl.to(box.position, { y: 1.5, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1 }, cue(2))
  tl.to(camera.position, { z: 7.5, duration: 10, ease: "none" }, at(0))

  return {
    scene,
    camera,
    update(t) {
      box.rotation.y = t * 0.6
      camera.lookAt(0, 1, 0)
    },
  }
}

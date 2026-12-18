import * as THREE from "three"

import { emberLight, flickerEmber, makeToonScene, outlined, steamGroup, toonMat, waterMaterial } from "../_shared/lib/toon.js"
import { H, W } from "../_shared/lib/util.js"

export const id = "intro"

export function build({ tl, at, cue, el }) {
  const portrait = H > W
  const { scene, camera } = makeToonScene({
    fov: portrait ? 38 : 32,
    pos: portrait ? [0, 3.9, 11.6] : [0, 3.2, 8.6],
    target: [0, 0.75, 0],
    ground: 0,
  })

  // Animated cel-shaded river water plane.
  const waterMat = waterMaterial({ deep: 0x1d686b, shallow: 0x4ca999, foam: 0xeefcf7 })
  const water = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), waterMat)
  water.rotation.x = -Math.PI / 2
  water.position.y = -0.15
  scene.add(water)

  const diorama = new THREE.Group()
  scene.add(diorama)

  // Flat mossy river stone island.
  const rock = outlined(new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.95, 0.55, 16), toonMat(0x7c8679)), { thickness: 0.04 })
  rock.position.y = 0.05
  diorama.add(rock)

  const moss = outlined(new THREE.Mesh(new THREE.CylinderGeometry(2.42, 2.55, 0.14, 16), toonMat(0x5b8e49)), { thickness: 0.028 })
  moss.position.y = 0.34
  diorama.add(moss)

  // Ring of campfire stones + glowing charcoal embers.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const pebble = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), toonMat(0x69706a)), { thickness: 0.025 })
    pebble.position.set(Math.cos(a) * 1.15, 0.52, Math.sin(a) * 1.15)
    pebble.scale.set(1.15, 0.72, 1)
    pebble.rotation.y = a
    diorama.add(pebble)
  }

  const coal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.95, 0.18, 12),
    toonMat(0xff6b24, { steps: 2, emissive: 0xff4d12, emissiveIntensity: 0.85 }),
  )
  coal.position.y = 0.48
  diorama.add(coal)
  const fire = emberLight(diorama, [0, 0.72, 0], { base: 2.5 })

  // Cast-iron skillet resting over the stones, filled with golden broth/omelet + mushrooms.
  const potGroup = new THREE.Group()
  potGroup.position.y = 0.92
  potGroup.rotation.y = 0.48
  diorama.add(potGroup)

  const pan = outlined(new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.08, 0.38, 24), toonMat(0x3a3735)), { thickness: 0.036 })
  potGroup.add(pan)

  const handle = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.11, 0.24), toonMat(0x3a3735)), { thickness: 0.026 })
  handle.position.set(1.62, 0.12, 0)
  handle.rotation.z = 0.14
  potGroup.add(handle)

  const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.05, 0.08, 24), toonMat(0xf4be3c, { steps: 3 }))
  dish.position.y = 0.17
  potGroup.add(dish)

  // Three stylized mushrooms + chopped green scallion rings on top.
  const caps = [
    [-0.38, 0.23, -0.18, 0.22],
    [0.34, 0.23, 0.12, 0.24],
    [-0.04, 0.23, 0.34, 0.2],
  ]
  for (const [x, y, z, r] of caps) {
    const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), toonMat(0x9a8470)), { thickness: 0.018 })
    m.position.set(x, y, z)
    m.scale.set(1.2, 0.5, 0.9)
    potGroup.add(m)
  }
  const scallions = [
    [-0.14, 0.23, 0.04],
    [0.2, 0.23, -0.28],
    [-0.52, 0.23, 0.2],
    [0.52, 0.23, -0.04],
    [0.08, 0.23, -0.08],
  ]
  for (const [x, y, z] of scallions) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.032, 8, 14), toonMat(0x3b9644, { steps: 2 }))
    ring.rotation.x = Math.PI / 2
    ring.position.set(x, y, z)
    potGroup.add(ring)
  }

  // Rising cel-shaded steam wisps.
  const steam = steamGroup(17, { count: 8, height: 2.3, spread: 0.55, radius: 0.24, opacity: 0.52 })
  steam.group.position.set(0, 1.25, 0)
  diorama.add(steam.group)

  const title = el.querySelector(".title")
  gsap.set(title, { opacity: 0, y: -26 })
  tl.to(title, { opacity: 1, y: 0, duration: 0.65, ease: "back.out(1.8)" }, at(0.25))
  tl.fromTo(diorama.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: "back.out(1.5)" }, at(0.1))

  // Optional beat keyed to line 2 (skipped cleanly if CUES is empty for silent ASMR).
  if (el.closest("#stage") && document.querySelectorAll("#subs .sub").length >= 0) {
    try {
      tl.to(potGroup.position, { y: 1.08, duration: 0.28, ease: "power2.out", yoyo: true, repeat: 1 }, cue(2))
    } catch {
      /* silent video without cue 2 */
    }
  }
  tl.to(camera.position, { z: portrait ? 10.2 : 7.4, y: portrait ? 3.5 : 2.9, duration: 10, ease: "none" }, at(0))

  return {
    scene,
    camera,
    update(t) {
      waterMat.uniforms.uTime.value = t
      steam.update(t)
      flickerEmber(fire, t, { base: 2.5, amp: 0.55 })
      diorama.rotation.y = Math.sin(t * 0.35) * 0.16
      camera.lookAt(0, 0.85, 0)
    },
  }
}

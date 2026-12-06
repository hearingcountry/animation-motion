import * as THREE from "three"

import { factory } from "../lib/props.js"
import { makeScene, mat, rng, shadowed } from "../_shared/lib/util.js"

export const id = "few-makers"

const MAKERS = [
  ["samsung", -4.6],
  ["skhynix", 0],
  ["micron", 4.6],
]

function tree(r) {
  const g = new THREE.Group()
  const trunk = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.6, 10), mat(0x8a5a2b, 0.7)))
  trunk.position.y = 0.3
  const crown = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.6 + r * 0.3, 1.5 + r * 0.6, 14), mat(r > 0.5 ? 0x3f9b3a : 0x4fb548, 0.6)))
  crown.position.y = 1.2 + r * 0.3
  g.add(trunk, crown)
  return g
}

function house(color) {
  const g = new THREE.Group()
  const body = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 1.0), mat(0xfaf3e6, 0.7)))
  body.position.y = 0.4
  const roof = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.6, 4), mat(color, 0.6)))
  roof.position.y = 1.1
  roof.rotation.y = Math.PI / 4
  g.add(body, roof)
  return g
}

export function build({ tl, at, el }) {
  const { scene, camera, sun } = makeScene({ fov: 32, pos: [-4.6, 3.6, 13], target: [-4.6, 2.0, 0], ground: 0, light: [6, 14, 8] })
  const target = new THREE.Vector3(-4.6, 2.0, 0)
  sun.shadow.camera.left = -30
  sun.shadow.camera.right = 30
  sun.shadow.camera.top = 30
  sun.shadow.camera.bottom = -30

  const land = new THREE.Mesh(new THREE.CircleGeometry(60, 64), mat(0x8fd16a, 0.95))
  land.rotation.x = -Math.PI / 2
  land.receiveShadow = true
  scene.add(land)

  const plot = new THREE.Mesh(new THREE.CircleGeometry(8.2, 48), mat(0xd9e7c4, 0.9))
  plot.rotation.x = -Math.PI / 2
  plot.position.set(0, 0.01, 0.2)
  plot.receiveShadow = true
  scene.add(plot)

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(8.6, 9.3, 64),
    new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.95 }),
  )
  ring.rotation.x = -Math.PI / 2
  ring.position.set(0, 0.03, 0.2)
  scene.add(ring)

  const plants = MAKERS.map(([brand, x], i) => {
    const f = factory({ brand, seed: i + 3 })
    f.g.position.set(x, 0, 0)
    scene.add(f.g)
    return f
  })

  // Empty world around the cluster: lots of land, no other factories.
  const r = rng(77)
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2
    const d = 11 + r() * 36
    const x = Math.cos(a) * d
    const z = Math.sin(a) * d
    const k = r()
    const obj = k < 0.78 ? tree(r()) : house([0xff6b3d, 0x1d9bf0, 0x7a45ff][Math.floor(r() * 3)])
    obj.position.set(x, 0, z)
    obj.rotation.y = r() * Math.PI
    obj.scale.setScalar(0.9 + r() * 0.6)
    scene.add(obj)
  }

  // Pan past each factory, then crane up to show how alone they are.
  tl.to(camera.position, { x: 4.6, duration: 3.4, ease: "power1.inOut" }, at(0.2))
  tl.to(target, { x: 4.6, duration: 3.4, ease: "power1.inOut" }, at(0.2))
  tl.to(camera.position, { x: 0, y: 30, z: 30, duration: 3.0, ease: "power2.inOut" }, at(3.9))
  tl.to(target, { x: 0, y: 0, z: -3, duration: 3.0, ease: "power2.inOut" }, at(3.9))
  tl.fromTo(ring.scale, { x: 0.001, y: 0.001 }, { x: 1, y: 1, duration: 0.6, ease: "back.out(2)", immediateRender: true }, at(5.6))

  // DOM counter: 1, 2, 3 as the camera passes each factory.
  const ui = el.querySelector(".ui")
  const num = ui.querySelector(".count b")
  const pill = ui.querySelector(".count")
  tl.fromTo(pill, { y: -140, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: "back.out(1.8)", immediateRender: true }, at(0.3))
  const n = { v: 0 }
  ;[0.5, 1.9, 3.3].forEach((s, i) => {
    tl.set(n, { v: i + 1 }, at(s))
    tl.fromTo(num, { scale: 1.6 }, { scale: 1, duration: 0.4, ease: "back.out(3)", immediateRender: false }, at(s))
  })
  const badge = ui.querySelector(".only")
  tl.fromTo(badge, { scale: 0, rotation: -20 }, { scale: 1, rotation: -6, duration: 0.5, ease: "back.out(2.6)", immediateRender: true }, at(6.0))

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      plants.forEach((p, i) => p.smoke(t + i * 0.3, 0.45))
      num.textContent = String(n.v)
    },
  }
}

import * as THREE from "three"

import { crate, factory, site } from "../lib/props.js"
import { createRam } from "../lib/ram.js"
import { makeScene, mat, project } from "../_shared/lib/util.js"

export const id = "cant-build"

const OUT = 9

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 32, pos: [-3.0, 3.6, 14.5], target: [-3.0, 2.3, 0], ground: 0, light: [5, 12, 8] })
  const target = new THREE.Vector3(-3.0, 2.3, 0)

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), mat(0xcfe3b3, 0.95))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 6), mat(0x9aa3b2, 0.9))
  road.rotation.x = -Math.PI / 2
  road.position.set(-4.2, 0.005, 4)
  road.receiveShadow = true
  scene.add(road)

  const plant = factory({ seed: 9 })
  plant.g.position.set(-4.2, 0, 0)
  scene.add(plant.g)

  // Crates leave the door at a steady (capped) rate.
  const crates = []
  for (let i = 0; i < OUT; i++) {
    const c = crate(0.55)
    c.position.set(-4.2, 0.28, 1.3)
    scene.add(c)
    crates.push(c)
  }

  const lot = site()
  lot.g.position.set(5.2, 0, -0.4)
  scene.add(lot.g)

  const ram = createRam({ blinks: [5.4, 7.6] })
  ram.root.position.set(8.4, 0, 1.4)
  ram.root.rotation.y = -0.5
  ram.root.scale.setScalar(0.75)
  scene.add(ram.root)

  const work = { v: 0, progress: 0 }
  tl.to(work, { v: 1, duration: 1.4, ease: "power2.in" }, at(0.6))
  tl.to(work, { progress: 0.35, duration: 4.6, ease: "none" }, at(4.3))

  tl.to(camera.position, { x: 4.6, z: 15.5, duration: 1.3, ease: "power2.inOut" }, at(3.9))
  tl.to(target, { x: 4.6, y: 2.4, duration: 1.3, ease: "power2.inOut" }, at(3.9))

  const s = ram.state
  tl.set(s, { lid: 0.4, brow: -0.2, lookX: -0.7 }, at(0))
  tl.to(s, { lookX: -0.3, lookY: 0.4, duration: 0.4 }, at(6.0))
  tl.to(s, { lean: -0.08, duration: 0.6, ease: "power2.inOut" }, at(6.2))
  tl.to(s, { sweat: 0.8, mouth: 0.35, duration: 0.3 }, at(7.6))

  // DOM: speed gauge on the factory, year calendar on the site.
  const ui = el.querySelector(".ui")
  const gaugeWrap = ui.querySelector(".gauge-wrap")
  const needle = ui.querySelector(".needle")
  const maxPill = ui.querySelector(".max")
  const calWrap = ui.querySelector(".cal-wrap")
  const calNum = ui.querySelector(".year b")
  tl.fromTo(gaugeWrap.firstElementChild, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(2)", immediateRender: true }, at(0.3))
  tl.fromTo(needle, { rotation: -80 }, { rotation: 82, duration: 1.4, ease: "power2.in", immediateRender: true }, at(0.6))
  tl.fromTo(maxPill, { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: true }, at(2.0))
  tl.to(gaugeWrap.firstElementChild, { scale: 0.6, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, at(3.9))
  tl.fromTo(calWrap.firstElementChild, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(2)", immediateRender: true }, at(4.9))
  const year = { v: 1 }
  ;[5.9, 6.9, 7.9].forEach((t0, i) => {
    tl.set(year, { v: i + 2 }, at(t0))
    tl.fromTo(calNum, { rotationX: -90 }, { rotationX: 0, duration: 0.35, ease: "back.out(2)", immediateRender: false }, at(t0))
  })

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      ram.apply(t)
      const w = work.v
      plant.smoke(t, 0.35 + w * 0.9)
      plant.g.position.x = -4.2 + Math.sin(t * 47) * 0.025 * w
      plant.g.scale.y = 1 + Math.max(0, Math.sin(t * 13)) * 0.02 * w
      crates.forEach((c, i) => {
        const k = (t - 1.0) * 1.1 - i / 2.2
        const p = k - Math.floor(k)
        c.visible = k >= 0 && t < 5.4
        c.position.z = 1.4 + p * 2.4
        c.scale.setScalar(0.55 * Math.min(1, p * 8) * Math.min(1, (1 - p) * 8))
      })
      lot.set(work.progress, t)
      calNum.textContent = String(year.v)
      gaugeWrap.style.transform = toPx(project(plant.g, camera, [3.9, 2.6, 0]))
      calWrap.style.transform = toPx(project(lot.g, camera, [-2.6, 3.3, 0]))
    },
  }
}

function toPx(p) {
  return `translate(${p.x}px, ${p.y}px)`
}

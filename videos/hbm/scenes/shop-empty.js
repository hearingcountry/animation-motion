import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { person, priceTag, shelves } from "../lib/props.js"
import { canvasTexture, makeScene, mat, project, shadowed } from "../_shared/lib/util.js"

export const id = "shop-empty"

const PRICES = ["Rp1,6 jt", "Rp2,4 jt", "Rp3,2 jt"]
const CROWD = [
  [-5.2, 2.2, 0x7a45ff],
  [-4.1, 3.0, 0xff6b3d],
  [-3.1, 2.1, 0x20c46b],
  [-2.0, 2.9, 0x1d9bf0],
  [-0.9, 2.2, 0xffc83d],
  [0.2, 3.1, 0xff3b5c],
  [1.3, 2.3, 0x2b70c9],
  [2.4, 3.0, 0x9ed93a],
  [3.3, 2.2, 0xce82ff],
]
const SKIN = [0xf2c9a0, 0xc98e62, 0x8d5a3b, 0xf6d7b8]

function shutterTexture() {
  const tex = canvasTexture(64, 256, (g, w, h) => {
    g.fillStyle = "#b8c0cc"
    g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 16) {
      g.fillStyle = "#9aa3b2"
      g.fillRect(0, y, w, 4)
      g.fillStyle = "#d4dae3"
      g.fillRect(0, y + 4, w, 3)
    }
  })
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1, 3)
  return tex
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 32, pos: [0.4, 3.0, 14], target: [0.4, 2.3, 0], ground: 0 })
  const target = new THREE.Vector3(0.4, 2.3, 0)

  const floor = shadowed(new THREE.Mesh(new RoundedBoxGeometry(18, 0.5, 8, 2, 0.08), mat(0xe8b779, 0.7)))
  floor.position.set(0, -0.25, 1.5)
  scene.add(floor)

  const sh = shelves({ fill: 0.07, seed: 5 })
  sh.position.set(0, 0, -3.2)
  scene.add(sh)

  const shutter = shadowed(new THREE.Mesh(new THREE.BoxGeometry(15.4, 3.4, 0.12), mat(0xffffff, 0.5, { map: shutterTexture() })))
  shutter.position.set(0, 7.6, -2.55)
  scene.add(shutter)
  const rail = shadowed(new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.3, 0.35), mat(0x3a4250, 0.5)))
  rail.position.set(0, 6.0, -2.5)
  scene.add(rail)

  const crowd = CROWD.map(([x, z, color], i) => {
    const p = person(color, SKIN[i % SKIN.length])
    p.position.set(x, 0, z)
    p.rotation.y = (x < 0 ? 0.15 : -0.15) + Math.PI
    p.scale.setScalar(1.0)
    scene.add(p)
    tl.fromTo(p.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.35, ease: "back.out(2.4)", immediateRender: true }, at(0.6 + i * 0.16))
    return p
  })

  const tag = priceTag(PRICES, { hotFrom: 0 })
  tag.stand.position.set(4.9, 0, 2.2)
  tag.stand.rotation.y = -0.3
  scene.add(tag.stand)
  const flip = { k: 0 }
  tl.to(flip, { k: 1, duration: 0.55, ease: "back.out(1.6)" }, at(3.1))
  tl.to(flip, { k: 2, duration: 0.55, ease: "back.out(1.6)" }, at(4.2))

  tl.to(shutter.position, { y: 4.9, duration: 0.9, ease: "bounce.out" }, at(0.2))
  tl.to(camera.position, { z: 13, duration: 6, ease: "none" }, at(0))

  const ui = el.querySelector(".ui")
  const sold = ui.querySelector(".sold-wrap")
  tl.fromTo(sold.firstElementChild, { rotation: -30, scale: 0 }, { rotation: 0, scale: 1, duration: 0.8, ease: "elastic.out(1, 0.45)", immediateRender: true }, at(1.0))
  tl.from(ui.querySelector(".shop-sign span"), { rotation: -14, y: -160, duration: 0.6, ease: "back.out(1.8)" }, at(0.1))
  const ups = [...ui.querySelectorAll(".up-wrap")]
  ups.forEach((w, i) => {
    tl.fromTo(w.firstElementChild, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2.6)", immediateRender: true }, at(3.4 + i * 1.1))
  })
  const offsets = [
    [-0.45, 2.6, 0],
    [0.45, 2.6, 0],
  ]

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      tag.set(flip.k, t)
      crowd.forEach((p, i) => {
        p.position.y = Math.abs(Math.sin(t * 5 + i * 1.3)) * 0.12
      })
      const sp = project(shutter, camera, [0, -1.45, 0.1])
      sold.style.transform = `translate(${sp.x}px, ${sp.y}px)`
      ups.forEach((w, i) => {
        const p = project(tag.stand, camera, offsets[i])
        w.style.transform = `translate(${p.x}px, ${p.y + Math.sin(t * 3 + i) * 6}px)`
      })
    },
  }
}

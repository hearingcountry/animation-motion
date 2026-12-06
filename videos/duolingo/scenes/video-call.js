import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { makeScene, mat, project } from "../_shared/lib/util.js"

export const id = "video-call"

const SKIN = 0xffd3b4

function avatar({ hair, shirt, bun }) {
  const g = new THREE.Group()
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(shirt, 0.6),
  )
  body.scale.set(1, 0.78, 0.55)
  body.position.y = -1.42
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.4, 20), mat(0xf3bf9c, 0.6))
  neck.position.y = -0.62
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), mat(SKIN, 0.55))
  head.scale.set(1, 1.04, 0.85)
  head.position.y = -0.02
  g.add(body, neck, head)

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.67, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mat(hair, 0.65),
  )
  hairCap.scale.set(1, 1.02, 0.9)
  hairCap.position.set(0, 0.02, -0.04)
  hairCap.rotation.x = -0.25
  g.add(hairCap)
  if (bun) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), mat(hair, 0.65))
    b.position.set(0, 0.78, -0.05)
    g.add(b)
  } else {
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), mat(hair, 0.65))
    tail.scale.set(0.8, 1.5, 0.8)
    tail.position.set(0.62, -0.25, -0.2)
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.055, 12, 48), mat(0xffc800, 0.5))
    band.rotation.x = Math.PI / 2 - 0.35
    band.position.y = 0.3
    band.scale.z = 0.88
    g.add(tail, band)
  }

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), mat(0x1b1b1b, 0.3))
    eye.position.set(s * 0.22, 0.06, 0.5)
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat(0xff9aa6, 0.7))
    cheek.scale.set(1.3, 0.8, 0.4)
    cheek.position.set(s * 0.36, -0.12, 0.44)
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.14, 4, 8), mat(0x4a2a14, 0.6))
    brow.rotation.z = Math.PI / 2 - s * 0.12
    brow.position.set(s * 0.22, 0.23, 0.5)
    g.add(eye, cheek, brow)
  }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), mat(0xb3243b, 0.5))
  mouth.scale.set(1.3, 0.35, 0.4)
  mouth.position.set(0, -0.24, 0.5)
  g.add(mouth)
  return { g, mouth }
}

function card(color, who) {
  const g = new THREE.Group()
  const frame = new THREE.Mesh(new RoundedBoxGeometry(3.6, 3.2, 0.3, 4, 0.14), mat(0xf7f7f7, 0.5))
  frame.position.z = -0.1
  const screen = new THREE.Mesh(new RoundedBoxGeometry(3.32, 2.92, 0.3, 4, 0.14), mat(color, 0.55))
  const a = avatar(who)
  a.g.position.set(0, 0.05, 0.12)
  a.g.scale.setScalar(1.02)
  g.add(frame, screen, a.g)
  return { g, mouth: a.mouth }
}

// Mouth flaps while a speaker's line is on screen.
function talk(t, from, to) {
  if (t < from || t > to) return 0.8
  return 0.9 + Math.abs(Math.sin((t - from) * 17)) * 1.8
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 30, pos: [0, 0, 12], target: [0, 0, 0], ground: 0, light: [3, 6, 8] })

  const a = card(0x2b6fd6, { hair: 0x7a3e1d, shirt: 0xe8506a })
  const b = card(0x29b0f2, { hair: 0xff7ac8, shirt: 0xffd21f, bun: true })
  scene.add(a.g, b.g)

  const A = { x: -2.3, y: 0.95, ry: 0.22, rz: -0.05 }
  const B = { x: 2.15, y: -1.15, ry: -0.24, rz: 0.05 }
  const inA = { k: 0 }
  const inB = { k: 0 }
  tl.to(inA, { k: 1, duration: 0.9, ease: "back.out(1.4)" }, at(0.1))
  tl.to(inB, { k: 1, duration: 0.9, ease: "back.out(1.4)" }, at(0.35))

  const ui = el.querySelector(".ui")
  tl.from(ui.querySelectorAll(".ctl"), { y: -90, autoAlpha: 0, duration: 0.5, ease: "back.out(2)", stagger: 0.07 }, at(0.3))

  const say = [...ui.querySelectorAll(".bubble-wrap")]
  tl.from(say[0].firstElementChild, { scale: 0, autoAlpha: 0, duration: 0.4, ease: "back.out(2.4)" }, at(0.9))
  tl.from(say[1].firstElementChild, { scale: 0, autoAlpha: 0, duration: 0.4, ease: "back.out(2.4)" }, at(3.4))
  tl.to(say[0].firstElementChild, { autoAlpha: 0.35, duration: 0.3 }, at(3.4))

  const zoom = { z: 13.6 }
  tl.to(zoom, { z: 12.4, duration: 7, ease: "none" }, at(0))

  return {
    scene,
    camera,
    update(t) {
      camera.position.set(Math.sin(t * 0.6) * 0.35, Math.sin(t * 0.45) * 0.2, zoom.z)
      camera.lookAt(0, 0, 0)

      a.g.position.set(A.x, A.y + Math.sin(t * 1.5) * 0.12 - (1 - inA.k) * 7, 0)
      a.g.rotation.set(Math.sin(t * 1.1) * 0.04 + (1 - inA.k) * 0.8, A.ry + Math.sin(t * 0.9) * 0.05, A.rz)
      b.g.position.set(B.x, B.y + Math.sin(t * 1.5 + 1.8) * 0.12 - (1 - inB.k) * 7, 0.4)
      b.g.rotation.set(Math.sin(t * 1.2 + 1) * 0.04 + (1 - inB.k) * 0.8, B.ry + Math.sin(t * 0.8 + 2) * 0.05, B.rz)

      a.mouth.scale.y = 0.35 * talk(t, 1.0, 2.6)
      b.mouth.scale.y = 0.35 * talk(t, 3.5, 4.8)

      const pa = project(a.g, camera, [1.95, 0.55, 0.2])
      say[0].style.transform = `translate(${pa.x.toFixed(1)}px, ${pa.y.toFixed(1)}px)`
      const pb = project(b.g, camera, [-1.95, 0.75, 0.2])
      say[1].style.transform = `translate(${pb.x.toFixed(1)}px, ${pb.y.toFixed(1)}px)`
    },
  }
}

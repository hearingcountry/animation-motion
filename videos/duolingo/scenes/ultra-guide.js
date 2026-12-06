import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { canvasTexture, makeScene, mat, roundRect, shadowed } from "../_shared/lib/util.js"

export const id = "ultra-guide"

/** Owl app icon drawn in 2D, centered at (cx, cy) with size s. */
export function drawOwlIcon(g, cx, cy, s) {
  const x = cx - s / 2
  const y = cy - s / 2
  roundRect(g, x, y, s, s, s * 0.24)
  g.fillStyle = "#58cc02"
  g.fill()
  g.fillStyle = "#4cb000"
  g.beginPath()
  g.ellipse(cx, y + s * 0.92, s * 0.32, s * 0.1, 0, 0, Math.PI * 2)
  g.fill()
  for (const sx of [-1, 1]) {
    g.fillStyle = "#ffffff"
    g.beginPath()
    g.ellipse(cx + sx * s * 0.19, cy - s * 0.05, s * 0.16, s * 0.18, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = "#1b1b1b"
    g.beginPath()
    g.ellipse(cx + sx * s * 0.17, cy - s * 0.03, s * 0.08, s * 0.1, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = "#3b8a00"
    g.save()
    g.translate(cx + sx * s * 0.19, cy - s * 0.27)
    g.rotate(sx * 0.18)
    roundRect(g, -s * 0.12, -s * 0.025, s * 0.24, s * 0.05, s * 0.025)
    g.fill()
    g.restore()
  }
  g.fillStyle = "#ff9600"
  g.beginPath()
  g.moveTo(cx - s * 0.08, cy + s * 0.13)
  g.lineTo(cx + s * 0.08, cy + s * 0.13)
  g.lineTo(cx, cy + s * 0.25)
  g.closePath()
  g.fill()
}

function cover() {
  return canvasTexture(660, 860, (g, w, h) => {
    roundRect(g, 0, 0, w, h, 40)
    g.fillStyle = "#ffffff"
    g.fill()
    roundRect(g, 30, 30, w - 60, 470, 28)
    g.fillStyle = "#14300a"
    g.fill()
    drawOwlIcon(g, 150, 160, 170)
    g.fillStyle = "#ffffff"
    g.font = "900 78px Nunito"
    g.textBaseline = "alphabetic"
    g.fillText("ULTRA Guide", 64, 430)
    g.fillStyle = "#ebe7e0"
    for (const [y, ww] of [
      [560, 470],
      [620, 420],
      [680, 450],
      [740, 330],
    ]) {
      roundRect(g, 64, y, ww, 26, 13)
      g.fill()
    }
  })
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 30, pos: [0, 0, 12], target: [0, 0, 0], ground: 0, light: [-2, 5, 9] })

  const book = new THREE.Group()
  const body = shadowed(new THREE.Mesh(new RoundedBoxGeometry(3.4, 4.4, 0.34, 4, 0.14), mat(0xf6f4ef, 0.6)))
  const pages = new THREE.Mesh(new RoundedBoxGeometry(3.25, 4.25, 0.3, 2, 0.08), mat(0xe8e2d6, 0.8))
  pages.position.set(0.06, -0.04, -0.06)
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 4.3),
    new THREE.MeshStandardMaterial({ map: cover(), transparent: true, roughness: 0.5 }),
  )
  face.position.z = 0.172
  book.add(pages, body, face)
  scene.add(book)

  const enter = { k: 0 }
  tl.to(enter, { k: 1, duration: 1.1, ease: "power3.out" }, at(0.1))
  book.scale.setScalar(0.86)
  const zoom = { z: 13 }
  tl.to(zoom, { z: 12.2, duration: 8, ease: "none" }, at(0))

  const ui = el.querySelector(".ui")
  tl.from(ui.querySelector(".chat"), { x: 260, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, at(0.6))
  const msgs = [...ui.querySelectorAll(".msg")]
  ;[1.4, 2.4, 3.1, 4.6].forEach((time, i) => {
    tl.from(msgs[i], { y: 30, scale: 0.85, autoAlpha: 0, duration: 0.4, ease: "back.out(2)" }, at(time))
  })
  tl.from(ui.querySelector(".cta"), { yPercent: 110, duration: 0.6, ease: "power3.out" }, at(5.3))
  tl.from(ui.querySelector(".cta span"), { y: 30, autoAlpha: 0, duration: 0.4, ease: "power2.out" }, at(5.6))
  tl.from(ui.querySelectorAll(".spark"), { scale: 0, autoAlpha: 0, duration: 0.5, ease: "back.out(3)", stagger: 0.15 }, at(0.8))

  return {
    scene,
    camera,
    update(t) {
      camera.position.set(0, 0, zoom.z)
      camera.lookAt(0, 0, 0)
      const k = enter.k
      book.position.set(-3.5 - (1 - k) * 7, 0.45 + Math.sin(t * 1.3) * 0.12, 0)
      book.rotation.set(0.06 + Math.sin(t * 0.9) * 0.03, 0.32 + (1 - k) * -2.4 + Math.sin(t * 0.7) * 0.06, -0.06 + (1 - k) * 0.4)
    },
  }
}

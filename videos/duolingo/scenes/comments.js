import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { canvasTexture, makeScene, mat, shadowed } from "../_shared/lib/util.js"

export const id = "comments"

const WORD = "ULTRA"

/** Center of `node` in composition px, independent of any outer scaling. */
function centerOf(node, stage) {
  const s = stage.getBoundingClientRect()
  const r = node.getBoundingClientRect()
  const k = s.width / 1920
  return { x: (r.left + r.width / 2 - s.left) / k, y: (r.top + r.height / 2 - s.top) / k }
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 30, pos: [0, 0, 12], target: [0, 0, 0], ground: 0, light: [-3, 5, 9] })

  const pill = new THREE.Group()
  const body = shadowed(new THREE.Mesh(new RoundedBoxGeometry(5.0, 1.9, 0.7, 6, 0.34), mat(0x7a45ff, 0.38)))
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 1.5),
    new THREE.MeshBasicMaterial({
      transparent: true,
      map: canvasTexture(1100, 375, (g, w, h) => {
        g.fillStyle = "#ffffff"
        g.font = "900 250px Nunito"
        g.textAlign = "center"
        g.textBaseline = "middle"
        g.fillText(WORD, w / 2, h / 2 + 14)
      }),
    }),
  )
  label.position.z = 0.352
  pill.add(body, label)
  scene.add(pill)

  const enter = { k: 0 }
  tl.to(enter, { k: 1, duration: 1.0, ease: "back.out(1.5)" }, at(0.15))
  const pulse = { k: 0 }
  tl.to(pulse, { k: 1, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, at(4.5))

  const ui = el.querySelector(".ui")
  const stage = document.getElementById("stage")
  const input = ui.querySelector(".input")
  const send = ui.querySelector(".send")
  const row = ui.querySelector(".row.new")
  const heart = row.querySelector(".heart")
  const likes = row.querySelector(".likes")
  const typed = input.querySelector(".typed")
  const caret = input.querySelector(".caret")
  const placeholder = input.querySelector(".ph")
  const cursor = ui.querySelector(".cursor")

  const pIn = centerOf(input, stage)
  const pSend = centerOf(send, stage)
  const pHeart = centerOf(heart, stage)
  tl.from(ui.querySelector(".sheet"), { y: 160, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, at(0.4))

  const state = { typed: 0, liked: 0, focus: 0 }
  gsap.set(cursor, { x: 1980, y: 760 })
  tl.to(cursor, { x: pIn.x - 60, y: pIn.y, duration: 0.7, ease: "power2.inOut" }, at(1.8))
  tl.to(cursor, { scale: 0.82, duration: 0.08, yoyo: true, repeat: 1 }, at(2.55))
  tl.set(state, { focus: 1 }, at(2.6))
  tl.to(state, { typed: WORD.length, duration: 1.0, ease: "none" }, at(2.8))
  tl.to(cursor, { x: pSend.x, y: pSend.y, duration: 0.4, ease: "power2.inOut" }, at(3.95))
  tl.to(cursor, { scale: 0.82, duration: 0.08, yoyo: true, repeat: 1 }, at(4.38))
  tl.set(state, { typed: 0, focus: 0 }, at(4.48))
  tl.from(row, { y: 24, scale: 0.94, autoAlpha: 0, duration: 0.45, ease: "back.out(2)" }, at(4.5))
  tl.to(cursor, { x: pHeart.x, y: pHeart.y, duration: 0.6, ease: "power2.inOut" }, at(5.0))
  tl.to(cursor, { scale: 0.82, duration: 0.08, yoyo: true, repeat: 1 }, at(5.65))
  tl.set(state, { liked: 1 }, at(5.72))
  tl.fromTo(heart, { scale: 1 }, { scale: 1.45, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, at(5.72))
  tl.to(row, { backgroundColor: "rgba(255, 237, 228, 0)", duration: 1.2 }, at(6.4))

  return {
    scene,
    camera,
    update(t) {
      camera.position.set(0, 0, 12)
      camera.lookAt(0, 0, 0)
      const k = enter.k
      const bump = 1 + pulse.k * 0.12
      pill.scale.setScalar(Math.max(0.0001, k) * bump * 0.78)
      pill.position.set(-3.3, 0.7 + Math.sin(t * 1.2) * 0.14, 0)
      pill.rotation.set(0.08 + Math.sin(t * 0.8) * 0.05, 0.3 + (1 - k) * -1.8 + Math.sin(t * 0.6) * 0.08, -0.08)

      const n = Math.floor(state.typed + 1e-6)
      typed.textContent = WORD.slice(0, n)
      placeholder.style.display = n > 0 ? "none" : ""
      caret.style.opacity = state.focus > 0.5 && Math.floor(t * 2.4) % 2 === 0 ? "1" : "0"
      const on = state.liked > 0.5
      heart.classList.toggle("on", on)
      likes.textContent = on ? "1" : ""
    },
  }
}

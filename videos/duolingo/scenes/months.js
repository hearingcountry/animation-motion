import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { createOwl } from "../lib/owl.js"
import { canvasTexture, clamp, lerp, makeScene, mat, rng, seg, shadowed, smooth } from "../_shared/lib/util.js"

export const id = "months"

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"]
const GAP = 1.14
const KEY_TOP = 0.12 + 0.6
const LAST = 8
const DAYS = 273

const keyX = (i) => (i - 5.5) * GAP

const DARK = new THREE.Color(0x2f4d14)
const LIT = new THREE.Color(0xc8f55a)
const INK_DARK = new THREE.Color(0x8fae6c)
const INK_LIT = new THREE.Color(0x23410a)

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 34, pos: [-1.2, 3.1, 13], target: [-1.2, 2.6, 0], ground: 0.28, light: [2, 9, 6] })
  const target = new THREE.Vector3()

  const slab = shadowed(new THREE.Mesh(new RoundedBoxGeometry(14.6, 0.14, 1.7, 3, 0.06), mat(0x22400c, 0.8)))
  slab.position.y = 0.06
  scene.add(slab)

  const keys = MONTHS.map((m, i) => {
    const g = new THREE.Group()
    g.position.x = keyX(i)
    const body = new THREE.MeshStandardMaterial({ color: DARK.clone(), roughness: 0.45, emissive: 0x7ccf00, emissiveIntensity: 0 })
    const cap = shadowed(new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.6, 1.0, 4, 0.16), body))
    cap.position.y = 0.3
    const ink = new THREE.MeshBasicMaterial({
      map: canvasTexture(256, 96, (c) => {
        c.fillStyle = "#ffffff"
        c.font = "900 64px Nunito"
        c.textAlign = "center"
        c.textBaseline = "middle"
        c.fillText(m, 128, 52)
      }),
      color: INK_DARK.clone(),
      transparent: true,
    })
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.29), ink)
    label.position.set(0, 0.3, 0.505)
    g.add(cap, label)
    scene.add(g)
    return { g, body, ink }
  })
  for (const k of keys) k.g.position.y = 0.12

  const owl = createOwl({ blinks: [0.4, 7.6] })
  owl.root.scale.setScalar(0.55)
  scene.add(owl.root)

  const hop = { p: -1.4 }
  tl.to(hop, { p: LAST, duration: 6.2, ease: "none" }, at(0.6))
  const cheer = { k: 0 }
  tl.to(cheer, { k: 1, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 3 }, at(7.0))
  tl.to(owl.state, { lookX: -0.35, duration: 0.4 }, at(7.0))
  tl.to(camera.position, { x: 0.5, z: 12.4, duration: 8.4, ease: "sine.inOut" }, at(0.3))

  const ui = el.querySelector(".ui")
  const streak = ui.querySelector(".streak")
  const num = streak.querySelector("b")
  tl.from(streak, { y: -60, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" }, at(0.5))
  tl.to(streak, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }, at(6.9))

  const stars = []
  const r = rng(99)
  const field = el.querySelector(".stars")
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("i")
    s.style.left = `${(r() * 1920).toFixed(0)}px`
    s.style.top = `${(r() * 640).toFixed(0)}px`
    const size = 2 + r() * 3
    s.style.width = s.style.height = `${size.toFixed(1)}px`
    field.appendChild(s)
    stars.push([s, r() * 6, 0.6 + r() * 1.4])
  }

  return {
    scene,
    camera,
    update(t) {
      target.set(camera.position.x, 2.6, 0)
      camera.lookAt(target)

      const p = hop.p
      const from = Math.floor(p)
      const frac = p - from
      // Each unit of p: 80% airborne arc to the next key, 20% landing squash.
      const done = p >= LAST
      const k = done ? 0 : smooth(clamp(frac / 0.8))
      const arc = Math.sin(Math.PI * k) * 1.25
      owl.root.position.set(lerp(keyX(from), keyX(from + 1), k), KEY_TOP + arc, 0)
      owl.root.rotation.y = -0.25
      const s = owl.state
      s.squash = done ? 0 : Math.sin(Math.PI * clamp((frac - 0.8) / 0.2)) * 0.55 - arc * 0.1
      s.wing = arc > 0.05 ? 0.35 + Math.sin(t * 22) * 0.25 : cheer.k * 0.9
      s.lift = cheer.k * 0.25
      owl.apply(t)

      keys.forEach((key, i) => {
        const lit = smooth(seg(p, i - 0.12, i + 0.02))
        key.body.color.copy(DARK).lerp(LIT, lit)
        key.body.emissiveIntensity = lit * 0.32
        key.ink.color.copy(INK_DARK).lerp(INK_LIT, lit)
        const near = 1 - clamp(Math.abs(p - i) / 0.25)
        key.g.position.y = 0.12 - near * 0.09
      })

      num.textContent = String(Math.round(clamp((p + 1) / (LAST + 1)) * DAYS))
      for (const [s, ph, sp] of stars) s.style.opacity = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * sp + ph))).toFixed(2)
    },
  }
}

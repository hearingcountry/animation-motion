import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { clamp, lerp, mat, shadowed } from "../_shared/lib/util.js"

const GREEN = 0x58cc02
const BELLY = 0x8ee000
const WING = 0x4cb000
const BROW = 0x3b8a00
const BEAK = 0xff9600
const BEAK_DARK = 0xe07b00

/**
 * Stylized owl mascot built from primitives. Feet stay on the ground
 * (y=0) while `body` squashes and hops. Everything expressive lives in
 * `state` so GSAP can tween it; call `apply(t)` once per frame.
 */
export function createOwl({ blinks = [] } = {}) {
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)

  const torso = shadowed(new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.9, 1.35, 6, 0.52), mat(GREEN)))
  torso.position.y = 0.97
  body.add(torso)

  for (const s of [-1, 1]) {
    const ear = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), mat(GREEN)))
    ear.scale.set(1, 1.3, 0.85)
    ear.position.set(s * 0.6, 1.86, 0)
    ear.rotation.z = -s * 0.4
    body.add(ear)
  }

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), mat(BELLY, 0.6))
  belly.scale.set(0.82, 0.58, 0.26)
  belly.position.set(0, 0.42, 0.6)
  body.add(belly)

  const wings = [-1, 1].map((s) => {
    const pivot = new THREE.Group()
    pivot.position.set(s * 0.84, 1.15, 0.05)
    const wing = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20), mat(WING)))
    wing.scale.set(0.32, 0.95, 0.72)
    wing.position.y = -0.32
    pivot.add(wing)
    body.add(pivot)
    return { pivot, s }
  })

  const eyes = [-1, 1].map((s) => {
    const g = new THREE.Group()
    g.position.set(s * 0.4, 1.33, 0.6)
    g.scale.set(1, 1, 0.62)
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 28), mat(0xffffff, 0.32)))

    const look = new THREE.Group()
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 20), mat(0x161616, 0.25))
    pupil.scale.z = 0.35
    pupil.position.z = 0.31
    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 12),
      mat(0xffffff, 0.2, { emissive: 0xffffff, emissiveIntensity: 1 }),
    )
    glint.position.set(0.06, 0.07, 0.33)
    look.add(pupil, glint)
    g.add(look)

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.392, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(GREEN, 0.5, { side: THREE.DoubleSide }),
    )
    g.add(lid)

    const brow = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.1, 0.12, 2, 0.045), mat(BROW))
    brow.position.set(s * 0.4, 1.8, 0.66)
    body.add(g, brow)
    return { s, look, lid, brow }
  })

  const beakUp = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), mat(BEAK, 0.42)))
  beakUp.scale.set(1.15, 0.78, 0.9)
  beakUp.position.set(0, 1.0, 0.76)
  const beakLow = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), mat(BEAK_DARK, 0.45))
  beakLow.scale.set(0.95, 0.6, 0.8)
  beakLow.position.set(0, 0.86, 0.72)
  body.add(beakUp, beakLow)

  for (const s of [-1, 1]) {
    const foot = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 14), mat(BEAK, 0.45)))
    foot.scale.set(1.25, 0.42, 1.3)
    foot.position.set(s * 0.38, 0.06, 0.34)
    root.add(foot)
  }

  const state = {
    lid: 0, // 0 open, ~0.5 half-lidded, 1 closed
    lookX: 0,
    lookY: 0,
    brow: 0, // + angry/smug tilt, - worried
    browY: 0,
    squash: 0,
    lift: 0, // body height above the feet
    lean: 0,
    turn: 0,
    wing: 0,
    mouth: 0,
  }

  function blinkAt(t) {
    let b = 0
    for (const at of blinks) {
      const d = Math.abs(t - at)
      if (d < 0.09) b = Math.max(b, 1 - d / 0.09)
    }
    return b
  }

  function apply(t = 0) {
    const breath = Math.sin(t * 2.4) * 0.018
    const sq = state.squash
    body.scale.set(1 + sq * 0.12 - breath * 0.5, 1 - sq * 0.16 + breath, 1 + sq * 0.12 - breath * 0.5)
    body.position.y = state.lift
    body.rotation.z = state.lean
    body.rotation.y = state.turn

    const lid = clamp(Math.max(state.lid, blinkAt(t)))
    for (const e of eyes) {
      e.lid.rotation.x = lerp(-1.5, 1.62, lid)
      e.look.rotation.y = state.lookX * 0.55
      e.look.rotation.x = -state.lookY * 0.45
      e.brow.rotation.z = e.s * state.brow * 0.38
      e.brow.position.y = 1.8 + state.browY * 0.12 - Math.max(0, state.brow) * 0.04
    }
    for (const w of wings) w.pivot.rotation.z = w.s * (0.12 + state.wing * 1.1)
    beakLow.position.y = 0.86 - state.mouth * 0.09
  }

  apply(0)
  return { root, body, state, apply }
}

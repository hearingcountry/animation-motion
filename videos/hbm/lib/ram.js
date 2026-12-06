import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { clamp, lerp, mat, shadowed } from "../_shared/lib/util.js"

const PCB = 0x1fa45a
const PCB_DARK = 0x157a42
const CHIP = 0x1d2128
const GOLD = 0xf2c14e
const INK = 0x14301f
const SHOE = 0xff6b3d

const BOARD_W = 2.4
const BOARD_H = 1.5
const BOARD_D = 0.18
const LEG = 0.42

/**
 * RAM-stick mascot: a memory module standing on stubby legs, with a face
 * above the chip row. Shoes stay on y=0 while `body` hops and squashes.
 * Tween `state` with GSAP, then call `apply(t)` once per frame.
 */
export function createRam({ blinks = [] } = {}) {
  const root = new THREE.Group()
  const body = new THREE.Group()
  body.position.y = LEG
  root.add(body)

  const board = shadowed(
    new THREE.Mesh(new RoundedBoxGeometry(BOARD_W, BOARD_H, BOARD_D, 4, 0.08), mat(PCB, 0.5)),
  )
  board.position.y = BOARD_H / 2
  body.add(board)

  const front = BOARD_D / 2

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W - 0.16, 0.05, 0.01), mat(PCB_DARK, 0.6))
  stripe.position.set(0, 0.26, front + 0.004)
  body.add(stripe)

  const gold = mat(GOLD, 0.3, { metalness: 0.6, emissive: 0x6b4a00, emissiveIntensity: 0.25 })
  const pinGeo = new THREE.BoxGeometry(0.055, 0.16, 0.012)
  for (let i = 0; i < 26; i++) {
    if (i === 15) continue // key notch gap
    const pin = new THREE.Mesh(pinGeo, gold)
    pin.position.set(-1.06 + i * 0.085, 0.1, front + 0.006)
    body.add(pin)
  }

  for (let i = 0; i < 4; i++) {
    const chip = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.3, 0.08, 2, 0.03), mat(CHIP, 0.4)))
    chip.position.set(-0.84 + i * 0.56, 0.5, front + 0.04)
    body.add(chip)
  }

  const eyes = [-1, 1].map((s) => {
    const g = new THREE.Group()
    g.position.set(s * 0.38, 1.1, front + 0.02)
    g.scale.set(1, 1, 0.55)
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 40, 28), mat(0xffffff, 0.3)))

    const look = new THREE.Group()
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.12, 28, 20), mat(0x121212, 0.25))
    pupil.scale.z = 0.35
    pupil.position.z = 0.215
    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 16, 12),
      mat(0xffffff, 0.2, { emissive: 0xffffff, emissiveIntensity: 1 }),
    )
    glint.position.set(0.045, 0.05, 0.228)
    look.add(pupil, glint)
    g.add(look)

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.272, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(PCB, 0.45, { side: THREE.DoubleSide }),
    )
    g.add(lid)

    const brow = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.07, 0.06, 2, 0.03), mat(INK))
    brow.position.set(s * 0.38, 1.42, front + 0.05)
    body.add(g, brow)
    return { s, look, lid, brow }
  })

  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.1, 28, 20), mat(0x5a1414, 0.5))
  mouth.position.set(0, 0.8, front + 0.01)
  body.add(mouth)
  const smileArc = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 10, 24, Math.PI), mat(0x5a1414, 0.5))
  smileArc.rotation.z = Math.PI
  smileArc.position.set(0, 0.86, front + 0.02)
  body.add(smileArc)

  const arms = [-1, 1].map((s) => {
    const pivot = new THREE.Group()
    pivot.position.set(s * (BOARD_W / 2 - 0.02), 0.85, 0)
    const arm = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 12), mat(INK)))
    arm.position.y = -0.25
    const hand = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), mat(0xffffff, 0.5)))
    hand.position.y = -0.52
    pivot.add(arm, hand)
    body.add(pivot)
    return { pivot, s }
  })

  for (const s of [-1, 1]) {
    const leg = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, LEG, 12), mat(INK)))
    leg.position.set(s * 0.55, -LEG / 2 + 0.04, 0)
    const shoe = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 14), mat(SHOE, 0.45)))
    shoe.scale.set(1.2, 0.55, 1.5)
    shoe.position.set(s * 0.55, -LEG + 0.07, 0.06)
    body.add(leg, shoe)
  }

  const sweat = new THREE.Group()
  const drop = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 20, 14),
    mat(0x9fd8ff, 0.15, { transparent: true, opacity: 0.9 }),
  )
  drop.scale.set(1, 1.35, 0.7)
  sweat.add(drop)
  sweat.position.set(0.98, 1.35, front + 0.08)
  body.add(sweat)

  const state = {
    lid: 0, // 0 open, ~0.5 suspicious, 1 closed
    lookX: 0,
    lookY: 0,
    brow: 0, // + frown, - worried
    browY: 0,
    mouth: 0, // 0 small, 1 wide open (shock)
    smile: 0, // 1 swaps the mouth for a grin
    squash: 0,
    lift: 0,
    lean: 0,
    turn: 0,
    arm: 0, // 0 hanging, 1 raised (shrug/surprise)
    sweat: 0,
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
    const breath = Math.sin(t * 2.4) * 0.016
    const sq = state.squash
    body.scale.set(1 + sq * 0.12 - breath * 0.5, 1 - sq * 0.16 + breath, 1)
    body.position.y = LEG * (1 - sq * 0.16 + breath) + state.lift
    body.rotation.z = state.lean
    body.rotation.y = state.turn

    const lid = clamp(Math.max(state.lid, blinkAt(t)))
    for (const e of eyes) {
      e.lid.rotation.x = lerp(-1.5, 1.62, lid)
      e.look.rotation.y = state.lookX * 0.55
      e.look.rotation.x = -state.lookY * 0.45
      e.brow.rotation.z = e.s * state.brow * 0.38
      e.brow.position.y = 1.42 + state.browY * 0.1 - Math.max(0, state.brow) * 0.03
    }

    const m = state.mouth
    const sm = clamp(state.smile)
    mouth.scale.set(lerp(1.3, 1.1, m), lerp(0.4, 1.35, m), 0.3)
    mouth.visible = sm < 0.5
    smileArc.visible = sm >= 0.5
    smileArc.scale.setScalar(0.6 + sm * 0.4)

    for (const a of arms) a.pivot.rotation.z = a.s * (0.18 + state.arm * 1.9)

    sweat.visible = state.sweat > 0.01
    drop.scale.set(state.sweat, 1.35 * state.sweat, 0.7 * state.sweat)
    sweat.position.y = 1.35 - state.sweat * 0.12 + Math.sin(t * 6) * 0.015
  }

  apply(0)
  return { root, body, state, apply, arms: arms.map((a) => a.pivot) }
}

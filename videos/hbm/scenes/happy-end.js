import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

import { priceTag } from "../lib/props.js"
import { createRam } from "../lib/ram.js"
import { makeScene, mat, project, roundRect, shadowed } from "../_shared/lib/util.js"

export const id = "happy-end"

const PRICES = ["Rp3,2 jt", "Rp2,4 jt", "Rp1,6 jt", "Rp900 rb"]
const FLIPS = [0.8, 1.9, 3.0]
const GAME_ON = 4.2
const WIN = 7.2

function gamepad() {
  const g = new THREE.Group()
  const shell = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.3, 0.14, 3, 0.07), mat(0x2b3140, 0.45)))
  g.add(shell)
  for (const s of [-1, 1]) {
    const grip = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), mat(0x2b3140, 0.45)))
    grip.position.set(s * 0.27, -0.08, 0)
    grip.scale.set(1, 1.1, 0.6)
    g.add(grip)
  }
  const pad = mat(0xe8ecf2, 0.4)
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.03), pad)
  const v = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.03), pad)
  h.position.set(-0.15, 0.02, 0.075)
  v.position.set(-0.15, 0.02, 0.075)
  g.add(h, v)
  ;[
    [0.13, 0.06, 0xff3b5c],
    [0.19, 0.0, 0x20c46b],
    [0.13, -0.06, 0x1d9bf0],
    [0.07, 0.0, 0xffd23f],
  ].forEach(([x, y, c]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), mat(c, 0.3))
    b.position.set(x, y + 0.02, 0.075)
    g.add(b)
  })
  return g
}

/** Little side-scroller drawn from time; `gt` is seconds since power-on. */
function drawGame(g, w, h, gt) {
  if (gt < 0) {
    g.fillStyle = "#0d1118"
    g.fillRect(0, 0, w, h)
    return
  }
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, "#6fcbff")
  sky.addColorStop(1, "#d4f3ff")
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)

  g.fillStyle = "#fff3a6"
  g.beginPath()
  g.arc(w - 90, 70, 34, 0, Math.PI * 2)
  g.fill()

  const ground = h - 70
  g.fillStyle = "#8ad86a"
  g.beginPath()
  g.moveTo(0, ground)
  for (let x = 0; x <= w; x += 8) {
    g.lineTo(x, ground - 50 - Math.sin((x + gt * 50) / 70) * 26)
  }
  g.lineTo(w, ground)
  g.closePath()
  g.fill()

  g.fillStyle = "#c98a4b"
  g.fillRect(0, ground, w, h - ground)
  g.fillStyle = "#5dbb3f"
  g.fillRect(0, ground, w, 16)
  g.fillStyle = "#a8743a"
  const tile = 64
  const off = (gt * 180) % tile
  for (let x = -off; x < w; x += tile) g.fillRect(x, ground + 30, 30, 10)

  const heroX = 130
  const jump = Math.max(0, Math.sin(gt * Math.PI * 1.25)) * 90
  const step = 170
  const travel = gt * 180
  for (let i = 0; i < 8; i++) {
    const x = heroX + 40 + i * step - (travel % (step * 8))
    const wx = x < heroX - 20 ? x + step * 8 : x
    if (wx > w + 30) continue
    g.fillStyle = "#ffcf2e"
    g.beginPath()
    g.ellipse(wx, ground - 110 + Math.sin(i * 1.7) * 20, 14, 18, 0, 0, Math.PI * 2)
    g.fill()
  }

  const hy = ground - 56 - jump
  roundRect(g, heroX - 34, hy, 68, 56, 10)
  g.fillStyle = "#1fa45a"
  g.fill()
  g.fillStyle = "#f2c14e"
  g.fillRect(heroX - 26, hy + 44, 52, 8)
  for (const s of [-1, 1]) {
    g.fillStyle = "#ffffff"
    g.beginPath()
    g.arc(heroX + s * 13, hy + 20, 10, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = "#121212"
    g.beginPath()
    g.arc(heroX + s * 13 + 3, hy + 21, 5, 0, Math.PI * 2)
    g.fill()
  }

  const score = Math.floor((gt * 180) / step) * 10
  g.fillStyle = "rgba(0,0,0,0.35)"
  roundRect(g, 18, 16, 210, 50, 12)
  g.fill()
  g.fillStyle = "#ffffff"
  g.font = "900 32px Nunito, sans-serif"
  g.textAlign = "left"
  g.textBaseline = "middle"
  g.fillText(`SKOR ${String(score).padStart(4, "0")}`, 32, 42)

  const win = gt - (WIN - GAME_ON)
  if (win > 0) {
    const k = Math.min(1, win / 0.35)
    const scale = 0.6 + 0.4 * k + Math.sin(Math.min(1, win / 0.5) * Math.PI) * 0.15
    g.save()
    g.translate(w / 2, h / 2 - 10)
    g.scale(scale, scale)
    g.globalAlpha = k
    roundRect(g, -190, -56, 380, 112, 28)
    g.fillStyle = "#ffd23f"
    g.fill()
    g.lineWidth = 10
    g.strokeStyle = "#ffffff"
    g.stroke()
    g.fillStyle = "#1f1f1f"
    g.font = "900 72px Nunito, sans-serif"
    g.textAlign = "center"
    g.fillText("MENANG!", 0, 4)
    g.restore()
  }

  if (gt < 0.25) {
    g.fillStyle = `rgba(255,255,255,${1 - gt / 0.25})`
    g.fillRect(0, 0, w, h)
  }
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 32, pos: [-4.5, 2.3, 8.5], target: [-4.5, 1.9, 0], ground: 0, light: [5, 12, 8] })
  const target = new THREE.Vector3(-4.5, 1.9, 0)

  const floor = shadowed(new THREE.Mesh(new RoundedBoxGeometry(24, 0.5, 10, 2, 0.08), mat(0xe8b779, 0.7)))
  floor.position.set(0, -0.25, 0.5)
  scene.add(floor)
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), mat(0xffe6c7, 0.95))
  wall.position.set(0, 4.5, -3)
  wall.receiveShadow = true
  scene.add(wall)
  const frame = shadowed(new THREE.Mesh(new RoundedBoxGeometry(2.8, 2.0, 0.12, 2, 0.05), mat(0xffffff, 0.6)))
  frame.position.set(-0.6, 4.3, -2.92)
  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 1.7),
    mat(0x9fd8ff, 0.3, { emissive: 0x9fd8ff, emissiveIntensity: 0.45 }),
  )
  pane.position.set(-0.6, 4.3, -2.85)
  scene.add(frame, pane)
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 48), mat(0x7a45ff, 0.9))
  rug.rotation.x = -Math.PI / 2
  rug.position.set(1.0, 0.01, 0.9)
  rug.receiveShadow = true
  scene.add(rug)

  const tag = priceTag(PRICES, { hotFrom: 0, coolFrom: 2 })
  tag.stand.position.set(-3.8, 0, 0.6)
  tag.stand.rotation.y = 0.15
  scene.add(tag.stand)
  const flip = { k: 0 }
  FLIPS.forEach((t0, i) => tl.to(flip, { k: i + 1, duration: 0.55, ease: "back.out(1.6)" }, at(t0)))

  // Desk with a game monitor, angled toward the mascot and the camera.
  const desk = new THREE.Group()
  desk.position.set(3.4, 0, -0.9)
  desk.rotation.y = -0.3
  scene.add(desk)
  const wood = mat(0xc98a4b, 0.7)
  const top = shadowed(new THREE.Mesh(new RoundedBoxGeometry(4.0, 0.16, 1.6, 2, 0.06), wood))
  top.position.y = 1.1
  desk.add(top)
  for (const [x, z] of [
    [-1.8, -0.6],
    [1.8, -0.6],
    [-1.8, 0.6],
    [1.8, 0.6],
  ]) {
    const leg = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.04, 0.14), mat(0x8a5a2b, 0.7)))
    leg.position.set(x, 0.52, z)
    desk.add(leg)
  }
  const dark = mat(0x1d2128, 0.45)
  const neck = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.12), dark))
  neck.position.set(0, 1.43, -0.3)
  const foot = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.06, 0.5, 2, 0.03), dark))
  foot.position.set(0, 1.21, -0.3)
  const bezel = shadowed(new THREE.Mesh(new RoundedBoxGeometry(3.2, 1.95, 0.14, 2, 0.06), dark))
  bezel.position.set(0, 2.55, -0.3)
  desk.add(neck, foot, bezel)

  const screenCanvas = document.createElement("canvas")
  screenCanvas.width = 640
  screenCanvas.height = 384
  const screenG = screenCanvas.getContext("2d")
  const screenTex = new THREE.CanvasTexture(screenCanvas)
  screenTex.colorSpace = THREE.SRGBColorSpace
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.8), new THREE.MeshBasicMaterial({ map: screenTex }))
  screen.position.set(0, 2.55, -0.22)
  desk.add(screen)

  const ram = createRam({ blinks: [4.7, 6.5, 8.9] })
  ram.root.position.set(0.7, 0, 0.9)
  ram.root.rotation.y = 0.45
  scene.add(ram.root)
  const pad = gamepad()
  pad.position.set(0, -0.62, 0.12)
  pad.rotation.z = -0.2
  ram.arms[1].add(pad)

  const s = ram.state
  tl.set(s, { lookX: 0.6, lookY: 0.15, arm: 0.3, brow: 0.1 }, at(0))
  tl.to(s, { smile: 1, brow: -0.2, browY: 0.3, duration: 0.3 }, at(GAME_ON + 0.2))
  tl.to(s, { lookX: 0, lookY: 0, turn: -0.45, arm: 1, brow: -0.3, browY: 0.5, duration: 0.3, ease: "back.out(2)" }, at(WIN))
  tl.to(s, { lift: 0.9, squash: -0.4, duration: 0.25, ease: "power2.out" }, at(WIN + 0.1))
  tl.to(s, { lift: 0, squash: 0, duration: 0.45, ease: "bounce.out" }, at(WIN + 0.35))
  tl.to(s, { lift: 0.6, squash: -0.3, duration: 0.22, ease: "power2.out" }, at(WIN + 0.95))
  tl.to(s, { lift: 0, squash: 0, duration: 0.4, ease: "bounce.out" }, at(WIN + 1.17))

  tl.to(camera.position, { x: 0, y: 2.8, z: 13, duration: 1.6, ease: "power2.inOut" }, at(3.8))
  tl.to(target, { x: 0.2, y: 2.0, duration: 1.6, ease: "power2.inOut" }, at(3.8))
  tl.to(camera.position, { z: 12.2, duration: 4.6, ease: "none" }, at(5.4))

  const ui = el.querySelector(".ui")
  const downs = [...ui.querySelectorAll(".down-wrap")]
  downs.forEach((w, i) => {
    tl.fromTo(w.firstElementChild, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2.6)", immediateRender: true }, at(FLIPS[i] + 0.3))
  })
  tl.to(downs.map((w) => w.firstElementChild), { scale: 0.6, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, at(3.8))
  const card = ui.querySelector(".end")
  tl.fromTo(card, { y: -60, autoAlpha: 0, scale: 0.9 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.8)", immediateRender: true }, at(WIN + 0.6))
  const sparks = [...ui.querySelectorAll(".spark")]
  sparks.forEach((sp, i) => {
    tl.fromTo(sp, { scale: 0, rotation: 0 }, { scale: 1, rotation: 90, duration: 0.5, ease: "back.out(3)", immediateRender: true }, at(WIN + 0.7 + i * 0.07))
  })
  const offsets = [
    [-0.7, 2.62, 0],
    [0, 2.62, 0],
    [0.7, 2.62, 0],
  ]

  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(target)
      tag.set(flip.k, t)
      ram.apply(t)
      const playing = t >= GAME_ON && t < WIN
      ram.root.position.y = playing ? Math.abs(Math.sin(t * 7)) * 0.05 : 0
      ram.arms[1].rotation.x = playing ? -0.5 + Math.sin(t * 14) * 0.08 : -0.3
      drawGame(screenG, 640, 384, t - GAME_ON)
      screenTex.needsUpdate = true
      downs.forEach((w, i) => {
        const p = project(tag.stand, camera, offsets[i])
        w.style.transform = `translate(${p.x}px, ${p.y + Math.sin(t * 3 + i) * 6}px)`
      })
    },
  }
}

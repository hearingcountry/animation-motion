import * as THREE from "three"

import { canvasTexture, cloud, makeScene, mat, project } from "../_shared/lib/util.js"

export const id = "globe"

const R = 2.3

// [greeting, flag, lat, lon, popAt] — positions are stylized, not geographic.
const PINS = [
  ["¡hola!", "es", 30, -36, 0.9],
  ["bonjour", "fr", 42, 10, 1.4],
  ["ciao", "it", 12, 0, 3.2],
  ["hallo", "de", -4, 38, 3.7],
  ["olá", "br", 26, 58, 4.3],
  ["こんにちは", "jp", -24, -18, 4.9],
]

// Continents painted as unions of [lat, lon, radius°] blobs.
const LAND = [
  [[50, -100, 14], [40, -92, 15], [28, -88, 11], [16, -94, 7], [8, -78, 7], [-2, -62, 13], [-16, -54, 14], [-30, -62, 10], [-44, -68, 6], [60, -120, 10], [64, -88, 11]],
  [[72, -40, 8]],
  [[50, 10, 10], [46, 26, 9], [56, 32, 10], [30, 18, 11], [22, 32, 11], [16, 8, 13], [6, 24, 15], [-10, 26, 12], [-26, 24, 8]],
  [[56, 80, 14], [50, 102, 16], [40, 88, 14], [30, 104, 12], [22, 80, 8], [60, 124, 12], [36, 136, 5]],
  [[-25, 134, 10], [-31, 146, 7]],
]

function landTexture() {
  return canvasTexture(2048, 1024, (g, w, h) => {
    g.fillStyle = "#2f86eb"
    g.fillRect(0, 0, w, h)
    const blob = (lat, lon, r) => {
      const y = ((90 - lat) / 180) * h
      const x = ((((lon + 90) / 360) % 1) + 1) % 1 * w
      const ry = (r / 180) * h
      const rx = ry / Math.max(0.25, Math.cos(THREE.MathUtils.degToRad(lat)))
      for (const dx of [-w, 0, w]) {
        g.beginPath()
        g.ellipse(x + dx, y, rx, ry, 0, 0, Math.PI * 2)
        g.fill()
      }
    }
    g.fillStyle = "#2f7d0b"
    for (const c of LAND) for (const [lat, lon, r] of c) blob(lat, lon, r + 1.1)
    g.fillStyle = "#58cc02"
    for (const c of LAND) for (const [lat, lon, r] of c) blob(lat, lon, r)
  })
}

function normal(lat, lon) {
  const a = THREE.MathUtils.degToRad(lat)
  const b = THREE.MathUtils.degToRad(lon)
  return new THREE.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b))
}

function flag(code) {
  return canvasTexture(160, 160, (g, w, h) => {
    g.beginPath()
    g.arc(80, 80, 76, 0, Math.PI * 2)
    g.fillStyle = "#ffffff"
    g.fill()
    g.save()
    g.beginPath()
    g.arc(80, 80, 62, 0, Math.PI * 2)
    g.clip()
    const bands = (cols, vertical) =>
      cols.forEach((c, i) => {
        g.fillStyle = c
        const n = cols.length
        if (vertical) g.fillRect(18 + (124 / n) * i, 18, 124 / n + 1, 124)
        else g.fillRect(18, 18 + (124 / n) * i, 124, 124 / n + 1)
      })
    if (code === "es") {
      g.fillStyle = "#c60b1e"
      g.fillRect(0, 0, w, h)
      g.fillStyle = "#ffc400"
      g.fillRect(0, 49, w, 62)
    } else if (code === "fr") bands(["#0055a4", "#ffffff", "#ef4135"], true)
    else if (code === "it") bands(["#009246", "#ffffff", "#ce2b37"], true)
    else if (code === "de") bands(["#1a1a1a", "#dd0000", "#ffce00"], false)
    else if (code === "br") {
      g.fillStyle = "#009c3b"
      g.fillRect(0, 0, w, h)
      g.fillStyle = "#ffdf00"
      g.beginPath()
      g.moveTo(80, 30)
      g.lineTo(136, 80)
      g.lineTo(80, 130)
      g.lineTo(24, 80)
      g.fill()
      g.fillStyle = "#002776"
      g.beginPath()
      g.arc(80, 80, 24, 0, Math.PI * 2)
      g.fill()
    } else {
      g.fillStyle = "#ffffff"
      g.fillRect(0, 0, w, h)
      g.fillStyle = "#bc002d"
      g.beginPath()
      g.arc(80, 80, 30, 0, Math.PI * 2)
      g.fill()
    }
    g.restore()
    g.lineWidth = 3
    g.strokeStyle = "rgba(0,0,0,0.12)"
    g.beginPath()
    g.arc(80, 80, 62, 0, Math.PI * 2)
    g.stroke()
  })
}

export function build({ tl, at, el }) {
  const { scene, camera } = makeScene({ fov: 30, pos: [0, 0, 13.5], target: [0, 0, 0], ground: 0, light: [-4, 6, 8] })

  const globe = new THREE.Group()
  scene.add(globe)
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), mat(0xffffff, 0.45, { map: landTexture() })))

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.09, 64, 48),
    new THREE.MeshBasicMaterial({ color: 0xeaffc4, transparent: true, opacity: 0.28, side: THREE.BackSide }),
  )
  scene.add(halo)

  const up = new THREE.Vector3(0, 1, 0)
  const ui = el.querySelector(".ui")
  const pins = PINS.map(([text, code, lat, lon, popAt]) => {
    const n = normal(lat, lon)
    const pin = new THREE.Group()
    pin.position.copy(n).multiplyScalar(R)
    pin.quaternion.setFromUnitVectors(up, n)
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 12), mat(0x1f2a12, 0.5))
    stick.position.y = 0.25
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: flag(code) }))
    head.scale.setScalar(0.62)
    head.position.y = 0.72
    pin.add(stick, head)
    globe.add(pin)

    const wrap = document.createElement("div")
    wrap.className = "bubble-wrap"
    const bubble = document.createElement("div")
    bubble.className = "bubble"
    bubble.textContent = text
    wrap.appendChild(bubble)
    ui.appendChild(wrap)

    tl.from(pin.scale, { x: 0, y: 0, z: 0, duration: 0.5, ease: "back.out(2.6)" }, at(popAt))
    tl.from(bubble, { scale: 0, autoAlpha: 0, duration: 0.42, ease: "back.out(2.4)" }, at(popAt + 0.18))
    return { pin, head, n, wrap }
  })

  const clouds = [
    [cloud(11, 0.95), -4.6, 1.5, 1.2],
    [cloud(23, 1.15), 4.5, -1.6, 1.6],
    [cloud(37, 0.7), 3.6, 2.6, -1.5],
    [cloud(51, 0.8), -4.0, -2.4, -1.2],
  ]
  for (const [c] of clouds) scene.add(c)
  tl.from(
    clouds.map(([c]) => c.scale),
    { x: 0, y: 0, z: 0, duration: 0.7, ease: "back.out(1.8)", stagger: 0.12 },
    at(0.2),
  )

  const spin = { y: 0.55 }
  tl.to(spin, { y: -0.7, duration: 9, ease: "sine.inOut" }, at(0))
  tl.from(globe.scale, { x: 0.6, y: 0.6, z: 0.6, duration: 0.9, ease: "back.out(1.6)" }, at(0))
  tl.to(camera.position, { z: 10.8, y: -0.4, duration: 9, ease: "power1.inOut" }, at(0))

  const toCam = new THREE.Vector3()
  const world = new THREE.Vector3()
  return {
    scene,
    camera,
    update(t) {
      camera.lookAt(0, 0, 0)
      globe.rotation.set(0.28, spin.y, -0.12)
      globe.position.y = Math.sin(t * 1.4) * 0.07
      halo.position.copy(globe.position)
      halo.scale.copy(globe.scale)
      clouds.forEach(([c, x, y], i) => {
        c.position.set(x + Math.sin(t * 0.5 + i) * 0.25, y + Math.sin(t * 0.9 + i * 2) * 0.12, 1)
      })

      for (const p of pins) {
        p.head.getWorldPosition(world)
        toCam.copy(camera.position).sub(world).normalize()
        const facing = p.n.clone().applyQuaternion(globe.quaternion).dot(toCam)
        const { x, y } = project(p.head, camera)
        p.wrap.style.transform = `translate(${x.toFixed(1)}px, ${(y - 62).toFixed(1)}px)`
        p.wrap.style.opacity = String(Math.max(0, Math.min(1, (facing - 0.05) * 4)))
      }
    },
  }
}

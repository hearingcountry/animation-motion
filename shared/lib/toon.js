/**
 * Stylized 3D cel-shaded / anime diorama helpers on top of three.js.
 *
 * Uses MeshToonMaterial with crisp nearest-filtered gradient ramps,
 * vertex-normal inverted-hull warm sepia ink outlines, sunlit Ghibli-inspired
 * lighting, deterministic water/steam shaders and GLB-to-toon conversion.
 */
import * as THREE from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

import { H, rng, W } from "./util.js"

const _gradients = new Map()

/**
 * Crisp nearest-filtered toon gradient ramp (2, 3 or 4 tonal bands).
 * Values start above black so shadows stay luminous and warm.
 */
export function toonGradient(steps = 3) {
  if (_gradients.has(steps)) return _gradients.get(steps)
  const presets = {
    2: [112, 255],
    3: [88, 178, 255],
    4: [72, 134, 198, 255],
  }
  const vals = presets[steps] ?? Array.from({ length: steps }, (_, i) => Math.round(76 + (179 * i) / Math.max(1, steps - 1)))
  const data = new Uint8Array(vals)
  const tex = new THREE.DataTexture(data, vals.length, 1, THREE.RedFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  _gradients.set(steps, tex)
  return tex
}

/** Cel-shaded toon material with a crisp stepped gradient ramp. */
export function toonMat(color, { steps = 3, ...extra } = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: toonGradient(steps),
    ...extra,
  })
}

const _outlineMats = new Map()

function outlineMaterial(color, thickness) {
  const key = `${color}:${thickness}`
  if (_outlineMats.has(key)) return _outlineMats.get(key)
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uThickness: { value: thickness },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec3 displaced = position + normal * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  })
  _outlineMats.set(key, mat)
  return mat
}

function smoothOutlineGeometry(src) {
  const geo = src.clone()
  const pos = geo.getAttribute("position")
  const norm = geo.getAttribute("normal")
  if (!pos || !norm) return geo
  const sums = new Map()
  const keyOf = (i) => `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`
  for (let i = 0; i < pos.count; i++) {
    const k = keyOf(i)
    let acc = sums.get(k)
    if (!acc) {
      acc = [0, 0, 0]
      sums.set(k, acc)
    }
    acc[0] += norm.getX(i)
    acc[1] += norm.getY(i)
    acc[2] += norm.getZ(i)
  }
  const out = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = sums.get(keyOf(i))
    const len = Math.hypot(x, y, z) || 1
    out[i * 3] = x / len
    out[i * 3 + 1] = y / len
    out[i * 3 + 2] = z / len
  }
  geo.setAttribute("normal", new THREE.BufferAttribute(out, 3))
  return geo
}

/**
 * Attaches a watertight inverted-hull warm sepia-ink outline extruded along
 * position-averaged vertex normals (no cracks on sharp edges) and enables
 * shadows on the mesh.
 */
export function outlined(mesh, { color = 0x2a1f1d, thickness = 0.032, shadow = true } = {}) {
  if (shadow) {
    mesh.castShadow = true
    mesh.receiveShadow = true
  }
  const hull = new THREE.Mesh(smoothOutlineGeometry(mesh.geometry), outlineMaterial(color, thickness))
  hull.name = "__toon_outline"
  hull.castShadow = false
  hull.receiveShadow = false
  mesh.add(hull)
  return mesh
}

/**
 * Scene + camera with sunlit Ghibli-inspired cel lighting: bright sky bounce,
 * warm golden sun key light (1024 BasicShadowMap, skipped under `--fast`) and
 * subtle sunlit rim.
 */
export function makeToonScene({
  fov = 34,
  pos = [0, 2.8, 9],
  target = [0, 0.8, 0],
  ground = 0.16,
  light = [5, 9, 6],
  skyColor = 0xdff2ff,
  bounceColor = 0x4f7858,
  sunColor = 0xfff3d4,
} = {}) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200)
  camera.position.set(...pos)
  camera.lookAt(...target)

  scene.add(new THREE.HemisphereLight(skyColor, bounceColor, 1.35))

  const sun = new THREE.DirectionalLight(sunColor, 2.3)
  sun.position.set(...light)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.left = -12
  sun.shadow.camera.right = 12
  sun.shadow.camera.top = 12
  sun.shadow.camera.bottom = -12
  sun.shadow.bias = -0.0005
  scene.add(sun)

  const rim = new THREE.DirectionalLight(0xffe6b3, 0.65)
  rim.position.set(-6, 4, -5)
  scene.add(rim)

  if (ground) {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: ground }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)
  }

  return { scene, camera, sun, rim }
}

/**
 * Deterministic stylized cel-shaded river water ShaderMaterial with horizontal
 * shimmering light streaks and an animated foam ring around the center stone.
 * Update `mat.uniforms.uTime.value = localTime` inside `update(t)`.
 */
export function waterMaterial({ deep = 0x1d666b, shallow = 0x3b968e, foam = 0xe8fbf5, speed = 1.0, shoreRadius = 0.095 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uDeep: { value: new THREE.Color(deep) },
      uShallow: { value: new THREE.Color(shallow) },
      uFoam: { value: new THREE.Color(foam) },
      uShore: { value: shoreRadius },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uSpeed;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uFoam;
      uniform float uShore;
      varying vec2 vUv;

      void main() {
        float t = uTime * uSpeed;
        vec2 p = vUv - 0.5;
        float dist = length(p);

        // Soft tonal current bands.
        float band = sin(vUv.y * 28.0 + sin(vUv.x * 10.0 + t * 1.1) * 1.4 - t * 0.9);
        vec3 col = mix(uDeep, uShallow, step(-0.08, band + (0.42 - dist * 1.3)));

        // Crisp slender horizontal anime water glints.
        float sx = sin(vUv.x * 34.0 + t * 1.6 + floor(vUv.y * 52.0) * 2.3);
        float sy = sin(vUv.y * 130.0 - t * 1.4 + sin(vUv.x * 16.0) * 1.2);
        float glint = step(0.76, sx) * step(0.82, sy);

        // Animated shore ripple rings radiating gently off the center river stone.
        float ripple = sin((dist - uShore) * 115.0 - t * 3.2 + sin(atan(p.y, p.x) * 6.0) * 0.55);
        float nearShore = smoothstep(uShore + 0.09, uShore + 0.005, dist) * step(uShore - 0.015, dist);
        float foamRing = step(0.55, ripple) * nearShore;

        col = mix(col, uFoam, clamp(glint * 0.55 + foamRing * 0.85, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
}

/**
 * Deterministic rising cel-shaded steam wisps. Call `steam.update(t)` each frame.
 */
export function steamGroup(seed = 11, { count = 7, height = 2.4, spread = 0.42, radius = 0.22, color = 0xfffdf5, opacity = 0.48 } = {}) {
  const r = rng(seed)
  const group = new THREE.Group()
  const geo = new THREE.SphereGeometry(radius, 14, 12)
  const items = []

  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false })
    const mesh = new THREE.Mesh(geo, mat)
    group.add(mesh)
    items.push({
      mesh,
      mat,
      phase: i / count + r() * 0.15,
      speed: 0.28 + r() * 0.12,
      ox: (r() - 0.5) * spread,
      oz: (r() - 0.5) * spread,
      sway: 0.14 + r() * 0.14,
      freq: 2.2 + r() * 1.4,
      scaleBase: 0.65 + r() * 0.5,
    })
  }

  function update(t) {
    for (const it of items) {
      const p = (((t * it.speed + it.phase) % 1) + 1) % 1
      it.mesh.position.set(
        it.ox + Math.sin(p * Math.PI * it.freq + it.phase * 6.28) * it.sway,
        p * height,
        it.oz + Math.cos(p * Math.PI * it.freq * 0.7) * it.sway * 0.5,
      )
      const s = it.scaleBase * (0.45 + p * 1.25)
      it.mesh.scale.set(s, s * 1.15, s)
      it.mat.opacity = Math.sin(p * Math.PI) * opacity
    }
  }

  return { group, update }
}

/** Warm charcoal/campfire PointLight + deterministic flicker helper. */
export function emberLight(scene, pos = [0, 0.35, 0], { color = 0xff6b24, intensity = 2.6, distance = 8 } = {}) {
  const light = new THREE.PointLight(color, intensity, distance, 1.5)
  light.position.set(...pos)
  scene.add(light)
  return light
}

export function flickerEmber(light, t, { base = 2.6, amp = 0.55, seed = 3 } = {}) {
  const wave = Math.sin(t * 7.3 + seed) * 0.55 + Math.sin(t * 13.7 + seed * 2.1) * 0.3 + Math.cos(t * 19.1) * 0.15
  light.intensity = Math.max(0.2, base + wave * amp)
}

/**
 * Converts every mesh inside an imported Object3D (e.g. from a `.glb` model)
 * to `MeshToonMaterial` (keeping color and diffuse map) and optionally adds
 * inverted-hull ink outlines.
 */
export function toToon(root, { steps = 3, outline = true, outlineColor = 0x2a1f1d, thickness = 0.025, shadow = true } = {}) {
  const meshes = []
  root.traverse((obj) => {
    if (obj.isMesh && obj.name !== "__toon_outline") meshes.push(obj)
  })
  for (const mesh of meshes) {
    const convert = (m) =>
      toonMat(m?.color ? m.color.clone() : 0xffffff, {
        steps,
        map: m?.map ?? null,
        transparent: Boolean(m?.transparent),
        opacity: m?.opacity ?? 1,
        side: m?.side ?? THREE.FrontSide,
      })
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(convert) : convert(mesh.material)
    if (outline) outlined(mesh, { color: outlineColor, thickness, shadow })
    else if (shadow) {
      mesh.castShadow = true
      mesh.receiveShadow = true
    }
  }
  return root
}

/**
 * Loads a `.glb` / `.gltf` asset (relative to the video folder, e.g. `./assets/models/pot.glb`)
 * and converts it to cel-shaded toon style. Call inside `mountFilm({ before })` so assets are
 * ready before frame 0 renders.
 */
export async function loadToonModel(url, { scale = 1, center = true, ...toonOpts } = {}) {
  const loader = new GLTFLoader()
  const gltf = await loader.loadAsync(url)
  const root = gltf.scene
  if (center) {
    const box = new THREE.Box3().setFromObject(root)
    const c = box.getCenter(new THREE.Vector3())
    root.position.set(-c.x, -box.min.y, -c.z)
  }
  const wrap = new THREE.Group()
  wrap.add(root)
  wrap.scale.setScalar(scale)
  toToon(wrap, toonOpts)
  return { scene: wrap, animations: gltf.animations }
}

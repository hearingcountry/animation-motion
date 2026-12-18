---
name: toon-3d-video
description: Build a stylized 3D cel-shaded / anime diorama video in three.js + HyperFrames (MeshToonMaterial stepped ramps, vertex-normal sepia ink outlines, animated cel water and steam shaders, warm Ghibli-inspired daylight, optional GLB model import; supports both 16:9 and 9:16 portrait, voiced or silent ASMR). Use when the user asks for a cel-shaded 3D, anime 3D, toon diorama, or Ghibli-ish three.js video.
---

# Stylized 3D Toon video

Same HyperFrames + three.js + GSAP pipeline as `learn-3d-video`, with a cel-shaded / anime diorama visual layer (`shared/lib/toon.js`).

- Rules (Indonesian, authoritative): `docs/panduan.md` and `docs/guide.md`.
- Visual rules: `art-direction.md` in this folder.
- Starting point: `template-toon/scenes/intro.js`.

**Status: living skill.** Update `art-direction.md` (and `template-toon/`) when the user gives visual feedback; log it under "Feedback log".

## Scaffold

```bash
pnpm new <video> "<Judul video>" --style toon
pnpm new <video> "<Judul video>" --style toon --size 1080x1920   # 9:16 portrait
```

Works with both **voice-first** explainers (`pnpm cues <video>`) and **silent / ASMR** dioramas (set `CUES = []`, `WIPES = []`, add `<audio class="clip">` SFX in `index.html`).

## Scene module

```js
import * as THREE from "three"
import { emberLight, flickerEmber, makeToonScene, outlined, steamGroup, toonMat, waterMaterial } from "../_shared/lib/toon.js"

export const id = "campfire"
export function build({ tl, at, cue, el }) {
  const { scene, camera } = makeToonScene({ pos: [0, 3.2, 8.6], target: [0, 0.75, 0], ground: 0 })
  const waterMat = waterMaterial()
  const steam = steamGroup(17)
  const fire = emberLight(scene, [0, 0.7, 0])

  const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.05, 0.4, 24), toonMat(0x3a3735)))
  scene.add(pot, steam.group)

  return {
    scene,
    camera,
    update(t) {
      waterMat.uniforms.uTime.value = t
      steam.update(t)
      flickerEmber(fire, t)
    },
  }
}
```

### Importing stylized `.glb` assets

Place `.glb` models in `videos/<video>/assets/models/` and preload them via `mountFilm({ before })` so assets are ready before frame 0:

```js
import { loadToonModel } from "../_shared/lib/toon.js"

const pot = await loadToonModel("./assets/models/skillet.glb", { scale: 1.2, steps: 3, thickness: 0.025 })
scene.add(pot.scene)
```

`shared/lib/toon.js` exports:
- `toonGradient(steps)` — cached nearest-filtered ramp (`2`, `3`, or `4` tonal steps; shadow band stays warm, never muddy black).
- `toonMat(color, { steps, ...extra })` — `MeshToonMaterial` wired to `toonGradient`.
- `outlined(mesh, { color = 0x2a1f1d, thickness = 0.032, shadow = true })` — vertex-normal extruded inverted-hull ink outline (even thickness on curved/concave meshes).
- `makeToonScene({ fov, pos, target, ground, light, skyColor, bounceColor, sunColor })` — sunlit Ghibli daylight rig with 1024 BasicShadowMap.
- `waterMaterial({ deep, shallow, foam, speed })` — deterministic cel-shaded river shader (`uTime` updated in `update(t)`).
- `steamGroup(seed, { count, height, spread, radius, color, opacity })` — deterministic rising cel steam wisps.
- `emberLight(scene, pos, opts)` + `flickerEmber(light, t, opts)` — deterministic campfire/charcoal glow.
- `toToon(root, opts)` / `loadToonModel(url, opts)` — converts any `.glb`/`.gltf` hierarchy into cel-shaded toon meshes with sepia outlines.

## Gotchas

- Never use `Math.random` or wall-clock time (`performance.now()`) in shaders or `update(t)`: always drive uniforms (`uTime`) and particles from the deterministic `localTime` argument and `rng(seed)`.
- Keep outline `thickness` proportional to mesh size (`0.02–0.045` in world units) — too thick causes silhouettes to bloat on thin props.
- Use `--fast -f 24` for draft iterations (`pnpm render <video> --start=0 --end=8 -q draft --fast -f 24`); final render without `--fast` keeps crisp shadows.

## Check

Storyboard first (`pnpm storyboard <video>`), then `pnpm lint <video>`, `pnpm sheet <video>`, draft slice render, `pnpm qa <video>`, and inspect frames against `art-direction.md`.

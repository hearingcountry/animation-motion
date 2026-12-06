---
name: kurzgesagt-video
description: Build a video in this repo in the flat vector, Kurzgesagt-like style (SVG + GSAP on HyperFrames, ElevenLabs dubbing). Use when the user asks for a flat, 2D, vector or "Kurzgesagt" style video or scene, or to convert a 3D video to that style.
---

# Flat vector video (Kurzgesagt-style)

Same repo, pipeline and rules as the 3D videos; only the drawing layer differs. Read first:

- `docs/panduan.md` (rules, Indonesian, authoritative) and the `learn-3d-video` skill for spec, script, dubbing (`pnpm cues` / `pnpm voice`), render. Everything there applies here except its art direction.
- `art-direction.md` in this folder: the look. Follow it on every scene.
- Starting point: `template-flat/scenes/intro.js`. Reference: `videos/hbm-flat/` (HBM hook + AI city, helpers `lib/chars.js`, `lib/logos.js`).

**Status: living skill.** The style is still being tuned with the user (first verdict on `hbm-flat`: "masih jauh dari Kurzgesagt", improved since). When the user gives visual feedback, update `art-direction.md` (and the example scenes) so the next video starts from the better version. Record what changed in "Feedback log" at the bottom of `art-direction.md`.

## Scaffold

```bash
pnpm new <video> "<Judul video>" --style flat
```

Copies `template-flat/`: no `.bg` div, each scene draws its own `<svg>`; the 3D canvas stays in `index.html` but is unused (film/stage code is shared). Then write the spec (include per scene: environment, light sources, characters, foreground layer), script and record, `pnpm cues <video>`, then scenes.

## Scene module

```js
import { canvas, g, h, rng, specks, drift, stars, shade, block, shadow, text } from "../_shared/lib/svg.js"

export const id = "my-scene"
export function build({ tl, at, cue, el }) {
  const c = canvas(el, id) // <svg> in the section; c.cam = camera group; vignette on top
  c.cam.append(/* back to front: sky, far, main, characters, fg */)
  tl.to(..., at(1.2)) // free motion; cue(n) for beats on line n
}
```

No return value needed (no `update`): everything is GSAP tweens on the story timeline, so frames are a pure function of time.

`shared/lib/svg.js` (edit there, never `_shared/`):

- `h(tag, attrs, ...children)` (attr `text` sets textContent), `g(attrs, ...children)`, `rng(seed)`, `W`/`H`.
- `canvas(el, prefix)` → `{ svg, cam, linear(stops, dir), radial(stops, {cx,cy,r}), glow(cx,cy,r,color,op), pool(cx,cy,rx,ry,color,op), lit(color, amount) }`. Stops are `[offset, color, opacity?]`. `prefix` keeps gradient ids unique: use the scene id.
- `shade(hex, amt)` lighter (+) / darker (−). `block(...)` two-tone box, `shadow(...)` floor ellipse, `text(...)` Nunito.
- `stars(seed, n, area)`, `specks(seed, n, area)` + `drift(tl, specks, t0, duration, rise)` for floating dust.

Video-level helpers in `videos/<video>/lib/`: characters (see `videos/hbm-flat/lib/chars.js`: `ramChar(c)` mascot with `mouths`/`pupils`/`lids`/`brows`/`arms`, `mouth(tl, char, name, t)`, `person(c, {shirt, hair, style, device})`), logos (`loadLogos` via `mountFilm({ before: loadLogos })`, `logoSign`). Copy and adapt; promote to `shared/lib/` once a second video needs the same helper.

## GSAP on SVG gotchas

- Rotation/scale origin: `gsap.set(el, { svgOrigin: "x y" })` in the element's parent coordinates (e.g. head pivot, fan centre). Set it once at build time.
- Use `tl.fromTo(..., { immediateRender: false })` for anything that starts later, so seeking backwards restores the start state.
- Discrete switches (mouth shapes, price text) with `tl.set`, never `onComplete`/callbacks.
- Never `Math.random`, CSS animations or `requestAnimationFrame`; `rng(seed)` and tweens only.
- Camera: tween `c.cam` (`scale`, `x`) with `svgOrigin` set; parallax = tween each layer group's `x` by a different amount over the same span.

## Check

Storyboard first (`storyboard.js` + `pnpm storyboard <video>`, approved before building; see `learn-3d-video` 1b). Then `pnpm lint <video>`, `pnpm sheet <video>` (sound-off + phone check), `pnpm render <video> --start=<s> --end=<s> -q draft`, `pnpm qa <video>`, then look at frames against the frame check in `art-direction.md`. Show the user frames plus the render path.

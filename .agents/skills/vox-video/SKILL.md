---
name: vox-video
description: Build a Vox-style explainer (journalistic paper collage: newspaper clippings, highlighter, red scribbles, black caption tags, charts, dot maps, cut-out stickers and polaroids, film grain; SVG + GSAP on HyperFrames, ElevenLabs dubbing). Use when the user asks for a Vox, collage, news, "jurnalistik" or documentary-explainer style video or scene.
---

# Vox-style video

Same pipeline and rules as the other styles; only the drawing layer differs. Read first:

- `docs/panduan.md` (rules, Indonesian, authoritative) and the `learn-3d-video` skill for spec, script, dubbing (`pnpm cues` / `pnpm voice`), render. Everything there applies except its art direction.
- `art-direction.md` in this folder: the look. Follow it on every scene.
- Starting point: `template-vox/scenes/intro.js`. Reference: `videos/hbm-vox/` (HBM hook + AI city; logos in `lib/logos.js`).

**Status: living skill.** Update `art-direction.md` (and the template) when the user gives visual feedback; log it under "Feedback log".

## Scaffold

```bash
pnpm new <video> "<Judul video>" --style vox
```

Spec per scene: which "evidence" is on the desk (headline, quote, chart, map, photo), what gets highlighted/circled on which word, and the camera path between pieces. Facts on clippings must come from the source article: no invented numbers, outlets or quotes; mastheads stay generic ("KABAR TEKNO").

## Scene module

```js
import { chartCard, clipping, desk, fitTags, frame, grainFlicker, highlight, ink, place, scribble, slap, tag } from "../_shared/lib/vox.js"

export const id = "my-scene"
export function build({ tl, at, cue, el }) {
  const b = desk(el, id)                       // { width: 3840 } for a desk the camera pans across
  const news = clipping(b, { w: 820, masthead: "KABAR TEKNO", headline: ["Harga RAM", [["Naik", true], " Lagi"]], body: ["..."] })
  const clip = place(news.root, 130, 120, -2)  // { outer, inner }: tween `inner`
  b.cam.append(clip.outer)
  fitTags(b.cam)                                // after append: sizes the black tags

  slap(tl, clip.inner, cue(1))
  highlight(tl, news.lines[0], cue(1) + 0.8)
  scribble(tl, news.marks[0], cue(2))
  gsap.set(b.cam, { svgOrigin: "0 0", ...frame(620, 380, 1.15) })
  tl.fromTo(b.cam, frame(620, 380, 1.15), { ...frame(960, 540, 1), duration: 3, immediateRender: false }, at(0))
  grainFlicker(tl, b, at(0), /* scene seconds */ 6)
}
```

`shared/lib/vox.js`:

- `desk(el, prefix, { width })` → `{ svg, cam, grain, shadow }`: textured paper, camera group, grain and vignette above it. `grainFlicker(tl, b, t0, seconds)` once per scene.
- `frame(cx, cy, scale)` camera framing values (with `svgOrigin: "0 0"`); always `fromTo` between explicit frames.
- `clipping(b, { w, masthead, headline, body, hsize, seed })` → `{ root, lines, marks, height }`; headline segments `[word, true]` become `marks` for `scribble`.
- `place(child, x, y, rot)` → `{ outer, inner }`; `slap(tl, inner, t)` sticker slap-in.
- `sticker(b, content, w, h)`, `tape(x, y, rot, w)`, `tag(text, { size, color, bg })` + `fitTags(root)`.
- `highlight(tl, textEl, t, d)`, `scribble(tl, el, t, d)`, `ink(tl, path, t, d)` (any stroked path, e.g. arrows).
- `chartCard(b, { title, points: [[label, value]], min, max, w, hh })` → `{ root, line, dots, labels }`; `dotMap({ w, hh })` → `{ root, dots }`.
- `loadVoxFonts` (Playfair Display + Archivo) is passed as `mountFilm({ before })` in the template.

## Gotchas

- `highlight`, `scribble`, `fitTags` measure text: call them after `append`, with fonts loaded (the template does).
- Random order (e.g. lighting map dots) must come from `rng(seed)`; never `from: "random"` staggers or `Math.random`.
- Photos: real photos need a license; AI-generated photos only when the user asks for them. Otherwise draw the "photo" as an illustration inside a polaroid/sticker (see `videos/hbm-vox/scenes/ai-city.js` `dcPhoto`).
- Keep the bottom ~140 px clear (subtitles).

## Check

Storyboard first (`storyboard.js` + `pnpm storyboard <video>`, approved before building; see `learn-3d-video` 1b). Then `pnpm lint <video>`, `pnpm sheet <video>` (sound-off + phone check), `pnpm render <video> --start=<s> --end=<s> -q draft`, `pnpm qa <video>`, then look at frames against the frame check in `art-direction.md`. Show the user frames plus the render path.

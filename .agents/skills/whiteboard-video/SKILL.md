---
name: whiteboard-video
description: Build a whiteboard-style video (hand with a marker drawing line art and handwriting on paper, SVG + GSAP on HyperFrames, ElevenLabs dubbing). Use when the user asks for a whiteboard, hand-drawn, doodle or "digambar tangan" style video or scene.
---

# Whiteboard video

Same pipeline and rules as the other styles; only the drawing layer differs. Read first:

- `docs/panduan.md` (rules, Indonesian, authoritative) and the `learn-3d-video` skill for spec, script, dubbing (`pnpm cues` / `pnpm voice`), render. Everything there applies except its art direction.
- `art-direction.md` in this folder: the look. Follow it on every scene.
- Starting point: `template-whiteboard/scenes/intro.js`. Reference: `videos/hbm-whiteboard/` (HBM hook + AI city).

**Status: living skill.** Update `art-direction.md` (and the template) when the user gives visual feedback; log it under "Feedback log".

## Scaffold

```bash
pnpm new <video> "<Judul video>" --style whiteboard
```

Write the spec with, per scene: what gets drawn in what order, which words get written, what color accents mean (e.g. red = naik/masalah, blue = AI/ide, green = solusi). Then script, record, `pnpm cues <video>`, scenes.

## Scene module

```js
import { BLUE, RED, board, circ, fillShape, hand, pen, rr, stroke } from "../_shared/lib/board.js"

export const id = "my-scene"
export function build({ tl, at, cue, el }) {
  const b = board(el, id)          // { width: 3840 } for a board the camera pans across
  const p = pen(tl, b)
  const box = stroke(rr(300, 300, 400, 260, 20), { width: 7 })
  const wash = fillShape(rr(300, 300, 400, 260, 20), "#fff3b8")
  const word = hand(500, 640, "Harga naik", { size: 96, color: RED, anchor: "middle" })
  b.ink.append(wash, box, word)   // washes first (under the ink)

  let t = p.draw([box], cue(1), 0.6) // every call returns its end time
  p.wash([wash], t)
  t = p.write([word], t, 0.5)
  p.away(t + 0.1)
}
```

`shared/lib/board.js`:

- `board(el, prefix, { width })` → `{ svg, cam, ink, hand }`: paper, camera group `cam`, ink layer with a rough-marker filter, hand + marker.
- `stroke(d, { color, width, dash })` marker path, hidden until drawn. `rr(x,y,w,h,r)`, `circ(cx,cy,r)` path helpers. Dots: `M x,y h0.1` with a thick width.
- `fillShape(d, color, opacity)` color wash, `hand(x, y, text, { size, color, weight, anchor })` handwriting (Caveat).
- `pen(tl, b)`: `draw(paths, t, d)`, `write(texts, t, d)`, `ink(paths, t, d)` (secondary strokes without the hand), `wash(els, t, d)`, `away(t)`. Each call ends at t + d; the hand follows the pen tip, with positions sampled from the paths at build time and travel/ease timing handled inside.
- Colors `INK`, `RED`, `BLUE`, `GREEN`; `loadHandFont` is passed as `mountFilm({ before })` in the template.

## Gotchas

- The hand can only be in one place: schedule `draw`/`write` sequentially (chain the returned `t`). Washes, camera, and character tweens (pupils, mouth swap with `tl.set`) can overlap.
- Build all elements and `append` them before calling `draw`/`write` (they measure path lengths and text boxes, which needs the element in the document; fonts must be loaded: the template does this).
- Elements that move or scale later (e.g. a growing building) must be drawn before they move: hand positions are computed from their build-time position. Set `svgOrigin` on the group.
- Pace drawing to the voice: the object being talked about is drawn while its words are spoken (`cue(n)`), and finished before the next line. Roughly 0.4-0.6 s per simple object, 0.05-0.07 s per handwritten character.
- Keep the bottom ~140 px free of important drawing (subtitles).

## Check

Storyboard first (`storyboard.js` + `pnpm storyboard <video>`, approved before building; see `learn-3d-video` 1b). Then `pnpm lint <video>`, `pnpm sheet <video>` (sound-off + phone check), `pnpm render <video> --start=<s> --end=<s> -q draft`, `pnpm qa <video>`, then look at frames against the frame check in `art-direction.md`. Show the user frames plus the render path.

import { BLUE, RED, board, circ, fillShape, hand, pen, stroke } from "../_shared/lib/board.js"

export const id = "intro"

export function build({ tl, at, cue, el }) {
  const b = board(el, id)
  const p = pen(tl, b)

  const title = hand(960, 230, "__TITLE__", { size: 120, anchor: "middle" })
  const bulb = [
    stroke(circ(960, 560, 120), { width: 7 }),
    stroke("M910,680 V740 H1010 V680 M920,772 H1000", { width: 7 }),
    stroke("M930,600 Q960,520 990,600", { color: RED, width: 6 }),
  ]
  const glow = fillShape(circ(960, 560, 120), "#fff1a8")
  const rays = stroke("M960,380 V330 M800,440 L760,410 M1120,440 L1160,410 M770,580 H720 M1150,580 H1200", { color: BLUE, width: 7 })
  b.ink.append(glow, ...bulb, rays, title)

  let t = p.write([title], at(0.3), 0.8)
  t = p.draw(bulb, t + 0.1, 0.9)
  p.wash([glow], t)
  p.away(t + 0.1)
  // Keyed to line 2: the bulb lights up when its voice starts. Effects ink themselves in (`p.ink`);
  // the hand is for what the viewer should watch being made.
  p.ink([rays], cue(2), 0.4)

  gsap.set(b.cam, { svgOrigin: "960 540" })
  tl.fromTo(b.cam, { scale: 1.05 }, { scale: 1, duration: 10, ease: "none", immediateRender: false }, at(0))
}

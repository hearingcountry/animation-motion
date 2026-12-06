import { g, h } from "../_shared/lib/svg.js"
import { BLUE, INK, RED, board, circ, fillShape, hand, pen, rr, stroke } from "../_shared/lib/board.js"

export const id = "hook"

function ram() {
  const pins = Array.from({ length: 22 }, (_, i) => i)
    .filter((i) => i !== 14)
    .map((i) => `M${300 + i * 26},648 V684`)
    .join(" ")
  const outline = [
    stroke(rr(260, 400, 640, 300, 24), { width: 7 }),
    ...[0, 1, 2, 3].map((i) => stroke(rr(300 + i * 150, 566, 120, 66, 10), { width: 5 })),
    stroke(pins, { width: 5 }),
    stroke(circ(480, 470, 44), { width: 6 }),
    stroke(circ(680, 470, 44), { width: 6 }),
    stroke("M260,560 L196,640 M900,560 L964,640", { width: 7 }),
    stroke("M430,700 V800 M730,700 V800 M392,806 H460 M692,806 H760", { width: 7 }),
  ]
  const washes = [
    fillShape(rr(260, 400, 640, 300, 24), "#9fe3b0"),
    ...[0, 1, 2, 3].map((i) => fillShape(rr(300 + i * 150, 566, 120, 66, 10), "#4a5060", 0.9)),
    fillShape("M286,644 H878 V690 H286 Z", "#f6d36b"),
    fillShape(circ(480, 470, 44), "#ffffff", 1),
    fillShape(circ(680, 470, 44), "#ffffff", 1),
  ]
  const pupils = g({}, h("circle", { cx: 486, cy: 476, r: 17, fill: INK }), h("circle", { cx: 686, cy: 476, r: 17, fill: INK }))
  const smile = stroke("M548,528 Q580,552 612,528", { width: 6 })
  const shock = h("ellipse", { cx: 580, cy: 536, rx: 16, ry: 20, fill: INK, opacity: 0 })
  const brows = stroke("M440,408 L516,394 M644,394 L720,408", { width: 7 })
  return { outline, washes, pupils, smile, shock, brows }
}

export function build({ tl, at, el }) {
  const b = board(el, id)
  const p = pen(tl, b)
  const r = ram()

  const tag = [stroke("M1190,300 H1620 Q1650,300 1650,330 V560 Q1650,590 1620,590 H1190 L1110,445 Z", { width: 7 }), stroke(circ(1170, 445, 14), { width: 5 })]
  const tagWash = fillShape("M1190,300 H1620 Q1650,300 1650,330 V560 Q1650,590 1620,590 H1190 L1110,445 Z", "#fff3b8")
  const label = hand(1415, 352, "RAM", { size: 58, weight: 600 })
  const price = hand(1415, 470, "Rp1,6 jt", { size: 118, anchor: "middle" })
  const strike = stroke("M1240,488 Q1420,452 1600,462", { color: RED, width: 10 })
  const price2 = hand(1395, 690, "Rp2,4 jt", { size: 128, color: RED, anchor: "middle" })
  const arrow = stroke("M1720,780 V580 M1678,626 L1720,572 L1762,626", { color: RED, width: 10 })
  const thought = [
    stroke(circ(560, 360, 10), { color: BLUE, width: 5 }),
    stroke(circ(596, 318, 16), { color: BLUE, width: 5 }),
    stroke("M640,250 Q600,170 680,140 Q720,70 810,100 Q880,50 950,110 Q1030,110 1020,190 Q1060,260 980,290 Q930,340 850,300 Q760,340 700,290 Q620,300 640,250 Z", { color: BLUE, width: 6 }),
  ]
  const cloudWash = fillShape("M640,250 Q600,170 680,140 Q720,70 810,100 Q880,50 950,110 Q1030,110 1020,190 Q1060,260 980,290 Q930,340 850,300 Q760,340 700,290 Q620,300 640,250 Z", "#dfeaff")
  const ai = hand(830, 205, "AI?", { size: 130, color: BLUE, anchor: "middle" })

  b.ink.append(...r.washes, tagWash, cloudWash, ...r.outline, r.pupils, r.smile, r.shock, r.brows, ...tag, label, price, strike, price2, arrow, ...thought, ai)
  gsap.set([r.pupils, r.smile], { opacity: 0 })

  // The hand draws what the line is about (body, eyes, prices, strike); details ink themselves in.
  const [body, ...rest] = r.outline
  const eyes = rest.slice(5, 7)
  const details = [...rest.slice(0, 5), ...rest.slice(7)]

  // Line 1: "Kok harga RAM naik terus, ya?"
  let t = p.draw([body, ...eyes], at(0.15), 0.85)
  p.ink(details, t - 0.05, 0.45)
  tl.fromTo([r.pupils, r.smile], { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, t)
  p.wash(r.washes, t + 0.15)
  p.ink(tag, t, 0.35)
  p.wash([tagWash], t + 0.3)
  t = p.write([label, price], t, 0.9)
  t = p.draw([strike], t + 0.05, 0.35)
  tl.to(r.pupils, { x: 12, y: 4, duration: 0.2, ease: "power2.out" }, t - 0.1)
  tl.set(r.smile, { opacity: 0 }, t)
  tl.set(r.shock, { opacity: 1 }, t)
  t = p.write([price2], t + 0.05, 0.65)
  p.ink([arrow], t - 0.05, 0.3)

  // Line 2: "Jangan-jangan... gara-gara AI?" The hand stays on the board and leads into the thought.
  p.ink([r.brows], at(3.45), 0.2)
  tl.to(r.pupils, { x: -6, y: -14, duration: 0.25, ease: "power2.out" }, at(3.5))
  t = p.draw(thought, at(3.55), 0.8)
  p.wash([cloudWash], t)
  t = p.write([ai], t, 0.5)
  p.away(t + 0.1)

  gsap.set(b.cam, { svgOrigin: "960 540" })
  tl.fromTo(b.cam, { scale: 1.06 }, { scale: 1, duration: 6, ease: "none", immediateRender: false }, at(0))
}

import { canvas, drift, g, h, specks, stars } from "../_shared/lib/svg.js"

export const id = "intro"

export function build({ tl, at, cue, el }) {
  const c = canvas(el, id)

  const sky = g({},
    h("rect", { width: 1920, height: 1080, fill: c.linear([[0, "#0c0a3a"], [0.6, "#3a2390"], [1, "#9a4fd0"]]) }),
    stars(1, 160, { h: 700 }),
  )
  const hill = h("path", { d: "M-50,860 Q500,700 1000,820 T2000,800 V1100 H-50 Z", fill: "#241660" })
  const planet = g({ transform: "translate(960 520)" },
    c.glow(0, 0, 340, "#7fd8ff", 0.5),
    h("circle", { r: 170, fill: c.lit("#3fb6ff", 0.18) }),
    h("path", { d: "M-150,-60 Q-40,-120 60,-60 T160,-20", stroke: "#a8ecff", "stroke-width": 18, "stroke-linecap": "round", fill: "none", opacity: 0.6 }),
    h("path", { d: "M60,-150 A170,170 0 0 1 60,150 A190,190 0 0 0 60,-150 Z", fill: "#1d2f8a", opacity: 0.35 }),
  )
  gsap.set(planet, { svgOrigin: "960 520" })
  const dust = specks(2, 40, { y: 200, h: 700, color: "#cfe9ff", max: 3 })
  c.cam.append(sky, planet, hill, dust.group)

  const title = el.querySelector(".title")
  gsap.set(title, { opacity: 0, y: -30 })
  tl.to(title, { opacity: 1, y: 0, duration: 0.6, ease: "back.out(2)" }, at(0.3))
  tl.fromTo(planet, { scale: 0 }, { scale: 1, duration: 0.9, ease: "back.out(1.6)", immediateRender: false }, at(0.2))
  // Keyed to line 2: the planet pulses when its voice starts.
  tl.to(planet, { scale: 1.12, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, cue(2))
  drift(tl, dust, at(0), 10, 100)
  gsap.set(c.cam, { svgOrigin: "960 540" })
  tl.fromTo(c.cam, { scale: 1 }, { scale: 1.06, duration: 10, ease: "none", immediateRender: false }, at(0))
}

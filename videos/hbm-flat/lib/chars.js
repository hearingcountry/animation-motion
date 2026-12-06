import { g, h, shade } from "../_shared/lib/svg.js"

const INK = "#24174a"

/**
 * The RAM-stick host, drawn flat. `c` is the scene canvas (for gradients).
 * Origin is between the feet. Parts returned for animation: `body` (squash,
 * jump), `pupils` (look), `lids` (squint), `brows` ([left, right]), `mouths`
 * (toggle with mouth()), `arms`.
 */
export function ramChar(c, { green = "#2fcf7a" } = {}) {
  const dark = shade(green, -0.3)
  const legs = g({},
    h("path", { d: "M-46,-76 V-16 M46,-76 V-16", stroke: INK, "stroke-width": 13, "stroke-linecap": "round", fill: "none" }),
    h("path", { d: "M-82,-4 Q-82,-24 -56,-24 Q-28,-24 -26,-4 Z", fill: "#ff8a3d" }),
    h("path", { d: "M26,-4 Q28,-24 56,-24 Q82,-24 82,-4 Z", fill: "#ff8a3d" }),
    h("path", { d: "M-74,-12 Q-66,-20 -54,-20", stroke: "#ffc08a", "stroke-width": 4, "stroke-linecap": "round", fill: "none" }),
    h("path", { d: "M34,-12 Q42,-20 54,-20", stroke: "#ffc08a", "stroke-width": 4, "stroke-linecap": "round", fill: "none" }),
  )

  const arm = (s) => g({},
    h("path", { d: `M${s * 118},-150 Q${s * 156},-142 ${s * 170},-106`, stroke: INK, "stroke-width": 12, "stroke-linecap": "round", fill: "none" }),
    h("circle", { cx: s * 172, cy: -102, r: 17, fill: "#ffffff" }),
    h("circle", { cx: s * 172 + 5, cy: -98, r: 9, fill: "#dcd6f5" }),
  )
  const armL = arm(-1)
  const armR = arm(1)

  const chips = g({}, ...[0, 1, 2, 3].map((i) => g({},
    h("rect", { x: -100 + i * 51, y: -140, width: 46, height: 33, rx: 8, fill: INK }),
    h("rect", { x: -100 + i * 51, y: -140, width: 46, height: 10, rx: 5, fill: "#3d2f78" }),
    h("circle", { cx: -92 + i * 51, cy: -114, r: 2.5, fill: "#6b5cc4" }),
  )))
  const teeth = []
  for (let x = -98; x <= 92; x += 14) teeth.push(h("rect", { x, y: -95, width: 8, height: 17, rx: 2, fill: "#d9952a" }))

  const eye = (cx) => g({},
    h("ellipse", { cx, cy: -200, rx: 29, ry: 31, fill: "#ffffff" }),
    h("path", { d: `M${cx - 26},-190 A29,31 0 0 0 ${cx + 26},-190 A29,20 0 0 1 ${cx - 26},-190 Z`, fill: "#e4def7" }),
  )
  const pupils = g({ class: "pupils" },
    h("circle", { cx: -42, cy: -197, r: 15, fill: INK }),
    h("circle", { cx: 42, cy: -197, r: 15, fill: INK }),
    h("circle", { cx: -36, cy: -204, r: 5.5, fill: "#ffffff" }),
    h("circle", { cx: 48, cy: -204, r: 5.5, fill: "#ffffff" }),
    h("circle", { cx: -47, cy: -190, r: 2.5, fill: "#ffffff" }),
    h("circle", { cx: 37, cy: -190, r: 2.5, fill: "#ffffff" }),
  )
  const lids = g({ class: "lids" },
    h("path", { d: "M-73,-202 A31,33 0 0 1 -11,-202 Z", fill: shade(green, 0.05) }),
    h("path", { d: "M11,-202 A31,33 0 0 1 73,-202 Z", fill: shade(green, 0.05) }),
  )
  const browL = h("rect", { x: -66, y: -252, width: 46, height: 11, rx: 5.5, fill: INK })
  const browR = h("rect", { x: 20, y: -252, width: 46, height: 11, rx: 5.5, fill: INK })

  const mouths = {
    smile: g({},
      h("path", { d: "M-22,-166 Q0,-146 22,-166 Z", fill: INK }),
      h("path", { d: "M-10,-156 Q0,-150 10,-156 Q0,-152 -10,-156 Z", fill: "#ff7aa0" }),
    ),
    o: g({ opacity: 0 },
      h("ellipse", { cx: 0, cy: -160, rx: 12, ry: 15, fill: INK }),
      h("ellipse", { cx: 0, cy: -153, rx: 7, ry: 5, fill: "#ff7aa0" }),
    ),
    flat: h("path", { d: "M-15,-161 Q0,-165 15,-161", stroke: INK, "stroke-width": 7, "stroke-linecap": "round", fill: "none", opacity: 0 }),
  }

  const body = g({ class: "body" },
    armL,
    armR,
    h("rect", { x: -124, y: -246, width: 248, height: 178, rx: 28, fill: c.lit(green, 0.16) }),
    h("path", { d: "M74,-246 H96 Q124,-246 124,-218 V-96 Q124,-68 96,-68 H74 Z", fill: dark, opacity: 0.55 }),
    h("path", { d: "M-112,-226 Q-112,-236 -100,-236 H30", stroke: "#a6f5c8", "stroke-width": 7, "stroke-linecap": "round", fill: "none" }),
    h("path", { d: "M-114,-214 V-120", stroke: "#a6f5c8", "stroke-width": 5, "stroke-linecap": "round", fill: "none", opacity: 0.7 }),
    h("rect", { x: -106, y: -97, width: 212, height: 21, rx: 5, fill: "#f7c64e" }),
    ...teeth,
    h("rect", { x: -7, y: -97, width: 14, height: 21, fill: dark }),
    chips,
    h("ellipse", { cx: -84, cy: -166, rx: 15, ry: 9, fill: "#ff7aa0", opacity: 0.55 }),
    h("ellipse", { cx: 84, cy: -166, rx: 15, ry: 9, fill: "#ff7aa0", opacity: 0.55 }),
    eye(-42),
    eye(42),
    pupils,
    lids,
    browL,
    browR,
    mouths.smile,
    mouths.o,
    mouths.flat,
  )

  const root = g({ class: "ram" },
    h("ellipse", { cx: 0, cy: -2, rx: 130, ry: 18, fill: "#120a30", opacity: 0.4 }),
    legs,
    body,
  )
  gsap.set(lids, { scaleY: 0, transformOrigin: "50% 0%" })
  gsap.set(body, { transformOrigin: "50% 100%" })
  gsap.set(armL, { svgOrigin: "-118 -150" })
  gsap.set(armR, { svgOrigin: "118 -150" })
  gsap.set(browL, { svgOrigin: "-43 -246" })
  gsap.set(browR, { svgOrigin: "43 -246" })
  return { root, body, pupils, lids, brows: [browL, browR], mouths, arms: [armL, armR] }
}

/** Switch the visible mouth at time t on the timeline. */
export function mouth(tl, char, name, t) {
  for (const [k, el] of Object.entries(char.mouths)) tl.set(el, { opacity: k === name ? 1 : 0 }, t)
}

const HAIR = {
  buns: (hair) => [
    h("circle", { cx: -46, cy: -330, r: 30, fill: hair }),
    h("circle", { cx: 46, cy: -330, r: 30, fill: hair }),
    h("path", { d: "M-64,-268 Q-70,-344 0,-346 Q70,-344 64,-268 Q40,-308 0,-306 Q-40,-308 -64,-268 Z", fill: hair }),
  ],
  curly: (hair) => [
    ...[-50, -25, 0, 25, 50].map((x, i) => h("circle", { cx: x, cy: -322 - (i % 2) * 10, r: 30, fill: hair })),
    h("circle", { cx: -64, cy: -290, r: 22, fill: hair }),
    h("circle", { cx: 64, cy: -290, r: 22, fill: hair }),
  ],
  short: (hair) => [
    h("path", { d: "M-66,-272 Q-72,-350 0,-350 Q74,-350 66,-280 Q58,-312 18,-314 Q-30,-300 -66,-272 Z", fill: hair }),
  ],
  pony: (hair) => [
    h("path", { d: "M-66,-268 Q-72,-348 0,-348 Q72,-348 66,-268 Q46,-312 0,-312 Q-46,-312 -66,-268 Z", fill: hair }),
    h("path", { d: "M58,-300 Q110,-290 96,-210 Q86,-250 62,-262 Z", fill: hair }),
  ],
}

/**
 * Big-headed flat person holding a glowing device at the chest. Origin
 * between the feet. Returns { root, head, screen } for gestures and glow.
 */
export function person(c, { shirt = "#ff6b3d", skin = "#f4c39b", hair = "#2a1a3d", style = "short", device = "phone" } = {}) {
  const skinDark = shade(skin, -0.16)
  const legs = g({},
    h("rect", { x: -34, y: -96, width: 26, height: 92, rx: 13, fill: "#2f2a66" }),
    h("rect", { x: 8, y: -96, width: 26, height: 92, rx: 13, fill: "#262158" }),
    h("ellipse", { cx: -22, cy: -4, rx: 22, ry: 10, fill: "#1b1440" }),
    h("ellipse", { cx: 22, cy: -4, rx: 22, ry: 10, fill: "#1b1440" }),
  )
  const torso = g({},
    h("path", { d: "M-58,-86 Q-64,-196 0,-200 Q64,-196 58,-86 Q0,-74 -58,-86 Z", fill: c.lit(shirt, 0.12) }),
    h("path", { d: "M22,-198 Q62,-190 58,-86 Q40,-80 30,-80 Z", fill: shade(shirt, -0.25), opacity: 0.6 }),
  )
  const head = g({ class: "head" },
    h("rect", { x: -14, y: -222, width: 28, height: 30, fill: skinDark }),
    h("circle", { cx: 0, cy: -270, r: 66, fill: c.lit(skin, 0.08) }),
    h("path", { d: "M30,-326 A66,66 0 0 1 30,-214 A70,70 0 0 0 30,-326 Z", fill: skinDark, opacity: 0.6 }),
    ...HAIR[style](hair),
    h("circle", { cx: -22, cy: -262, r: 7, fill: INK }),
    h("circle", { cx: 22, cy: -262, r: 7, fill: INK }),
    h("circle", { cx: -20, cy: -265, r: 2.2, fill: "#ffffff" }),
    h("circle", { cx: 24, cy: -265, r: 2.2, fill: "#ffffff" }),
    h("ellipse", { cx: -38, cy: -240, rx: 11, ry: 7, fill: "#ff7a8a", opacity: 0.5 }),
    h("ellipse", { cx: 38, cy: -240, rx: 11, ry: 7, fill: "#ff7a8a", opacity: 0.5 }),
    h("path", { d: "M-10,-238 Q0,-230 10,-238", stroke: INK, "stroke-width": 4.5, "stroke-linecap": "round", fill: "none" }),
  )
  // Screen light on the lower face.
  const faceGlow = h("ellipse", { cx: 0, cy: -216, rx: 42, ry: 14, fill: "#8fe6ff", opacity: 0.2 })

  const screenFill = "#a8ecff"
  const dev = device === "phone"
    ? g({},
      h("rect", { x: -30, y: -184, width: 60, height: 98, rx: 12, fill: INK }),
      h("rect", { x: -24, y: -177, width: 48, height: 82, rx: 8, fill: screenFill }),
      h("rect", { x: -16, y: -166, width: 26, height: 7, rx: 3.5, fill: "#ffffff", opacity: 0.8 }),
    )
    : g({},
      h("rect", { x: -86, y: -168, width: 172, height: 112, rx: 12, fill: INK }),
      h("rect", { x: -78, y: -160, width: 156, height: 96, rx: 8, fill: screenFill }),
      h("rect", { x: -64, y: -148, width: 70, height: 9, rx: 4.5, fill: "#ffffff", opacity: 0.8 }),
      h("rect", { x: -64, y: -132, width: 110, height: 9, rx: 4.5, fill: "#ffffff", opacity: 0.5 }),
      h("path", { d: "M-100,-56 H100 L112,-40 H-112 Z", fill: "#a59fd6" }),
    )
  const hands = g({},
    h("circle", { cx: device === "phone" ? -34 : -98, cy: device === "phone" ? -122 : -50, r: 16, fill: skin }),
    h("circle", { cx: device === "phone" ? 34 : 98, cy: device === "phone" ? -122 : -50, r: 16, fill: skin }),
  )
  const root = g({ class: "person" },
    h("ellipse", { cx: 0, cy: 0, rx: 80, ry: 14, fill: "#120a30", opacity: 0.4 }),
    c.glow(0, -120, 150, "#7fd8ff", 0.28),
    legs,
    torso,
    head,
    faceGlow,
    dev,
    hands,
  )
  gsap.set(head, { svgOrigin: "0 -206" })
  return { root, head }
}

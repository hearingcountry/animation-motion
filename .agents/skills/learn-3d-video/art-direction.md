# Art direction: clay 3D (Duolingo-style)

Default look for every video unless its spec says otherwise. Reference build: `videos/duolingo/` (`scenes/hook.js`, `scenes/owl-closeup.js`, `scenes/globe.js`, `lib/owl.js`). `videos/hbm/` uses the same engine but reads worse because of wide shots full of small objects; do not copy its framing.

## Framing: one hero per shot

- The main subject (mascot, globe, card) fills **40-60% of the frame height**. Mascots are characters, not props: never smaller than ~25% height, and get at least one close-up beat per video.
- Camera close and tight: `fov` 28-32, distance so the hero fills the frame. Wide establishing shots only briefly, then push in.
- **3-5 objects per shot.** More things means smaller things. Split a crowded idea over two shots instead of shrinking it.
- Leave empty space around the hero; composition is hero + one supporting element (card, sign, bubble), off-centre left/right.

## Background: one bold color

- The environment is the CSS `.bg` of the scene: a `radial-gradient` of one saturated color, lighter at the centre, darker at the edges (`#d4fb6a → #9ee12b → #6cbf10`). Each scene gets its own color; the wipe color introduces it.
- No full 3D rooms, streets or skylines behind the action. Floor is shadow-only (`makeScene({ ground: 0.2-0.3 })`) so objects sit on the color.
- Sparse decoration only: puffy `cloud()`s, a few stars/sparks, slowly rotating conic rays with a radial mask (`#s-owl-closeup .rays`).

## Shapes and materials

- Puffy and rounded: scaled `SphereGeometry` and `RoundedBoxGeometry` with radius at least ~30% of the smallest side (owl torso `1.7 × 1.9 × 1.35`, radius `0.52`). Avoid sharp `BoxGeometry` on anything the viewer looks at.
- High segment counts on visible curves (spheres 40×28) so silhouettes stay smooth.
- `mat(color, roughness 0.45-0.7)`, metalness 0. Flat saturated colors, 2-3 tones per object (base, darker accent, lighter belly/face). Emissive only for eye glints and screens.
- Light: `makeScene` defaults; move `light` per shot so the hero's face is lit. A colored `PointLight` matching the background adds glow on close-ups (`0xd8ff7a, 18, 12, 2`).

## Characters

- Big eyes: each eye ~25% of face width; white sclera, dark pupil squashed `z 0.35`, small emissive white glint; hemisphere lid that rotates for blinks and half-lids; rounded-bar brows.
- Expression lives in a `state` object (`lid`, `lookX/Y`, `brow`, `browY`, `mouth`, `squash`, `lift`, `lean`, `turn`, limbs) tweened by GSAP and applied once per frame in `apply(t)`. Constant breathing in `apply`; blinks from a `blinks` list.
- Entrances with weight: drop in (`lift 5 → 0`, `power2.in`), squash on landing (`0.7`), recover with `elastic.out(1, 0.4)`.
- Act on the line: look at the thing being talked about, brows worried/smug, lean. One emotional close-up: dolly from `z 9.5` to `~4` over 2-3 s.

## UI cards (DOM over the 3D)

- Real-app mockups (calendar, chat, comment sheet, price card) are the second hero: 700-1000 px wide, white, `border-radius` 28-40 px, big soft shadow, tilted with `perspective` (`rotateY(±12-14deg) rotateZ(-3deg)`).
- Text sizes at 1080p: card body 26-32 px, headers 30-32 px, speech bubbles 46 px / 900, never below 20 px. Must stay readable at half size (phone).
- Pop-ins with `back.out(2.2-2.6)`, staggered 0.12-0.17 s; cards enter with `y` + `rotationX` + fade over 0.8 s `power3.out`.
- Bubbles and labels attached to 3D points via `project()`; fade them when their anchor turns away.

## Motion

- Nothing is still: slow camera dolly across the whole scene, idle float `sin(t)` on heroes, clouds drifting, rays rotating, a shake (`keyframes x`) on bad news.
- Beats land on the line (`cue(n)` or the line's story time), not between lines.

## Frame check

On a few frames per scene: hero at least 40% height? At most 5 objects? One background color? Every label readable at half size? Mascot face visible and lit?

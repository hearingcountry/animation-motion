# Art direction: flat vector (Kurzgesagt-style)

Reference: `videos/hbm-flat/scenes/hook.js` (interior) and `scenes/ai-city.js` (exterior + pan). Target look: Kurzgesagt explainers: rich, glowing, layered flat illustrations on dark saturated backgrounds.

## Palette and light

- Base is dark and saturated: deep purple/indigo/navy (`#090a35`, `#120b2e`, `#2d1f7e`), never black or grey. Shadows are tinted (purple/blue), never `#000`.
- Accents are bright and few per scene: warm light (`#ffd27a`), cyan screens (`#7fd8ff`), pink neon (`#ff5c8a`), mascot green. Light sources are the brightest things in the frame.
- Every light source gets a glow: `c.glow()` around it, `c.pool()` where it hits the floor or wall, and a soft beam/cone (`c.linear` from color to transparent) where it makes sense (lamps, screens, spotlights, datacenter beams).
- Skies: vertical gradient dark at top to warm/pink at the horizon, stars, moon with glow and craters, flat clouds in 2 shades.

## Shapes and shading

- Flat shapes with rounded corners, no outlines. Each object: lit gradient body (`c.lit(color)`), a darker shade band on one side (right/bottom), a thin light rim highlight on the lit edge, a tinted floor shadow (`shadow()`).
- Detail density is high but small: windows with lit/unlit variation (`rng`), shelf products, labels, rivets, LEDs, cables, plants. Detail sits on mid-ground objects; the hero stays readable.
- Depth by layers, back to front: sky, far silhouettes (hills/skyline, low contrast), mid environment, characters and hero props, foreground silhouettes (dark plants, bushes, counter edges) partly cropped by the frame. Atmospheric fade: farther layers lighter/bluer and lower contrast.
- A vignette is drawn by `canvas()` above the camera; keep it.

## Characters

- Big heads (head ≈ 40% of body height), simple bodies, no outlines. Skin and clothes with lit gradient + shade band; rosy cheeks; eyes as dark ovals with a white highlight; small brows; simple mouth.
- Mascots (objects with faces, e.g. RAM stick): large white eyes with pupils and two highlights, lids, brows, swappable mouths (`smile`, `o`, `flat`), stubby arms/legs, cheeks.
- Expression on every line: pupils look at the subject, brows up for surprise, asymmetric for confusion, lids half-closed for doubt, mouth swaps with `tl.set`.
- Screens light faces: a subtle colored glow below the face (keep opacity ≤ 0.2 on the face so it does not wash out).

## Motion

- Always something moving: breathing (scaleY yoyo), floating dust (`specks` + `drift`), blinking lights, flickering neon, spinning fans, swaying heads.
- Camera: slow push-in (`c.cam` scale 1 → 1.05-1.07 over the scene) or pan with parallax (sky ≪ far < main < foreground, e.g. −480 / −1150 / −1920 / −2500 px).
- Pops with `back.out(1.4-1.8)`, jumps with squash, staggered entrances 0.1-0.2 s.

## Layout and text

- In-world text (signs, neon, price tags, posters) instead of floating UI where possible; DOM `.ui` only for large cards (chat card, labels).
- Text big enough at half size: signs ≥ 40 px, card text ≥ 26 px. Keep the bottom ~140 px clear of important detail (subtitles).
- Brand logos on white rounded signs (`logoSign`), real SVG marks only when the brand is the subject. Size the brand name like a subtitle (~50 px: `logoSign(key, markWidth(key, 80) + 72, 134, { mark: 0.6 })`) and fit the sign to its content; check it in `pnpm sheet`'s `phone.jpg`.

## Frame check

Dark saturated base, no black/grey? Every light has glow + pool? At least 4 depth layers incl. a foreground silhouette? Hero readable at half size? Something moving in every second? Faces not washed out by glows?

## Feedback log

- 2026-12-06: first `hbm-flat` pass judged "masih jauh dari Kurzgesagt" (too plain). Fix: richer environments (window view, shelves, poster, neon, lamp cone, dust), lit gradients + shade bands + rims on every object, foreground silhouettes, character rewrite (cheeks, brows, lids, two-highlight eyes). Face screen-glow reduced after it washed faces out.
- 2026-12-06: phone sheet showed the rooftop logo signs unreadable (brand name ~26 px). Signs enlarged to subtitle size and fitted to content, antenna moved to the roof edge, Anthropic tower lowered to keep its sign clear of the frame top.

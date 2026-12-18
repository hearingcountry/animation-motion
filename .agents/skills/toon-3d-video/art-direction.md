# Art direction: Stylized 3D Toon (Anime Diorama)

Hand-crafted 3D diorama that feels like a sunlit painted anime world (Studio Ghibli / *Breath of the Wild* miniature): crisp stepped cel shading, warm sepia ink outlines, lush nature palette and gentle atmospheric motion.

## Shading & outlines

- **Cel bands:** default 3-step toon ramp (`toonMat(color, { steps: 3 })`) for hero props and terrain; 2-step (`steps: 2`) for small crisp garnishes, highlights, and glowing embers.
- **Warm ink lines:** use dark sepia-charcoal `#2a1f1d` (`outlined(mesh)`) instead of pure `#000000`. Skip outlines on water planes, soft steam puffs, and tiny distant foliage so the foreground stays readable.
- **Shadows:** keep ambient hemisphere bounce lifted (`bounceColor: 0x4f7858` mossy teal/green or warm ochre) so shadows look painted and luminous rather than grey/muddy.

## Palette & backdrop

- **Nature / cozy palette:** emerald-teal water (`#1d686b` → `#4ca999`), sunlit moss (`#5b8e49`), warm river stone (`#7c8679`), cast-iron charcoal (`#3a3735`), golden food/sunlight accents (`#f4be3c`, `#ff6b24`), cream steam (`#fffdf5`).
- **Backdrop:** painted CSS radial/linear gouache gradient in `.bg` (or a static illustrated sky/foliage plate) behind the transparent WebGL canvas — never an empty flat dark void.

## Composition & assets

- **Compact diorama framing:** keep 1 hero focal cluster per shot (e.g. campfire skillet on a mossy river stone, wooden cutting board, or single character vignette) filling 45–65% of the frame.
- **External models:** for organic food, hands or intricate props, import low-poly/stylized `.glb` models via `loadToonModel()` instead of forcing complex organic anatomy out of bare primitives.
- **Living details:** pair every hero shot with at least two subtle continuous motions (rippling `waterMaterial`, rising `steamGroup`, `flickerEmber`, slow camera dolly).

## Frame check

Are the 3 cel-shading bands clearly legible on the hero prop? Are outlines clean without z-fighting or bloated spikes? Does the hero read cleanly at 320 px phone width (`phone.jpg`)? Are water/steam/light animations smooth and deterministic across seeks?

## Feedback log

- 2026-12-18: initial 3D cel-shaded style created with vertex-normal sepia outlines, stepped toon gradient ramps, deterministic water/steam shaders, and GLB-to-toon loader.

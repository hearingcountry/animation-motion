# Art direction: whiteboard

Classic explainer whiteboard: a hand with a marker draws simple line art and writes keywords on off-white paper while the voice talks. Approved by the user on the HBM test (2026-12-06: "cocok").

## Paper and ink

- Paper `#f4f2ec` with a soft white centre (done by `board()`); no other background art.
- Ink `INK` (#1f2430) for every outline, stroke width 5-7 (details 4-5, emphasis 10). The rough filter gives the marker wobble; keep it.
- Accent colors carry meaning, used sparingly: `RED` problems/increases/strike-throughs, `BLUE` AI/ideas/thoughts, `GREEN` solutions/OK. Max 1-2 accents per scene.
- Color washes (`fillShape`) are light pastels (`#9fe3b0`, `#fff3b8`, `#d6e4ff`, `#f6d2b4`) faded in after the outline is drawn, never before.

## Drawing

- Simple, iconic line art: rounded rectangles, circles, a few strokes. Characters are big-headed stick figures (circle head, dot eyes, smile, rounded body) or objects with faces (RAM stick with eyes).
- Draw order follows reading: main object first, then labels, then arrows/emphasis. Big things before small details.
- One idea per board area; leave white space. For a sequence of ideas use a wide board (`width: 3840`) and pan the camera, like moving along a long whiteboard.

## Handwriting

- Caveat 600/700. Keywords only (prices, names, 1-3 word captions), never full sentences: the subtitles carry the sentence.
- Sizes at 1080p: labels 58-72, key words 100-130. Strike-through + rewrite in red for changes ("Rp1,6 jt" → "Rp2,4 jt").

## Motion

- The hand is the motion: it is always drawing during speech, and leaves the frame (`away`) in pauses.
- Small character acting between strokes: pupils look, mouth swaps, brows drawn in for worry.
- Camera: slow zoom-out over the scene (1.05 → 1) or a pan to the next board area (~1.1 s, `power2.inOut`). Emphasis by scaling the drawn group (`back.out`).

## Frame check

Is it obvious what is being drawn and why, at this word? Max 1-2 accent colors? Text readable at half size? Hand not covering the key word when the line ends? Bottom 140 px clear?

## Feedback log

- 2026-12-06: first test (HBM hook + AI city) approved. Fixed: round-cap dots visible before strokes were drawn (strokes hidden until their turn); labels under buildings moved inside them to clear the subtitles.

# Art direction: Vox-style collage

Journalistic explainer: the frame is a desk of evidence (clippings, charts, maps, photos) that the camera moves across while the narrator connects the dots. Reference: `videos/hbm-vox/`.

## Desk and paper

- Warm paper background `#ece4d4` with texture, constant film grain and a soft vignette (all from `desk()`).
- Pieces are physical: torn-edge clippings, white-bordered stickers, polaroids, tape on corners, drop shadows, slight rotations (−4° to 4°). Nothing perfectly straight or centred.

## Type and color

- Headlines: Playfair Display 900 (serif, newspaper). Labels, mastheads, chart text: Archivo 600/800 (grotesque).
- Palette is restrained: ink `#141414`, paper, white. Accents: highlighter yellow `#ffd400`, red `#e5332a` for scribbles, arrows and chart lines. Black caption tags with yellow or white text.
- Highlight whole phrases the narrator says; circle single keywords. One highlight and one scribble per beat at most.

## Evidence

- Every claim gets a piece of evidence on the desk: headline, chart, map, quote, photo. Charts are simple (3-5 points, labelled values, red line drawn on), maps are dot maps with lit dots and pulses.
- Mastheads are generic, facts come from the source article only.
- Photos: illustrated "photos" inside polaroids/stickers unless the user provides or asks for real/AI photos.

## Motion

- Pieces slap onto the desk (`slap`), staggered 0.3-0.6 s, on the words that introduce them.
- Camera: slow drift/zoom between explicit framings (`frame()`), a decisive move (~1 s, `power2.inOut`) to the next piece when the narration changes topic, wide pan across a 3840 px desk between ideas.
- Drawn elements (highlighter, scribbles, arrows, chart lines) animate on with the voice, connecting cause to effect.

## Frame check

Does every sentence have visible evidence? Is the highlighted/circled word the one being spoken? Max 1-2 accents on screen? Text readable at half size? Bottom 140 px clear? Grain moving?

## Feedback log

- 2026-12-06: first test (HBM hook + AI city) built without photos; dot map lit order randomized (was scanning top to bottom); chart y-axis starts at Rp1 jt so the rise reads. User approved the style as a template.

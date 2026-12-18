# Art direction: Cozy Anime ASMR (Ghibli-inspired)

Language-free tactile short film (9:16 portrait, 24 fps, 25–45 s): warm hand-painted nature + crisp close-up cooking/craft actions + pure ASMR foley.

## Visual anchor

- **Background:** lush watercolor / gouache forest stream, mossy river stones, dappled morning sunlight, soft atmospheric depth bokeh.
- **Foreground:** clean warm sepia-ink lineart (`#2a1f1d`, never harsh digital `#000000`) with 2–3 tone cel shading on hands, utensils, and food.
- **Consistency lock:** keep the same sleeves/hands (e.g. rolled-up warm orange long sleeve), same wooden/bamboo/cast-iron utensils, and same sunlit direction across every shot.
- **Framing:** tight overhead 45° and macro close-ups where the hands and ingredients fill 50–70% of the 9:16 frame. Save the wide hero plating composition for the final 3–4 seconds.

## Pacing & cuts

- **Hard cuts only** (`WIPES = []`): 8–14 brisk shots of 1.5–4.0 seconds each. Every cut advances the physical process (rinse → prep → season → cook → sizzle → garnish → plate).
- **Zero voiceover, zero subtitles, zero background music** by default so the video crosses language borders naturally.
- **Cohesive finish:** layer subtle warm sunlight tint, soft vignette and deterministic 8 Hz film grain (`asmrOverlay`) over all shots so slightly different AI generations read as one film.

## Sound design

- **Continuous ambient bed (`assets/audio/ambient.*`):** gentle stream flow + distant birds at ~`0.25–0.32` volume spanning the whole video so hard cuts never create awkward silence.
- **Crisp foreground foley:** water splashes, knife on wood, mortar pestle thuds, charcoal crackle, citrus fizz, skillet sizzle — synced directly to the action with `0.06` s micro-fades at clip boundaries.
- Target social loudness around **−16 to −14 LUFS**, true peak below **−1 dBTP** (`pnpm qa` / `npx hyperframes normalize-audio`).

## Frame check

Does every shot show a clear tactile action within 0.3 s? Are hands/sleeves/utensils consistent with the master reference? Is object count plausible across adjacent cuts (avoid obvious 4 → 3 → 4 drift)? Is the final hero shot held ~3 s with rising steam? Does the audio bed bridge every cut without clicks or dead air?

## Feedback log

- 2026-12-18: initial style derived from vertical 24 fps Ghibli outdoor riverside cooking ASMR reference (hard-cut multi-shot AI video + native foley + continuous ambient river bed).

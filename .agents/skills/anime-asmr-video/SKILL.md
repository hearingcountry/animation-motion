---
name: anime-asmr-video
description: Build a cozy 2D Studio Ghibli-style anime ASMR short video (9:16 vertical default, 24 fps, no voiceover, hard-cut AI-generated clips or still keyframes assembled in HyperFrames with continuous ambient audio bed, subtle warm sunlight grade and film grain). Use when the user asks for an anime ASMR, Ghibli cooking, cozy outdoor/ambient video, or clip-first short without narration.
---

# Cozy Anime ASMR video

Clip-first HyperFrames workflow for language-free vertical shorts (9:16 default, 24 fps) modeled after hand-drawn Ghibli outdoor cooking / ambient ASMR reels.

- General repo rules (lint, QA, no renders in git, `pnpm verify`): `docs/panduan.md` and `docs/guide.md`.
- Visual & audio rules: `art-direction.md` in this folder.
- Starting point: `template-asmr/`.

**Status: living skill.** Update `art-direction.md` (and `template-asmr/`) when the user gives visual or pacing feedback; log it under "Feedback log".

## Scaffold

```bash
pnpm new <video> "<Judul video>" --style asmr            # defaults to 1080x1920 (9:16)
pnpm new <video> "<Judul video>" --style asmr --size 1920x1080
```

Creates `videos/<video>/` with `prompts/shots.md`, `storyboard.js`, `assets/clips/`, `assets/audio/`, and a cozy riverside SVG placeholder that automatically disappears as soon as real clips are added.

## Workflow: Storyboard → Prompts → Clips → Assemble

1. **Storyboard (`storyboard.js`, `pnpm storyboard <video>`):** plan 8–14 tight shots (1.5–4 s each, 25–45 s total). Approve the shot chain before generating AI clips.
2. **Lock Style + Audio Anchor (`prompts/shots.md`):**
   - Generate **one master reference image** first (location, lighting, sleeves/hands, palette) so every shot shares the same world.
   - Generate per-shot keyframes anchored to the master reference, then animate each with **Image-to-Video + native audio** (Muse Video 2, Veo 3, Kling 3.0, Seedance 2.0).
   - Drop clips into `videos/<video>/assets/clips/` (`shot-01.mp4`, `shot-02.mp4`, ..., or `.png`/`.jpg` stills for Ken Burns shots).
   - Optionally drop a continuous background track (river stream, forest wind, rain) into `videos/<video>/assets/audio/ambient.mp3` so hard cuts never feel like audio drops.
3. **Sync timeline (`pnpm clips <video>`):**
   - Probes every clip in `assets/clips/` with `ffprobe` (duration + audio presence), writes timed `<video class="clip shot">` / `<img class="clip shot">` tags and tiled ambient `<audio>` tracks into `index.html`, and updates `cues.js` (`TOTAL`, `SCENE_TIMES`) + `timing.js`.
   - Optional per-file trims/gains go in `videos/<video>/clips.json`:
     ```json
     {
       "shot-01.mp4": { "trimStart": 0.2, "duration": 2.8, "volume": 1.0, "fadeIn": 0.06, "fadeOut": 0.06 },
       "ambient.mp3": { "volume": 0.28, "fadeIn": 0.6, "fadeOut": 1.2 }
     }
     ```
4. **Atmospheric grade (`scenes/stage.js` + `shared/lib/asmr.js`):**
   - `asmrOverlay(el, tl, TOTAL, { grain, vignette, warmth, motes, steam, seed })` adds a cohesive warm sunlit glow, soft vignette and deterministic 8 Hz film grain across every hard cut.
   - `kenBurns(tl, imgEl, start, dur, ...)` adds smooth drift to any still keyframe (`<img>`).
5. **Check & render:**
   - `pnpm lint <video>` (must be 0 errors).
   - `pnpm sheet <video>` (samples the midpoint of every shot in `SCENE_TIMES`, plus `phone.jpg`).
   - `pnpm render <video> -f 24` (24 fps matches hand-drawn anime cadence).
   - `pnpm qa <video>` (checks black/white frames, loudness around −14 LUFS, true peak < −1 dBTP, silence gaps; planned hard cuts from `SCENE_TIMES` are skipped automatically).

## Gotchas

- Never commit `.mp4` / `.mov` / `.webm` clips or renders into the master boilerplate repo (`pnpm verify` rejects video files and files > 5 MB). Production videos live in a cloned repo or via `AM_VIDEOS`.
- Timed `<video>` elements MUST sit directly under `#stage` (never inside a timed wrapper) and MUST declare either `playsinline data-has-audio="true"` or `muted playsinline` (`pnpm clips` handles this automatically).
- Keep `fadeIn` / `fadeOut` at `0.05–0.08` s on shot clips to avoid audible clicks across hard cuts while keeping foley punchy.
- Keep `WIPES = []` and `CUES = []` unless the user explicitly asks for captions or an opening title.

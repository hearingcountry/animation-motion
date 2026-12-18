---
name: learn-3d-video
description: Build a new video in this repo (HyperFrames + three.js + GSAP, ElevenLabs dubbing), from an article, brief or topic to a dubbed MP4: explainers, promos, tutorials. Use when the user asks for a new video, a new "video belajar", a new scene, or to redo dubbing for one.
---

# Explainer video

Rules (Indonesian, authoritative): `docs/panduan.md`. How the pieces fit: `docs/guide.md`. Templates under `template*/` are the starting points: each video decides its own audience, tone, length and look in its spec.

Flat vector / Kurzgesagt-style, whiteboard, Vox, cozy anime ASMR, and 3D cel-shaded toon videos scaffold with `--style flat` / `--style whiteboard` / `--style vox` / `--style asmr` / `--style toon` and follow `.agents/skills/kurzgesagt-video/` / `whiteboard-video/` / `vox-video/` / `anime-asmr-video/` / `toon-3d-video/` for drawing and look.

`<video>` is the folder name under `videos/` (kebab-case, short). All commands run from the repo root.

**Order: script, storyboard, voice, then scenes.** Do not build scenes before the storyboard is approved and the takes exist unless the user explicitly wants scenes first (then see "Scenes first" at the end).

## 1. Spec and script

```bash
pnpm new <video> "<Judul video>"
```

Creates `videos/<video>/` from `template/` and syncs `shared/`. Then write `videos/<video>/spec.md` and get the user's approval. Ask the user for anything below they have not given; otherwise use the defaults.

- **Goal and source**: what the viewer should understand or do after watching, and the article, notes or brief it is based on. Facts and the story chain must match the source; add nothing it does not say.
- **Audience and tone**: who watches (default: general audience, no background knowledge) and the voice (default: casual, warm). Language defaults to Indonesian.
- **Format**: length (default 60-90s), aspect (default 16:9, 1920x1080), where it is published.
- **Writing**: short spoken lines, max ~10 words per subtitle line. Explain jargon in everyday words or leave it out; keep numbers only if the audience needs them.
- **Core idea**: the one sentence the video proves. Prefer one metaphor or recurring picture carried through, if the topic needs explaining (e.g. "RAM = meja belajar").
- **Structure**: hook (question or surprise) → explanation → payoff/takeaway or call to action. Scene table `# | visual | subtitle lines`, one take per scene; scene count follows the story (roughly 6-12s per scene).
- **Look**: default is clay 3D, Duolingo-style (`art-direction.md` in this folder). Per scene: hero object, background color, supporting card/label; if a scene needs more than ~5 objects, split it. Also host/mascot (optional) and brands or logos shown (real logos as SVG in `assets/logos/` only when the brand is the subject; otherwise generic).

Once approved, put the line texts in `CUES` in `cues.js` (times are placeholders) and write `dubbing/naskah-elevenlabs.md` grouped by scene:

- **One take per scene**, named by line range: `vo-01-02.mp3`, `vo-12-15.mp3` (2-digit, 1-based index in `CUES`). Every line belongs to exactly one take.
- One line per row inside a take so it has clear pauses (~0.2s+).
- Eleven v3/v4 audio tags in English (`[curious]`, `[whispers]`, `[sighs]`, `[excited]`, `[warmly]`, `[playfully]`), text stays in the video's language. One or two tags per line.
- Put the character count in the naskah (1 credit per character).
- Do not set up a TTS API or `.env` unless the user asks; they generate in the ElevenLabs web app.

## 1b. Storyboard (approval gate)

Before recording, write `videos/<video>/storyboard.js` (the template has an example) and run `pnpm storyboard <video>`: one PNG sheet per scene with up to 3 pencil panels, each with its voice line, shot, camera, action and on-screen text, plus the scene's transition, mood and colors.

- `STORYBOARD = [{ id, title, colors, mood, transition, notes, panels: [{ line, shot, camera, action, text, draw: (s) => [...] }] }]`. `draw` gets the sketch helpers (`s.box`, `s.circle`, `s.person`, `s.mascot`, `s.label`, `s.key`, `s.arrow`, `s.move`, `s.camera`, `s.pan`, `s.bubble`, `s.building`, `s.chart`, `s.ground`, `s.path`) in 1920x1080 panel space; no imports in the file.
- One panel per beat that changes the picture. Actions say who does what on which word; for whiteboard, what the hand draws vs what inks in; for 3D, hero object and background color per scene.
- Show the sheets to the user (embed the PNGs) and iterate until approved. Script changes the storyboard reveals happen now, before recording. Re-run after `pnpm cues` to see real timings. Build to the panels; update the storyboard first if a scene changes a lot.

Then hand over to the user to record.

## 2. Timing from the voice

When the takes are in `videos/<video>/dubbing/voice/`:

```bash
pnpm cues <video>
```

Lays the takes end to end (0.5s lead, 1.2s between scenes, 1.5s tail) and rewrites `cues.js`: `TOTAL`, `CUES` (film seconds, from each line's detected voice start/end) and `SCENE_TIMES` (`[start, duration]` per take, cuts mid-gap). Also writes a 1x `timing.js`, the SRT, `<audio>` clips and `data-duration`. It stops if a line has no take. "diperkirakan dari panjang teks" means a take lacked clear pauses: ask for a regeneration with line breaks.

## 3. Build scenes

- `main.js`: `SCENES = [modA, modB, ...].map((mod, i) => [mod, ...SCENE_TIMES[i]])`, one module per take in order. `WIPES` are derived from `SCENE_TIMES`. Keep the `window.__timelines["<video>"] = tl` lines (HyperFrames lint looks for them in main.js).
- `index.html`: one `<section class="scene" id="s-<scene id>">` per scene with `.bg` (behind the 3D canvas) and `.ui` (on top). Keep the `<!-- voice:start -->` / `<!-- voice:end -->` markers.
- Scene module: `export const id` and `export function build({ tl, at, cue, el })` returning `{ scene, camera, update(t) }`. Use `cue(n)` (film time where line n starts) for beats tied to a line, `at(s)` for free motion inside the scene. Re-recording a take + `pnpm cues` then moves the animation with the voice.
- Shared helpers: `../_shared/lib/util.js` (`makeScene`, `mat`, `shadowed`, `canvasTexture`, `project`, `rng`, `cloud`). Video-specific helpers (mascot, props) go in `videos/<video>/lib/`. Edit `shared/`, never `_shared/`.
- Build to `art-direction.md`: one big hero per shot, one-color CSS gradient backgrounds, puffy shapes, mascots with big eyes, `state` + `apply(t)`, blinks and squash, large tilted DOM cards. Run its frame check on each scene.
- Build one scene at a time. Check with `pnpm preview <video>` or `pnpm render <video> --start=<s> --end=<s> -q draft` and look at frames.
- Never use `Math.random`; use `rng(seed)`. Watch DOM labels covering 3D objects and the main subject staying in frame.
- `pnpm lint <video>` must be clean.
- Sound-off test: `pnpm sheet <video> [--to=<s>]` (one still per subtitle line, no render). Per line: the picture shows what the line says at that moment (not before), the subject is whole and in frame, nothing covers it or the subtitle. `phone.jpg`: the hero, faces and key labels must still read at 320 px wide. Fix every "no" before rendering.

## 4. Render

Capture (Chrome seek + WebGL + screenshot) dominates time; encode is tiny. Do not chase CUDA/`--browser-gpu` for speed on hybrid laptops.

- Iterate: `pnpm render <video> --start=<s> --end=<s> -q draft --fast -f 24` (skips WebGL shadows; ~40%+ faster). Browser preview: `?fast=1`. Layout without video: `pnpm sheet` / `pnpm snapshot`.
- Slice check with shadows: `pnpm render <video> --start=0 --end=10 -q draft` writes `videos/<video>/renders/test/`.
- Full final: `pnpm render <video>` **without** `--fast` (30 fps, shadows on). Writes `videos/<video>/renders/<video>_<date>.mp4`. It takes minutes; run it in the background.
- Re-render often: `HF_SEGMENTED_CAPTURE=true` + `--resume` reuses finished segments.
- `pnpm qa <video>` on every render (newest by default): no FAIL (black or unplanned white frames, pops); look at each WARN (frozen spans, loudness, long silences). A pop is often an element appearing in one frame instead of easing in.
- Fix requests (to yourself or a sub-agent), one per problem: WHERE (film seconds), PROBLEM (measured), CHANGE (only this), KEEP (what must not move). Then re-check only that slice.
- Check frames at a few SRT timestamps against the voice. Delete superseded renders only after the user confirms. Renders are gitignored; publish finals via GitHub Releases.

## Scenes first (legacy)

Scenes authored on a story clock in `SCENES`/`CUES`, then `pnpm voice <video>` stretches each line 0.6x-1x to its take (0.7s breath; unrecorded lines at 0.68x) via `KNOTS` in `timing.js`. ">1.25x" warnings mean a scene is too short for its voice: lengthen its story span. Never mix `pnpm cues` and `pnpm voice` on one video.

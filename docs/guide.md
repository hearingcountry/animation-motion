# How the videos work

Each video is a HyperFrames composition: an HTML page whose GSAP timeline the renderer seeks frame by frame and records to MP4. 3D is three.js on one shared WebGL canvas; text and badges are DOM on top. Flat videos draw each scene as an inline `<svg>` animated by GSAP (no `update`, the canvas stays empty).

## Layout

```text
shared/                 source of truth for code every video uses
  base.css              fonts, stage, layers, subtitles, wipes
  lib/film.js           mountFilm: scenes + wipes + subtitles + story/film clocks
  lib/stage.js          one WebGL canvas, picks the active scene per frame
  lib/subtitles.js      subtitle lines on the timeline
  lib/util.js           makeScene, mat, shadowed, canvasTexture, project, rng, cloud (3D)
  lib/svg.js            flat style: h/g builder, canvas() with camera group + gradients/glows, specks, stars (SVG)
  lib/board.js          whiteboard: paper board, marker strokes, handwriting, hand that follows the pen (SVG)
  lib/storyboard.js     pencil sketch helpers + sheet layout for `pnpm storyboard` (not used in films)
  lib/vox.js            Vox collage: paper desk + grain, clippings, highlighter, scribbles, tags, charts, dot map (SVG)
  lib/asmr.js           cozy anime ASMR: warm sunlit grade, deterministic film grain, vignette, Ken Burns, riverside placeholder
  lib/toon.js           3D cel-shaded toon: stepped gradient ramps, sepia ink outlines, water/steam shaders, ember light, GLB loader
  vendor/               three.js, GLTFLoader, BufferGeometryUtils, RoundedBoxGeometry, GSAP, fonts
template/               blank 3D video copied by `pnpm new`
template-flat/          blank flat (SVG) video copied by `pnpm new ... --style flat`
template-whiteboard/    blank whiteboard video copied by `pnpm new ... --style whiteboard`
template-vox/           blank Vox collage video copied by `pnpm new ... --style vox`
template-asmr/          blank 9:16 cozy anime ASMR video copied by `pnpm new ... --style asmr` (`pnpm clips` syncs `assets/clips/`)
template-toon/          blank 3D cel-shaded toon video copied by `pnpm new ... --style toon`
videos/<video>/          created by `pnpm new <video>` (starts empty with .gitkeep; or set AM_VIDEOS for another repo)
  index.html            #stage, one <section id="s-<scene>"> per scene, voice markers
  main.js               SCENES, WIPES, mountFilm(), window.__timelines registration
  style.css             @import base.css + per-scene styles
  cues.js               TOTAL, subtitle lines, SCENE_TIMES (pnpm cues writes the times)
  timing.js             generated story -> film map (1x with pnpm cues)
  scenes/ lib/ assets/  video-specific code and images
  dubbing/              naskah-elevenlabs.md, <video>.srt, voice/vo-NN.mp3
  spec.md               story, rules, scene table, status
  _shared/              generated copy of shared/ (gitignored)
  renders/              MP4 output (gitignored)
```

The HyperFrames renderer only serves the video's own folder, so `../shared` would 404. `scripts/sync-shared.mjs` copies `shared/` into each `_shared/`; `pnpm install` and every `pnpm preview|lint|check|render` run it.

## Two clocks

Scenes, wipes and cues are authored on the **story clock** (`TOTAL` seconds). `timing.js` holds `KNOTS`, `[story, film]` pairs mapping it to the **film clock**. `mountFilm` tweens the story timeline's time inside the registered film timeline, so any seek the renderer makes moves the story too.

Do not drive the story from a wrapper around the film timeline's `render`: the renderer seeks without calling it, and every frame freezes on story 0 while the audio plays.

## Dubbing

Both modes read takes from `dubbing/voice/` (one take per scene, named by line range: `vo-01-02.mp3`, `vo-12-15.mp3`) and find each line inside a take from its pauses (ffmpeg `silencedetect`, `scripts/lib/dubbing.mjs`). Separate per-line takes drift in tone and energy between generations.

- **Voice first, default** (`pnpm cues <video>`): takes play end to end with a gap between scenes. Writes `cues.js` (`TOTAL`, `CUES`, `SCENE_TIMES`) in film seconds and a 1x `timing.js`, so story = film. Scenes take their span from `SCENE_TIMES` and key beats with `cue(n)`, so re-recording a take and re-running moves the animation with it.
- **Scenes first, legacy** (`pnpm voice <video>`): scenes and cues already exist on the story clock; each line is stretched 0.6x-1x to fit its voice plus a 0.7s breath via `KNOTS`. Unrecorded lines play at 0.68x.

Both rewrite the SRT, the `<audio>` clips between the voice markers and `data-duration`.

## Requirements

Node 22+, pnpm, ffmpeg + ffprobe on PATH (`winget install Gyan.FFmpeg`). HyperFrames downloads its own Chrome on first render (`npx hyperframes doctor` to check).

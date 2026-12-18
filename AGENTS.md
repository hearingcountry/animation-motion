# animation-motion

Animated videos (explainers, promos, tutorials) built with HyperFrames + three.js + GSAP, dubbed with ElevenLabs. Audience, tone and length are set per video in its `spec.md`; Indonesian by default.

- Rules for every video (story, language, scenes, dubbing, render, code), in Indonesian: `docs/panduan.md`. Follow them.
- New video, scene or dubbing work: follow `.agents/skills/learn-3d-video/SKILL.md` (3D clay, Duolingo-style, the default).
- Flat vector / Kurzgesagt-style video: also follow `.agents/skills/kurzgesagt-video/SKILL.md`. Whiteboard: `.agents/skills/whiteboard-video/SKILL.md`. Vox collage: `.agents/skills/vox-video/SKILL.md`. Cozy anime ASMR (9:16 clip-first, no VO): `.agents/skills/anime-asmr-video/SKILL.md`. Stylized 3D cel-shaded toon: `.agents/skills/toon-3d-video/SKILL.md`. These are living skills: update their `art-direction.md` when the user gives visual feedback.
- How it fits together (layout, story vs film clock, dubbing pipeline): `docs/guide.md`.

This repo is the master & boilerplate (`shared/`, templates, scripts, skills, docs; `videos/` stays empty in git). No renders here: render test output elsewhere (`-o`) or delete it. Run `pnpm verify` before committing (CI runs it too); get a storyboard approved (`pnpm storyboard`) before building scenes; check videos with `pnpm sheet` (before render) and `pnpm qa` (after). Production videos live in a cloned repo or in a consumer repo pointed to by `AM_VIDEOS`, keeping the master clean. When an experiment is approved, promote its reusable parts here (helper to `shared/lib/`, a `template-<style>/`, a skill).

## Rules

All rules live in `docs/panduan.md`; do not duplicate them here. The ones most often broken:

- Voice first: script, then recorded takes, then `pnpm cues <video>`, then scenes. Do not build scenes before the takes exist unless asked.
- Edit `shared/`, never `videos/*/_shared/`. Never edit `timing.js` by hand.
- One dubbing take per scene, not per line.
- Ask before deleting a render.
- Draft capture: `--fast -f 24` (or preview `?fast=1`); final render without `--fast`. Details in `docs/panduan.md` §5.

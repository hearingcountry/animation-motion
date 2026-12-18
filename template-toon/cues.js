// Script lines and film timing. Plain data only: no DOM, no imports.
// Edit the text freely; the times are rewritten by `pnpm cues __ID__` from dubbing/voice.
// Leave CUES = [] if building a silent / ASMR 3D toon diorama.

// Film length in seconds.
export const TOTAL = 10

// [start, end, line]. Line N is vo-NN in dubbing/voice.
export const CUES = [
  [0.5, 4.5, "Halo! Ini baris pertama."],
  [5, 9.5, "Dan ini baris kedua."],
]

// [start, duration] of each scene, one per take: vo-01-02.mp3.
export const SCENE_TIMES = [
  [0, 10], // vo-01-02.mp3
]

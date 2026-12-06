/**
 * Burned-in subtitles. Each cue is a DOM line faded in/out on the master
 * timeline, so scrubbing always shows the right line.
 */
export function addSubtitles(tl, root, cues) {
  for (const [start, end, text] of cues) {
    const line = document.createElement("p")
    line.className = "sub"
    line.textContent = text
    root.appendChild(line)
    tl.fromTo(
      line,
      { autoAlpha: 0, y: 14 },
      { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out", immediateRender: false },
      start,
    )
    tl.to(line, { autoAlpha: 0, duration: 0.18, ease: "power1.in" }, end - 0.18)
  }
}

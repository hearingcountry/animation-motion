import { YELLOW, chartCard, clipping, desk, fitTags, frame, grainFlicker, highlight, ink, place, scribble, slap, tag } from "../_shared/lib/vox.js"

export const id = "intro"

export function build({ tl, at, cue, el }) {
  const b = desk(el, id)

  const news = clipping(b, {
    w: 860,
    masthead: "KABAR HARI INI",
    headline: ["__TITLE__"],
    body: ["Kalimat penting di artikel diberi stabilo,", "kata kunci dilingkari merah."],
    seed: 3,
  })
  const clip = place(news.root, 150, 220, -2)
  const chart = chartCard(b, { title: "Contoh grafik", points: [["10", 10], ["25", 25], ["60", 60]], max: 70, w: 640, hh: 420 })
  const chartP = place(chart.root, 1130, 180, 2.5)
  const label = place(tag("CONTOH LABEL", { size: 44, color: YELLOW }), 1150, 700, -3)
  b.cam.append(clip.outer, chartP.outer, label.outer)
  fitTags(b.cam)

  slap(tl, clip.inner, at(0.2))
  highlight(tl, news.lines[0], at(0.9), 0.4)
  slap(tl, chartP.inner, at(1.3))
  ink(tl, chart.line, at(1.6), 1.0)
  // Keyed to line 2: the label lands and the headline gets circled when its voice starts.
  slap(tl, label.inner, cue(2))
  scribble(tl, news.lines[1], cue(2) + 0.3, 0.5)

  gsap.set(b.cam, { svgOrigin: "0 0", ...frame(960, 540, 1.06) })
  tl.fromTo(b.cam, frame(960, 540, 1.06), { ...frame(960, 540, 1.0), duration: 10, ease: "none", immediateRender: false }, at(0))
  grainFlicker(tl, b, at(0), 10)
}

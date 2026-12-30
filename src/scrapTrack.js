// The scroll track is measured in viewport heights. Leave a short pause
// after the last placement before we close the current notebook.
export const PIECES = 12
export const starts = [0, 0.32, 2.24, 3.84, 5.44]
export const trackLength = 8.95
export const rollStart = 6.68,
  rollEnd = 7.88
export function rollAt(distance) {
  return Math.min(1, Math.max(0, (distance - rollStart) / (rollEnd - rollStart)))
}
const duration = (chapter) => (starts[chapter + 1] - starts[chapter]) * 0.82
export function getFrame(distance, reduce = false, previous = null) {
  let chapter = Math.max(
    0,
    starts.findLastIndex((n) => n <= distance),
  )
  // A few pixels of reverse travel should not restart the entire spread.
  if (!reduce && previous > 0 && previous === chapter + 1 && distance > starts[previous] - 0.115)
    chapter = previous
  if (chapter === 0 || chapter === 4) return { chapter, count: 0 }
  const fraction = (distance - starts[chapter]) / duration(chapter)
  return {
    chapter,
    count: reduce ? PIECES : Math.max(1, Math.min(PIECES, 1 + Math.floor(fraction * PIECES))),
  }
}
export function chapterStop(chapter, count = 5) {
  if (chapter === 0) return 0
  if (chapter === 4) return starts[4] + 0.31
  return starts[chapter] + (duration(chapter) * (count - 0.5)) / PIECES
}

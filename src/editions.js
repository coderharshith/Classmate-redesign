// Named previews identify published artwork only, independent of the listed SKUs.
const art = {
  canopy: ['Bird in the canopy', 555, 848, '#255188'],
  dance: ['Festival dance', 811, 1092, '#137897'],
  manarola: ['Manarola, Italy', 1929, 2750, '#cd592b'],
  plume: ['Peacock', 811, 1092, '#257c56'],
  river: ['River at sunset', 870, 1342, '#4b9c99'],
  kite: ['Flying a kite', 556, 798, '#433085'],
  friends: ['Evening by the campfire', 557, 792, '#534198'],
  peak: ['The volcano', 487, 782, '#20796f'],
  urban: ['Pulse skateboarding', 561, 756, '#152047', 'spiral'],
  physics: ['Physics practical, astronaut', 862, 1066, '#16263c', 'practical'],
  magnets: ['Physics practical, magnets', 715, 924, '#265392', 'practical'],
  parrots: ['Drawing book, birds', 1090, 812, '#f0bc34'],
  boats: ['Drawing book, boats', 1469, 1134, '#daab40'],
}
export function edition(id) {
  const [coverTheme, width, height, spineColour, family = 'softcover'] = art[id]
  return {
    id,
    name: 'Classmate',
    coverTheme,
    artRatio: height / width,
    spineColour,
    family,
    frontCoverImage: '/assets/' + id + '.webp',
  }
}

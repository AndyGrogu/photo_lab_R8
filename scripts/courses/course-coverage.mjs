// Acceptance targets stay independent of the running app so dropped lessons and
// incomplete packages are visible to the desktop, guide and rendering checks.
export const portraitLessons = Array.from({ length: 48 }, (_, i) => 217 + i)
export const portraitSites = portraitLessons.length / 4
export const landscapeLessons = Array.from({ length: 12 }, (_, i) => 269 + i)
export const styleLessons = [281, 282, 283]
export const lessonsTotal = 283
export const scenesTotal = 73

const backlight = [220, 225, 229, 245, 257, 261]
const fill = [217, 223, 227, 236, 240, 246, 251, 254, 260, 264]
export const expectedLight = (lesson) =>
  backlight.includes(lesson) ? 'back' : fill.includes(lesson) ? 'reflector' : 'ambient'
export const backViews = [225, 229, 237]
export const seats = {
  233: 'sand',
  234: 'recline',
  245: 'chair',
  246: 'chair',
  247: 'chair',
  254: 'chair',
  264: 'chair',
}
export const propLessons = [217, 223, 227, 232, 235, 238, 243, 246, 251, 254, 256, 257, 259, 261]

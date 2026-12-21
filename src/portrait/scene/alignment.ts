import { Vector3, type PerspectiveCamera } from 'three'
import { local } from '../../i18n'
import { inside, project } from '../../studio/frame'
import type { Point } from '../../courses/types'
import type { Actor } from '../actor'
import type { LocationId } from '../types'
import type { XYZ } from '../../world/sets/common'

// The same physical marks place the props and measure the alignment in the
// finder. Zooming alone cannot change the parallax between subject and prop.
export const petal: XYZ = [-0.103, 1.261, -4.49]
export const leaf: XYZ = [0.162, 1.41, -4.67]
export const flake: XYZ = [0.183, 1.125, -4.53]
export const plinth: XYZ = [1.165, 0, -7.18]
const ring: XYZ = [plinth[0], plinth[1] + 1.23, plinth[2]]

const marks = {
  yuyuantan: { place: petal, look: 1, name: local('花瓣', 'Petal'), hand: 'R' },
  ditan: { place: leaf, look: 1, name: local('银杏叶', 'Ginkgo leaf'), hand: 'L' },
  'palace-snow': { place: flake, look: 1, name: local('雪花', 'Snowflake'), hand: 'L' },
  'gallery-798': { place: ring, look: 2, name: local('红环', 'Red ring'), hand: null },
}
export function markFor(id: LocationId, index: number) {
  if (!(id in marks)) return
  const mark = marks[id as keyof typeof marks]
  return mark.look === index ? mark : undefined
}
export interface Alignment {
  prop: Point
  person: Point
  dx: number
  gap: number
}

export function alignment(
  actor: Actor,
  look: number,
  camera: PerspectiveCamera,
  span: number,
): Alignment | undefined {
  const mark = markFor(actor.id, look)
  if (!mark) return
  const point = mark.hand
    ? actor.bones['digit31' + mark.hand]!.getWorldPosition(new Vector3())
    : actor.subject
  const prop = project(camera, new Vector3(...mark.place))
  const person = project(camera, point)
  // Measure both displacements as fractions of standing height at subject
  // distance, independent of screen pixels, frame orientation and zoom.
  return {
    prop,
    person,
    dx: (prop.x - person.x) * span * camera.aspect,
    gap: (person.y - prop.y) * span,
  }
}

export function placement(id: LocationId, index: number, p: Alignment) {
  const { name, hand } = markFor(id, index)!
  const { dx, gap } = p
  const tip = (zh: string, en: string, passed = false) => ({ passed, name, text: local(zh, en) })
  if (!inside(p.person))
    return tip(
      hand ? '先退一点，把掌心收进画面。' : '先找回人物，让眼睛回到画面里。',
      hand ? 'Step back to include her palm.' : 'Reframe to bring her eyes back into view.',
    )
  if (Math.abs(dx) > (hand ? 0.044 : 0.038))
    return dx > 0
      ? tip(
          name.zh + '偏右。你向左绕一点，别让她跟着动。',
          name.en + ' is to the right. Arc left and let her stay still.',
        )
      : tip(
          name.zh + '偏左。你向右绕一点，别让她跟着动。',
          name.en + ' is to the left. Arc right and let her stay still.',
        )
  if (gap < (hand ? 0.036 : -0.05))
    return tip(
      '把相机稍抬高，让' + name.zh + '在画面里上移。',
      'Lift the camera a little to raise the ' + name.en.toLowerCase() + ' in the frame.',
    )
  if (gap > (hand ? 0.124 : 0.01))
    return tip(
      '把相机略放低，让' + name.zh + '在画面里下移。',
      'Lower the camera a little to bring the ' + name.en.toLowerCase() + ' down in the frame.',
    )
  if (!inside(p.prop))
    return tip('再退一步，让背景标记也入画。', 'Step back to include the background mark.')
  return hand
    ? tip(
        name.zh + '落在掌心上方，保持机位。',
        name.en + ' above the palm. Hold this position.',
        true,
      )
    : tip(
        '脸已落在红环里，检查发顶空隙。',
        'Face inside the ring. Check the gap above the hair.',
        true,
      )
}

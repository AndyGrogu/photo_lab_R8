import { local as l, type Localized } from '../i18n'
import type { LocationId, PortraitLight, Pose, Stance, Hands, Expression } from './types'

export const lightNames: Record<PortraitLight, Localized> = {
  ambient: l('现场光', 'Available'),
  back: l('侧逆光', 'Backlight'),
  reflector: l('逆光＋反光板', 'Backlight + fill'),
}
export const propNames: Record<LocationId, Localized> = {
  yuyuantan: l('樱花枝', 'Cherry blossoms'),
  'summer-palace': l('团扇', 'Silk fan'),
  ditan: l('银杏叶', 'Ginkgo leaves'),
  'palace-snow': l('红梅枝', 'Plum blossoms'),
  beidaihe: l('冰茶', 'Iced tea'),
  'gallery-798': l('展册', 'Exhibition guide'),
  sanlitun: l('手机', 'Phone'),
  'hutong-cafe': l('咖啡', 'Coffee'),
  orchard: l('青苹果', 'Green apple'),
  'book-aisle': l('书本', 'Book'),
  'sunset-court': l('网球拍', 'Racket'),
  atelier: l('画笔', 'Paintbrush'),
}
export const offsetAngle = (a: number, b: number) => ((a - b + 540) % 360) - 180
export const fromBehind = (face: number, bearing: number) =>
  Math.abs(offsetAngle(face, bearing)) > 97
export function seated(stance: Stance) {
  return stance === 'chair' || stance === 'sand' || stance === 'recline'
}
export function supportsStance(id: LocationId, stance: Stance) {
  if (!seated(stance)) return true
  return stance === 'chair'
    ? id === 'hutong-cafe' || id === 'book-aisle' || id === 'atelier'
    : id === 'beidaihe'
}
export function supportsHands(stance: Stance, hands: Hands) {
  if (stance === 'sand' || stance === 'recline')
    return ['rest', 'hairL', 'palmL', 'pointL', 'chinL', 'heartL', 'coverL', 'callL'].includes(
      hands,
    )
  if (stance === 'chair')
    return ![
      'loose',
      'hipL',
      'hipR',
      'swingL',
      'swingR',
      'back',
      'shade',
      'palmL',
      'palmR',
      'elbow',
    ].includes(hands)
  return hands !== 'rest'
}

/** Optional pairings for the expression wheel. Keep the current seat and camera.
 * In both sand poses the right palm is bearing weight. */
export const pairings: Partial<Record<Expression, Pick<Pose, 'hands' | 'chin' | 'tilt'>>> = {
  spark: { hands: 'doubleV', chin: -3, tilt: -7 },
  glance: { hands: 'nest', chin: -5, tilt: 10 },
  puff: { hands: 'pointL', chin: -4, tilt: 5 },
  cool: { hands: 'chinL', chin: 6, tilt: -4 },
}

export function pairedGesture(pose: Pose, expression: Expression) {
  const gesture = pairings[expression]
  if (!pose.hands.endsWith('R') || (gesture?.hands !== 'pointL' && gesture?.hands !== 'chinL'))
    return gesture
  const hands: Hands = gesture.hands === 'pointL' ? 'pointR' : 'chinR'
  return { ...gesture, hands, tilt: -gesture.tilt }
}

export function expressionCue(pose: Pose, expression: Expression, pair: boolean): Partial<Pose> {
  const gesture = pairedGesture(pose, expression)
  const face: Partial<Pose> =
    expression === 'glance' ? { expression, gaze: 'right' } : { expression }
  if (!pair || !gesture || !supportsHands(pose.stance, gesture.hands)) return face
  return expression === 'glance'
    ? { ...face, ...gesture, face: pose.body + 13 }
    : { expression, ...gesture, gaze: 'lens' }
}
export function adjustPose(pose: Pose, changes: Partial<Pose>): Pose {
  const next = { ...pose, ...changes }
  if (changes.expression) delete next.moment
  if (changes.stance && !supportsHands(next.stance, next.hands))
    next.hands = seated(next.stance) ? 'rest' : 'loose'
  if (changes.body !== undefined && changes.face === undefined) next.face += next.body - pose.body
  next.face = next.body + Math.max(-70, Math.min(70, offsetAngle(next.face, next.body)))
  return next
}

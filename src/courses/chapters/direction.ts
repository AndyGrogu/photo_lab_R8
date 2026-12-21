import { lensForFocalLength } from '../../camera'
import { local } from '../../i18n'
import { stories } from '../../portrait/stories'
import { locations, type Intent, type LocationId } from '../../portrait/types'
import { eyePoint } from '../../portrait/scene/framing'
import { markFor } from '../../portrait/scene/alignment'
import { manual, place, set } from '../guide'
import type { Unit } from '../types'

export const firstPortrait = 217
export function lessonNumber(id: LocationId, index: number) {
  return firstPortrait + locations.indexOf(id) * 4 + index
}
const intents: Intent[] = ['stance', 'hands', 'mood', 'angle', 'framing']
export const directionCourse: Unit = {
  id: 27,
  title: local('人像专题', 'Portrait direction'),
  description: local(
    '同一位模特，十二处现场，每处四课。练习引导坐姿、手持与背影，绕到光源对面，观察逆光与反光板补光的差别。',
    'One model, twelve locations and four lessons each. Direct a seated pose, give the hands a prop or shoot from behind. Compare backlight with and without a reflector.',
  ),
  lessons: locations.flatMap((id) =>
    stories[id].looks.map<Unit['lessons'][number]>((look, index) => {
      const { view } = look
      const target = eyePoint(id, view, look.pose.stance)
      const lens = lensForFocalLength(view.lens)
      const checks: Intent[] = [...intents]
      if (markFor(id, index)) checks.push('alignment')
      if (view.light) checks.push('light')
      return {
        id: lessonNumber(id, index),
        scene: id,
        look: index,
        title: look.title,
        task: look.brief,
        concept: look.framing,
        why: look.reason,
        steps: look.cues,
        manual: index % 2 === 0 ? manual.area : manual.av,
        start: {
          mode: 'Av',
          lens: 'standard',
          focalLengthMm: 36,
          aperture: 4,
          subject: 'people',
          afArea: 'whole',
          eye: 'auto',
        },
        demo: {
          mode: 'Av',
          lens,
          focalLengthMm: view.lens,
          aperture: view.f,
          subject: 'people',
          afArea: 'whole',
          eye: 'auto',
        },
        goals: [
          ...checks.map((intent) => ({ type: 'portrait' as const, intent, location: id, index })),
          place(target.x, target.y, view.crop === 'full' ? 0.05 : 0.074),
          // The prime lessons teach a specific aperture comparison. In the other
          // portraits, a different focal length can achieve the same framing.
          ...(lens === 'rf85' ? [set('lens', lens), set('aperture', view.f)] : []),
        ],
      }
    }),
  ),
}

import type { Studio } from '../../studio/Studio'

const labels = { oneShot: 'ONE SHOT', servo: 'SERVO', aiFocus: 'AI FOCUS', mf: 'MF' }

/** The label identifies the selected operation. Only an AF command lights the box. */
export function afIndicator({
  frame,
  afActive,
  singleAF,
}: Pick<Studio, 'frame' | 'afActive' | 'singleAF'>) {
  const box = !afActive ? '' : frame.tooClose ? 'miss' : singleAF ? 'locked' : 'tracking'
  return { label: labels[frame.settings.af], box }
}

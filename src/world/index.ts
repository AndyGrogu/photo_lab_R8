import { SCENES } from './catalog'
import { isPortrait } from '../portrait/catalog'
import { createLab } from './labs/index'
import { createLake } from './lake'
import { STILLS } from './stills/catalog'
import type { SceneId, SetId, StillId, World } from './types'

export async function loadWorld(id: SceneId): Promise<World> {
  if (id === 'lake' || id === 'dusk' || id === 'stars') return createLake(id)
  if (SCENES[id].theme === 'lab') return createLab(SCENES[id])
  if (isPortrait(id)) {
    const { portraitSet } = await import('../portrait/scene/set')
    return portraitSet(id)
  }
  if (id in STILLS) {
    const { createStillLife } = await import('./stills')
    return createStillLife(id as StillId)
  }
  const { createSet } = await import('./sets')
  return createSet(id as SetId)
}

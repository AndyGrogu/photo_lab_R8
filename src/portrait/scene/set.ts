import { Scene, Vector3 } from 'three'
import { buildLocation } from '../../world/locations'
import { sandContacts } from '../beach/contacts'
import { shadowSpot } from '../../world/sets/common'
import type { World } from '../../world/types'
import type { LocationId } from '../types'
import { createActor } from '../actor'
import { supportFor } from './support'
import { portraitLights } from './lighting'
import { STAGE_Z } from './framing'

export async function portraitSet(id: LocationId): Promise<World> {
  const scene = new Scene()
  const [actor] = await Promise.all([createActor(id), buildLocation(scene, id)])
  actor.root.position.z = STAGE_Z
  scene.add(actor.root)
  actor.watch(new Vector3(0, 1.32, 0))
  const support = supportFor(actor)
  const light = portraitLights(scene, id)
  const feet = [0, 1].map(() => shadowSpot(scene, [0, 0.004, STAGE_Z], 0.32, 0.48, 0.48))
  const standing = shadowSpot(scene, [0, 0.002, STAGE_Z], 1.03, 0.79, 0.24)
  const beach = id === 'beidaihe' ? sandContacts(scene, actor) : undefined
  const ground = new Vector3()
  function setTime() {
    standing.visible = !beach?.()
    feet.forEach((mark, i) => {
      mark.visible = standing.visible
      if (!mark.visible) return
      const foot = actor.bones[i === 0 ? 'footL' : 'footR']!
      foot.localToWorld(ground.set(0, 0, 0.044))
      mark.position.set(ground.x, 0.004, ground.z)
      mark.rotation.z = actor.bearing
    })
  }
  return {
    scene,
    actor,
    stagePortrait({ look, light: mode }, camera) {
      actor.foreground = support?.(look, camera)
      return light(mode, camera, actor.subject)
    },
    get eyes() {
      return actor.headFocus ? [] : [actor.eyes]
    },
    subject: actor.subject,
    setTime,
    dispose: actor.dispose,
  }
}

import { Vector3, type Mesh, type Scene } from 'three'
import { sandHeight } from '../../world/locations/tide'
import { shadowSpot } from '../../world/sets/common'
import type { Actor } from '../actor'
import { sandFeet } from './pose'

// The camera can orbit the sitter. Anchor each soft contact to the same
// planted hand or foot that casts the longer directional shadow.
export function sandContacts(scene: Scene, actor: Actor) {
  const left = shadowSpot(scene, [0, 0, 0], 0.173, 0.382, 0.63)
  const right = shadowSpot(scene, [0, 0, 0], 0.144, 0.164, 0.68)
  const hips = shadowSpot(scene, [0, 0, 0], 0.672, 0.603, 0.57)
  const palm = shadowSpot(scene, [0, 0, 0], 0.163, 0.295, 0.69)
  const point = new Vector3(),
    tip = new Vector3()
  function touch(mark: Mesh) {
    mark.position.set(point.x, sandHeight(point.x, point.z) + 0.0017, point.z)
  }
  return () => {
    const { stance } = actor.pose
    const seated = stance === 'sand' || stance === 'recline'
    hips.visible = palm.visible = left.visible = right.visible = seated
    if (!seated) return false

    const { bones } = actor
    bones.hips!.getWorldPosition(point)
    touch(hips)
    hips.rotation.z = actor.bearing
    bones.handR!.getWorldPosition(point)
    bones.digit33R!.getWorldPosition(tip)
    palm.rotation.z = Math.atan2(tip.x - point.x, tip.z - point.z)
    point.lerp(tip, 0.54)
    touch(palm)

    const feet = sandFeet[stance]
    bones.footR!.localToWorld(point.copy(feet.R.heel))
    touch(right)
    bones.footL!.localToWorld(point.copy(feet.L.heel))
    bones.footL!.getWorldDirection(tip)
    left.rotation.z = Math.atan2(tip.x, tip.z)
    // In the upright pose the entire left sole rests on the sand.
    if (stance === 'sand') point.addScaledVector(tip, 0.085)
    left.scale.y = stance === 'sand' ? 1 : 0.44
    touch(left)
    return true
  }
}

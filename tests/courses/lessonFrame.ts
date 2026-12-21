import { portraitRig } from '../portrait/portraitRig'
import { isPortrait } from '../../src/portrait/catalog'
import { observations } from '../../src/portrait/scene/framing'
import { PerspectiveCamera, Vector3 } from 'three'
import { aebOffsets } from '../../src/camera'
import type { Lesson } from '../../src/courses'
import { computeFrame, frameTarget, freshFocus, viewpoint } from '../../src/studio/frame'
import { setup } from '../../src/studio/Studio'
import { SCENES, sceneAtLight } from '../../src/world/catalog'
import { sceneMeter } from '../../src/world/meter'
import { foxPosition } from '../../src/world/sets/wildlife/fox-motion'

/** Unit tests use a subject on the initial optical axis. The browser check
 * in scripts/verify-lessons.mjs also loads the real geometry and renders it. */
export function shoot(lesson: Lesson, demo = true, bracketEV?: number) {
  const base = SCENES[lesson.scene]
  const {
    state,
    pose,
    seconds,
    demoLock,
    point,
    lighting,
    movie,
    operations,
    direction,
    vertical = false,
  } = setup(base.id, lesson, demo)
  const scene = lighting
    ? { ...base, lighting, ev100: lighting.ev100, kelvin: lighting.kelvin }
    : sceneAtLight(base.id, direction?.light)
  const { x, y, z } = scene.id === 'wildlife' ? foxPosition(seconds) : viewpoint(scene, 0)
  const actor = isPortrait(scene.id) ? portraitRig(scene.id) : null
  if (actor && direction) {
    actor.setPose(direction.model)
    actor.watch(new Vector3(pose.x, pose.y, pose.z))
  }
  const subject = actor?.subject ?? new Vector3(x, y, z)
  const aimed = point
    ? frameTarget(
        pose,
        subject,
        point,
        state.focalLengthMm,
        vertical ? 2 / 3 : 1.5,
        vertical ? 1.5 : 1,
      )
    : pose
  const focus = freshFocus()
  focus.prefocused = demo
  if (demoLock) focus.ae = sceneMeter(state, scene)
  const camera = new PerspectiveCamera()
  const frame = computeFrame(camera, state, scene, aimed, subject, seconds, focus, movie ?? null, {
    bracketEV: bracketEV ?? aebOffsets(state)[0]!,
    operations,
    portrait: vertical,
    ...(actor && !actor.headFocus && { eyes: [actor.eyes] }),
  })
  if (direction && actor) frame.direction = observations(actor, camera, aimed, direction)
  return frame
}

import { Bone, Group, Quaternion, Sphere, SkinnedMesh, Vector3, MathUtils } from 'three'
import { ConvexHull } from 'three/addons/math/ConvexHull.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { fromBehind, seated } from './session'
import { attachGrip } from './rig/grasp'
import { handheld } from './scene/handheld'
import { CAST } from './catalog'
import { BodyRig } from './rig/movement'
import { degrees as deg, sides } from './rig/space'
import { sandFeet } from './beach/pose'
import { trailingHair, restingHair } from './rig/follow'
import { expressionWeights } from './rig/expression'
import { styleActor } from './styling/wardrobe'
import { waiting, type LocationId, type Pose } from './types'

const local = (b: Bone, x = 0, y = 0, z = 0) => b.localToWorld(new Vector3(x, y, z))

export async function createActor(id: LocationId) {
  const { scene: model } = await new GLTFLoader().loadAsync('./cast/rim/' + id + '.glb')
  const item = handheld(id)
  const actor = rigActor(model, id, item)
  styleActor(model, id, actor.bones)
  attachGrip(item, actor.bones, id)
  return actor
}

/** Bind the exported hierarchy in metres. Pose checks also use the identical
 * joint hierarchy without creating a renderer or opening the texture maps. */
export function rigActor(model: Group, id: LocationId, item?: Group) {
  // Before the hand adopts the prop, its world space is the prop's local
  // space. Only the hull can cross a frame edge, even as the hand turns.
  const outline = new Set<Vector3>()
  if (item) {
    const hull = new ConvexHull().setFromObject(item)
    for (const face of hull.faces)
      for (let i = 0; i < 3; i++) outline.add(face.getEdge(i).head().point)
  }
  const height = CAST[id].height
  model.scale.setScalar(height)
  const root = new Group()
  root.name = CAST[id].name.en
  root.add(model)
  const rig = new BodyRig(model, id)
  const bones = rig.bones
  const skin: SkinnedMesh[] = []
  model.traverse((o) => {
    if (o instanceof SkinnedMesh) {
      // One normalised body envelope covers every supported stance, including
      // raised fingers. It also avoids a CPU skinning pass before each AF ray.
      o.boundingSphere = new Sphere(new Vector3(0, 0.51, 0), 0.62)
      o.castShadow = true
      o.receiveShadow = true
      skin.push(o)
    }
  })
  const eyes = {
    left: new Vector3(),
    right: new Vector3(),
    hidden: null as 'left' | 'right' | null,
  }
  const subject = new Vector3()
  let pose = waiting
  // The camera observes the same moving joints as the rendered body. A new
  // cue can interrupt the previous one at its current position.
  const targets = skin.filter((part) => part.morphTargetInfluences)
  // The textured hair is added after creating the rig, and is absent when
  // evaluating a bare joint tree. Use the same geometry for shadow and picture.
  let locks: SkinnedMesh | undefined
  let hair = restingHair()
  function applyHair(value: typeof hair) {
    hair = value
    locks ??= model.getObjectByName('Hair') as SkinnedMesh | undefined
    const morph = locks?.morphTargetInfluences
    if (morph) {
      morph[0] = value.swing
      morph[1] = value.lift
    }
  }
  const headForward = new Vector3()
  function headAngle() {
    bones.head!.getWorldDirection(headForward)
    return Math.atan2(headForward.x, headForward.z)
  }
  const state = () => ({
    hair,
    heading: headAngle(),
    body: rig.capture(),
    shapes: targets.map((part) => part.morphTargetInfluences!.slice()),
    eyes: sides.map((s) => bones['eye' + s]!.rotation.clone()),
  })
  type State = ReturnType<typeof state>
  let motion: { from: State; to: State; start: number; gaze: number } | undefined
  function advance(now: number) {
    if (!motion) return false
    const { from, to, start } = motion
    const t = MathUtils.clamp((now - start) / 550, 0, 1)
    // Let the eyes pick up the photographer before the smile arrives.
    const beach = id === 'beidaihe'
    motion.gaze = MathUtils.smoothstep(t, 0, beach ? 0.52 : 1)
    const a = MathUtils.smoothstep(t, beach ? 0.15 : 0, 1)
    rig.blend(from.body, to.body, t)
    applyHair(
      trailingHair(
        from.hair,
        to.hair,
        to.heading - from.heading,
        to.body.bearing - from.body.bearing,
        t,
      ),
    )
    targets.forEach((part, i) => {
      const weights = part.morphTargetInfluences!
      for (let j = 0; j < weights.length; j++)
        weights[j] = MathUtils.lerp(from.shapes[i]![j]!, to.shapes[i]![j]!, a)
    })
    model.updateWorldMatrix(true, true)
    if (a === 1) motion = undefined
    return !!motion
  }
  const center = new Vector3()
  const orientation = new Quaternion()
  const viewing = new Vector3()
  const head = bones.head!
  const palm = new Vector3()
  let headFocus = false
  const profile = new Vector3()
  function watch(view: Vector3) {
    head.getWorldQuaternion(orientation).invert()
    const followHand =
      pose.gaze === 'down' &&
      (pose.hands === 'palmL' || pose.hands === 'palmR' || pose.hands === 'hold')
    if (followHand) {
      if (pose.hands === 'hold' && item) item.getWorldPosition(palm)
      else bones[pose.hands === 'palmL' ? 'digit31L' : 'digit31R']!.getWorldPosition(palm)
    }
    sides.forEach((s, i) => {
      const bone = bones['eye' + s]!
      const eye = i === 0 ? eyes.left : eyes.right
      bone.getWorldPosition(center)
      viewing
        .copy(followHand ? palm : view)
        .sub(center)
        .applyQuaternion(orientation)
        .normalize()
      let horizontal =
        pose.gaze === 'lens' || followHand
          ? MathUtils.clamp(Math.atan2(viewing.x, viewing.z), -deg(26), deg(26))
          : pose.gaze === 'left'
            ? -deg(15)
            : pose.gaze === 'right'
              ? deg(15)
              : 0
      let vertical =
        pose.gaze === 'lens' || followHand
          ? MathUtils.clamp(Math.asin(viewing.y), -deg(26), deg(18))
          : pose.gaze === 'up'
            ? deg(12)
            : pose.gaze === 'down'
              ? -deg(18)
              : 0
      if (motion) {
        horizontal = MathUtils.lerp(motion.from.eyes[i]!.y, horizontal, motion.gaze)
        vertical = MathUtils.lerp(-motion.from.eyes[i]!.x, vertical, motion.gaze)
      }
      // The lids follow the moving iris, including when the photographer
      // crouches and the model maintains eye contact.
      if (i === 0)
        for (const part of skin) {
          const targets = part.morphTargetDictionary
          if (targets?.lookDown === undefined) continue
          const open = 1 - part.morphTargetInfluences![targets.serene!]!
          part.morphTargetInfluences![targets.lookDown] =
            MathUtils.clamp(-vertical / deg(18), 0, 1.16) * open
          part.morphTargetInfluences![targets.lookUp!] =
            Math.min(1, Math.max(0, vertical / deg(12))) * open
        }
      bone.rotation.set(-vertical, horizontal, 0, 'YXZ')
      eye.set(0, 0, 0.0079)
      bone.localToWorld(eye)
    })
    // Once the eyes disappear, aim at the visible hair, not a hidden pupil
    // on the opposite side of the skull. Use the actual moving head axes.
    profile.copy(view).sub(head.getWorldPosition(center)).applyQuaternion(orientation)
    const yaw = Math.atan2(profile.x, profile.z)
    // The bridge of the nose obscures the far iris in profile, even
    // though projecting its centre alone would still put it in the frame.
    const eyeYaw = Math.atan2(profile.x, profile.z - 0.051 * height)
    eyes.hidden = Math.abs(eyeYaw) > deg(61) ? (eyeYaw > 0 ? 'right' : 'left') : null
    headFocus = fromBehind(0, MathUtils.radToDeg(yaw))
    if (headFocus) {
      subject.set(0.051 * Math.sin(yaw), 0.022, -0.012 + 0.067 * Math.cos(yaw))
      head.localToWorld(subject)
    } else subject.copy(eyes.left).lerp(eyes.right, 0.5)
  }
  function emote(next: Pose) {
    pose = next
    const weights = expressionWeights(id, next)
    for (const part of targets) {
      for (const [key, weight] of Object.entries(weights)) {
        const index = part.morphTargetDictionary![key]!
        part.morphTargetInfluences![index] = weight
      }
    }
  }
  function setPose(next: Pose, animate = false) {
    // Sitting down or changing support is a new setup. Blending a standing
    // skeleton through a solid chair would drive both knees through the seat.
    const reposition = pose.stance !== next.stance && (seated(pose.stance) || seated(next.stance))
    // A prop is placed between takes. Only animate a grip if the hand
    // already contains the object, otherwise it appears in an open palm.
    const changeGrip = (pose.hands === 'hold') !== (next.hands === 'hold')
    const from = animate && !reposition && !changeGrip ? state() : null
    motion = undefined
    rig.apply(next)
    if (item && item.visible !== (next.hands === 'hold'))
      item.traverse((part) => (part.visible = next.hands === 'hold'))
    applyHair(restingHair(next.moment))
    emote(next)
    watch(new Vector3(0, 1.45, 3.6))
    if (from) {
      motion = { from, to: state(), start: performance.now(), gaze: 0 }
      advance(motion.start)
      watch(new Vector3(0, 1.45, 3.6))
    }
  }
  function landmarks() {
    const { stance } = pose
    return {
      crown: local(head, 0, id === 'palace-snow' ? 0.123 : id === 'ditan' ? 0.11 : 0.095, -0.009),
      chin: local(head, 0, -0.042, 0.054),
      chest: local(bones.chest!),
      hips: local(bones.hips!),
      hands: sides.map((s) => local(bones['digit33' + s]!)),
      wrists: sides.map((s) => local(bones['hand' + s]!)),
      elbows: sides.map((s) => local(bones['forearm' + s]!)),
      feet: sides.map((side) => {
        const foot = bones['foot' + side]!
        return stance === 'sand' || stance === 'recline'
          ? foot.localToWorld(sandFeet[stance][side].heel.clone())
          : local(foot, 0, -0.047, 0.044)
      }),
    }
  }
  setPose(waiting)
  return {
    id,
    item,
    outline,
    root,
    foreground: undefined as Vector3 | undefined,
    get pose() {
      return pose
    },
    eyes,
    subject,
    watch,
    setPose,
    landmarks,
    height,
    bones,
    advance,
    get headFocus() {
      return headFocus
    },
    get moving() {
      return !!motion
    },
    get bearing() {
      return model.rotation.y
    },
    dispose() {
      for (const skeleton of new Set(skin.map((m) => m.skeleton))) skeleton.dispose()
    },
  }
}
export type Actor = Awaited<ReturnType<typeof createActor>>

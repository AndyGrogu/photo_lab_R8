import { Bone, Euler, Group, MathUtils, Quaternion, Vector3 } from 'three'
import {
  alignment,
  angles,
  basis,
  bindHeight,
  degrees,
  jointPosition,
  jointRotation,
  mm,
  sides,
  sign,
  v,
  type Reach,
} from './space'
import { sandFeet } from '../beach/pose'
import { fullness, gesture, shoulderPosition } from './gestures'
import { seated } from '../session'
import { breathAt } from './reaction'
import { shapeFingers } from './grasp'
import { faceSign } from './signs'
import { positionHead } from './neck'
import { SeatDrape } from '../styling/seatDrape'
import { BeachDrape } from '../beach/drape'
import type { HandSide as Side, LocationId, Pose, Stance } from '../types'

type Seat = Extract<Stance, 'chair' | 'sand' | 'recline'>
// A turn through the back of the set may straddle the +/-180 degree seam.
function sweep(from: number, to: number) {
  const yaw = to - from
  return Math.abs(yaw) > Math.PI ? Math.atan2(Math.sin(yaw), Math.cos(yaw)) : yaw
}
// The captured ankle is in stage space. Yaw and pitch stay relative to the
// body, so a planted heel can pivot without turning the knee inward.
interface Foot {
  point: Vector3
  yaw: number
  pitch: number
}

interface BodyFrame {
  settled: Pose | undefined
  bearing: number
  hips: Vector3
  joints: Record<string, Quaternion>
  feet: Foot[]
  hands: Vector3[]
}

interface Footing {
  // Ankle x, z and toe yaw. A loaded hip rises, releasing the opposite knee.
  L: [number, number, number]
  R: [number, number, number]
  shift: number
  roll: number
  yaw: number
}

const marks: Record<Exclude<Stance, Seat>, Footing> = {
  easy: { L: [87, -16, 8], R: [-78, -69, -12], shift: -17, roll: -1.7, yaw: -3 },
  weightL: { L: [77, -78, 13], R: [-72, 43, -3], shift: 71, roll: 6.3, yaw: 4 },
  weightR: { L: [65, 58, 2], R: [-78, -73, -15], shift: -68, roll: -6.1, yaw: -5 },
  stepL: { L: [54, 132, 4], R: [-83, -157, -8], shift: 19, roll: 2.8, yaw: -8 },
  stepR: { L: [86, -166, 9], R: [-52, 128, -4], shift: -22, roll: -2.7, yaw: 8 },
  cross: { L: [-23, 129, 9], R: [-87, -113, -15], shift: -66, roll: -5.6, yaw: -6 },
}

// The first step at the net is small. Changing ends puts the weight further
// over the front shoe and opens up the trailing leg.
const pushOff: Footing = {
  L: [89, -214, 10],
  R: [-58, 154, -1],
  shift: -42,
  roll: -3.5,
  yaw: 9,
}

/** Articulate the fitted, one-metre bind mesh. Solve the two links of each
 * limb analytically so different arm lengths keep a contact at the temple. */
export class BodyRig {
  readonly bones: Record<string, Bone> = {}
  private settled: Pose | undefined
  private readonly cloth: SeatDrape
  private readonly beach?: BeachDrape
  private rest: Record<string, Vector3> = {}
  constructor(
    private readonly model: Group,
    private readonly site: LocationId,
  ) {
    model.traverse((node) => {
      if (node instanceof Bone) this.bones[node.name] = node
    })
    for (const key of Object.keys(this.bones)) this.rest[key] = jointPosition(this.bones[key]!)
    this.cloth = new SeatDrape(model, site)
    if (site === 'beidaihe') this.beach = new BeachDrape(model)
  }

  // Separate elevation from axial twist. Interpolating the full rotation
  // pulls the top of a raised sleeve into the joint when the palm turns.
  private followArms() {
    for (const side of sides) {
      const upper = this.bones['upper' + side]!.quaternion
      const forearm = this.bones['forearm' + side]!
      const axis = forearm.position.clone().normalize()
      const swing = new Quaternion().setFromUnitVectors(axis, axis.clone().applyQuaternion(upper))
      const roll = swing.clone().invert().multiply(upper)
      this.bones['deltoid' + side]!.quaternion.identity()
        .slerp(swing, 0.84)
        .multiply(new Quaternion().slerp(roll, 0.49))
      this.bones['elbow' + side]!.quaternion.identity().slerp(forearm.quaternion, 0.5)
    }
  }

  private turn(key: string, desired: Quaternion) {
    const b = this.bones[key]!
    b.quaternion
      .copy(jointRotation(b.parent as Bone))
      .invert()
      .multiply(desired)
  }

  private limb(start: string, middle: string, end: string, target: Vector3, pole: Vector3) {
    const a = jointPosition(this.bones[start]!)
    const u = this.rest[middle]!.clone().sub(this.rest[start]!)
    const w = this.rest[end]!.clone().sub(this.rest[middle]!)
    const axis = target.clone().sub(a)
    const len = MathUtils.clamp(
      axis.length(),
      Math.abs(u.length() - w.length()) + 0.0001,
      u.length() + w.length() - 0.00007,
    )
    axis.normalize()
    const along = (u.lengthSq() - w.lengthSq() + len * len) / (2 * len)
    const radius = Math.sqrt(Math.max(0, u.lengthSq() - along * along))
    const bend = pole.clone().addScaledVector(axis, -pole.dot(axis)).normalize()
    const up = axis.clone().multiplyScalar(along).addScaledVector(bend, radius)
    const low = axis.multiplyScalar(len).sub(up)
    const oldNormal = u.clone().cross(w)
    const normal = up.clone().cross(low)
    this.turn(start, alignment(u, oldNormal, up, normal))
    const fore = alignment(w, oldNormal, low, normal)
    this.turn(middle, fore)
    return { fore, low: low.normalize() }
  }

  // Both short and long reaches need correction. Pivot the clavicle so
  // the planted arm keeps a small bend (497 mm of the 501 mm reach).
  private brace(wrist: Vector3) {
    const shoulder = jointPosition(this.bones['upperR']!)
    const span = 497 / bindHeight
    const pivot = jointPosition(this.bones['collarR']!)
    const arm = shoulder.sub(pivot)
    const reach = wrist.clone().sub(pivot)
    const cosine =
      (arm.lengthSq() + reach.lengthSq() - span * span) / (2 * arm.length() * reach.length())
    const angle = arm.angleTo(reach) - Math.acos(MathUtils.clamp(cosine, -1, 1))
    const axis = arm.cross(reach).normalize()
    this.turn(
      'collarR',
      new Quaternion().setFromAxisAngle(axis, angle).multiply(jointRotation(this.bones.collarR!)),
    )
  }

  private placeArm(
    side: Side,
    planted: boolean,
    { wrist, elbow, fingers, palm }: Omit<Reach, 'curl'>,
  ) {
    const hand = 'hand' + side
    const s = sign(side)
    if (planted) this.brace(wrist)
    const { fore, low } = this.limb('upper' + side, 'forearm' + side, hand, wrist, elbow)
    const restHand = this.rest['digit31' + side]!.clone().sub(this.rest[hand]!).normalize()
    const thumb = this.rest['digit21' + side]!.clone().sub(this.rest['digit51' + side]!)
    const inside = restHand.clone().cross(thumb).normalize().multiplyScalar(s)

    // Keep the palm moving in the direction of the lower arm. A light bend
    // reads as a gesture, but a large change here breaks the wrist silhouette.
    fingers.normalize()
    if (!planted) {
      const bend = new Quaternion().setFromUnitVectors(low, fingers)
      bend.rotateTowards(new Quaternion(), Math.max(0, low.angleTo(fingers) - degrees(41)))
      fingers.copy(low).applyQuaternion(bend)
    }
    const grip = alignment(restHand, inside, fingers, palm)
    const spin = grip.clone().multiply(fore.clone().invert())
    const projection = low.clone().multiplyScalar(low.dot(v(spin.x, spin.y, spin.z)))
    const twist = new Quaternion(projection.x, projection.y, projection.z, spin.w).normalize()
    this.turn('forearm' + side, new Quaternion().slerp(twist, 0.22).multiply(fore))
    this.turn('twist' + side, new Quaternion().slerp(twist, 0.81).multiply(fore))
    this.turn(hand, grip)
    return { restHand, inside }
  }

  // The elbow leads as the hand leaves the cheek. Let the palm rotate
  // into the knee after the forearm has cleared it.
  private sweepOnSand(from: Pose, to: Pose, time: number, arc: number) {
    const face = jointRotation(this.bones.head!)
    const a = gesture(this.site, this.bones, 'L', from, face)
    const b = gesture(this.site, this.bones, 'L', to, face)
    const lap = from.hands === 'rest' || to.hands === 'rest'
    const lift = lap ? mm(38, 53, 41) : mm(33, 34, 48)
    const travel = MathUtils.smootherstep(time, 0, 1)
    const swing = lap ? MathUtils.smootherstep(time, 0, 0.88) : travel
    const turn = lap ? MathUtils.smootherstep(time, 0.09, 1) : travel
    const grip = basis(a.fingers, a.palm).slerp(basis(b.fingers, b.palm), turn)
    this.placeArm('L', false, {
      wrist: a.wrist.lerp(b.wrist, travel).addScaledVector(lift, arc),
      elbow: a.elbow.lerp(b.elbow, swing),
      fingers: v(1, 0, 0).applyQuaternion(grip),
      palm: v(0, 0, 1).applyQuaternion(grip),
    })
  }

  private arm(side: Side, pose: Pose, face: Quaternion, clearance = 0) {
    const s = sign(side)
    const target = gesture(this.site, this.bones, side, pose, face)
    const { wrist, curl } = target
    // Leaning into a laugh tips the forearm back towards the skirt. Roll
    // the cupped palm slightly forward without letting go of the elbow.
    if (
      this.site === 'summer-palace' &&
      side === 'L' &&
      pose.hands === 'elbow' &&
      pose.moment !== undefined
    )
      wrist.z += (2 * Math.max(0, breathAt(pose.moment).lean)) / bindHeight
    if (clearance > 0) wrist.addScaledVector(mm(s * 12, 0, 0).applyQuaternion(face), clearance)
    const planted = side === 'R' && (pose.stance === 'sand' || pose.stance === 'recline')
    const { restHand, inside } = this.placeArm(side, planted, target)

    const shape = pose.hands === 'hold' && side === 'R' ? 'hold' : faceSign(pose.hands, side)
    if (shape) {
      shapeFingers(this.site, this.bones, side, shape)
      return
    }
    // The MPFB hand already has curved fingers. Close its neutral fan and
    // stagger the bends, letting the index lead and the little finger trail.
    const thumbAxis = this.rest['digit13' + side]!.clone()
      .sub(this.rest['digit11' + side]!)
      .normalize()
    const opposition = new Quaternion().setFromUnitVectors(thumbAxis, restHand)
    this.bones['digit11' + side]!.quaternion.identity().slerp(opposition, 0.42 + 0.11 * curl)
    const arc = restHand.clone().cross(inside).normalize()
    const onKnee =
      side === 'L' && pose.hands === 'rest' && (pose.stance === 'sand' || pose.stance === 'recline')
    if (planted || onKnee)
      this.bones['digit11' + side]!.quaternion.premultiply(
        new Quaternion().setFromAxisAngle(arc, degrees(planted ? -26 : -24)),
      )
    this.bones['digit13' + side]!.quaternion.identity()
    this.bones['digit12' + side]!.quaternion.setFromAxisAngle(arc, degrees(curl * 11))
    const fan = planted ? [-6, 2, 9, 12] : [-11, 2, 13, 19]
    for (let finger = 2; finger <= 5; finger++) {
      const n = finger - 2
      const flex = curl * (0.82 + n * 0.13)
      const name = 'digit' + finger
      this.bones[name + 1 + side]!.quaternion.setFromAxisAngle(
        arc,
        degrees(-14 + 17 * flex + n),
      ).premultiply(new Quaternion().setFromAxisAngle(inside, degrees(fan[n]! * s)))
      this.bones[name + 2 + side]!.quaternion.setFromAxisAngle(arc, degrees(-2 + 32 * flex))
      this.bones[name + 3 + side]!.quaternion.setFromAxisAngle(arc, degrees(1 + 12 * flex))
    }
  }

  private legs(feet: Foot[]) {
    const hips = this.bones.hips!
    const spring = MathUtils.smoothstep(
      Math.max(...feet.map((f) => f.pitch)),
      degrees(12),
      degrees(25),
    )
    const flex = (1.2 + 8 * spring) / bindHeight
    // Lower the pelvis until the support leg almost extends. This also puts
    // slack into the opposite knee without moving either planted shoe.
    const sag = Math.min(
      ...sides.map((side, i) => {
        const top = jointPosition(this.bones['thigh' + side]!)
        const foot = feet[i]!.point
        const leg =
          this.rest['shin' + side]!.distanceTo(this.rest['thigh' + side]!) +
          this.rest['foot' + side]!.distanceTo(this.rest['shin' + side]!) -
          flex
        return (
          Math.sqrt(leg * leg - (foot.x - top.x) ** 2 - (foot.z - top.z) ** 2) - (top.y - foot.y)
        )
      }),
    )
    hips.position.y += sag
    sides.forEach((side, i) => {
      const { point, pitch, yaw } = feet[i]!
      const shoe = new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'))
      this.limb(
        'thigh' + side,
        'shin' + side,
        'foot' + side,
        point,
        v(0, 0, 1).applyQuaternion(shoe),
      )
      this.turn('foot' + side, shoe)
    })
  }

  private stand(mark: Stance, stance: Footing, driving: boolean) {
    const court = this.site === 'sunset-court'
    const hips = this.bones.hips!
    hips.position.copy(this.rest.hips!)
    hips.position.x += stance.shift / bindHeight
    const step = mark === 'stepL' || mark === 'stepR'
    if (step) hips.position.z += (driving ? 81 : 25) / bindHeight
    hips.quaternion.copy(angles(-1.7, stance.yaw, stance.roll))
    // Ankle heights measured at the lowest vertex of the bare foot and
    // moulded soles. Rock the shoe onto its ball without sinking the toe.
    const bare = this.site === 'beidaihe'
    const flat: [number, number] = [0, bare ? 78 : 79]
    const rollOff: [number, number] = driving
      ? [25, 150.7]
      : bare
        ? [10, 106.8]
        : court
          ? [6, 94.9]
          : flat
    const feet = sides.map((side) => {
      const [x, z, yaw] = stance[side]
      const trailing = step && mark !== 'step' + side
      const [pitch, y] = trailing ? rollOff : flat
      return { point: mm(x, y, z), pitch: degrees(pitch), yaw: degrees(yaw) }
    })
    this.legs(feet)
  }

  // Leave the weight on one shoe while the other follows the swivel.
  // The knees travel with the seat. Limit their lag inside the skirt.
  private swivel(from: BodyFrame, to: BodyFrame, t: number) {
    const rotation = sweep(from.bearing, to.bearing)
    const lift = MathUtils.smoothstep(Math.abs(rotation), 0, degrees(18))
    const raised = from.feet[0]!.point.y - from.feet[1]!.point.y
    for (const [i, side] of sides.entries()) {
      const first = Math.abs(raised) > 0.0001 ? i === Number(raised < 0) : sign(side) * rotation > 0
      const u = first ? MathUtils.smootherstep(t, 0, 0.5) : MathUtils.smootherstep(t, 0.5, 1)
      const yaw =
        MathUtils.clamp(rotation, -degrees(7), degrees(7)) *
        (u - MathUtils.smootherstep(t, 0, 0.94))
      const foot = from.feet[i]!.point.clone().applyAxisAngle(v(0, 1, 0), -from.bearing)
      const target = to.feet[i]!.point.clone().applyAxisAngle(v(0, 1, 0), -to.bearing)
      foot.lerp(target, u)
      foot.applyAxisAngle(v(0, 1, 0), yaw)
      foot.y += (lift * u * (1 - u) * 20) / bindHeight
      const pole = side === 'L' ? v(0.04, 0.12, 1) : v(0.13, 0.16, 1)
      this.limb('thigh' + side, 'shin' + side, 'foot' + side, foot, pole)
      const toe = MathUtils.lerp(from.feet[i]!.yaw, to.feet[i]!.yaw, u)
      this.turn('foot' + side, angles(0, MathUtils.radToDeg(toe + yaw), 0))
    }
  }

  private sit(seat: Seat) {
    const chair = seat === 'chair'
    const low = seat === 'recline'
    const hips = this.bones.hips!
    hips.position.copy(chair ? mm(0, 538, -41) : low ? mm(0, 96, 0) : mm(0, 99, 0))
    hips.quaternion.copy(chair ? angles(-6, 1, 0) : low ? angles(-32, 23, -6) : angles(-23, 0, 0))

    if (seat === 'chair') {
      this.limb('thighL', 'shinL', 'footL', mm(143, 79, 411), v(0.04, 0.12, 1))
      this.limb('thighR', 'shinR', 'footR', mm(-24, 79, 246), v(0.13, 0.16, 1))
      this.turn('footL', angles(0, 13))
      this.turn('footR', angles(0, 1))
      return
    }
    for (const side of sides) {
      const { ankle, knee, rotation } = sandFeet[seat][side]
      this.limb('thigh' + side, 'shin' + side, 'foot' + side, ankle, knee)
      this.turn('foot' + side, rotation)
    }
  }
  apply(pose: Pose) {
    this.settled = pose
    for (const b of Object.values(this.bones)) b.quaternion.identity()
    this.model.rotation.y = degrees(pose.body)
    const seat = seated(pose.stance) ? pose.stance : undefined
    const driving = this.site === 'sunset-court' && pose.stance === 'stepR'
    let rollBase = 0,
      shift = 0
    if (seated(pose.stance)) {
      this.sit(pose.stance)
      rollBase = pose.stance === 'recline' ? -6 : 0
    } else {
      const stance = driving ? pushOff : marks[pose.stance]
      rollBase = stance.roll
      shift = stance.shift
      this.stand(pose.stance, stance, driving)
    }
    this.cloth.apply(seat === 'chair', this.bones.hips!)
    this.beach?.apply(pose.stance)
    const turn = pose.face - pose.body
    const breath = breathAt(pose.moment ?? 0)
    const chin = pose.chin + breath.chin
    const tilt = pose.tilt + breath.tilt * (shift > 0 ? -1 : 1)
    const stride = pose.hands === 'swingL' ? -1 : pose.hands === 'swingR' ? 1 : 0
    const up = (side: Side) =>
      pose.hands === 'hair' + side ||
      (pose.hands === 'shade' && side === 'R') ||
      !!faceSign(pose.hands, side)
    const raise = Number(up('L')) - Number(up('R'))
    const lean =
      (seat === 'chair'
        ? 3
        : seat === 'sand'
          ? -17
          : seat === 'recline'
            ? -33
            : driving
              ? 7.8
              : 0) +
      (pose.hands === 'nest' ? 4 : 0) +
      (pose.moment !== undefined
        ? breath.lean
        : pose.expression === 'curious'
          ? 4
          : pose.expression === 'laugh'
            ? 2.6
            : 0)
    const beachSeat = seat === 'sand' || seat === 'recline'
    const walking = this.site === 'beidaihe' && stride !== 0
    const roll =
      (beachSeat ? 9 : 0) -
      rollBase * 0.69 +
      tilt * 0.16 +
      raise * (this.site === 'beidaihe' ? 4.2 : 1.85)
    // Distribute the glance through the ribs and waist. The pelvis still
    // follows the feet and the neck only takes the remaining turn.
    this.turn(
      'waist',
      angles(
        beachSeat ? lean : lean * 0.64,
        turn * (walking ? 0.18 : 0.08),
        beachSeat ? 6 : rollBase * 0.55,
      ),
    )
    this.turn(
      'chest',
      angles(
        beachSeat ? lean + 5 : lean - 4.4,
        walking ? turn * 0.28 + stride * 2 : turn * 0.17 + stride * 6.5,
        roll,
      ),
    )
    this.turn(
      'neck',
      angles(
        -chin * 0.42 + lean * 0.34 - 2.6,
        turn * (walking ? 0.65 : 0.44),
        tilt * 0.46 + roll * 0.23,
      ),
    )
    const face = angles(-chin, turn, tilt)
    this.turn('head', face)
    positionHead(this.bones.head!)

    for (const side of sides) {
      const s = sign(side)
      const { lift, forward } = shoulderPosition(this.site, pose.hands, side, up(side))
      // On the sand the weight-bearing scapula slides back toward the
      // planted hand. The arm solve below still pins the palm to the sand.
      const braced = side === 'R' && (seat === 'recline' || seat === 'sand')
      this.bones['collar' + side]!.quaternion.copy(
        angles(
          0,
          braced ? -12 : stride * 6 - forward * s,
          ((braced ? 4 : lift) + breath.lift - 4.5) * s,
        ),
      )
    }
    // Ease the fingertips away from the hair during the nod and inhale.
    const drift = Math.min(1, Math.hypot(breath.chin, breath.lift, breath.lean) / 4)
    this.arm('R', pose, face, pose.hands === 'hairR' ? drift : 0)
    this.arm('L', pose, face, pose.hands === 'hairL' ? drift : 0)
    this.followArms()
    this.model.updateWorldMatrix(true, true)
  }

  capture(): BodyFrame {
    const joints: Record<string, Quaternion> = {}
    for (const [key, bone] of Object.entries(this.bones))
      if (!key.startsWith('eye')) joints[key] = bone.quaternion.clone()
    return {
      settled: this.settled,
      bearing: this.model.rotation.y,
      hips: this.bones.hips!.position.clone(),
      joints,
      feet: sides.map((s) => {
        const shoe = jointRotation(this.bones['foot' + s]!)
        const forward = v(0, 0, 1).applyQuaternion(shoe)
        return {
          point: jointPosition(this.bones['foot' + s]!).applyQuaternion(this.model.quaternion),
          yaw: Math.atan2(forward.x, forward.z),
          pitch: -Math.asin(forward.y),
        }
      }),
      hands: sides.map((s) => jointPosition(this.bones['hand' + s]!)),
    }
  }

  private transferWeight(from: BodyFrame, to: BodyFrame, t: number) {
    const phase = (start: number, end: number) => MathUtils.smootherstep(t, start, end)
    // Pivot over the heel. A wide turn can put the next landing on the far
    // side of the planted shoe. Take a short outward step in that case.
    const rotation = sweep(from.bearing, to.bearing)
    const halfYaw = from.bearing + rotation * 0.5
    const lateral = v(Math.cos(halfYaw), 0, -Math.sin(halfYaw))
    const gap = (i: number) =>
      to.feet[i]!.point.clone()
        .sub(from.feet[1 - i]!.point)
        .dot(lateral) * sign(sides[i]!)
    // An interrupted step lands first. When arriving on the ball of a
    // trailing foot, settle the flat shoe before lifting the other heel.
    const lift = from.feet[0]!.point.y - from.feet[1]!.point.y
    const landing = to.feet[0]!.pitch - to.feet[1]!.pitch
    let first =
      Math.abs(lift) > 0.001
        ? Number(lift < 0)
        : Math.abs(landing) > 0.001
          ? Number(landing > 0)
          : Number(gap(1) > gap(0))
    const travel = from.feet.some((f, i) => f.point.distanceTo(to.feet[i]!.point) > 0.025)
    const pivot = Math.abs(rotation) > degrees(85)
    const wide = travel && (pivot || gap(first) < 0.079 || to.feet[first]!.pitch > 0.01)
    if (wide && Math.abs(lift) < 0.001) {
      if (Math.abs(landing) > 0.001) first = Number(landing < 0)
      else if (pivot) {
        const clearance = (i: number) =>
          Math.max(...[from, to].map((f) => sign(sides[i]!) * f.feet[1 - i]!.point.dot(lateral)))
        first = Number(clearance(1) < clearance(0))
      }
    }
    const feet = from.feet.map((foot, i) => {
      const s = sign(sides[i]!)
      let a = foot
      let b = to.feet[i]!
      let u = i === first ? phase(0, 0.5) : phase(0.5, 1)
      if (wide) {
        if (i === first) {
          const width = pivot
            ? Math.max(
                0.127,
                0.088 +
                  Math.max(
                    from.feet[1 - first]!.point.dot(lateral) * s,
                    to.feet[1 - first]!.point.dot(lateral) * s,
                  ),
              )
            : 0.102
          const point = lateral.clone().multiplyScalar(s * width)
          point.y = (this.site === 'beidaihe' ? 78 : 79) / bindHeight
          const via = { point, pitch: 0, yaw: degrees(s * 9) }
          if (t < 0.5) {
            b = via
            u = phase(0, 0.31)
          } else {
            a = via
            u = phase(0.69, 1)
          }
        } else u = phase(0.31, 0.69)
      }
      const p = a.point.clone().lerp(b.point, u)
      const arc = 4 * u * (1 - u)
      const step = a.point.distanceTo(b.point)
      p.y += arc * Math.min(step * 0.16, 0.021)
      const point = p.applyQuaternion(this.model.quaternion.clone().invert())
      point.x += s * arc * Math.min(step * 0.24, 0.038)
      return {
        point,
        pitch: MathUtils.lerp(a.pitch, b.pitch, u),
        yaw: MathUtils.lerp(a.yaw, b.yaw, u),
      }
    })
    if (pivot) {
      // Transfer lateral clearance gradually so the travelling ankle
      // clears the planted toe without snapping across on the next step.
      const left = feet[0]!.point,
        right = feet[1]!.point
      const room = 0.077 * (1 - MathUtils.smoothstep(Math.abs(left.z - right.z), 0.09, 0.17))
      const arc = phase(0, 0.13) * (1 - phase(0.87, 1))
      const gap = Math.max(0, room - left.x + right.x) * arc
      const second = phase(0.22, 0.4) * (1 - phase(0.6, 0.78))
      const weight = first === 0 ? 1 - second : second
      left.x += weight * gap
      right.x -= (1 - weight) * gap
    }
    this.legs(feet)
  }

  /** A cue can be interrupted. Always sample from its captured start, never
   * from the last rendered frame, so a slow preview reaches the same pose. */
  blend(from: BodyFrame, to: BodyFrame, t: number) {
    const phase = (start: number, end: number) => MathUtils.smootherstep(t, start, end)
    const seat = to.settled && seated(to.settled.stance) ? to.settled.stance : undefined
    this.settled = t === 1 ? to.settled : t === 0 ? from.settled : undefined
    const move = phase(0, 0.94)
    const arc = 16 * t * t * (1 - t) * (1 - t)
    const turn = (key: string, u: number) =>
      this.bones[key]!.quaternion.slerpQuaternions(from.joints[key]!, to.joints[key]!, u)
    this.model.rotation.y =
      t === 1 ? to.bearing : from.bearing + sweep(from.bearing, to.bearing) * move
    this.bones.hips!.position.lerpVectors(from.hips, to.hips, move)
    turn('hips', move)
    // In a glance over the shoulder the gaze leads the head and
    // the ribcage catches up last. The feet keep their original bearing.
    const hands = to.settled?.hands
    const glance =
      this.site === 'beidaihe' &&
      (hands === 'swingL' || hands === 'swingR') &&
      from.settled?.hands === hands
    turn('waist', glance ? phase(0.21, 1) : phase(0.02, 0.96))
    turn('chest', glance ? phase(0.15, 0.98) : phase(0.05, 0.97))
    turn('neck', glance ? phase(0.07, 0.87) : phase(0.08, 0.99))
    turn('head', glance ? phase(0.02, 0.78) : phase(0.09, 1))
    positionHead(this.bones.head!)

    if (seat === 'chair') this.swivel(from, to, t)
    else if (seat) {
      for (const side of sides) for (const leg of ['thigh', 'shin', 'foot']) turn(leg + side, move)
    } else this.transferWeight(from, to, t)

    for (const [i, side] of sides.entries()) {
      const a = from.hands[i]!,
        b = to.hands[i]!
      const path = Math.min(1, a.distanceTo(b) * 4)
      const behind = Math.min(a.z, b.z) < -0.08 && Math.max(a.z, b.z) > -0.04
      const straight = new Quaternion()
      const pose = to.settled
      const before = from.settled?.hands,
        after = pose?.hands
      // The top hand releases first. A hand reaching across the lap waits
      // until the other one has cleared the centre line.
      const crossing =
        before === 'fold' ||
        after === 'fold' ||
        (before?.startsWith('collar') && after?.startsWith('collar'))
      const leading = before === 'fold' ? 'L' : after === 'fold' ? 'R' : before?.slice(-1)
      const delay = seat === 'chair' && crossing && before !== after ? 0.27 : 0
      const time = MathUtils.clamp((t - (side === leading ? 0 : delay)) / (1 - delay), 0, 1)
      const handPhase = (start: number, end: number) => MathUtils.smootherstep(time, start, end)
      const handArc = 16 * time * time * (1 - time) * (1 - time)
      turn('collar' + side, handPhase(0, 0.87))
      // Re-solve a support arm after the chest moves. Interpolating only
      // its angles would slide a planted palm through the sand or the lap.
      const support = seat && pose && a.distanceToSquared(b) < 1e-9 && !pose.hands.endsWith(side)
      const joined = before === 'fold' && after === 'fold'
      const following = before === after && pose && !!faceSign(pose.hands, side)
      if (pose && (support || joined || following)) {
        this.arm(side, pose, jointRotation(this.bones.head!))
        continue
      }
      // Follow the arc of the moving temple when the fingers are already there.
      const brushing =
        after === 'hair' + side || (after === 'hold' && this.site === 'beidaihe' && side === 'L')
      if (t > 0 && t < 1 && brushing && pose && from.settled?.hands === pose.hands) {
        const rotation = jointRotation(this.bones.head!)
        const head = new Euler().setFromQuaternion(rotation, 'YXZ')
        const end = (pose.face - pose.body) * sign(side)
        const start = (from.settled.face - from.settled.body) * sign(side)
        const sweep = Math.max(end, start) - Math.max(0, Math.min(end, start))
        const room = MathUtils.smoothstep(sweep, 0, 36) * arc
        this.arm(
          side,
          {
            ...pose,
            body: 0,
            face: MathUtils.radToDeg(head.y),
            tilt: MathUtils.radToDeg(head.z),
            chin: -MathUtils.radToDeg(head.x),
          },
          rotation,
          room,
        )
        continue
      }
      for (let digit = 1; digit <= 5; digit++)
        for (let link = 1; link <= 3; link++)
          turn('digit' + digit + link + side, handPhase(0.11 + link * 0.025, 1))
      if (
        side === 'L' &&
        (seat === 'sand' || seat === 'recline') &&
        from.settled &&
        pose &&
        before !== after
      ) {
        this.sweepOnSand(from.settled, pose, time, handArc)
        continue
      }
      for (const joint of ['upper', 'forearm', 'twist', 'hand']) {
        const key = joint + side
        const lag = joint === 'upper' ? 0.01 : joint === 'forearm' ? 0.05 : 0.1
        const u = handPhase(lag, 0.89 + lag)
        if (behind) {
          // Unclasp behind the back and swing past the side seam before
          // bringing the wrist forward. A direct slerp cuts through the waist.
          const via = joint === 'upper' ? angles(0, 0, sign(side) * 15) : straight
          const half = a.z < b.z ? 0.4 : 0.6
          const start = u < half ? from.joints[key]! : via
          const end = u < half ? via : to.joints[key]!
          const part = u < half ? u / half : (u - half) / (1 - half)
          this.bones[key]!.quaternion.slerpQuaternions(start, end, part)
          if (joint === 'upper') {
            const behindHip = a.z < b.z === u < half
            const sweep = 4 * part * (1 - part)
            const away = behindHip ? 14 : -3
            const out = behindHip ? 21 : 7
            this.bones[key]!.quaternion.premultiply(
              angles(away * sweep, 0, sign(side) * out * sweep),
            )
          }
        } else {
          turn(key, u)
          if (joint === 'upper') {
            const low = a.y < 0.56 && b.y < 0.56
            const moving =
              from.hips.distanceTo(to.hips) > 0.003 || Math.abs(from.bearing - to.bearing) > 0.07
            // Start clearing the near hem before the hip weight shifts.
            const lead = phase(0, 0.22) * (1 - phase(0.22, 0.59))
            const room =
              low && moving
                ? 4.1 * arc +
                  lead * (this.site === 'beidaihe' ? 2.1 : fullness[this.site] ? 1.3 : 0)
                : 0
            const high = MathUtils.smoothstep(MathUtils.lerp(a.y, b.y, u), 0.72, 0.86)
            const open = (7 - 13 * high) * path * 4 * u * (1 - u) + room - high * arc * path * 2.7
            // The left hand rests on top. Sweep over the lower knuckles,
            // then let the little finger settle as the wrists meet.
            const folding = pose?.hands === 'fold'
            const releasing = from.settled?.hands === 'fold' && !folding
            const over =
              side === 'L' && (folding || releasing)
                ? -path *
                  (2.5 * handArc +
                    (releasing ? 6.5 * handPhase(0, 0.22) * (1 - handPhase(0.22, 0.59)) : 0))
                : 0
            this.bones[key]!.quaternion.premultiply(angles(over, 0, sign(side) * open))
          }
        }
      }
      if (seat && path > 0.01 && handArc > 0) {
        // Slip the moving hand off the lap before bringing it up to
        // the temple. Use the model axes, independent of its torso tilt.
        const upper = 'upper' + side
        const arm = jointPosition(this.bones['hand' + side]!).sub(jointPosition(this.bones[upper]!))
        const close = MathUtils.smoothstep(MathUtils.lerp(a.y, b.y, time), 0.44, 0.6)
        const lift = mm(sign(side) * close * 54, (1 - close) * (side === 'L' ? 30 : 16), 0)
        const away = arm.clone().addScaledVector(lift, handArc * Math.min(1, path * 5))
        const rotate = new Quaternion().setFromUnitVectors(arm.normalize(), away.normalize())
        this.turn(upper, rotate.multiply(jointRotation(this.bones[upper]!)))
      }
    }
    this.followArms()
  }
}

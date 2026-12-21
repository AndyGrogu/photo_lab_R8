import * as T from 'three'
import { tau, type XYZ } from './common'
import { finish, matte, oval, rod } from './field'

// Smooth attack and release. Evaluation depends only on scene time because
// a shutter can sample out of order and an album can revisit any instant.
export function gust(t: number) {
  const phase = T.MathUtils.euclideanModulo(t, 17)
  const envelope =
    T.MathUtils.smoothstep(phase, 2.4, 4.2) * (1 - T.MathUtils.smoothstep(phase, 6.1, 8.4))
  return envelope * (0.62 + 0.25 * Math.sin(3.7 * t) + 0.13 * Math.sin(7.9 * t + 0.45))
}

type Species = 'swift' | 'gull' | 'raven'

/** Local +Z points along the bill. Shoulder and primary feathers rotate
 * separately, the extended tips lagging the inner wing on the upstroke. */
function bird(species: Species) {
  const swift = species === 'swift',
    gull = species === 'gull'
  const body = new T.Group()
  const plumage = matte(gull ? 0xf4f1e6 : 0x282931)
  const back = matte(gull ? 0x9fabb4 : 0x292734)
  const dark = matte(0x201e26)
  const length = swift ? 0.165 : gull ? 0.58 : 0.62
  const span = swift ? 0.416 : gull ? 1.36 : 1.27
  oval(body, plumage, [length * 0.113, length * 0.106, length * 0.324], [0, 0, 0], 10)
  oval(
    body,
    plumage,
    [length * 0.096, length * 0.094, length * 0.123],
    [0, length * 0.061, length * 0.27],
    9,
  )
  rod(
    body,
    gull ? matte(0xe4a54c) : dark,
    [0, length * 0.054, length * 0.33],
    [0, length * 0.04, length * (swift ? 0.404 : 0.51)],
    length * 0.028,
    5,
  )
  for (const side of [-1, 1]) {
    oval(
      body,
      dark,
      [length * 0.011, length * 0.013, length * 0.014],
      [side * length * 0.087, length * 0.08, length * 0.297],
      6,
    )
    oval(
      body,
      back,
      [length * 0.061, length * 0.019, length * 0.176],
      [side * length * 0.047, 0, -length * 0.304],
      7,
    ).rotation.y = -side * (swift ? 0.29 : 0.11)
  }
  finish(body)
  function feather(points: XYZ[], material: T.MeshStandardMaterial) {
    const geometry = new T.BufferGeometry().setFromPoints(points.map((p) => new T.Vector3(...p)))
    geometry.setIndex([0, 1, 2, 0, 2, 3])
    geometry.computeVertexNormals()
    material.side = T.DoubleSide
    return new T.Mesh(geometry, material)
  }
  const wings = [-1, 1].map((side) => {
    const arm = new T.Group()
    arm.scale.set(side * span, span, span)
    const elbow = new T.Group()
    elbow.position.set(0.229, 0.025, 0.031)
    arm.add(
      feather(
        [
          [0, 0, -0.056],
          [0.229, 0.025, -0.056],
          [0.229, 0.025, 0.066],
          [0, 0, 0.054],
        ],
        back,
      ),
    )
    elbow.add(
      feather(
        [
          [0, 0, -0.087],
          [0.241, -0.017, swift ? -0.177 : -0.115],
          [0.147, 0.003, -0.014],
          [0, 0, 0.035],
        ],
        back,
      ),
    )
    const n = swift ? 3 : 7
    for (let i = 0; i < n; i++) {
      const t = i / n
      const tip = 0.105 + 0.153 * t
      const z = (swift ? -0.109 : -0.062) - 0.085 * t
      elbow.add(
        feather(
          [
            [0.043, 0, -0.084 + 0.096 * t],
            [tip, -0.012, z],
            [tip + 0.021, -0.008, z + 0.017],
            [0.064, 0.001, -0.061 + 0.096 * t],
          ],
          dark,
        ),
      )
    }
    arm.add(elbow)
    body.add(arm)
    return { arm, elbow, side }
  })
  return {
    body,
    flap(t: number) {
      const beat = t * tau * (swift ? 6.9 : gull ? 2.46 : 3.72)
      const effort = T.MathUtils.smoothstep(
        Math.cos(t * 1.51) + 0.36 * Math.cos(t * 0.83),
        -0.54,
        0.55,
      )
      for (const { arm, elbow, side } of wings) {
        arm.rotation.z = side * (0.115 + 0.54 * effort * Math.sin(beat))
        elbow.rotation.z = -0.24 + 0.38 * effort * Math.sin(beat - 0.93)
      }
    },
  }
}

/** One closed flight path, with each bird following at its own distance.
 * The near pass is short and the return arc lies well beyond the camera. */
export function flyBy(
  scene: T.Scene,
  species: Species,
  route: XYZ[],
  speed: number,
  count: number,
) {
  const path = new T.CatmullRomCurve3(
    route.map((p) => new T.Vector3(...p)),
    true,
  )
  const length = path.getLength()
  const flock = Array.from({ length: count }, (_, i) => {
    const f = bird(species)
    scene.add(f.body)
    f.body.name = species
    f.body.scale.setScalar(1 - i * 0.035)
    return f
  })
  const target = new T.Vector3()
  function setTime(seconds: number) {
    flock.forEach(({ body, flap }, i) => {
      const t = seconds - i * (species === 'swift' ? 0.18 : 0.48)
      const u = T.MathUtils.euclideanModulo((speed * t) / length, 1)
      path.getPointAt(u, body.position)
      const d = path.getTangentAt(u)
      const ahead = path.getTangentAt((u + 0.007) % 1)
      const bank = T.MathUtils.clamp((ahead.x * d.z - ahead.z * d.x) * 3.2, -0.68, 0.68)
      body.position.x += i * d.z * 0.66
      body.position.z -= i * d.x * 0.66
      body.position.y += 0.22 * i + 0.14 * Math.sin(t * 2.43 + i)
      body.lookAt(target.copy(body.position).add(d))
      body.rotateZ(-bank)
      flap(t + i * 0.86)
    })
  }
  // Angular displacement of each visible bird in the image plane. A gull
  // crossing the lens needs more temporal samples than one flying away.
  function motionRate(camera: T.PerspectiveCamera) {
    const pos = new T.Vector3()
    let rate = 0
    for (const { body } of flock) {
      pos.copy(body.position).project(camera)
      if (pos.z > 1 || pos.z < -1 || Math.abs(pos.x) > 1.12 || Math.abs(pos.y) > 1.12) continue
      pos.subVectors(body.position, camera.position)
      const distanceSq = pos.lengthSq()
      pos.cross(body.getWorldDirection(new T.Vector3()))
      rate = Math.max(rate, (speed * pos.length()) / distanceSq)
    }
    return rate
  }
  return { setTime, motionRate, animals: flock.map((f) => f.body.position) }
}

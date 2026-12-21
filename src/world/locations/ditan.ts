import * as T from 'three'
import { leaf as leafMark } from '../../portrait/scene/alignment'
import { instances, mesh, paint, randomSequence, tau, type XYZ } from '../sets/common'
import { box, column, finish, glow, grain, matte, oval, rod } from '../sets/field'
import { contacts, masonry } from '../sets/surfaces'
import { bark, canopy, horizon, limb } from './outdoors'
import { accent, light, paving, plane } from './stage'

/** A V-notch breaks the broad outer edge. Local +Y follows the stem; the
 * split veins are fanned out from its tip on both faces. */
export function fan() {
  const profile = new T.Shape()
  profile.moveTo(-0.016, 0)
  profile.lineTo(-0.022, 0.32)
  for (let i = 0; i <= 18; i++) {
    const a = (9 - i) * 0.128
    const span = i === 9 ? 0.51 : 0.713 + 0.041 * Math.sin(i * 2.4)
    profile.lineTo(-Math.sin(a) * span, 0.31 + Math.cos(a) * span)
  }
  profile.lineTo(0.022, 0.32)
  profile.lineTo(0.016, 0)
  profile.closePath()
  const geometry = new T.ShapeGeometry(profile)
  const p = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    uv.setXY(i, (x + 0.73) / 1.46, y / 1.1)
    p.setZ(i, x * x * 0.28 + 0.059 * Math.sin(21 * x) * y)
  }
  geometry.computeVertexNormals()
  return geometry
}

function leafColour() {
  const map = paint(224, 176, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 176)
    g.addColorStop(0, '#ffeda3')
    g.addColorStop(0.38, '#fffada')
    g.addColorStop(0.73, '#e4d8b1')
    g.addColorStop(1, '#95897c')
    c.fillStyle = g
    c.fillRect(0, 0, 224, 176)
    for (let i = 0; i < 69; i++) {
      const a = (i - 34) * 0.035
      c.beginPath()
      c.moveTo(112, 127)
      c.lineTo(112 + 168 * Math.sin(a), 127 - 174 * Math.cos(a))
      c.strokeStyle = i % 2 ? '#fdd86845' : '#5c433231'
      c.lineWidth = 0.98
      c.stroke()
    }
  })
  return new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    roughness: 0.93,
    emissive: 0x351804,
  })
}

function walk(scene: T.Scene) {
  const stone = paving(0x9a8c71, 27, 55)
  plane(scene, stone, 33, 69, [0, 0, -25])
  const path = new T.Group()
  scene.add(path)
  const curb = grain(0x998768, 1.6, 0.27)
  const verge = grain(0x775332, 3.1, 22)
  for (const side of [-1, 1]) {
    box(path, verge, [4.33, 0.045, 57], [side * 4.24, 0.004, -28])
    for (let i = 0; i < 35; i++)
      box(path, curb, [0.15, 0.134, 1.46], [side * 2.06, 0.033, -i * 1.48 - 6.81])
  }
  finish(path)
  const r = randomSequence(852)
  const markings = paint(512, 1024, (c) => {
    c.fillStyle = '#131414'
    c.fillRect(0, 0, 512, 1024)
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 591; i++) {
      const x = 125 + 278 * r()
      const y = 1024 * r()
      const w = 6 + 44 * r()
      c.fillStyle = 'rgba(0,0,0,' + (0.16 + r() * 0.64) + ')'
      c.beginPath()
      c.ellipse(x, y, w, 3 + r() * 9, -0.45, 0, tau)
      c.fill()
    }
  })
  const shade = paint(512, 1024, (c) => {
    c.filter = 'blur(3px)'
    c.drawImage(markings.image, 0, 0)
  })
  markings.dispose()
  const shadow = new T.MeshBasicMaterial({
    map: shade,
    transparent: true,
    depthWrite: false,
    opacity: 0.37,
  })
  plane(scene, shadow, 13, 32, [0, 0.002, -12]).raycast = () => {}
  for (const side of [-1, 1]) {
    const border = new T.Group()
    scene.add(border)
    border.position.set(side * 6.72, 0, -21)
    const red = grain(0xad3827, 1.37, 0.63)
    const dark = masonry(0x534539, 0.41, 0.75)
    const tiles = matte(0x38483c)
    box(border, red, [0.46, 2.31, 56], [0, 1.17, 0])
    box(border, dark, [0.54, 0.42, 56], [0, 0.216, 0])
    box(border, tiles, [0.77, 0.163, 56], [0, 2.376, 0])
    box(border, tiles, [0.46, 0.134, 56], [0, 2.506, 0])
    for (let i = -6; i <= 6; i++) {
      const z = i * 4.55
      box(border, red, [0.686, 2.36, 0.53], [0, 1.19, z])
      box(border, tiles, [0.81, 0.186, 0.77], [0, 2.4, z])
    }
    finish(border)
  }
}

function avenue(scene: T.Scene, wood: T.Material) {
  const r = randomSequence(754)
  const supports = new T.Group()
  const branches = new T.Group()
  scene.add(supports, branches)
  const grain = matte(0x55382c)
  const feet: XYZ[] = []
  const overhead: T.Vector3[] = []
  const near: T.Vector3[] = []
  const sprays: T.Vector3[] = []
  for (let i = 0; i < 15; i++)
    for (const side of [-1, 1]) {
      const x = (i === 0 ? (side === 1 ? 1.63 : 1.47) : 2.3 + 0.33 * r()) * side
      const z = -4.85 - i * 3.21 - 0.45 * r() - (side === 1 ? 0.97 : 0)
      const lean = side * (0.15 - r() * 0.44)
      const h = 5.27 + r() * 1.9
      const thick = 0.197 + r() * 0.16
      feet.push([x, 0.034, z])
      limb(
        supports,
        wood,
        [
          [x, 0, z],
          [x + 0.36 * lean, 1.16, z],
          [x + lean, 2.98, z + 0.074],
          [x + 0.63 * lean, 4.32, z - 0.05],
          [x + 0.34, h, z],
        ],
        thick,
        0.071,
        i < 3 ? 21 : 9,
        i < 3 ? 11 : 6,
      )
      if (i < 3)
        for (let k = 0; k < 6; k++) {
          const a = (k * tau) / 6
          limb(
            supports,
            wood,
            [
              [x, 0.75, z],
              [x + thick * Math.cos(a), 0.122, z + thick * Math.sin(a)],
              [x + 1.62 * thick * Math.cos(a), -0.04, z + 1.58 * thick * Math.sin(a)],
            ],
            thick * 0.57,
            0.042,
            5,
            6,
          )
        }
      for (let k = 0; k < 8; k++) {
        const destX = x + 2.22 * Math.cos((k * tau) / 8 + 0.27)
        const destZ = z + 2.22 * Math.sin((k * tau) / 8 + 0.27)
        const destY = 4.19 + 2.32 * r()
        const points: XYZ[] = [
          [x + lean, 2.24 + k * 0.245, z],
          [x + lean + 0.54 * (destX - x), destY - 0.85, destZ * 0.4 + 0.6 * z],
          [destX, destY, destZ],
        ]
        const limbPath = limb(branches, wood, points, 0.09, 0.014, 6, 5)
        for (let j = 0; j < 3; j++) {
          const base = limbPath.getPoint(0.51 + 0.48 * r())
          const p = base
            .clone()
            .add(new T.Vector3(1.71 * r() - 0.77, 1.34 * r() - 0.68, 1.57 * r() - 0.68))
          rod(branches, grain, base.toArray(), p.toArray(), 0.021, 5)
          overhead.push(p)
        }
      }
      if (i < 3) {
        for (let j = 0; j < 5; j++) {
          const end = new T.Vector3(
            side * (j === 0 ? 0.51 : 0.72 + r() * 1.48),
            j === 0 ? 2.26 : (i === 0 ? 2.28 : 1.78) + r() * 1.47,
            z + 0.81 - r() * 1.62,
          )
          const twig = limb(
            branches,
            grain,
            [
              [x + lean, 2.38 + 0.27 * r(), z],
              [0.56 * (x + end.x), end.y + 0.29, z + 0.15],
              end.toArray(),
            ],
            0.035,
            0.003,
            7,
            5,
          )
          for (let k = 0; k < 14; k++) {
            const base = twig.getPoint(0.24 + r() * 0.76)
            const p = base
              .clone()
              .add(new T.Vector3(r() * 0.54 - 0.27, 0.47 * r() - 0.27, 0.61 * r() - 0.34))
            rod(branches, grain, base.toArray(), p.toArray(), 0.004, 4)
            near.push(p)
          }
        }
      } else {
        for (let k = 0; k < 9; k++)
          sprays.push(new T.Vector3(side * (0.19 + 3.52 * r()), 2.24 + 1.47 * r(), z + 0.49 - r()))
      }
    }
  finish(supports)
  finish(branches)
  for (const branch of branches.children) branch.castShadow = false
  contacts(scene, feet, 1.88, 1.33, 0.74)
  for (let j = 0; j < 113; j++)
    sprays.push(new T.Vector3(((j % 17) - 8) * 0.73, 0.45 + Math.floor(j / 17) * 0.74, -48.8 + r()))
  const gold = (c: T.Color, r: () => number, y: number) => {
    c.setHSL(0.072 + r() * 0.065, 0.79 + r() * 0.186, 0.195 + 0.29 * r() + 0.104 * y)
    if (r() > 0.81) c.multiplyScalar(2.54)
  }
  canopy(scene, overhead, 6, 1.97, gold, 773)
  canopy(scene, sprays, 5, 0.98, gold, 272)
  const leaf = fan()
  const yellow = leafColour()
  const foliage = instances(scene, leaf, yellow, near.length * 8, (o, c, i) => {
    const p = near[i % near.length]!
    o.position.copy(p)
    o.rotation.set(r() * 1.97 - 0.96, r() * 2.8 - 1.34, r() * tau)
    o.scale.setScalar(0.065 + 0.094 * r())
    c.setHSL(0.089 + 0.071 * r(), 0.87 + r() * 0.13, 0.347 + 0.28 * r()).multiplyScalar(
      0.91 + 1.35 * r(),
    )
  })
  foliage.receiveShadow = true
  const ground = instances(scene, leaf, yellow, 2945, (o, c, i) => {
    const z = -19 + r() ** 0.5 * 16.92
    const x = r() ** 0.64 * 3.71 * (i % 2 ? 1 : -1)
    const y = Math.abs(x) > 2.07 ? 0.043 : 0.009
    o.position.set(x, y + r() * 0.008, z)
    o.rotation.set(-Math.PI / 2 + 0.14 * r(), 0, r() * tau)
    o.scale.setScalar(0.043 + 0.091 * r())
    c.setHSL(0.058 + 0.084 * r(), 0.85 + 0.15 * r(), 0.21 + 0.31 * r())
  })
  ground.receiveShadow = true
  ground.raycast = () => {}
  // A fan leaf on its way down can be placed between the gaze and open hand.
  const drift: XYZ[] = [leafMark, [0.438, 1.762, -5.61], [0.588, 0.777, -5.96]]
  const falling = instances(scene, leaf, yellow, 42 + drift.length, (o, c, i) => {
    if (i < drift.length) {
      o.position.set(...drift[i]!)
      o.rotation.set(0.32 + i * 0.28, 0.11 + i * 0.07, 0.59 + 1.32 * i)
      o.scale.setScalar(0.073 - 0.009 * i)
      c.setHSL(0.112 + 0.01 * i, 0.99, 0.532).multiplyScalar(1.37)
      return
    }
    const x = i % 2 ? 0.474 + r() * 0.86 : -0.56 - 1.36 * r()
    o.position.set(x, 0.22 + 2.37 * r(), -7.13 + 3.52 * r())
    if (Math.abs(x) < 1) o.position.z -= 1.19
    o.rotation.set(r() * tau, r() * tau, r() * tau)
    o.scale.setScalar(0.033 + 0.073 * r())
    c.setHSL(0.087 + 0.063 * r(), 0.92, 0.43 + 0.18 * r()).multiplyScalar(1.42)
  })
  falling.raycast = () => {}
}

/** Looking back along the path, a round opening frames a second, more
 * distant canopy. It is open geometry, including the inner stone reveal. */
function moonGate(scene: T.Scene, wood: T.Material) {
  const group = new T.Group()
  const r = randomSequence(860)
  const brick = matte(0x9a3926),
    slate = matte(0x43453f),
    trim = matte(0x8c8273)
  const wall = new T.Shape()
  wall.moveTo(-6.74, 0)
  wall.lineTo(6.74, 0)
  wall.lineTo(6.74, 3.38)
  wall.lineTo(-6.74, 3.38)
  wall.closePath()
  const open = new T.Path()
  open.absarc(-1.87, 1.46, 1.428, 0, tau, true)
  wall.holes.push(open)
  mesh(
    group,
    new T.ExtrudeGeometry(wall, { depth: 0.36, bevelEnabled: false, curveSegments: 32 }),
    brick,
    [0, 0, 6.82],
  )
  mesh(group, new T.TorusGeometry(1.469, 0.095, 6, 72), trim, [-1.87, 1.46, 6.8])
  for (const side of [-1, 1]) {
    const x = side < 0 ? -4.98 : 3.12
    box(group, slate, [side < 0 ? 3.43 : 7.12, 0.29, 0.42], [x, 0.14, 6.98])
    for (let i = 0; i < 4; i++) {
      const px = side * (2.76 + i * 0.92)
      const z = 3.06 + r() * 2.56
      const h = 2.7 + r() * 2.44
      limb(
        group,
        wood,
        [
          [px, 0, z],
          [px + side * 0.3, 1.4, z - 0.4],
          [px, h, z - 0.18],
          [px - side * 0.92, h + 1.07, z],
        ],
        0.13,
        0.05,
        9,
      )
      for (let k = 0; k < 4; k++)
        rod(
          group,
          wood,
          [px, h, z - 0.18],
          [px + Math.sin(k) * 1.52, h + 0.93, z + Math.cos(k)],
          0.057,
        )
    }
    for (let i = 0; i < 5; i++) {
      const z = -5.43 + i * 2.37
      const x = side * 6.43
      box(group, slate, [0.112, 0.81, 0.81], [x, 1.54, z]).rotation.x = Math.PI / 4
      box(group, trim, [0.117, 0.67, 0.67], [x, 1.54, z]).rotation.x = Math.PI / 4
      for (let k = -2; k <= 2; k++) {
        const length = 0.94 - 0.24 * Math.abs(k)
        box(group, slate, [0.14, length, 0.024], [x, 1.54, z + 0.12 * k])
        box(group, slate, [0.14, 0.024, length], [x, 1.54 + 0.12 * k, z])
      }
    }
  }
  box(group, slate, [13.73, 0.19, 0.87], [0, 3.44, 7])
  box(group, slate, [13.73, 0.15, 0.47], [0, 3.6, 7])
  finish(group)
  scene.add(group)
  const crowns = Array.from(
    { length: 98 },
    (_, i) =>
      new T.Vector3((i % 2 ? 1 : -1) * (2.02 + r() * 4.38), 2.59 + r() * 3.96, -6.3 + r() * 13.86),
  )
  for (let i = 0; i < 24; i++) crowns.push(new T.Vector3(r() * 7 - 3.5, r() * 4, 9 + r() * 3))
  canopy(
    scene,
    crowns,
    8,
    1.71,
    (c, r, h) => c.setHSL(0.065 + 0.064 * r(), 0.77 + r() * 0.2, 0.18 + 0.36 * r() + 0.108 * h),
    7708,
  )
  const litter = instances(scene, fan(), leafColour(), 1745, (o, c) => {
    const x = r() ** 0.76 * 6.34 * (r() < 0.5 ? 1 : -1)
    const z = -2.08 + r() * 8.71
    o.position.set(x, z < 0.5 && Math.abs(x) > 2.08 ? 0.039 : 0.008, z)
    o.rotation.set(-Math.PI * 0.5 + r() * 0.155, 0, r() * tau)
    o.scale.setScalar(0.052 + 0.082 * r())
    c.setHSL(0.053 + r() * 0.092, 0.87 + r() * 0.13, 0.26 + r() * 0.26)
  })
  litter.receiveShadow = true
  litter.raycast = () => {}
}

function warmth(scene: T.Scene) {
  const r = randomSequence(705)
  const line = new T.Group()
  scene.add(line)
  const bronze = matte(0x4a4034)
  const lamp = new T.MeshBasicMaterial({ color: new T.Color(2.07, 1.23, 0.48) })
  const bases: XYZ[] = []
  for (const side of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const x = side * 2.06,
        z = -11.07 - 5.81 * j
      column(line, bronze, 0.039, 0.072, 0.68, [x, 0.344, z], 8)
      column(line, bronze, 0.103, 0.061, 0.074, [x, 0.706, z], 8)
      oval(line, lamp, [0.093, 0.096, 0.093], [x, 0.798, z], 12)
      bases.push([x, 0.009, z])
    }
  finish(line)
  contacts(scene, bases, 0.65, 0.66, 0.52)
  const amber = new T.MeshBasicMaterial({ color: new T.Color(4.24, 2.36, 0.72) })
  const glints = instances(scene, new T.CircleGeometry(1, 9), amber, 319, (o, c) => {
    o.position.set(-4.1 + 7.29 * r(), 1.9 + r() * 2.5, -24 + r() * 13)
    o.scale.setScalar(0.018 + r() * 0.061)
    c.setScalar(0.58 + r())
  })
  glints.raycast = () => {}
  glow(scene, [-0.88, 1.96, -8.82], 3.77, 0xffb141).material.opacity = 0.89
}

export async function ditan(scene: T.Scene) {
  const wood = await bark(0x63514b)
  scene.fog = new T.FogExp2(0xe4ac5c, 0.028)
  light(scene, [-2.1, 1.76, -5], 0xffbc53, 3.86, 0xfde5c0, 0xf5c8a8, 1.42)
  accent(scene, [2, 2.8, 4.8], 0xfff5ed, 1.86)
  accent(scene, [-2, 1.1, 2.1], 0xc8e5ff, 0.64)
  horizon(scene, 0x91acc2, 0xffebc1, 0.48, {
    direction: [-0.29, 0.15, -1],
    tint: 0xffc780,
    radius: 0.02,
  })
  walk(scene)
  avenue(scene, wood)
  moonGate(scene, wood)
  warmth(scene)
}

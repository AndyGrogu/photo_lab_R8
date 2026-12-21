import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { randomSequence, instances, mesh, tau } from '../common'
import { finish, grain, matte } from '../field'
import { terrain } from '../terrain'

// Sandstone bedding passes continuously through the rock fins. Around
// Delicate Arch the trail hugs a ledge and the ground falls into a bowl.
export function slickrock(scene: T.Scene) {
  const rng = randomSequence(1418)
  function height(x: number, z: number) {
    const radius = Math.hypot(x, z)
    const canyon = T.MathUtils.smoothstep(radius, 29, 144)
    const bowl = Math.hypot((x + 5) / 18, (z + 16) / 14)
    const cut = 6.9 * (1 - T.MathUtils.smoothstep(bowl, 0, 1))
    const bed =
      0.29 * Math.sin(x * 0.43 + z * 0.18) +
      0.25 * Math.cos(z * 0.56 - x * 0.14) +
      0.061 * Math.cos(x * 2 - z)
    const terrace = 2.1 * Math.sin(x * 0.12 + z * 0.054) - 3.2 * Math.cos(z * 0.097)
    const far = T.MathUtils.smoothstep(radius, 112, 670)
    return (
      -0.46 +
      bed -
      cut +
      canyon * (terrace - 20) +
      far * (49 + 21 * Math.cos(x * 0.017) + 18 * Math.cos(z * 0.032))
    )
  }
  function color(c: T.Color, x: number, y: number, z: number) {
    const layer =
      0.7 +
      0.073 * Math.sin(y * 4.76 + x * 0.48 + z * 0.32) +
      0.064 * Math.sin(y * 14.3 + x * 0.91) +
      rng() * 0.087
    c.set(0xa5462d).multiplyScalar(layer)
  }
  terrain(scene, 778, grain(0xffffff, 1.7, 1.1), height, color)
  const cliffs = new T.Group()
  const rock = grain(0xc66d4c, 2.6, 1.7)
  rock.vertexColors = true
  rock.bumpMap = rock.map
  rock.bumpScale = 0.39
  function fin(x: number, z: number, w: number, h: number, d: number, yaw: number) {
    const geometry = new T.SphereGeometry(1, 35, 23)
    const p = geometry.getAttribute('position')
    const tint = new T.Color()
    const colors = []
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i),
        py = p.getY(i),
        pz = p.getZ(i)
      const y = 0.5 + h * Math.sign(py) * Math.abs(py) ** 0.59 + 0.48 * Math.sin(px * 8 + pz * 5)
      const width =
        (1 +
          0.044 * Math.cos(y * 1.96) +
          0.035 * Math.sin(4 * y) +
          0.064 * Math.sin(pz * 7 + px * 4)) *
        (1 - 0.14 * py)
      p.setXYZ(
        i,
        Math.sign(px) * Math.abs(px) ** 0.72 * w * width,
        y,
        Math.sign(pz) * Math.abs(pz) ** 0.81 * d * width,
      )
      const stratum = y + height(x, z) + 0.073 * d * pz + 0.46 * Math.sin(px * 5 + pz * 2)
      tint
        .set(0xffe6d6)
        .multiplyScalar(0.73 + 0.13 * Math.sin(stratum * 5) + 0.12 * Math.cos(stratum * 1.5))
      colors.push(tint.r, tint.g, tint.b)
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    mesh(cliffs, geometry, rock, [x, height(x, z) - 0.3, z]).rotation.y = yaw
  }
  for (let i = 0; i < 58; i++) {
    const angle = rng() * tau,
      radius = 78 + rng() * 186
    fin(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      7 + rng() * 9,
      12 + rng() * 26,
      13 + rng() * 34,
      0.42,
    )
  }
  for (const [x, z, w, h, d] of [
    [-18, 5, 5, 7, 17],
    [-14, 13, 3, 9.5, 13],
    [-11, 24, 3.68, 8, 13],
    [8, 22, 3.5, 11, 16],
    [13, 12, 3, 6, 12],
    [25, -4, 4.5, 6.8, 17],
    [35, 0, 5, 11.7, 12],
    [-25, -28, 4, 7.4, 14],
  ] as const)
    fin(x, z, w, h, d, 0.42)
  // Small natural window in the fin above the approach to Delicate Arch.
  // Its opening is cut all the way through, including an uneven inner soffit.
  const windowRock = new ParametricGeometry(
    (u, v, out) => {
      const a = u * tau,
        b = v * tau
      const x = Math.cos(a),
        y = Math.sin(a),
        f = Math.cos(b)
      const ridge =
        0.058 * Math.sin(a * 7 + Math.cos(b) * 3) + 0.044 * Math.cos(a * 11 + Math.sin(b) * 4)
      const wall = 1.16 + 0.26 * x - 0.31 * y + 0.19 * Math.cos(4 * a) + ridge
      const py = 2.24 * y + f * wall * y
      const grain = 0.08 * Math.sin(py * 7 + x * 2) + 0.065 * Math.sin(py * 2.5 - x * 3)
      out.set(
        x * (2.65 + wall * f + grain) + 0.53 * py + 0.38 * y * y,
        py + grain - 0.33 * x,
        Math.sin(b) * (wall * 1.67 + grain) + 0.21 * Math.sin(2 * a) + 0.32 * x,
      )
    },
    116,
    38,
  )
  const w = windowRock.getAttribute('position'),
    shades = []
  for (let i = 0; i < w.count; i++) {
    const h = w.getY(i) + 0.15 * w.getX(i)
    const s = 0.78 + 0.078 * Math.sin(h * 3.8) + 0.081 * Math.sin(h * 9) + 0.09 * Math.cos(h * 1.5)
    shades.push(s, s ** 1.48, s ** 2)
  }
  windowRock.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  const arch = mesh(cliffs, windowRock, rock, [-2.14, 5.41, 10.6])
  arch.rotation.y = -0.22
  fin(-2.95, 10.9, 4.1, 2.05, 2.76, -0.26)
  fin(-5.54, 9.16, 1.61, 4.6, 2.6, -0.09)
  fin(1.34, 12.37, 1.88, 5.19, 2.18, -0.31)
  finish(cliffs)
  scene.add(cliffs)
  const gravel = new T.DodecahedronGeometry(1, 0)
  instances(scene, gravel, matte(0xffffff), 970, (piece, c, i) => {
    const a = i * 2.39996,
      r = 1.08 + 47 * rng() ** 1.25
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r
    const s = 0.033 + rng() ** 3 * 0.17
    piece.position.set(x, height(x, z), z)
    piece.scale.set(s * 1.4, s * 0.67, s)
    piece.rotation.set(rng() * 0.32, rng() * tau, rng() * 0.32)
    c.set(0xa0553e).multiplyScalar(0.52 + rng() * 0.65)
  })
  scene.fog = new T.FogExp2(0x222f52, 0.006)
}

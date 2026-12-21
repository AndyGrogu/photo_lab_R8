import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { mesh, paint, randomSequence, tau } from '../common'
import { box, column, daylight, finish, grain, matte, rod, sky } from '../field'

function envelope(primary: string, accent: string) {
  const print = paint(1536, 768, (ctx) => {
    ctx.fillStyle = primary
    ctx.fillRect(0, 0, 1536, 768)
    const random = randomSequence(541)
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? accent : primary
      ctx.fillRect(i * 64, 0, 64, 768)
      ctx.fillStyle = 'rgba(14,17,38,' + random() * 0.16 + ')'
      ctx.fillRect(i * 64, 0, 64, 768)
      ctx.fillStyle = '#25111970'
      ctx.fillRect(i * 64, 0, 2, 768)
      for (let j = 0; j < 17; j++) ctx.fillRect(i * 64, j * 48, 64, 1)
      ctx.fillStyle = i % 2 ? primary : accent
      ctx.fillRect(i * 64, 344, 64, 87)
    }
    for (const y of [94, 106, 327, 436, 602, 616]) {
      ctx.fillStyle = '#fff1bd'
      ctx.fillRect(0, y, 1536, 7)
    }
  })
  const silk = new T.MeshStandardMaterial({
    map: print,
    emissiveMap: print,
    emissive: 0x433222,
    roughness: 0.82,
  })
  const hull = new ParametricGeometry(
    (u, v, p) => {
      const a = u * tau
      const r =
        (1.344 * (1 - v) + 9.37 * Math.sin(Math.PI * v ** 1.26) ** 0.52) *
        (1 - 0.026 * Math.cos(24 * a))
      p.set(r * Math.sin(a), 4 + v * 20.58, r * Math.cos(a))
    },
    216,
    57,
  )
  const basket = grain(0x8c592c, 1.4, 1)
  const wood = matte(0x3b2c21)
  const group = new T.Group()
  mesh(group, hull, silk, [0, 0, 0])
  box(group, basket, [2.57, 1.02, 1.532], [0, 0.512, 0])
  box(group, wood, [2.62, 0.112, 1.584], [0, 1.059, 0])
  column(group, wood, 1.361, 1.248, 0.629, [0, 3.69, 0], 24)
  column(group, new T.MeshBasicMaterial({ color: 0xffbb53 }), 0.41, 0.237, 0.67, [0, 3.052, 0], 12)
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      rod(group, wood, [x * 1.17, 1, z * 0.646], [x * 0.81, 3.94, z * 0.64], 0.059)
  finish(group)
  return group
}

function sand(scene: T.Scene) {
  const material = grain(0xfbba72, 69, 38)
  const geometry = new ParametricGeometry(
    (u, v, p) => {
      const x = (u - 0.5) * 811,
        z = v * 605 - 560
      const a =
        z * 0.098 +
        0.88 * Math.sin(0.043 * x + 0.17) +
        x * 0.042 +
        1.29 * Math.sin(z * 0.036 + x * 0.06)
      const ridge = 1 - Math.abs(Math.sin(a * 0.53)) ** 0.78
      const y =
        ridge * 8.92 + 2.41 * Math.sin(x * 0.073 + z * 0.042) + 4.618 * Math.sin(z * 0.052) - 6.7
      p.set(x, y, z)
    },
    285,
    278,
  )
  // x × z points down. Reverse the winding once for the lit surface.
  geometry.scale(-1, 1, 1)
  geometry.computeVertexNormals()
  mesh(scene, geometry, material, [0, 0, 0])
}

export async function balloon() {
  const scene = new T.Scene()
  const clouds = await sky(scene, 'evening', 1.72, 0.103, 0.82)
  clouds.color.multiply(new T.Color(1.23, 0.96, 0.82))
  sand(scene)
  const hero = envelope('#b52f20', '#ffe5a6')
  hero.position.set(-9.53, 8.51, -153.691)
  const blue = envelope('#085577', '#f3b043')
  blue.position.set(35, 9.07, -247.17)
  const mint = envelope('#277366', '#ebe1ce')
  mint.position.set(-68, 32, -330)
  const other = hero.clone()
  other.position.set(26, 55, -432)
  scene.add(hero, blue, mint, other)
  daylight(scene, [0, 0, -142], 98, -1.25, 0.38, 0xffcd93, 3.27)
  scene.fog = new T.FogExp2(0xf1bc8f, 0.00181)
  return { scene, subject: new T.Vector3(-9.53, 24.112, -144) }
}

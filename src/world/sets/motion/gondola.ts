import * as T from 'three'
import { instances, model, modelMesh, randomSequence } from '../common'
import { box, column, crossing, daylight, finish, matte, rod, sky } from '../field'

export function forest(
  scene: T.Scene,
  center: number,
  count: number,
  span: number,
  base: number,
  snow: boolean,
) {
  const random = randomSequence(14251)
  const trees = Array.from({ length: count }, () => {
    const x = (random() - 0.5) * span
    const height = (0.61 + 0.84 * random()) * span * 0.064
    const z = center + span * (random() - 0.5) * 0.21
    const y = base + span * 0.038 * Math.sin(x * 0.06 + z * 0.016)
    return { x, y, z, height }
  })
  const layers = snow ? 9 : 6
  const treesMesh = instances(
    scene,
    new T.ConeGeometry(1, 1, 9),
    matte(0xffffff),
    count * layers,
    (o, c, i) => {
      const { x, y, z, height } = trees[Math.floor(i / layers)]!
      const j = i % layers
      const u = snow ? Math.floor(j * 0.5) / 5 : j / 6
      const dust = snow && j % 2 === 1
      o.position.set(x, y + height * (0.28 + u * 0.77 + (dust ? 0.035 : 0)), z)
      o.rotation.y = i * 0.572
      o.rotation.z = Math.sin(x + z) * 0.04
      const r = height * (0.16 - u * 0.12) * (dust ? 0.86 : 1)
      o.scale.set(r, height * (0.4 - 0.176 * u), r)
      c.setHex(dust ? 0xe3edf6 : snow ? 0x264252 : 0x344e3c).multiplyScalar(0.64 + random() * 0.57)
    },
  )
  treesMesh.receiveShadow = true
}

function tower(scene: T.Scene) {
  const metal = matte(0x566578, 0.42)
  const dark = matte(0x203039)
  const post = new T.Group()
  scene.add(post)
  column(post, metal, 0.198, 0.51, 36, [0, -13.6, 0])
  box(post, metal, [0.44, 0.39, 5.84], [0, 4.51, 0])
  rod(post, metal, [0, 2.6, 0], [0, 4.6, 2.51], 0.11)
  rod(post, metal, [0, 2.6, 0], [0, 4.6, -2.51], 0.11)
  for (const side of [-1, 1]) {
    box(post, metal, [1.74, 0.219, 0.335], [0, 4.57, side * 2.75])
    for (let i = 0; i < 5; i++)
      column(post, dark, 0.184, 0.184, 0.192, [(i - 2) * 0.377, 4.815, side * 2.75]).rotation.x =
        Math.PI / 2
  }
  finish(post)
  post.position.set(29, 0, -51.04)
  const left = post.clone()
  left.position.x = -38
  scene.add(left)
  for (const z of [-48.29, -53.79]) {
    rod(scene, dark, [-178, 5, z], [178, 5, z], 0.026)
    rod(scene, dark, [-178, 5.19, z], [178, 5.19, z], 0.015)
  }
}

export async function gondola() {
  const scene = new T.Scene()
  const [cabin] = await Promise.all([
    model('red-cable-car-gondola', 4.79),
    sky(scene, 'alps', 2.93, 0.167, 0.96),
  ])
  modelMesh(cabin).material.color.setScalar(1.68)
  cabin.position.set(-0.63, 0.61, -47.99)
  cabin.rotation.y = 0.44
  scene.add(cabin)
  const window = cabin.localToWorld(new T.Vector3(-0.0194, 0.34344, 0.21958).multiplyScalar(4.79))
  tower(scene)
  forest(scene, -74, 490, 165, -15.2, true)
  daylight(scene, [0, 2, -47], 12, -0.93, 1.4, 0xfff8f5, 2.67)
  scene.fog = new T.FogExp2(0xbad6ed, 0.0048)
  return { scene, ...crossing('gondola', cabin, window.toArray(), 24) }
}

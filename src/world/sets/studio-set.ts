import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import {
  branch,
  instances,
  leafShape,
  mesh,
  paint,
  randomSequence,
  shadowSpot,
  tau,
} from './common'

function plaster() {
  const random = randomSequence(728)
  return paint(1024, 1024, (ctx) => {
    const spot = ctx.createRadialGradient(631, 378, 20, 518, 493, 681)
    spot.addColorStop(0, '#81acb2')
    spot.addColorStop(0.52, '#486c74')
    spot.addColorStop(1, '#112738')
    ctx.fillStyle = spot
    ctx.fillRect(0, 0, 1024, 1024)
    for (let layer = 0; layer < 6; layer++) {
      const n = 12 * 2 ** layer
      const grains = document.createElement('canvas')
      grains.width = grains.height = n
      const g = grains.getContext('2d')!
      const data = g.createImageData(n, n)
      for (let i = 0; i < data.data.length; i += 4) {
        const light = random() * 255
        data.data.set([light, light, light, 255], i)
      }
      g.putImageData(data, 0, 0)
      ctx.globalCompositeOperation = 'soft-light'
      ctx.globalAlpha = 0.16 / (1 + 0.41 * layer)
      ctx.drawImage(grains, 0, 0, 1024, 1024)
    }
  })
}

/** A seamless sweep and a separate painted circular flat. The low background
 * wash remains independent of the key, so the subject can go into silhouette. */
function cove(scene: T.Scene) {
  const sweep = new ParametricGeometry(
    (u, v, p) => {
      const run = v * 13
      const a = T.MathUtils.clamp((run - 7) / 0.8, 0, Math.PI / 2)
      p.set(
        (u - 0.5) * 10,
        0.8 * (1 - Math.cos(a)) + Math.max(0, run - 7 - (0.8 * Math.PI) / 2),
        2.6 - Math.min(7, run) - 0.8 * Math.sin(a),
      )
    },
    1,
    96,
  )
  const paintwork = new T.MeshStandardMaterial({
    color: 0x765545,
    emissive: 0x34221d,
    roughness: 0.84,
  })
  mesh(scene, sweep, paintwork, [0, 0, 0])
  const mural = plaster()
  const disk = new T.MeshStandardMaterial({
    map: mural,
    emissiveMap: mural,
    emissive: 0xbdbdbd,
    roughness: 0.91,
  })
  const circle = mesh(
    scene,
    new T.CylinderGeometry(1.28, 1.28, 0.06, 160),
    disk,
    [-0.31, 1.254, -5.124],
  )
  circle.rotation.x = Math.PI / 2
  const edge = new T.MeshStandardMaterial({ color: 0xe4c17e, emissive: 0x916438, roughness: 0.38 })
  mesh(scene, new T.TorusGeometry(1.284, 0.009, 8, 144), edge, [-0.31, 1.254, -5.1])

  const timber = new T.MeshStandardMaterial({
    color: 0xb0714c,
    emissive: 0x4c2b1d,
    roughness: 0.58,
  })
  const partition = new T.Group()
  partition.position.set(0.998, 0, -4.17)
  partition.rotation.y = -0.31
  scene.add(partition)
  mesh(partition, new T.BoxGeometry(0.76, 2.72, 0.072), paintwork, [0.21, 1.36, -0.035])
  instances(partition, new T.CylinderGeometry(0.026, 0.026, 2.72, 12), timber, 14, (o, c, i) => {
    o.position.set(-0.145 + i * 0.054, 1.36, 0)
    c.setScalar(1 - 0.18 * (i % 3))
  })
  mesh(partition, new T.BoxGeometry(0.019, 2.72, 0.023), edge, [-0.192, 1.36, 0.016])
  // The room continues outside the portrait crop and behind the camera.
  const grey = new T.MeshStandardMaterial({ color: 0x333842, emissive: 0x101015 })
  for (const side of [-1, 1]) {
    mesh(scene, new T.BoxGeometry(0.1, 5.8, 9), grey, [side * 4.92, 2.8, -0.91])
  }
  mesh(scene, new T.BoxGeometry(10, 5.8, 0.12), grey, [0, 2.8, 2.59])
  mesh(scene, new T.BoxGeometry(10, 0.1, 8), grey, [0, 5.17, -1.31])
  shadowSpot(scene, [0.038, 0.003, -2.55], 1.19, 0.71, 0.66)
}

function stillLife(scene: T.Scene) {
  const random = randomSequence(3203)
  const x = -0.807,
    z = -3.96
  const plinth = new T.MeshStandardMaterial({
    color: 0xabc5c4,
    emissive: 0x283736,
    roughness: 0.68,
  })
  mesh(scene, new T.CylinderGeometry(0.193, 0.193, 0.82, 48), plinth, [x, 0.41, z])
  const glaze = paint(512, 256, (ctx) => {
    const wash = ctx.createLinearGradient(0, 0, 512, 0)
    wash.addColorStop(0, '#d19e82')
    wash.addColorStop(0.12, '#975130')
    wash.addColorStop(0.5, '#743521')
    wash.addColorStop(0.8, '#c27853')
    wash.addColorStop(0.94, '#ffddad')
    wash.addColorStop(1, '#d19e82')
    ctx.fillStyle = wash
    ctx.fillRect(0, 0, 512, 256)
    const grains = randomSequence(474)
    ctx.fillStyle = '#56190c5d'
    for (let i = 0; i < 2200; i++) ctx.fillRect(grains() * 512, grains() * 256, 1.3, 0.9)
    ctx.fillStyle = '#ffd18e'
    for (const y of [56, 61, 168]) ctx.fillRect(0, y, 512, 2)
  })
  const clay = new T.MeshStandardMaterial({
    map: glaze,
    emissiveMap: glaze,
    emissive: 0x909090,
    roughness: 0.76,
  })
  const profile = [
    [0, 0],
    [0.067, 0],
    [0.085, 0.009],
    [0.124, 0.075],
    [0.139, 0.142],
    [0.137, 0.177],
    [0.12, 0.209],
    [0.043, 0.269],
    [0.036, 0.326],
    [0.033, 0.331],
    [0.028, 0.324],
    [0.026, 0.232],
  ]
  const vase = new T.LatheGeometry(
    profile.map(([r, h]) => new T.Vector2(r, h)),
    56,
  )
  mesh(scene, vase, clay, [x, 0.82, z])
  const twigs: T.CatmullRomCurve3[] = []
  const willow = new T.MeshStandardMaterial({ color: 0xaf8653, emissive: 0x5f4c2d })
  for (let i = 0; i < 8; i++) {
    const tip = new T.Vector3(
      x + (random() - 0.47) * 0.51,
      1.33 + random() * 0.43,
      z + (random() - 0.5) * 0.32,
    )
    twigs.push(
      branch(
        scene,
        [[x, 0.98, z], [x + 0.008 * (i - 4), 1.16, z], tip.toArray()],
        0.0024,
        willow,
        9,
      ),
    )
  }
  instances(
    scene,
    leafShape(),
    new T.MeshStandardMaterial({ color: 0xe7deae, emissive: 0x595131, side: T.DoubleSide }),
    144,
    (o, c, i) => {
      twigs[Math.floor(i / 18)]!.getPoint(0.56 + 0.024 * (i % 18), o.position)
      o.rotation.set(
        random() * 1.68 - 0.84,
        i * tau * 0.38,
        (i % 2 ? 1 : -1) * (0.47 + random() * 0.54),
      )
      o.scale.set(0.014 + random() * 0.029, 0.04 + random() * 0.071, 0.029)
      c.setScalar(0.58 + 0.49 * random())
    },
  )
}

function pendants(scene: T.Scene) {
  const hardware = new T.MeshStandardMaterial({ color: 0x9d6f46, emissive: 0x4b2918 })
  const opal = new T.MeshBasicMaterial({ color: new T.Color(1.46, 0.86, 0.42) })
  const haze = paint(128, 128, (ctx) => {
    const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    glow.addColorStop(0, '#ffce8473')
    glow.addColorStop(0.31, '#ff9e4d26')
    glow.addColorStop(1, '#ff8a3700')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 128, 128)
  })
  const halo = new T.SpriteMaterial({ map: haze, depthWrite: false, blending: T.AdditiveBlending })
  for (const [x, y, z, r] of [
    [-0.86, 1.955, -4.34, 0.063],
    [-0.665, 2.07, -4.41, 0.037],
  ] as const) {
    mesh(scene, new T.CylinderGeometry(0.0026, 0.0026, 5 - y, 6), hardware, [x, (5 + y) / 2, z])
    mesh(scene, new T.CylinderGeometry(0.019, 0.019, 0.044, 16), hardware, [x, y + r + 0.016, z])
    mesh(scene, new T.SphereGeometry(r, 32, 16), opal, [x, y, z])
    const flare = new T.Sprite(halo)
    flare.position.set(x, y, z + r)
    flare.scale.setScalar(r * 7.2)
    flare.raycast = () => {}
    scene.add(flare)
  }
}

export function studioSet(scene: T.Scene) {
  scene.background = new T.Color(0x121524)
  cove(scene)
  stillLife(scene)
  pendants(scene)
}

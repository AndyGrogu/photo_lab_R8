import * as T from 'three'
import { branch, instances, mesh, paint, randomSequence, tau } from '../common'
import { box, column, daylight, finish, grain, matte, oval, sky } from '../field'
import { reflectingWater } from '../water'
import { contacts, masonry, shade } from '../surfaces'

/** An opening under the intrados is real geometry, including on the reverse face. */
export function arch(radius: number, thickness: number, depth: number) {
  const outline = new T.Shape()
  const w = radius + thickness
  outline.moveTo(-w, 0)
  outline.lineTo(-radius, 0)
  outline.absarc(0, 0, radius, Math.PI, 0, true)
  outline.lineTo(w, 0)
  outline.lineTo(w, w)
  outline.lineTo(-w, w)
  outline.closePath()
  return new T.ExtrudeGeometry(outline, {
    depth,
    bevelEnabled: false,
    curveSegments: 36,
  }).translate(0, 0, -depth * 0.5)
}

function mosaic() {
  const map = paint(256, 256, (ctx) => {
    ctx.fillStyle = '#0b5163'
    ctx.fillRect(0, 0, 256, 256)
    ctx.lineWidth = 4
    ctx.strokeStyle = '#f6d899'
    for (const x of [0, 128, 256])
      for (const y of [0, 128, 256]) {
        ctx.beginPath()
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8,
            r = i % 2 ? 44 : 83
          ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a))
        }
        ctx.closePath()
        ctx.fillStyle = x === 128 && y === 128 ? '#b86131' : '#1aa59a'
        ctx.fill()
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(x, y, 16, 0, tau)
        ctx.fillStyle = '#f7dea5'
        ctx.fill()
      }
  })
  map.anisotropy = 8
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({ map, roughness: 0.31, bumpMap: map, bumpScale: 0.002 })
}

function gallery(scene: T.Scene) {
  const group = new T.Group()
  scene.add(group)
  const plaster = grain(0xffdfae, 3, 2.7),
    sandstone = grain(0xe0a463, 1, 1)
  const paint = matte(0x965434)
  const teal = matte(0x134646)
  const tile = mosaic()
  const flagstone = masonry(0xffdfa8, 1.37, 5.7, 7)
  const lattice = grain(0x985b36, 1, 3)
  const brass = matte(0xe1b976, 0.34)
  const cap = new T.Group()
  const spots: T.Vector3[] = []
  for (const side of [-1, 1]) {
    box(group, flagstone, [5.36, 0.529, 29], [side * 4.43, -0.161, -8])
    box(group, paint, [0.18, 0.37, 19], [side * 1.78, 0.038, -8.32])
    box(group, sandstone, [0.263, 0.06, 19], [side * 1.78, 0.245, -8.32])
    box(group, plaster, [3.9, 0.235, 27], [side * 4.634, 4.55, -8])
    box(group, teal, [4.84, 0.28, 27], [side * 4.75, 4.83, -8])
    box(group, sandstone, [0.32, 0.171, 27], [side * 2.529, 4.54, -8])
    box(group, plaster, [0.32, 4.71, 27], [side * 6.51, 2.28, -8])
    box(group, teal, [0.42, 0.54, 27], [side * 6.4, 0.34, -8])
    box(group, paint, [0.52, 0.097, 27], [side * 6.36, 0.63, -8])
    box(group, lattice, [0.238, 0.134, 26.34], [side * 2.459, 4.076, -8.215])
    box(group, brass, [0.328, 0.043, 26.343], [side * 2.482, 4.017, -8.215])
    for (let i = -1; i <= 7; i++) {
      const z = 1 - i * 3.2
      spots.push(new T.Vector3(side * 2.57, 0, z))
      if (i === 7) continue
      box(group, teal, [0.029, 2.78, 2.08], [side * 6.33, 2.104, z - 1.15])
      for (let y = 0; y < 9; y++)
        box(group, lattice, [0.103, 0.046, 2.113], [side * 6.239, 0.89 + y * 0.309, z - 1.15])
      for (const y of [0.747, 3.47])
        box(group, lattice, [0.15, 0.116, 2.229], [side * 6.218, y, z - 1.15])
      box(group, lattice, [3.71, 0.186, 0.237], [side * 4.513, 4.361, z])
      for (let k = 0; k < 8; k++) {
        box(group, sandstone, [0.041, 2.85, 0.032], [side * 6.299, 2.104, z - 0.147 - k * 0.282])
        mesh(group, new T.PlaneGeometry(0.405, 0.304), tile, [
          side * 2.388,
          4.239,
          z - k * 0.4,
        ]).rotation.y = (-side * Math.PI) / 2
      }
    }
  }
  box(group, flagstone, [19, 0.37, 8], [0, -0.046, -21.13])
  box(group, flagstone, [19, 0.37, 6], [0, -0.046, 2.24])
  contacts(
    scene,
    spots.map((p) => [p.x, p.z < -17.13 || p.z > -0.76 ? 0.141 : 0.106, p.z]),
    1.71,
    1.71,
    0.71,
  )
  const arches = arch(1.389, 0.211, 0.346)
  shade(arches, (_, y) => 0.54 + 0.45 * T.MathUtils.smoothstep(y, 0.04, 1.42))
  const vault = plaster.clone()
  vault.vertexColors = true
  const sideArch = instances(scene, arches, vault, 16, (o, c, i) => {
    o.rotation.y = Math.PI / 2
    o.position.set(i < 8 ? -2.57 : 2.57, 2.651, 2.6 - 3.2 * (i % 8))
    c.setScalar(0.944 + 0.053 * Math.sin(i))
  })
  sideArch.receiveShadow = sideArch.castShadow = true
  for (let i = -1; i <= 1; i++) {
    mesh(scene, arch(2.35, 0.22, 0.41), plaster, [5.14 * i, 2.652, -18.2])
    if (i) spots.push(new T.Vector3(7.71 * i, 0, -18.2))
  }
  box(group, sandstone, [17.3, 0.237, 0.69], [0, 5.25, -18.2])
  box(group, teal, [17.61, 0.221, 0.87], [0, 5.491, -18.2])
  column(cap, plaster, 0.135, 0.178, 1.978, [0, 1.419, 0], 32)
  for (const y of [0.272, 2.571]) box(cap, sandstone, [0.476, 0.31, 0.476], [0, y, 0])
  for (const y of [0.164, 0.398, 2.688]) box(cap, paint, [0.53, 0.051, 0.53], [0, y, 0])
  for (const y of [0.498, 2.37])
    mesh(cap, new T.TorusGeometry(0.191, 0.028, 8, 28), brass, [0, y, 0]).rotation.x = Math.PI / 2
  for (const y of [0.445, 0.542, 2.323, 2.4]) column(cap, paint, 0.201, 0.201, 0.053, [0, y, 0])
  for (const y of [0.59, 2.275]) column(cap, tile, 0.19, 0.19, 0.061, [0, y, 0], 32)
  box(cap, tile, [0.488, 0.234, 0.488], [0, 2.552, 0])
  column(cap, sandstone, 0.247, 0.142, 0.15, [0, 2.473, 0])
  finish(cap)
  for (const node of cap.children as T.Mesh<T.BufferGeometry, T.Material>[]) {
    const row = instances(scene, node.geometry, node.material, spots.length, (o, c, i) => {
      o.position.copy(spots[i]!)
      c.setScalar(0.994)
    })
    row.castShadow = row.receiveShadow = true
  }
  finish(group)
}

export async function arcade() {
  const scene = new T.Scene()
  await sky(scene, 'alps', 2.89, 0.04, 1.02)
  const water = reflectingWater(scene, 'calm')
  gallery(scene)
  const fountain = new T.Group()
  fountain.position.z = -10.107
  scene.add(fountain)
  const bronze = grain(0x874428, 1.8, 0.7)
  bronze.roughness = 0.36
  const gold = matte(0xefba57, 0.33)
  const tile = mosaic()
  const stone = grain(0xede8cb, 2.3, 1)
  column(fountain, stone, 1.343, 1.463, 0.24, [0, 0.084, 0], 12)
  tile.map!.repeat.set(15, 1)
  column(fountain, tile, 1.191, 1.236, 0.34, [0, 0.315, 0], 24)
  column(fountain, stone, 1.275, 1.213, 0.112, [0, 0.531, 0], 12)
  column(fountain, matte(0x3c9590), 1.126, 1.186, 0.06, [0, 0.579, 0], 36)
  for (const r of [0.94, 1.074, 1.21])
    mesh(fountain, new T.TorusGeometry(r, 0.026, 6, 48), bronze, [0, 0.601, 0]).rotation.x =
      Math.PI / 2
  column(fountain, bronze, 0.128, 0.271, 0.691, [0, 0.952, 0], 24)
  for (const [r, y] of [
    [0.284, 0.69],
    [0.203, 0.79],
    [0.142, 1.04],
    [0.478, 1.205],
    [0.123, 1.304],
  ] as const) {
    mesh(fountain, new T.TorusGeometry(r, 0.036, 10, 56), gold, [0, y, 0]).rotation.x = Math.PI / 2
  }
  column(fountain, bronze, 0.488, 0.146, 0.184, [0, 1.117, 0], 48)
  oval(fountain, gold, [0.107, 0.165, 0.107], [0, 1.436, 0], 36)
  const stream = matte(0xbbe3ec, 0.18)
  for (let i = 0; i < 12; i++) {
    const angle = (tau * i) / 12
    const s = Math.sin(angle),
      c = Math.cos(angle)
    branch(
      fountain,
      [
        [0.467 * s, 1.21, 0.467 * c],
        [0.652 * s, 1.169, 0.652 * c],
        [0.883 * s, 0.605, 0.883 * c],
      ],
      0.009,
      stream,
      15,
    )
  }
  finish(fountain)
  const random = randomSequence(117)
  const mist = instances(
    fountain,
    new T.SphereGeometry(1, 5, 3),
    new T.MeshBasicMaterial({ color: 0xe4f6ed }),
    264,
    (o, c, i) => {
      const a = (tau * (i % 12)) / 12 + 0.155 * (random() - 0.5),
        r = 0.881 + 0.105 * (random() - 0.5)
      o.position.set(Math.sin(a) * r, 0.611 + 0.065 * random() ** 2, Math.cos(a) * r)
      o.scale.set(0.009, 0.017, 0.009).multiplyScalar(0.46 + random())
      c.setScalar(0.5 + random())
    },
  )
  mist.raycast = () => {}
  daylight(scene, [0, 2, -9], 15, -1.15, 1.54, 0xffe0ac, 3.51, 0.97)
  const bounce = new T.DirectionalLight(0xfff3df, 0.71)
  bounce.position.set(1, 2, 3)
  scene.add(bounce)
  return { scene, subject: new T.Vector3(0, 1.436, -10), dispose: water.dispose }
}

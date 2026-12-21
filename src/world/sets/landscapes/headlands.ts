import * as T from 'three'
import { instances, mesh, randomSequence, tau, type XYZ } from '../common'
import { box, finish, grain, matte, rod } from '../field'
import { terrain, rail } from '../terrain'
import { gust } from '../air'

/** Coastal bluff and retired concrete gun positions above the strait. */
export function headlands(scene: T.Scene) {
  const rng = randomSequence(817)
  const deck = 20.34
  const edge = (x: number) =>
    -5.4 -
    8 * Math.sin(0.029 * x) -
    6 * Math.sin(0.16 * x) * T.MathUtils.smoothstep(Math.abs(x), 7, 37)
  function height(x: number, z: number) {
    const distance = Math.hypot(x, z)
    const horizon = T.MathUtils.smoothstep(distance, 95, 325)
    const point = z - edge(x)
    const cut = T.MathUtils.smoothstep(point, -26, 0.5)
    const wave =
      4.51 * Math.sin(x * 0.052 + z * 0.044) +
      2.8 * Math.cos(x * 0.12 - z * 0.019) +
      1.94 * Math.sin((x + z) * 0.175)
    const wild = T.MathUtils.smoothstep(distance, 10, 50)
    const hills =
      T.MathUtils.smoothstep(z, 12, 226) * (54 + 19 * Math.sin(0.037 * x) + 13 * Math.cos(z * 0.09))
    const bluff = deck + wave * wild + hills + wild * 11.6
    const sea = -17 + 2 * Math.cos(x * 0.045)
    const coast = bluff - horizon * 39 * Math.sin(x * 0.016 + z * 0.004)
    const back = T.MathUtils.smoothstep(-z, 815, 946)
    return T.MathUtils.lerp(
      T.MathUtils.lerp(sea, coast, cut),
      48 + 25 * Math.cos(x * 0.015) + wave,
      back,
    )
  }
  const path = (x: number, z: number) =>
    Math.min(Math.abs(z - 5 + 0.16 * x), Math.abs(x + 2 + z * 0.35))
  terrain(scene, 1004, grain(0xffffff, 1.34, 1.34), height, (c, x, y, z) => {
    const d = Math.hypot(x, z)
    const green = (Math.sin(x * 0.54 + z * 0.17) + Math.sin(x * 0.07 - z * 0.15)) * 0.15 + 0.38
    if (y < 16) c.set(0x70544d)
    else if (d < 6 || (path(x, z) < 1.6 && d < 58)) c.set(0xc19870)
    else c.set(0x67633a).lerp(new T.Color(0xc19954), green)
    c.multiplyScalar(0.75 + rng() * 0.42)
  })
  const fort = new T.Group()
  const cement = grain(0xada090, 4.1, 1.8)
  const coping = grain(0xcfc0aa, 4, 2)
  const stains = grain(0x726a5c, 2, 2)
  const dark = matte(0x352e35)
  const steel = matte(0x413c38)
  rail(
    fort,
    [
      [-8, deck, 2],
      [-5, deck, -1.67],
      [5, deck, -1.67],
      [10, deck, 0.4],
    ],
    steel,
    0.83,
    2.18,
    0.034,
  )
  const pits = [
    [-14, 12],
    [16.6, 15],
    [33, 33],
  ] as const
  for (const [x, z] of pits) {
    const pit = new T.Group()
    const y = height(x, z)
    pit.position.set(x, y, z)
    for (let i = 0; i < 24; i++) {
      const a = (tau * i) / 24
      if (i === 12 || i === 13 || i === 14 || i === 11) continue
      const step = 0.82 * Math.max(0, -Math.cos(a * 2) + 0.3)
      box(
        pit,
        cement,
        [2.32, 6, 0.86],
        [8.45 * Math.sin(a), -1.39 - step, 8.45 * Math.cos(a)],
      ).rotation.y = a
      box(
        pit,
        coping,
        [2.43, 0.21, 1.04],
        [8.45 * Math.sin(a), 1.66 - step, 8.45 * Math.cos(a)],
      ).rotation.y = a
      box(
        pit,
        stains,
        [0.19, 4.33, 0.24],
        [8.91 * Math.sin(a), -0.71 - step, 8.91 * Math.cos(a)],
      ).rotation.y = a
    }
    const pad = mesh(pit, new T.CylinderGeometry(8.15, 8.53, 3.5, 40), cement, [0, -1.42, 0])
    pad.receiveShadow = true
    mesh(pit, new T.CylinderGeometry(1.57, 1.86, 0.82, 32), cement, [0, 0.73, 0])
    mesh(pit, new T.CylinderGeometry(0.79, 0.91, 0.24, 24), steel, [0, 1.18, 0])
    finish(pit)
    scene.add(pit)
  }
  // A recessed service corridor below the gun platform. The openings
  // have jambs, lintels and bars, with a separate shadow wall behind.
  box(fort, cement, [10.19, 8.8, 5.3], [1, deck - 0.75, 17.45])
  box(fort, coping, [10.74, 0.43, 7.66], [1, deck + 3.81, 16.36])
  box(fort, stains, [10.32, 0.18, 7.38], [1, deck + 3.52, 16.45])
  box(fort, cement, [10.15, 1.16, 2.37], [1, deck + 2.89, 13.9])
  box(fort, stains, [11.28, 0.88, 5.1], [1, deck - 0.13, 12.93])
  box(fort, cement, [11.6, 0.36, 0.44], [1, deck - 0.02, 10.18])
  for (const x of [-3.56, -0.52, 2.52, 5.56]) {
    box(fort, cement, [1.21, 7, 2.34], [x, deck - 0.96, 13.95])
    box(fort, stains, [1.44, 0.66, 2.4], [x, deck + 0.29, 13.81])
  }
  for (const x of [-2.04, 1, 4.04]) {
    box(fort, dark, [2.26, 2.48, 0.13], [x, deck + 1.3, 14.79])
    box(fort, coping, [2.57, 0.22, 0.58], [x, deck + 2.48, 12.56])
    box(fort, stains, [0.75, 0.35, 0.12], [x, deck + 2.93, 12.69])
    box(fort, dark, [0.62, 0.24, 0.12], [x, deck + 2.93, 12.61])
    for (let i = -4; i <= 4; i++)
      rod(
        fort,
        steel,
        [x + 0.179 * i, deck + 0.14, 13.27],
        [x + 0.179 * i, deck + 2.36, 13.27],
        0.028,
        6,
      )
    for (const y of [0.33, 1.15, 2.17]) box(fort, steel, [1.86, 0.068, 0.056], [x, deck + y, 13.27])
  }
  rail(
    fort,
    [
      [-3.8, deck + 4, 13.38],
      [5.8, deck + 4, 13.38],
      [5.8, deck + 4, 18],
    ],
    steel,
    0.9,
    1.9,
    0.035,
  )
  for (const x of [5.71, 8.03])
    rail(
      fort,
      [
        [x, deck, 6.2],
        [x, deck + 4, 13.17],
      ],
      steel,
      0.91,
      1.32,
      0.038,
    )
  for (let i = 0; i < 19; i++) {
    box(fort, cement, [2.49, 4.58, 0.39], [6.87, deck - 2.08 + i * 0.213, 6.34 + i * 0.37])
    box(fort, coping, [2.51, 0.077, 0.41], [6.87, deck + 0.218 + i * 0.213, 6.32 + i * 0.37])
  }
  const footing = new T.Group()
  footing.position.set(118.1, 0, 4.5)
  footing.rotation.y = -1.166
  box(footing, cement, [12, 35, 20], [1, 15.4, 0])
  box(footing, dark, [51, 0.64, 16], [23, 33.61, 0])
  for (const side of [-1, 1]) {
    rod(footing, steel, [1, 34, side * 8], [48, 34, side * 8], 0.23)
  }
  finish(footing)
  finish(fort)
  scene.add(footing, fort)
  // Tufts grow on the scrub slopes, clear of the access lanes and ruins.
  const points: XYZ[] = []
  for (let i = 0; i < 8310; i++) {
    const angle = tau * rng(),
      r = 4.6 + 54 * rng() ** 1.7
    const x = Math.sin(angle) * r,
      z = Math.cos(angle) * r
    if (
      (z > 5 && z < 21 && x > -4.72 && x < 8.63) ||
      z < edge(x) - 4 ||
      path(x, z) < 1.73 ||
      pits.some(([a, b]) => Math.hypot(a - x, b - z) < 9)
    )
      continue
    points.push([x, height(x, z), z])
  }
  const stem = new T.ConeGeometry(0.059, 1, 4)
  stem.translate(0, 0.5, 0)
  const grass = matte(0xffffff)
  const wind = { value: 0 }
  grass.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   float lean=wind*(.7+.29*sin(instanceMatrix[3].x*1.4+instanceMatrix[3].z*.72));
   transformed.x+=lean*position.y*position.y;
   `,
      )
  }
  instances(scene, stem, grass, points.length * 4, (obj, c, i) => {
    obj.position.set(...points[Math.floor(i / 4)]!)
    obj.position.y -= 0.064
    obj.rotation.z = rng() * 1.52 - 0.76
    obj.scale.setScalar(0.25 + rng() * 0.49)
    c.set(i % 4 ? 0xb1924c : 0xe0b65d).multiplyScalar(0.69 + rng() * 0.61)
  })
  return (t: number) => {
    wind.value = gust(t) * (0.38 + 0.12 * Math.sin(4 * t))
  }
}

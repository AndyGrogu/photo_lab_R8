import * as T from 'three'
import { sail } from './sail'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// A small day sailer. Define the hull by waterline stations, and cut each
// panel of the two sails on the same cambered surface as its stitching.
export function sailboat() {
  const boat = new T.Group()
  const materials = new Map<string, T.MeshStandardMaterial>()
  const pieces = new Map<T.MeshStandardMaterial, T.BufferGeometry[]>()
  function add(g: T.BufferGeometry, colour: string, x = 0, y = 0, z = 0) {
    let m = materials.get(colour)
    if (!m) {
      m = new T.MeshStandardMaterial({ color: colour, roughness: 0.64, side: T.DoubleSide })
      materials.set(colour, m)
      pieces.set(m, [])
    }
    const geometry = g.index ? g.toNonIndexed() : g
    geometry.deleteAttribute('uv')
    geometry.translate(x, y, z)
    pieces.get(m)!.push(geometry)
  }
  function rope(points: T.Vector3[], r: number, c: string) {
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points), Math.max(3, points.length * 2), r, 6), c)
  }
  const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
  const line = (a: T.Vector3, b: T.Vector3, r: number, c: string) =>
    rope([a, a.clone().lerp(b, 0.5), b], r, c)
  function panel(point: (u: number, t: number) => T.Vector3, w: number, h: number, colour: string) {
    const positions: number[] = [],
      triangles: number[] = []
    for (let j = 0; j <= h; j++) {
      for (let i = 0; i <= w; i++) {
        positions.push(...point(i / w, j / h).toArray())
        if (i === w || j === h) continue
        const a = j * (w + 1) + i,
          b = a + w + 1
        triangles.push(a, a + 1, b, b, a + 1, b + 1)
      }
    }
    const g = new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute(positions, 3),
    )
    g.setIndex(triangles)
    g.computeVertexNormals()
    add(g, colour)
  }

  const wood = '#91542b',
    teak = '#bc7e47',
    navy = '#0b3341',
    ivory = '#fff2d8',
    dark = '#272324'
  const curve = (u: number) => 0.78 * Math.pow(1 - u, 0.82) * (0.66 + 2.8 * u)
  const gunwale = (u: number) => 0.55 + 0.24 * (u - 0.4) ** 2 + 0.18 * u ** 5
  const x = (u: number) => (2 * u - 1) * sail.halfLength
  const stations = Array.from({ length: 41 }, (_, i) => i / 40)
  panel((u, t) => v(x(u), gunwale(u), curve(u) * (2 * t - 1)), 40, 1, teak)
  for (const s of [-1, 1]) {
    const hull = (u: number, t: number) =>
      v(
        x(u) + (0.55 - u) * 0.88 * (1 - t),
        -0.31 + t * (gunwale(u) + 0.31),
        s * curve(u) * (0.36 + 0.64 * Math.sin(t * 1.43)),
      )
    panel((u, t) => hull(u, t * 0.79), 40, 10, navy)
    panel((u, t) => hull(u, 0.79 + t * 0.21), 40, 3, ivory)
    rope(
      stations.map((u) => hull(u, 0.48)),
      0.015,
      ivory,
    )
    rope(
      stations.map((u) => hull(u, 0.8)),
      0.018,
      wood,
    )
    rope(
      stations.map((u) => hull(u, 1)),
      0.034,
      wood,
    )
    const posts = [0.02, 0.16, 0.32, 0.49, 0.66, 0.8, 0.93, 0.99].map((u) => hull(u, 1))
    for (const p of posts) line(p, p.clone().add(v(0, 0.27, 0)), 0.009, ivory)
    rope(
      posts.map((p) => p.add(v(0, 0.27, 0))),
      0.008,
      ivory,
    )
    for (let i = -1; i <= 1; i++) {
      const p = i * 0.46 - 0.18
      add(
        new T.CylinderGeometry(0.085, 0.085, 0.017, 20).rotateX(Math.PI / 2),
        navy,
        p,
        0.746,
        s * 0.562,
      )
      add(new T.TorusGeometry(0.085, 0.008, 8, 20), wood, p, 0.746, s * 0.572)
    }
    for (const k of [0.32, 0.73]) {
      const p = hull(k, 1)
      p.z += s * 0.07
      line(v(p.x, p.y + 0.26, p.z), v(p.x, p.y - 0.14, p.z), 0.008, ivory)
      add(new T.CapsuleGeometry(0.05, 0.17, 5, 10), '#e7e5d2', p.x, p.y - 0.22, p.z)
    }
  }
  panel(
    (u, t) =>
      v(
        -sail.halfLength + 0.484 * (1 - t),
        -0.31 + t * (gunwale(0) + 0.31),
        curve(0) * (0.36 + 0.64 * Math.sin(t * 1.43)) * (2 * u - 1),
      ),
    1,
    10,
    navy,
  )
  for (let i = -6; i <= 6; i++) {
    const z = i * 0.108
    const planks = stations
      .filter((u) => Math.abs(z) < curve(u))
      .map((u) => v(x(u), gunwale(u) + 0.003, z))
    if (planks.length > 2) rope(planks, 0.003, wood)
  }
  add(new T.BoxGeometry(1.95, 0.32, 1.12), ivory, -0.2, 0.709, 0)
  add(new T.BoxGeometry(2.05, 0.06, 1.17), wood, -0.2, 0.89, 0)
  add(new T.BoxGeometry(0.41, 0.055, 0.7), teak, -0.52, 0.94, 0)
  add(new T.BoxGeometry(0.98, 0.14, 0.86), ivory, -2.49, 0.634, 0)
  add(new T.TorusGeometry(0.176, 0.038, 12, 32), '#de4c24', -2.44, 0.79, 0.65)
  const { mastX, top } = sail
  add(new T.CylinderGeometry(0.024, 0.04, top - 0.52, 12), wood, mastX, (top + 0.52) / 2, 0)
  line(v(mastX, 1.12, 0), v(-2.81, 1.3, 0), 0.031, wood)
  line(v(mastX, top, 0), v(3.23, 0.79, 0), 0.009, ivory)
  line(v(mastX, top, 0), v(-3.18, 0.68, 0), 0.008, dark)
  line(v(mastX, 3.5, -0.66), v(mastX, 3.5, 0.66), 0.019, wood)
  for (const side of [-1, 1])
    rope(
      [v(mastX, top, 0), v(mastX, 3.5, 0.65 * side), v(mastX - 0.33, 0.6, 0.81 * side)],
      0.008,
      ivory,
    )
  for (const main of [true, false]) {
    const cut = (u: number, t: number) => {
      const f = (1 - t) * u
      const px = main ? mastX - 0.055 - 2.9 * f : mastX + 0.09 + (2.78 * u + 0.18) * (1 - t)
      const py = main ? 1.19 + t * 4.48 + f * 0.184 : 1.14 + t * 4.16 - f * 0.285
      const billow = Math.sin(u * Math.PI) * (1 - t) * (0.37 + 0.025 * Math.sin(55 * t))
      return v(px, py, billow + (main ? 0.012 : -0.053))
    }
    for (let i = 0; i < 10; i++) {
      const red = [
        '#cb311b',
        '#d9371c',
        '#dc391c',
        '#e74821',
        '#e84824',
        '#e94e21',
        '#f06028',
        '#ff6e2f',
        '#ff8a41',
        '#f47736',
      ]
      const color = main ? red[i]! : i === 2 ? '#ec612f' : i === 3 ? '#e09759' : '#ffebc4'
      panel((u, t) => cut(u, (i + 0.999 * t) / 10), 18, 4, color)
      rope(
        Array.from({ length: 17 }, (_, j) => cut(j / 16, i / 10)),
        0.006,
        main ? '#ac3017' : '#dfbc8d',
      )
    }
    for (const s of [0, 1]) rope([cut(s, 0), cut(s, 0.5), cut(s, 1)], 0.012, ivory)
    for (const t of [0.16, 0.39, 0.68])
      rope([cut(0.96, t), cut(0.72, t), cut(0.49, t)], 0.009, main ? '#f7844e' : '#f4d6a5')
  }
  panel(
    (u, t) =>
      v(
        mastX - u * 0.67,
        top - 0.24 * (1 - u) * t + sail.flagRise * Math.sin(u * 7),
        0.055 * Math.sin(u * 6),
      ),
    14,
    1,
    '#da3119',
  )
  for (const [m, geometries] of pieces) {
    const mesh = new T.Mesh(mergeGeometries(geometries), m)
    mesh.castShadow = mesh.receiveShadow = true
    boat.add(mesh)
    geometries.forEach((g) => g.dispose())
  }
  boat.rotation.y = sail.yaw
  return boat
}

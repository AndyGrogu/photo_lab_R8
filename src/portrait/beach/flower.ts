import { Color, DoubleSide, Float32BufferAttribute, Group, MeshStandardMaterial } from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { mesh, tau } from '../../world/sets/common'

// The five cupped petals overlap in a spiral, with colour concentrated
// at the throat of the flower. Coordinates are in the sitter's bind mm.
export function plumeria(group: Group) {
  const flower = new Group()
  flower.position.set(-77, 1579, 101)
  flower.scale.setScalar(0.82)
  flower.rotation.set(-0.14, -0.67, 0.35)
  group.add(flower)
  const petal = new ParametricGeometry(
    (u, v, point) => {
      // Keep a finite width at the base and tip so the two tangents
      // always span a surface, including the last row of normals.
      const arc = Math.PI * (0.013 + 0.974 * u)
      const t = (1 - Math.cos(arc)) / 2
      const w = (2 * v - 1) * Math.sin(arc) * (0.21 + 0.4 * t)
      point.set(
        25 * (w + 0.21 * t * t),
        25 * t,
        13 * t - 7 * t * t + 13 * w * w + 5 * w + 0.3 * Math.cos(18 * v) * t * (1 - t),
      )
    },
    21,
    14,
  )
  const gold = new Color(0xe58318)
  const ivory = new Color(0xfffaf4)
  const color = new Color()
  const colors: number[] = []
  const points = petal.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    const t = points.getY(i) / 25
    color.lerpColors(gold, ivory, 1 - Math.exp(-6 * t * t))
    colors.push(color.r, color.g, color.b)
  }
  petal.setAttribute('color', new Float32BufferAttribute(colors, 3))
  const silk = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.76 })
  for (let i = 0; i < 5; i++) {
    const petalMesh = mesh(flower, petal, silk, [0, 0, 0])
    petalMesh.rotation.set(0.06 * Math.sin(i * 3), 0, (i * tau) / 5, 'ZXY')
    petalMesh.scale.y = 1 + 0.047 * Math.cos(i * 5)
  }
}

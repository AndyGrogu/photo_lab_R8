import * as T from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { randomSequence } from '../common'

const cream = new T.Color(0xffecd0)
const rust = new T.Color(0xbc4717)
const sable = new T.Color(0x251816)
const amber = new T.Color(0xf59240)
const { smoothstep } = T.MathUtils

function pigment(p: T.Vector3, n: T.Vector3, c: T.Color) {
  const { y, z } = p
  const x = Math.abs(p.x)
  c.copy(rust).lerp(amber, smoothstep(0.68 - n.y, 0, 1.6))
  if (z < -47) {
    c.lerp(sable, smoothstep(n.y, 0, 1) * 0.51)
    c.lerp(cream, smoothstep(-z, 74, 80))
  } else if (y < 31) {
    c.lerp(sable, 1 - smoothstep(y, 18, 31))
  } else if (z < 40) {
    c.lerp(cream, smoothstep(-n.y + Math.max(0, z - 11) * 0.023, 0.43, 1.05))
  } else if (y > 68 && x > 5) {
    const rim = smoothstep(x + (y - 68) * 0.38, 10.9, 14.2)
    c.lerp(cream, smoothstep(n.z, 0.14, 0.69))
    c.lerp(sable, Math.max(rim, 1 - smoothstep(n.z, -0.3, 0.39)))
  } else {
    const chin = 59 + 0.22 * (x - 5) - Math.max(0, z - 58) * 0.2
    c.lerp(cream, 1 - smoothstep(y, chin - 1.3, chin + 1.1))
    const eye = Math.hypot((x - 4.9) * 0.8, y - 62.8 - 0.23 * (x - 4.9), 0.5 * (z - 55.2))
    c.lerp(cream, (1 - smoothstep(eye, 1.6, 3.7)) * 0.61)
    c.lerp(sable, 1 - smoothstep(eye, 1.55, 2.25))
    c.lerp(sable, smoothstep(z, 64.8, 66.2))
  }
}

/**
 * Grow a coat directly on the rig, keeping each tuft attached to its triangle
 * by interpolating that triangle's bone weights. All triangles of this model
 * use at most four distinct joints. The GPU deforms the coat in one draw.
 */
export function groom(fox: T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>) {
  const source = fox.geometry
  const base = mergeVertices(source.deleteAttribute('uv'))
  base.computeVertexNormals()
  fox.geometry = base
  source.dispose()
  fox.material.map!.dispose()
  fox.material.map = null
  fox.material.flatShading = false
  fox.material.vertexColors = true
  fox.material.roughness = 0.95
  const positions = base.getAttribute('position')
  const normals = base.getAttribute('normal')
  const joints = base.getAttribute('skinIndex')
  const weights = base.getAttribute('skinWeight')
  const random = randomSequence(608)
  const p = new T.Vector3(),
    n = new T.Vector3(),
    tint = new T.Color()
  const baseColor = new T.BufferAttribute(new Float32Array(positions.count * 3), 3)
  for (let i = 0; i < positions.count; i++) {
    pigment(p.fromBufferAttribute(positions, i), n.fromBufferAttribute(normals, i), tint)
    baseColor.setXYZ(i, tint.r * 0.78, tint.g * 0.78, tint.b * 0.78)
  }
  base.setAttribute('color', baseColor)

  const position: number[] = [],
    normal: number[] = [],
    color: number[] = [],
    index: number[] = [],
    weight: number[] = []
  const length = new T.Vector3(),
    width = new T.Vector3()
  const face = new T.Triangle(),
    surface = new T.Triangle()
  const order = base.index!
  const blend = new T.Vector4()
  const vectors = [new T.Vector4(), new T.Vector4(), new T.Vector4()]
  for (let j = 0; j < order.count; j += 3) {
    const vertices: [number, number, number] = [order.getX(j), order.getX(j + 1), order.getX(j + 2)]
    face.setFromAttributeAndIndices(positions, ...vertices)
    surface.setFromAttributeAndIndices(normals, ...vertices)
    const ids: number[] = []
    vertices.forEach((v, k) => {
      const factors = vectors[k]!.set(0, 0, 0, 0)
      for (let channel = 0; channel < 4; channel++) {
        const w = weights.getComponent(v, channel)
        if (w === 0) continue
        const bone = joints.getComponent(v, channel)
        if (!ids.includes(bone)) ids.push(bone)
        factors.setComponent(ids.indexOf(bone), w)
      }
    })
    while (ids.length < 4) ids.push(0)
    const count = Math.ceil(face.getArea() * (face.getMidpoint(p).z > 40 ? 4.7 : 1.65))
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(random()),
        b = random() * r,
        a = 1 - r,
        c = r - b
      p.copy(face.a).multiplyScalar(a).addScaledVector(face.b, b).addScaledVector(face.c, c)
      if (p.y < 1.5 || p.z > 64.6) continue
      n.copy(surface.a)
        .multiplyScalar(a)
        .addScaledVector(surface.b, b)
        .addScaledVector(surface.c, c)
        .normalize()
      blend
        .copy(vectors[0]!)
        .multiplyScalar(a)
        .addScaledVector(vectors[1]!, b)
        .addScaledVector(vectors[2]!, c)
      pigment(p, n, tint)
      tint.multiplyScalar(0.68 + random() ** 2 * 1.1)
      const cheek = p.z > 40
      const long = p.z < -47 || (p.z > 20 && p.z < 49 && p.y > 36)
      const eye = p.z > 52 && Math.hypot(Math.abs(p.x) - 4.9, p.y - 62.8) < 2.7
      const size =
        (eye ? 0.68 : cheek ? 1.46 : long ? 4.92 : p.y < 27 ? 1.48 : 3.3) * (0.67 + random() * 0.7)
      length.set(
        cheek ? p.x * 0.071 : 0,
        p.y > 68 ? 0.96 : p.y < 27 ? -1 : -0.42,
        p.y < 27 ? -0.17 : -1,
      )
      length
        .projectOnPlane(n)
        .normalize()
        .addScaledVector(n, 0.22 + random() * 0.37)
      length.x += random() * 0.46 - 0.23
      length.y += random() * 0.46 - 0.23
      length.normalize().multiplyScalar(size)
      width
        .crossVectors(length, n)
        .normalize()
        .multiplyScalar(cheek ? 0.225 : 0.346)
      for (const offset of [-1, 1, 0]) {
        const dir = offset === 0 ? length : width
        const factor = offset === 0 ? 1 : offset
        position.push(p.x + dir.x * factor, p.y + dir.y * factor, p.z + dir.z * factor)
        normal.push(n.x, n.y, n.z)
        index.push(ids[0]!, ids[1]!, ids[2]!, ids[3]!)
        weight.push(blend.x, blend.y, blend.z, blend.w)
        const shine = offset === 0 ? 1.27 : 0.91
        color.push(tint.r * shine, tint.g * shine, tint.b * shine)
      }
    }
  }
  const hairs = new T.BufferGeometry()
  hairs.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  hairs.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  hairs.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  hairs.setAttribute('skinIndex', new T.Uint16BufferAttribute(index, 4))
  hairs.setAttribute('skinWeight', new T.Float32BufferAttribute(weight, 4))
  const coat = new T.SkinnedMesh(hairs, fox.material)
  coat.bind(fox.skeleton, fox.bindMatrix)
  coat.receiveShadow = true
  coat.raycast = () => {}
  coat.boundingSphere = new T.Sphere(new T.Vector3(0, 35, 0), 130)
  fox.add(coat)
}

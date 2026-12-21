import { readFileSync } from 'node:fs'
import { BufferAttribute, BufferGeometry, MathUtils, SkinnedMesh } from 'three'
import { expect, test, describe } from 'vitest'
import { fitNape } from '../../src/portrait/rig/neck'
import { CAST } from '../../src/portrait/catalog'
import { locations } from '../../src/portrait/types'

type Document = {
  extras: { scene: string; heightMm: number; site: string; body: string; head: string }
  accessors: { bufferView: number; componentType: number; count: number }[]
  bufferViews: { byteOffset?: number; byteLength: number }[]
  meshes: {
    name: string
    extras?: { targetNames?: string[]; source?: string }
    primitives: {
      attributes: {
        POSITION: number
        NORMAL: number
        TEXCOORD_0: number
        COLOR_0?: number
        JOINTS_0: number
        WEIGHTS_0: number
      }
      indices: number
      targets?: { POSITION: number }[]
      material: number
    }[]
  }[]
  nodes: { mesh?: number; name: string; translation?: number[]; skin?: number }[]
  skins: { joints: number[]; inverseBindMatrices: number }[]
  images: { bufferView: number; uri: string }[]
  textures: { source: number }[]
  materials: {
    normalTexture: { index: number }
    alphaMode: string
    pbrMetallicRoughness: {
      baseColorTexture: { index: number }
      metallicRoughnessTexture: { index: number }
    }
  }[]
}

const folder = 'public/cast/rim/'
const head = 'east-asian-woman-head.glb'
const body = 'chinese-woman-in-casual-clothes.glb'

function glb(file: string) {
  const data = readFileSync(file)
  const end = 20 + data.readUInt32LE(12)
  const doc: Document = JSON.parse(data.toString('utf8', 20, end))
  function view(index: number) {
    const spec = doc.bufferViews[index]!
    const start = end + 8 + (spec.byteOffset ?? 0)
    return data.subarray(start, start + spec.byteLength)
  }
  function attribute(index: number) {
    const spec = doc.accessors[index]!
    const bytes = view(spec.bufferView)
    const Type =
      spec.componentType === 5126
        ? Float32Array
        : spec.componentType === 5125
          ? Uint32Array
          : spec.componentType === 5123
            ? Uint16Array
            : Uint8Array
    return new Type(bytes.buffer, bytes.byteOffset, bytes.length / Type.BYTES_PER_ELEMENT)
  }
  return { doc, view, attribute }
}

const original = glb('public/sets/' + head)
const source = original.doc.meshes[0]!.primitives[0]!
const positions = original.attribute(source.attributes.POSITION)
const mesh = glb(folder + locations[0] + '.glb')
const rig = (doc: Document) => doc.skins[0]!.joints.map((i) => doc.nodes[i])
function maxError(a: ArrayLike<number>, b: ArrayLike<number>) {
  expect(a.length).toBe(b.length)
  let error = 0
  for (let i = 0; i < a.length; i++) error = Math.max(error, Math.abs(a[i]! - b[i]!))
  return error
}

// Match the original scene's uniform normalisation, floor and bust offset.
// The original head tilt is a pose and must not be baked into this bind mesh.
function reference() {
  const low = [Infinity, Infinity, Infinity]
  const high = [-Infinity, -Infinity, -Infinity]
  positions.forEach((v, i) => {
    const j = i % 3
    low[j] = Math.min(low[j]!, v)
    high[j] = Math.max(high[j]!, v)
  })
  const center = [(low[0]! + high[0]!) / 2, low[1]!, (low[2]! + high[2]!) / 2]
  const scale = 337 / (high[1]! - low[1]!)
  const offset = [0, 1346, 26]
  return Float32Array.from(
    positions,
    (v, i) => ((v - center[i % 3]!) * scale + offset[i % 3]!) / 1680,
  )
}

describe('Chapter 27 uses the original rim-lit sitter', () => {
  test.each(locations)(
    '%s preserves the face, bob, UVs, normals, triangles and all three original maps',
    (site) => {
      const { doc, attribute } = glb(folder + site + '.glb')
      expect(doc.extras).toMatchObject({ scene: 'portrait', heightMm: 1680, site, body, head })
      expect(CAST[site].height).toBe(1.68)
      const skin = doc.meshes.find((m) => m.name === 'skin')!
      const p = skin.primitives[0]!
      expect(maxError(attribute(p.attributes.POSITION), reference())).toBeLessThan(1e-7)
      expect(
        maxError(attribute(p.attributes.NORMAL), original.attribute(source.attributes.NORMAL)),
      ).toBe(0)
      expect(
        maxError(
          attribute(p.attributes.TEXCOORD_0),
          original.attribute(source.attributes.TEXCOORD_0),
        ),
      ).toBeLessThan(1e-7)
      expect(maxError(attribute(p.indices), original.attribute(source.indices))).toBe(0)
      expect(skin.extras?.targetNames).toEqual([
        'smile',
        'laugh',
        'curious',
        'serene',
        'lookDown',
        'lookUp',
      ])
      expect(p.targets).toHaveLength(6)
      for (const t of p.targets!)
        expect(doc.accessors[t.POSITION]!.count).toBe(positions.length / 3)
      const m = doc.materials[p.material]!
      const maps = [
        m.pbrMetallicRoughness.baseColorTexture,
        m.pbrMetallicRoughness.metallicRoughnessTexture,
        m.normalTexture,
      ]
      for (const [i, { index }] of maps.entries()) {
        const expected = original.doc.images[original.doc.textures[i]!.source]!
        const image = doc.images[doc.textures[index]!.source]!
        expect(readFileSync(folder + image.uri).equals(original.view(expected.bufferView))).toBe(
          true,
        )
      }
    },
  )

  test.each(locations)(
    '%s has one complete articulated rig and finite normalised weights on every garment',
    (site) => {
      const { doc, attribute } = glb(folder + site + '.glb')
      expect(doc.skins).toHaveLength(1)
      expect(rig(doc)).toHaveLength(57)
      expect(
        rig(doc)
          .slice(-4)
          .map((node) => node!.name),
      ).toEqual(['deltoidL', 'elbowL', 'deltoidR', 'elbowR'])
      expect(rig(doc)).toEqual(rig(mesh.doc))
      expect(
        maxError(
          attribute(doc.skins[0]!.inverseBindMatrices),
          mesh.attribute(mesh.doc.skins[0]!.inverseBindMatrices),
        ),
      ).toBe(0)
      expect(doc.meshes.find((m) => m.name === 'outfit0')!.extras!.source).toBe(body)
      const nodes = doc.nodes.filter((n) => n.mesh !== undefined)
      expect(nodes).toHaveLength(doc.meshes.length)
      expect(nodes.every((n) => n.skin === 0)).toBe(true)
      const parts = doc.meshes.map((m) => m.name)
      expect(new Set(parts).size).toEqual(parts.length)
      if (site === 'beidaihe') {
        expect(parts).toEqual(
          expect.arrayContaining([
            'swimPanel',
            'swimTrim',
            'beachLace',
            'beachFringe',
            'beachKnot',
            'feet',
          ]),
        )
        expect(parts).not.toContain('shoes')
      } else {
        expect(parts).toEqual(
          expect.arrayContaining([
            'belt',
            'shoes',
            'sole',
            site === 'gallery-798' ? 'trousers' : 'skirt',
          ]),
        )
      }
      for (const m of doc.meshes) {
        const p = m.primitives[0]!
        expect(doc.materials[p.material]!.alphaMode).toBe('OPAQUE')
        const a = p.attributes
        const points = attribute(a.POSITION)
        const joints = attribute(a.JOINTS_0)
        const weights = attribute(a.WEIGHTS_0)
        expect(points.every(Number.isFinite)).toBe(true)
        expect(attribute(a.NORMAL).every(Number.isFinite)).toBe(true)
        expect(attribute(a.TEXCOORD_0).every(Number.isFinite)).toBe(true)
        if (m.name === 'hands' || m.name === 'feet') expect(a.COLOR_0).toBeDefined()
        if (a.COLOR_0 !== undefined) {
          const rgb = attribute(a.COLOR_0)
          expect(rgb).toHaveLength(points.length)
          expect(rgb.every((x) => x >= 0 && x <= 1)).toBe(true)
          expect(rgb.some((x) => x < 0.98)).toBe(true)
          // Cloth uses neutral ambient occlusion. Only exposed skin needs a warm tint.
          if (m.name === 'hands' || m.name === 'feet')
            expect(rgb.some((x, i) => i % 3 === 0 && x > rgb[i + 1]!)).toBe(true)
          else expect(rgb.some((x) => x !== rgb[0])).toBe(true)
        }
        expect(attribute(p.indices).every((i) => i < points.length / 3)).toBe(true)
        expect(joints.every((i) => i < doc.skins[0]!.joints.length)).toBe(true)
        expect(weights).toHaveLength((4 * points.length) / 3)
        expect(weights.every((w) => w >= 0 && w <= 1)).toBe(true)
        let error = 0
        for (let i = 0; i < weights.length; i += 4) {
          const sum = weights[i]! + weights[i + 1]! + weights[i + 2]! + weights[i + 3]!
          error = Math.max(error, Math.abs(1 - sum))
        }
        expect(error, m.name).toBeLessThan(1e-6)
      }
    },
  )

  test.each(locations)('%s turns the shoulder and scanned neck as one surface', (site) => {
    const { doc, attribute } = glb(folder + site + '.glb')
    const skull = rig(doc).findIndex((joint) => joint!.name === 'head')
    for (const name of ['skin', 'hands']) {
      const a = doc.meshes.find((m) => m.name === name)!.primitives[0]!.attributes
      const p = attribute(a.POSITION)
      const n = attribute(a.NORMAL)
      const joints = attribute(a.JOINTS_0)
      const weights = attribute(a.WEIGHTS_0)
      const originalP = p.slice()
      const originalN = n.slice()
      if (name === 'skin') {
        const geometry = new BufferGeometry()
        geometry.setAttribute('position', new BufferAttribute(p, 3))
        geometry.setAttribute('normal', new BufferAttribute(n, 3))
        fitNape(new SkinnedMesh(geometry), site === 'gallery-798')
      }
      let facialDrift = 0
      let count = 0
      let mismatch = 0
      for (let i = 0; i < p.length / 3; i++) {
        const offset = i * 3
        const x = p[offset]! * 1680
        const y = p[offset + 1]! * 1680
        const z = p[offset + 2]! * 1680
        const face = name === 'skin' && originalP[offset + 2]! * 1680 >= 85
        // Front of the overlapping loops, excluding hair and garment edges.
        const throat = y > 1406 && y < 1419 && Math.abs(x) < 32 && z > 0 && z < 40
        if (!face && !throat) continue
        let headWeight = 0
        for (let j = 4 * i; j < 4 * i + 4; j++) if (joints[j] === skull) headWeight += weights[j]!
        if (face) {
          facialDrift = Math.max(facialDrift, 1 - headWeight)
          for (let k = offset; k < offset + 3; k++)
            facialDrift = Math.max(
              facialDrift,
              Math.abs(p[k]! - originalP[k]!),
              Math.abs(n[k]! - originalN[k]!),
            )
        } else {
          count++
          mismatch = Math.max(mismatch, Math.abs(headWeight - MathUtils.smoothstep(y, 1380, 1490)))
        }
      }
      expect(facialDrift).toBe(0)
      expect(count).toBeGreaterThan(20)
      // The jacket neckline introduces interpolated edge vertices.
      expect(mismatch).toBeLessThan(0.003)
    }
  })
})

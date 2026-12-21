import { Color, MathUtils, type SkinnedMesh } from 'three'
import { type XYZ, randomSequence, tau } from '../../world/sets/common'
import { Locks } from './locks'
import type { LocationId } from '../types'

const tints: Record<LocationId, number> = {
  yuyuantan: 0x322729,
  'summer-palace': 0x211d1f,
  ditan: 0x432c23,
  'palace-snow': 0x312329,
  beidaihe: 0x38261e,
  'gallery-798': 0x221f24,
  sanlitun: 0x2e222e,
  'hutong-cafe': 0x432f28,
  orchard: 0x271f1f,
  'book-aisle': 0x392921,
  'sunset-court': 0x2d2221,
  atelier: 0x241e1c,
}

function sweep(hair: Locks, s: number, drop: number) {
  // Offset the part and curve the fringe around the forehead, grazing one temple.
  for (let i = 0; i < 9; i++) {
    const a = i / 7
    hair.lock(
      [
        [-s * (22 - 7 * a), 1651 + 8 * a, 99 - 9 * a],
        [-s * (13 - 5 * a), 1634 + 13 * a - 0.53 * drop, 118 - 2 * a],
        [s * 7, 1620 + 24 * a - drop, 126 - 4 * a],
        [s * 43, 1604 + 27 * a - drop, 119 - 4 * a],
        [s * (67 + 6 * a), 1586 + 27 * a - drop, 103 - 11 * a],
        [s * (87 + 3 * a), 1557 + 24 * a - drop, 73 - 12 * a],
        [s * 94, 1527 + 21 * a - drop, 27 - 11 * a],
      ],
      i === 0 ? 0.86 : 7.4,
      0.35,
      0.86 + 0.23 * a,
    )
  }
}

function curtains(hair: Locks, part: number) {
  const random = randomSequence(304)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const a = i / 7
      const flip = 3 * random()
      hair.lock(
        [
          [part + s * (3 + 3 * a), 1655 + flip, 87],
          [part + s * (8 + 9 * a), 1641 + 10 * a + flip, 108 - 5 * a],
          [part + s * (24 + 16 * a), 1622 + 16 * a + flip, 119 - 5 * a],
          [part + s * (44 + 13 * a), 1593 + 17 * a, 118 - 8 * a],
          [s * (62 + 9 * a), 1562 + 16 * a, 103 - 11 * a],
          [s * (69 + 9 * a), 1526 + 17 * a, 85 - 8 * a],
          [s * (61 + 10 * a), 1496 + 18 * a, 49 - 7 * a],
        ],
        i === 0 ? 0.74 : 4.1 + 1.62 * random(),
        0.33,
        0.93 + 0.08 * random(),
      )
    }
  }
}

// Fine wisps cross the brow in converging arcs instead of ending in a
// straight fringe. The two sides share a part but finish at different heights.
function wisps(hair: Locks) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const a = i / 4
      hair.lock(
        [
          [-12 + s * (5 + 10 * a), 1650, 96],
          [-12 + s * (10 + 12 * a), 1627, 117 - 2 * a],
          [-9 + s * (18 + 11 * a), 1605 + 9 * a, 125 - 4 * a],
          [-6 + s * (33 + 9 * a), 1595 + 11 * a, 122 - 4 * a],
          [-3 + s * (47 + 8 * a), 1587 + 13 * a, 115 - 5 * a],
          [s * (64 + 4 * a), 1577 + 15 * a, 100 - 4 * a],
        ],
        i === 0 ? 0.6 : 3.2,
        0.47,
        0.93 + 0.09 * a,
      )
    }
  }
}

function tendrils(hair: Locks, side: number, length: number, curl: number) {
  for (let i = 0; i < 4; i++) {
    const x = side * (65 + i * 3.6)
    hair.lock(
      [
        [x * 0.95, 1600, 104 - i * 3],
        [x, 1556, 99 - i * 2.6],
        [x + side * (1 + curl), 1514, 91 - i * 3],
        [x - side * curl, 1480, 82 - i * 3],
        [x + side * curl, 1480 - length + i * 4, 65 + i * 5],
      ],
      [0.68, 3.45, 1.53, 0.49][i]!,
      0.41,
      0.96,
    )
  }
}

// The sea breeze carries the loose ends away from the flower. The front
// layer follows the neck and the top of the shoulder before turning out.
function seaBreeze(hair: Locks) {
  const random = randomSequence(196)
  for (let i = 0; i < 22; i++) {
    const a = (i * 0.61803) % 1
    const fine = i >= 11
    const phase = 1.3 * (random() - 0.5)
    const tip = 30 * (random() - 0.5)
    const y = 1142 + 86 * a + 85 * random()
    const points: XYZ[] = [
      [52 + a * 14, 1622, 69],
      [68 + 21 * a, 1561, 92 - 34 * a],
      [74 + 25 * a, 1493, 69 - 31 * a],
      [61 + 46 * a, 1418, 53 - 26 * a],
    ]
    // Curve over the clavicle before fanning into loose ends at different
    // heights. Keeping each path descending avoids folds at the tips.
    for (let j = 1; j <= 9; j++) {
      const t = j / 9
      const h = 1418 + (y - 1418) * t
      const bend = Math.sin(9 * t + phase) * (6 + 5 * t)
      const x = 70 + 42 * a + 6 * t + bend + tip * t * t
      const z = 42 + 69 * MathUtils.smoothstep(1418 - h, 0, 204) - (0.41 + 0.25 * t) * (x - 75)
      points.push([x, h, z + 4 * Math.cos(7 * t + phase)])
    }
    hair.lock(
      points,
      fine ? 0.42 + random() : 5.6 + 3.3 * random(),
      0.65,
      0.86 + 0.23 * random(),
      'shoulder',
    )
  }
  // A few fine flyaways follow the side part. Keep them parallel to
  // the curve of the hairline so the eyebrows remain readable.
  for (let i = 0; i < 6; i++) {
    const a = i / 5
    hair.lock(
      [
        [-17, 1642, 108],
        [-9 + 8 * a, 1619 + 4 * a, 125],
        [14 + 15 * a, 1598 + 11 * a, 129 - 5 * a],
        [42 + 11 * a, 1587 + 8 * a, 118 - 7 * a],
        [65 + 4 * a, 1563 + 7 * a, 108 - 7 * a],
        [70 + 7 * a, 1510 + 20 * a, 83 - 5 * a],
      ],
      i % 3 === 1 ? 1.15 : 0.52,
      0.46,
      0.86 + 0.33 * random(),
    )
  }
}

function bun(hair: Locks, x: number, y: number, z: number, size: number) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * tau
    const points: XYZ[] = []
    for (let j = 0; j < 8; j++) {
      const t = j / 7
      const angle = a + t * 2.86
      const radius = size * (0.18 + 0.66 * Math.sin(t * Math.PI))
      points.push([
        x + Math.cos(angle) * radius,
        y + 0.82 * Math.sin(angle) * radius,
        z + size * (0.86 - 1.33 * t),
      ])
    }
    hair.lock(points, size * 0.33, 0.91, 0.76 + 0.14 * Math.sin(a))
  }
}

function pony(hair: Locks, x: number, y: number, drift: number) {
  const rand = randomSequence(479)
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39996
    const core = i < 7,
      fine = i >= 19
    const w = core ? 24 : fine ? 42 : 34
    const sx = Math.cos(a),
      sz = Math.sin(a)
    const tip = (rand() - 0.5) * 42
    const length = 218 + 72 * rand() + (core ? 9 : 0)
    const rise = y > 1600 ? 29 : 12
    hair.lock(
      [
        [x + sx * 10, y - 18, -35 + 8 * sz],
        [x + sx * 11, y + rise * 0.52, -80 + 10 * sz],
        [x + sx * w * 0.52 + 0.1 * drift, y + rise + rand() * 8, -104 + 10 * sz],
        [x + sx * w * 0.73 + 0.23 * drift, y + rise * 0.58, -133 + 16 * sz],
        [x + sx * w * 0.92 + 0.44 * drift, y - 28, -149 + 22 * sz],
        [x + sx * w + 0.61 * drift, y - 95, -152 + 25 * sz],
        [x + sx * w * 0.85 + 0.82 * drift + 0.49 * tip, y - length * 0.68, -161 + 22 * sz],
        [x + sx * w * 0.63 + drift + tip, y - length, -159 + 30 * sz + tip],
      ],
      core ? 17 + 6 * rand() : fine ? 0.27 + 1.4 * rand() : 5 + 5 * rand(),
      0.76,
      0.91 + 0.13 * rand(),
      'pony',
    )
  }
}

function shoulder(hair: Locks, s: number, length: number, wave: number, tied = false) {
  const rand = randomSequence(112 + s)
  for (let i = 0; i < 25; i++) {
    const a = (i * 0.61803) % 1
    const fine = i >= 13
    const edge = (a - 0.5) * (fine ? 54 : 41)
    const sway = wave * (0.58 + 0.75 * rand()) * (0.92 + 0.08 * s)
    const phase = (rand() - 0.5) * 0.96
    const depth = 9 * (rand() - 0.5)
    const y = 1346 - length * (0.77 + rand() * 0.39)
    const points: XYZ[] = [
      [s * (57 + 12 * a), 1605 + 16 * rand(), 61 - a * 42],
      [s * (70 + 19 * a), 1543, 74 - a * 46],
      [s * (89 + edge * (tied ? 0.54 : 1)), 1482, 57 - a * (tied ? 16 : 32)],
      [s * (96 + edge * 0.86), 1420, 58 - a * 18 + depth],
    ]
    // Clear the lapel and follow the curve over the chest. Vary the curl
    // phase across the bundle while keeping the tips soft and uneven.
    for (let j = 1; j <= 6; j++) {
      const t = j / 6,
        h = 1420 + t * (y - 1420)
      const curl = Math.sin(t * 7.2 + phase) * sway
      const x = 93 + edge + curl
      const z =
        (length < 150 ? 53 : 63) + 78 * MathUtils.smoothstep(1420 - h, 0, 221) - 0.39 * edge + depth
      points.push([s * x, h, z + 5 * Math.cos(t * 5 + phase)])
    }
    hair.lock(
      points,
      fine ? 0.34 + 1.13 * rand() : 6.6 + 5.3 * rand(),
      0.72,
      0.85 + 0.28 * rand(),
      'shoulder',
    )
  }
}

function waves(hair: Locks, length: number, curl: number) {
  const rand = randomSequence(337)
  for (let i = 0; i < 36; i++) {
    const fine = i >= 23
    const x = (((i * 0.61803) % 1) - 0.5) * (fine ? 216 : 204)
    const phase = x * 0.064 + rand() * 0.76
    const w = curl * (0.42 + rand() * 0.71)
    const y = 1365 - length * (0.72 + rand() * 0.46)
    const points: XYZ[] = [
      [0.59 * x, 1627, -34 + 0.004 * x * x],
      [0.87 * x, 1548, -76 + 0.0057 * x * x],
      [x, 1465, -88 + 0.003 * x * x],
      [x + 0.4 * w * Math.sin(phase), 1395, -115 + 0.002 * x * x],
    ]
    for (let j = 1; j <= 6; j++) {
      const t = j / 6,
        h = 1395 + t * (y - 1395)
      const z = 118 + 28 * MathUtils.smoothstep(1395 - h, 0, 78) - 0.001 * x * x
      points.push([
        x + w * Math.sin(phase + t * 7.4),
        h,
        -z - 7 * Math.sin(phase + t * 5) - 9 * rand(),
      ])
    }
    hair.lock(
      points,
      fine ? 0.35 + 1.57 * rand() : 11 + 8 * rand(),
      0.81,
      0.87 + 0.25 * rand(),
      'shoulder',
    )
  }
}

export function styleHair(skin: SkinnedMesh, id: LocationId) {
  const colour = new Color(tints[id])
  const hair = new Locks(skin, colour)
  switch (id) {
    case 'yuyuantan':
      curtains(hair, -3)
      waves(hair, 128, 8)
      shoulder(hair, 1, 128, 9)
      tendrils(hair, -1, 61, 6)
      break
    case 'summer-palace':
      sweep(hair, 1, 2)
      bun(hair, 19, 1469, -91, 53)
      tendrils(hair, -1, 51, 6)
      break
    case 'ditan':
      waves(hair, 213, 17)
      shoulder(hair, -1, 194, 14)
      shoulder(hair, 1, 151, 10)
      tendrils(hair, 1, 42, 8)
      break
    case 'palace-snow':
      tendrils(hair, 1, 51, 7)
      tendrils(hair, -1, 42, 10)
      break
    case 'beidaihe':
      sweep(hair, 1, 4)
      waves(hair, 239, 24)
      seaBreeze(hair)
      tendrils(hair, -1, 49, 8)
      break
    case 'gallery-798':
      sweep(hair, -1, -6)
      break
    case 'sanlitun':
      sweep(hair, -1, 1)
      waves(hair, 225, 26)
      shoulder(hair, 1, 201, 24)
      tendrils(hair, -1, 43, 9)
      break
    case 'hutong-cafe':
      curtains(hair, -8)
      waves(hair, 118, 18)
      shoulder(hair, -1, 119, 18)
      tendrils(hair, 1, 31, 7)
      break
    case 'orchard':
      sweep(hair, -1, 14)
      bun(hair, 30, 1486, -93, 49)
      tendrils(hair, 1, 52, 9)
      tendrils(hair, -1, 37, 7)
      break
    case 'book-aisle':
      curtains(hair, -12)
      wisps(hair)
      shoulder(hair, 1, 191, 14, true)
      tendrils(hair, -1, 53, 8)
      break
    case 'sunset-court':
      pony(hair, -5, 1622, -41)
      tendrils(hair, 1, 34, 7)
      tendrils(hair, -1, 22, 6)
      break
    case 'atelier':
      sweep(hair, 1, 16)
      bun(hair, -11, 1550, -97, 55)
      tendrils(hair, 1, 64, 13)
      break
  }
  hair.add()
  return colour
}

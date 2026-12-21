import type { Hands, HandSide } from '../types'

// Wrist positions in head-local millimetres. Only the elbow pole stays in
// torso space. Reflect X for the right arm, keeping finger bends anatomical.
// Each finger has three joint bends, a spread and an optional second spread.
const tucked = [
  [71, 65, 43, -27, -13],
  [73, 61, 33, -28, -13],
] as const
const pointing = {
  thumb: [7, -4, -16, 49, 24],
  fingers: [[-19, -5, -2, 3], [67, 68, 36, -15, -14], ...tucked],
} as const
const joined = {
  thumb: [-22, -9, -13, 18, 8],
  fingers: [
    [-12, -4, -4, 6],
    [-11, -5, -5, 0],
    [-13, -5, -6, -8],
    [-12, -6, -7, -14],
  ],
} as const

const signs = {
  doubleV: {
    wrist: [195, -41, 126],
    elbow: [0.98, -1.14, 0.48],
    axis: [-0.84, 0.57, -0.17],
    palm: [-0.33, -0.32, 1],
    thumb: [13, -5, -21, 57, 35],
    fingers: [[-17, -5, -6, -5], [-16, -6, -3, 2], ...tucked],
  },
  point: {
    wrist: [121, -140, 146],
    elbow: [0.52, -1, 0.52],
    axis: [-0.55, 0.9, -0.21],
    palm: [-0.87, -0.6, -0.62],
    ...pointing,
  },
  chin: {
    wrist: [93, -142, 140],
    elbow: [-0.4, -0.92, 2.1],
    axis: [-0.115, 1, -0.285],
    palm: [-1.16, 0.35, 1],
    thumb: [-13, -10, -13, -10, 4],
    fingers: [[-15, -6, -2, 4], [69, 71, 41, -16, -15], ...tucked],
  },
  heart: {
    wrist: [117, -105, 173],
    elbow: [-0.18, -1, 0.2],
    axis: [0.26, 0.86, 0.41],
    palm: [-0.91, 0.36, -0.105],
    thumb: [-4, -17, -19, 34, -14],
    fingers: [
      [56, 17, -9, -18, -15],
      [66, 72, 40, -14, -12],
      [76, 74, 51, -21, -12],
      [77, 78, 47, -23, -9],
    ],
  },
  call: {
    wrist: [144, -75, 103],
    elbow: [0.38, -1, 0.41],
    axis: [-0.81, 0.64, 0.49],
    palm: [-0.83, -0.19, -0.93],
    thumb: [-17, -14, -18, -4, 2],
    fingers: [
      [61, 74, 39, 2, 0],
      [68, 72, 38, -11, -9],
      [66, 69, 41, -19, -9],
      [-20, -8, -6, 7],
    ],
  },
  cover: {
    wrist: [119, -127, 168],
    elbow: [0.28, -1, 0.86],
    axis: [-0.77, 0.65, -0.09],
    palm: [-0.3, -0.25, -1],
    thumb: [11, 6, 0, 21, 16],
    fingers: [
      [-7, 2, 1, 11],
      [-5, 3, 1, 3],
      [-1, 8, 3, -6],
      [4, 9, 5, -13],
    ],
  },
  flower: {
    wrist: [28, -149, 104],
    elbow: [-0.62, -1, 0.58],
    palm: [-0.79, 0.8, 0.09],
    axis: [0.85, 0.59, -0.27],
    thumb: [-3, -9, -6, 23, 12],
    fingers: [
      [-13, -5, -4, 2],
      [-13, -5, -4, 2],
      [-14, -6, -4, -2],
      [-14, -5, -4, -5],
    ],
  },
  ears: {
    wrist: [137, 56, 63],
    elbow: [1, -0.37, 0.73],
    axis: [-0.33, 0.94, 0.04],
    palm: [-0.33, -0.05, 0.94],
    ...pointing,
  },
  // The palms meet beside the right cheek. The left forearm crosses the
  // body and reaches slightly farther forward to keep the wrists separate.
  nearCheek: {
    wrist: [61, -148, 119],
    elbow: [-0.74, -1, 0.36],
    axis: [0.3, 0.97, -0.1],
    palm: [-1, -0.32, 0.02],
    ...joined,
  },
  farCheek: {
    wrist: [-22, -150, 123],
    elbow: [-0.1, -1, 0.62],
    axis: [-0.3, 0.97, -0.1],
    palm: [-1, -0.32, -0.02],
    ...joined,
  },
} as const
export type FaceSign = (typeof signs)[keyof typeof signs]

export function faceSign(hands: Hands, side: HandSide): FaceSign | undefined {
  if (hands === 'doubleV' || hands === 'flower' || hands === 'ears') return signs[hands]
  if (hands === 'nest') return side === 'R' ? signs.nearCheek : signs.farCheek
  if (!hands.endsWith(side)) return
  const name = hands.slice(0, -1)
  if (
    name === 'point' ||
    name === 'chin' ||
    name === 'heart' ||
    name === 'cover' ||
    name === 'call'
  )
    return signs[name]
  return undefined
}

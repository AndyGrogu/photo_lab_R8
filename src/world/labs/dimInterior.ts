/** Dimensions of the window-lit still life, in metres. */
export interface DimInteriorRig {
  readonly subjectDistanceM: number
  readonly wallDistanceM: number
  /** Objects on the table, as [lateral offset, height] in metres. */
  readonly objects: readonly (readonly [number, number])[]
}

export const DIM_INTERIOR_RIG: DimInteriorRig = {
  subjectDistanceM: 1.6,
  wallDistanceM: 3.2,
  objects: [
    [-0.28, 0.18],
    [-0.05, 0.26],
    [0.22, 0.14],
    [0.42, 0.21],
  ],
}

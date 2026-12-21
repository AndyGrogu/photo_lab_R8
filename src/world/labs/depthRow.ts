/** Marked planes for measuring the depth of field, in metres. */
export interface DepthRowRig {
  readonly markerDistancesM: readonly number[]
  readonly markerWidthM: number
  readonly markerHeightM: number
  /** Sideways stagger per marker, so nearer ones do not hide the ones behind. */
  readonly lateralStepM: number
}

export const DEPTH_ROW_RIG: DepthRowRig = {
  markerDistancesM: [2, 3, 4.5, 7, 11],
  markerWidthM: 0.28,
  markerHeightM: 0.42,
  lateralStepM: 0.34,
}

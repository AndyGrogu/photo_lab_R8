import { DEFAULT_CAMERA, actualMode, isBasic } from './settings'
import type { CameraState, Mode } from './types'
import type { MovieSettings } from './movie'

export type Slot = 'C1' | 'C2'
export type Presets = Partial<Record<Slot, CameraState & { recording?: MovieSettings }>>
export interface ModeBank {
  slots: Presets
  automatic: boolean
}
export const emptyBank: ModeBank = { slots: {}, automatic: false }
export function isCustom(mode: Mode): mode is Slot {
  return mode === 'C1' || mode === 'C2'
}

// Capture the exposure program behind C1/C2, never a reference to another slot.
export function registerSettings(state: CameraState, movie: MovieSettings | null) {
  return {
    ...state,
    mode: actualMode(state),
    ...(movie && { recording: movie }),
  }
}
export function selectProfile(slot: Slot, bank: ModeBank, current: CameraState) {
  const { recording, ...data } = bank.slots[slot] ?? { ...DEFAULT_CAMERA, mode: 'P' as const }
  const { lens, tripod, isOn, focalLengthMm, focusDistanceM } = current
  const base = data.mode
  const camera: CameraState = {
    ...data,
    mode: slot,
    customMode:
      base === 'P' ||
      base === 'Av' ||
      base === 'Tv' ||
      base === 'Fv' ||
      base === 'M' ||
      base === 'B'
        ? base
        : 'P',
    lens,
    tripod,
    isOn,
    focalLengthMm,
    focusDistanceM,
    af: current.af === 'mf' ? 'mf' : data.af === 'mf' ? 'oneShot' : data.af,
  }
  return { camera, recording }
}
export function canRegister(state: CameraState) {
  return !isBasic(state)
}

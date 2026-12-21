import { useState } from 'react'
import type { CameraState } from '../../camera'
import { useLocal } from '../shared'

export const assistFields = [
  'assistBlur',
  'assistBrightness',
  'assistContrast',
  'assistSaturation',
  'assistAB',
  'assistGM',
  'assistMono',
] as const
export type Effect = (typeof assistFields)[number]
export type Effects = Pick<CameraState, Effect>
export function currentEffects(state: CameraState): Effects {
  return Object.fromEntries(assistFields.map((field) => [field, state[field]])) as Effects
}

type Slots = Partial<Record<number, Effects>>

export function useAssistMemory(training: boolean) {
  const [saved, save] = useLocal<Slots>('creativeAssist', {})
  const [temporary, practice] = useState<Slots>({})
  const [skipGuide, skip] = useLocal('skipAssistIntro', false)
  const slots = training ? temporary : saved
  return {
    slots,
    skipGuide,
    skip,
    register: (slot: number, p: CameraState) =>
      (training ? practice : save)({ ...slots, [slot]: currentEffects(p) }),
    restart: () => practice({}),
  }
}
export type AssistMemory = ReturnType<typeof useAssistMemory>

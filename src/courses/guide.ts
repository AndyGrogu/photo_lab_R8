import type { CameraState } from '../camera/types'
import type { Goal, Metric } from './types'

/** Names of Canon's Chinese and English manual chapters are identical after /html/. */
export const manual = {
  body: 'UG-00_Before_0110.html',
  mount: 'UG-01_Preparations_0060.html',
  grip: 'UG-01_Preparations_0100.html',
  quick: 'UG-01_Preparations_0120.html',
  auto: 'UG-02_BasicShooting_0020.html',
  hybrid: 'UG-02_BasicShooting_0030.html',
  filter: 'UG-02_BasicShooting_0180.html',
  fv: 'UG-03_CustomShooting_0020.html',
  p: 'UG-03_CustomShooting_0030.html',
  tv: 'UG-03_CustomShooting_0040.html',
  av: 'UG-03_CustomShooting_0050.html',
  m: 'UG-03_CustomShooting_0060.html',
  bulb: 'UG-03_CustomShooting_0070.html',
  aeb: 'UG-04_Shooting-1_0070.html',
  compensation: 'UG-04_Shooting-1_0080.html',
  aeLock: 'UG-04_Shooting-1_0090.html',
  iso: 'UG-04_Shooting-1_0100.html',
  hdr: 'UG-04_Shooting-1_0120.html',
  antiFlicker: 'UG-04_Shooting-1_0150.html',
  meter: 'UG-04_Shooting-1_0190.html',
  wb: 'UG-04_Shooting-1_0200.html',
  wbShift: 'UG-04_Shooting-1_0210.html',
  style: 'UG-04_Shooting-1_0230.html',
  shutter: 'UG-04_Shooting-1_0370.html',
  preview: 'UG-04_Shooting-1_0450.html',
  shootingInfo: 'UG-04_Shooting-1_0470.html',
  af: 'UG-05_AF-Drive_0040.html',
  area: 'UG-05_AF-Drive_0060.html',
  mf: 'UG-05_AF-Drive_0090.html',
  drive: 'UG-05_AF-Drive_0120.html',
  timer: 'UG-05_AF-Drive_0130.html',
  custom: 'UG-08_Set-up_0290.html',
  customFunctions: 'UG-09_Custom_0030.html',
  display: 'UG-10_Reference_0090.html',
  specs: 'UG-10_Reference_0100.html',
}

/** Ask for a particular control only if learning that control is part of the brief. */
export const set = <K extends keyof CameraState>(field: K, value: CameraState[K]) =>
  ({ type: 'control', field, value }) as const

export const range = (metric: Metric, min: number, max: number): Goal => ({
  type: 'range',
  metric,
  min,
  max,
})
export const min = (metric: Metric, limit: number) => range(metric, limit, Infinity)
export const max = (metric: Metric, limit: number) => range(metric, -Infinity, limit)
export const place = (x: number, y: number, tolerance = 0.075): Goal => ({
  type: 'place',
  x,
  y,
  tolerance,
})

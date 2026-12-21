import type { ResolvedCamera } from './types'

// A teaching approximation of dark current. Auto responds to accumulated
// signal and gain, since we have no temperature or sensor calibration data.
export function longExposure(s: Pick<ResolvedCamera, 'shutterSeconds' | 'iso' | 'longExposureNR'>) {
  const seconds = s.shutterSeconds
  const signal = seconds >= 1 ? seconds * Math.sqrt(s.iso / 100) : 0
  const reduce =
    signal > 0 && (s.longExposureNR === 'on' || (s.longExposureNR === 'auto' && signal >= 4))
  return {
    processing: reduce ? seconds : 0,
    hotPixels: reduce ? 0 : Math.min(1, Math.sqrt(signal) / 4),
  }
}

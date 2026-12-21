import { local } from '../i18n'

/** Continuous-light studio. The key is measured at the subject.
 * Positive azimuth means camera right, angles in degrees. */
export interface StudioLighting {
  azimuth: number
  elevation: number
  fillStops: number
  rim: boolean
  ev100: number
  kelvin: number
}

export const DEFAULT_LIGHTING: StudioLighting = {
  azimuth: 45,
  elevation: 30,
  fillStops: 2,
  rim: false,
  ev100: 10,
  kelvin: 5200,
}

export const LIGHT_LABELS = {
  azimuth: local('主灯水平角', 'Key azimuth'),
  elevation: local('主灯仰角', 'Key elevation'),
  fillStops: local('辅灯低于主灯', 'Fill below key'),
  rim: local('轮廓灯', 'Rim light'),
  ev100: local('主灯亮度', 'Key light'),
  kelvin: local('光源色温', 'Light temperature'),
}

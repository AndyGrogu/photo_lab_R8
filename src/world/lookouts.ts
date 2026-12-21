import { local, type Localized } from '../i18n'
import type { SceneId, SceneInfo } from './types'

/** Turn clockwise from the lesson view. Positions are metres from its tripod. */
export interface Vista {
  name: Localized
  bearing: number
  elevation: number
  mm: number
  x?: number
  z?: number
  lift?: number
}

interface Lookout {
  floor: number
  halfWidth: number
  front: number
  back: number
  views: Vista[]
  moment?: { title: Localized; index: number; seconds: number; mm: number }
}

// The walking area ends on solid ground inside each railing. The camera can
// point in any direction, including independently of these suggested frames.
export const lookouts: Partial<Record<SceneId, Lookout>> = {
  zhangjiajie: {
    moment: { title: local('山谷掠影', 'Flight over the valley'), index: 0, seconds: 5.6, mm: 70 },
    floor: 84.36,
    halfWidth: 5.1,
    front: -0.65,
    back: 4.4,
    views: [
      { name: local('云隙峰林', 'Pillars in mist'), bearing: 40, elevation: 1, mm: 40 },
      { name: local('曲径木栈道', 'Forest walkway'), bearing: 164, elevation: 3, mm: 30 },
      { name: local('崖边松冠', 'Cliff pines'), bearing: 300, elevation: 4, mm: 35 },
    ],
  },
  huangshan: {
    moment: { title: local('风中雾凇', 'Rime in the wind'), index: 0, seconds: 4.8, mm: 70 },
    floor: -0.1,
    halfWidth: 5.1,
    front: -0.59,
    back: 4.4,
    views: [
      { name: local('雪峰层叠', 'Snowy ridges'), bearing: 52, elevation: 4, mm: 50 },
      { name: local('雪径山松', 'Winter path'), bearing: 174, elevation: 8, mm: 28 },
      { name: local('松干与云海', 'Pine and mist'), bearing: 304, elevation: 4, mm: 32 },
    ],
  },
  yellowstone: {
    moment: { title: local('美洲马鹿觅食', 'Grazing elk'), index: 2, seconds: 12, mm: 250 },
    floor: 80.37,
    halfWidth: 5.35,
    front: 0,
    back: 3.81,
    views: [
      { name: local('谷地林线', 'Valley rim'), bearing: 47, elevation: -10, mm: 50 },
      { name: local('林间空地', 'Forest clearing'), bearing: 166, elevation: 3, mm: 50, z: 1.3 },
      { name: local('泉边林坡', 'Wooded slopes'), bearing: 315, elevation: -16, mm: 32 },
    ],
  },
  tiantan: {
    moment: { title: local('雨燕绕殿', 'Swifts over the hall'), index: 0, seconds: 5.6, mm: 55 },
    floor: 0.069,
    halfWidth: 50,
    front: -25,
    back: 23,
    views: [
      { name: local('东配殿', 'East hall'), bearing: 52, elevation: 4, mm: 50 },
      { name: local('祈年门', 'Qinian Gate'), bearing: 180, elevation: 8, mm: 28, z: -5 },
      { name: local('西廊檐下', 'West eaves'), bearing: 305, elevation: 8, mm: 46, x: -29, z: -25 },
    ],
  },
  'golden-gate': {
    moment: { title: local('海鸥掠过桥塔', 'Gulls at sunset'), index: 0, seconds: 7.3, mm: 70 },
    floor: 20.34,
    halfWidth: 4.68,
    front: -1,
    back: 6,
    views: [
      { name: local('引桥与海岬', 'Coastal span'), bearing: 37, elevation: 7, mm: 28 },
      {
        name: local('旧炮台遗址', 'Battery ruins'),
        bearing: 166,
        elevation: 5,
        mm: 28,
        x: -3.8,
        z: -0.59,
      },
      { name: local('海峡落霞', 'Westward strait'), bearing: 319, elevation: 1, mm: 45 },
    ],
  },
  bund: {
    moment: { title: local('夜游船过江', 'River cruise'), index: 0, seconds: 15, mm: 42 },
    floor: 7.36,
    halfWidth: 60,
    front: -1.14,
    back: 3.68,
    views: [
      { name: local('滨江步道', 'Promenade'), bearing: 85, elevation: 1, mm: 35 },
      {
        name: local('东方明珠', 'Oriental Pearl'),
        bearing: 162,
        elevation: 24,
        mm: 28,
        z: 3.5,
        lift: 0.68,
      },
      {
        name: local('陆家嘴三塔', 'Lujiazui towers'),
        bearing: 198,
        elevation: 22,
        mm: 34,
        z: 3.5,
        lift: 0.68,
      },
    ],
  },
  manhattan: {
    floor: 213.36,
    halfWidth: 3.42,
    front: -0.71,
    back: 6.46,
    views: [
      {
        name: local('西侧街网', 'West side'),
        bearing: 54,
        elevation: -12,
        mm: 40,
        z: -0.7,
        lift: 0.32,
      },
      {
        name: local('中央公园', 'Central Park'),
        bearing: 180,
        elevation: -10,
        mm: 40,
        z: 6.4,
        lift: 0.6,
      },
      { name: local('东侧尖塔', 'East spire'), bearing: 324, elevation: 7, mm: 55 },
    ],
  },
  arches: {
    floor: 0,
    halfWidth: 4.75,
    front: -2.5,
    back: 5.1,
    views: [
      { name: local('砂岩石脊', 'Sandstone fin'), bearing: 62, elevation: 17, mm: 35 },
      { name: local('岩窗观星', 'Window of stars'), bearing: 193, elevation: 24, mm: 32, z: 1.2 },
      { name: local('峡谷星幕', 'Canyon stars'), bearing: 300, elevation: 18, mm: 35 },
    ],
  },
}

export function vistas(info: SceneInfo): Vista[] {
  const spot = lookouts[info.id]
  if (!spot) return []
  return [
    { name: info.subject, bearing: 0, elevation: info.pitch, mm: info.focalLengthMm },
    ...spot.views,
  ]
}

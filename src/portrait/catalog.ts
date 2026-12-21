import { local, type Localized } from '../i18n'
import { locations, type LocationId } from './types'

interface Model {
  name: Localized
  age: number
  place: Localized
  height: number
  ev100: number
  kelvin: number
  backgroundM: number
}

// Each location keeps its fictional adult role and searchable name.
// All roles share the rim-lit sitter’s standing height, in metres.
export const CAST: Record<LocationId, Model> = {
  yuyuantan: {
    name: local('林溪', 'Lin Xi'),
    age: 25,
    place: local('玉渊潭 · 春樱', 'Yuyuantan · Spring'),
    height: 1.68,
    ev100: 13,
    kelvin: 5400,
    backgroundM: 9,
  },
  'summer-palace': {
    name: local('闻夏', 'Wen Xia'),
    age: 29,
    place: local('颐和园 · 夏湖', 'Summer Palace · Summer'),
    height: 1.68,
    ev100: 14,
    kelvin: 5300,
    backgroundM: 32,
  },
  ditan: {
    name: local('乔宁', 'Qiao Ning'),
    age: 32,
    place: local('地坛 · 秋银杏', 'Ditan · Autumn'),
    height: 1.68,
    ev100: 12,
    kelvin: 4700,
    backgroundM: 10,
  },
  'palace-snow': {
    name: local('江禾', 'Jiang He'),
    age: 27,
    place: local('故宫 · 冬雪', 'Forbidden City · Winter'),
    height: 1.68,
    ev100: 13,
    kelvin: 6500,
    backgroundM: 8,
  },
  beidaihe: {
    name: local('苏澜', 'Su Lan'),
    age: 24,
    place: local('北戴河 · 潮汐', 'Beidaihe · Tide'),
    height: 1.68,
    ev100: 11,
    kelvin: 4400,
    backgroundM: 48,
  },
  'gallery-798': {
    name: local('周岚', 'Zhou Lan'),
    age: 35,
    place: local('798 · 艺术展', '798 · Exhibition'),
    height: 1.68,
    ev100: 9,
    kelvin: 4900,
    backgroundM: 8,
  },
  sanlitun: {
    name: local('唐悦', 'Tang Yue'),
    age: 26,
    place: local('三里屯 · 霓虹', 'Sanlitun · Neon'),
    height: 1.68,
    ev100: 7,
    kelvin: 3800,
    backgroundM: 12,
  },
  'hutong-cafe': {
    name: local('叶棠', 'Ye Tang'),
    age: 31,
    place: local('胡同 · 窗光', 'Hutong · Window light'),
    height: 1.68,
    ev100: 9,
    kelvin: 5000,
    backgroundM: 6.5,
  },
  orchard: {
    name: local('沈青', 'Shen Qing'),
    age: 25,
    place: local('林间果园 · 青苹果', 'Orchard · Green apples'),
    height: 1.68,
    ev100: 12,
    kelvin: 5500,
    backgroundM: 10,
  },
  'book-aisle': {
    name: local('陆遥', 'Lu Yao'),
    age: 26,
    place: local('书店 · 寻书', 'Bookshop · In the stacks'),
    height: 1.68,
    ev100: 9,
    kelvin: 4800,
    backgroundM: 9,
  },
  'sunset-court': {
    name: local('许晴', 'Xu Qing'),
    age: 24,
    place: local('网球场 · 斜阳', 'Tennis court · Golden hour'),
    height: 1.68,
    ev100: 12,
    kelvin: 4600,
    backgroundM: 21,
  },
  atelier: {
    name: local('陈曦', 'Chen Xi'),
    age: 30,
    place: local('画室 · 午后', 'Atelier · Afternoon'),
    height: 1.68,
    ev100: 10,
    kelvin: 5100,
    backgroundM: 6,
  },
}

export const isPortrait = (id: string): id is LocationId => locations.some((place) => place === id)

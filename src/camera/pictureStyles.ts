import { local } from '../i18n'
import type { Style } from './types'

export const userStyles = ['user1', 'user2', 'user3'] as const
export type UserStyle = (typeof userStyles)[number]
export const isUserStyle = (style: Style): style is UserStyle => style in pictureStyles

// Published FilmTone six-axis recipes. The original files in public/styles are for
// EOS Utility. These controls model their colour response in the simulator.
export const curveInput = [0, 24, 48, 72, 96, 128, 159, 191, 215, 239, 255]
export const pictureStyles = {
  user1: {
    label: local('用户定义 1 · Portra 400 UC', 'User Def. 1 · Portra 400 UC'),
    name: 'Kodak Portra 400 UC',
    file: 'Portra400UC.pf3',
    source: 'https://filmtone.pictures/en/films/kodak-portra-400-uc',
    // Rows in hue order: red, yellow, green, cyan, blue and magenta. H / S / L.
    axes: new Float32Array([-1, -6, 0, 2, -5, 0, 8, -16, 0, -3, -2, 0, 6, 16, 0, 2, -12, 6]),
    curve: new Float32Array([13, 27, 50, 82, 116, 154, 181, 205, 218, 232, 242]),
  },
  user2: {
    label: local('用户定义 2 · Velvia', 'User Def. 2 · Velvia'),
    name: 'Fujifilm X-Trans III Velvia',
    file: 'Velvia.pf3',
    source: 'https://filmtone.pictures/en/films/fujifilm-x-trans-iii-velvia',
    axes: new Float32Array([16, -2, 12, -6, 8, -6, 12, 6, -6, -1, -1, 0, -3, 8, 3, -10, 0, 3]),
    curve: new Float32Array([2, 10, 36, 72, 107, 146, 177, 207, 231, 249, 252]),
  },
  user3: {
    label: local('用户定义 3 · HP5', 'User Def. 3 · HP5'),
    name: 'Ilford HP 5',
    file: 'HP5.pf3',
    source: 'https://filmtone.pictures/en/films/ilford-hp-5',
    axes: new Float32Array([
      0, -100, 0, 0, -100, 0, 0, -100, 0, 0, -100, 0, 0, -100, 0, 0, -100, 0,
    ]),
    curve: new Float32Array([9, 27, 54, 84, 113, 148, 183, 214, 231, 243, 250]),
  },
}

import type { LocationId, Story } from '../types'
import { yuyuantan } from './yuyuantan'
import { summerPalace } from './summer-palace'
import { ditan } from './ditan'
import { palaceSnow } from './palace-snow'
import { beidaihe } from './beidaihe'
import { gallery798 } from './gallery-798'
import { sanlitun } from './sanlitun'
import { hutongCafe } from './hutong-cafe'
import { orchard } from './orchard'
import { bookAisle } from './book-aisle'
import { sunsetCourt } from './sunset-court'
import { atelier } from './atelier'

export const stories: Record<LocationId, Story> = {
  yuyuantan,
  'summer-palace': summerPalace,
  ditan,
  'palace-snow': palaceSnow,
  beidaihe,
  'gallery-798': gallery798,
  sanlitun,
  'hutong-cafe': hutongCafe,
  orchard,
  'book-aisle': bookAisle,
  'sunset-court': sunsetCourt,
  atelier,
}

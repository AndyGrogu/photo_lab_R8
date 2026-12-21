import type { Scene } from 'three'
import type { LocationId } from '../../portrait/types'
import { cherry } from './cherry'
import { ditan } from './ditan'
import { gallery } from './gallery'
import { hutong } from './hutong'
import { kunming } from './kunming'
import { palace } from './palace'
import { sanlitun } from './sanlitun'
import { tide } from './tide'
import { orchard } from './orchard'
import { bookAisle } from './book-aisle'
import { sunsetCourt } from './sunset-court'
import { atelier } from './atelier'

const builders = {
  yuyuantan: cherry,
  'summer-palace': kunming,
  ditan,
  'palace-snow': palace,
  beidaihe: tide,
  'gallery-798': gallery,
  sanlitun,
  'hutong-cafe': hutong,
  orchard,
  'book-aisle': bookAisle,
  'sunset-court': sunsetCourt,
  atelier,
} satisfies Record<LocationId, (scene: Scene) => void | Promise<void>>

/** Metre-scale environments, with no figures. The performer stands at
 * (0, 0, -3.6). Picking, movement and blur all use the same scene geometry. */
export async function buildLocation(scene: Scene, id: LocationId): Promise<void> {
  await builders[id](scene)
}

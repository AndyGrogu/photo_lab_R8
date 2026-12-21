import type { SetId, World } from '../types'
import { people } from './people'
import { coffee } from './urban/coffee'
import { nature } from './nature'
import { traffic } from './motion/traffic'
import { wildlife } from './wildlife/wildlife'
import { waterfall } from './landscapes/waterfall'
import { skyline } from './urban/skyline'
import { studioPortrait } from './studio-portrait'
import { butterfly, crane } from './wildlife/meadow'
import { cat } from './wildlife/rooftop'
import { reef } from './wildlife/reef'
import { gondola } from './motion/gondola'
import { tennis, hoop } from './motion/court'
import { tram } from './motion/tram'
import { arcade } from './urban/arcade'
import { viaduct } from './motion/viaduct'
import { lantern } from './urban/lantern'
import { bookshop } from './urban/bookshop'
import { lighthouse, regatta } from './motion/coast'
import { kites } from './motion/kites'
import { pagoda } from './pagoda'
import { balloon } from './motion/balloon'
import { yellowstone, arches } from './landscapes/parks'
import { tiantan, goldenGate } from './landscapes/landmarks'
import { bund, manhattan } from './landscapes/city'
import { windmill } from './motion/windmill'
import { zhangjiajie, huangshan } from './landscapes/mountains'

export async function createSet(id: SetId): Promise<World> {
  switch (id) {
    case 'zhangjiajie':
      return zhangjiajie()
    case 'huangshan':
      return huangshan()
    case 'yellowstone':
      return yellowstone()
    case 'arches':
      return arches()
    case 'tiantan':
      return tiantan()
    case 'golden-gate':
      return goldenGate()
    case 'bund':
      return bund()
    case 'manhattan':
      return manhattan()
    case 'windmill':
      return windmill()
    case 'pagoda':
      return pagoda()
    case 'balloon':
      return balloon()
    case 'lantern':
      return lantern()
    case 'bookshop':
      return bookshop()
    case 'lighthouse':
      return lighthouse()
    case 'regatta':
      return regatta()
    case 'kites':
      return kites()
    case 'arcade':
      return arcade()
    case 'viaduct':
      return viaduct()
    case 'tram':
      return tram()
    case 'gondola':
      return gondola()
    case 'tennis':
      return tennis()
    case 'hoop':
      return hoop()
    case 'butterfly':
      return butterfly()
    case 'cat':
      return cat()
    case 'crane':
      return crane()
    case 'reef':
      return reef()
    case 'studio-portrait':
      return studioPortrait()
    case 'portrait':
    case 'night-portrait':
    case 'group':
    case 'street':
      return people(id)
    case 'food':
      return coffee()
    case 'bird':
    case 'flower':
      return nature(id)
    case 'wildlife':
      return wildlife()
    case 'waterfall':
      return waterfall()
    case 'skyline':
      return skyline()
    case 'race':
    case 'neon':
      return traffic(id)
  }
}

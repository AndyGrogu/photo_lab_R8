import {
  Color,
  NoColorSpace,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  type Group,
  type Mesh,
} from 'three'
import { paint, randomSequence, tau } from '../../world/sets/common'
import type { LocationId } from '../types'
import { beachTextiles } from '../beach/print'

type Cloth =
  | 'rib'
  | 'wool'
  | 'herringbone'
  | 'linen'
  | 'satin'
  | 'leather'
  | 'sakura'
  | 'lotus'
  | 'jersey'
  | 'crepe'
  | 'broderie'
const fabricByPlace: Record<LocationId, Cloth> = {
  yuyuantan: 'rib',
  'summer-palace': 'satin',
  ditan: 'herringbone',
  'palace-snow': 'wool',
  beidaihe: 'jersey',
  'gallery-798': 'linen',
  sanlitun: 'leather',
  'hutong-cafe': 'rib',
  orchard: 'broderie',
  'book-aisle': 'rib',
  'sunset-court': 'jersey',
  atelier: 'satin',
}

// The swatch repeats in both directions. Keep the coarser pattern legible at
// portrait distances and leave the fibre texture to the camera's mip levels.
export function fabric(base: string, kind: Cloth, horizontal = 1, vertical = 1) {
  const tile = 512
  const map = paint(tile, tile, (c) => {
    const random = randomSequence(6201)
    c.fillStyle = base
    c.fillRect(0, 0, tile, tile)
    if (kind === 'rib') {
      // Twisted pairs of knit stitches between the recessed vertical ribs.
      for (let x = 0; x < tile; x += 16) {
        const shade = c.createLinearGradient(x, 0, x + 16, 0)
        shade.addColorStop(0, '#1b0a1242')
        shade.addColorStop(0.18, '#4b263514')
        shade.addColorStop(0.48, '#fff3da18')
        shade.addColorStop(0.94, '#30101f25')
        shade.addColorStop(1, '#1b0a1242')
        c.fillStyle = shade
        c.fillRect(x, 0, 16, tile)
        c.lineWidth = 1.3
        for (let y = -8; y < tile; y += 8) {
          c.strokeStyle = random() > 0.5 ? '#fff6e32b' : '#2a13211a'
          c.beginPath()
          c.moveTo(x + 3, y)
          c.quadraticCurveTo(x + 5, y + 5, x + 8, y + 7)
          c.quadraticCurveTo(x + 11, y + 5, x + 13, y)
          c.stroke()
        }
      }
    } else if (kind === 'herringbone') {
      for (let y = -12; y <= tile; y += tile / 96) {
        c.lineWidth = 2.1
        c.strokeStyle = random() > 0.4 ? '#ffdec017' : '#2111281d'
        c.beginPath()
        for (let x = 0; x <= tile; x += 16) c.lineTo(x, y + ((x / 16) % 2) * 12)
        c.stroke()
      }
      for (let x = 0; x < tile; x += 128) {
        c.fillStyle = '#4323313c'
        c.fillRect(x, 0, 5, tile)
        c.fillRect(0, x, tile, 5)
        c.fillStyle = '#ffd1a12a'
        c.fillRect(x + 8, 0, 1.8, tile)
        c.fillRect(0, x + 8, tile, 1.8)
      }
    } else if (kind === 'sakura' || kind === 'lotus') {
      // Offset repeat prevents the bouquets lining up with every skirt pleat.
      const spring = kind === 'sakura'
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          c.save()
          c.translate(
            50 + col * 128 + (row % 2) * 28 + random() * 12,
            48 + row * 128 + random() * 30,
          )
          c.rotate(random() * tau)
          c.scale(0.65 + random() * 0.46, 0.9)
          for (let j = 0; j < (spring ? 3 : 2); j++) {
            c.save()
            c.translate(j === 2 ? 23 : -j * 19, j * 13)
            if (j > 0) c.scale(0.58, 0.58)
            for (let i = 0; i < 5; i++) {
              c.rotate(tau / 5)
              c.beginPath()
              c.ellipse(0, -9.2, 5.5, 8, 0, 0, tau)
              c.fillStyle = spring ? '#ffe7dba6' : '#f3edc244'
              c.fill()
            }
            c.fillStyle = spring ? '#fac479' : '#fdd98673'
            c.beginPath()
            c.arc(0, 0, 3.3, 0, tau)
            c.fill()
            c.restore()
          }
          c.restore()
        }
      }
    }
    if (kind === 'linen' || kind === 'crepe' || kind === 'wool') {
      for (let x = 0; x < tile; x += 4) {
        c.fillStyle = random() > 0.56 ? '#fff8e30f' : '#30182114'
        c.fillRect(x, 0, random() + 0.7, tile)
        c.fillRect(0, x, tile, random() + 0.7)
      }
      if (kind === 'crepe') {
        c.strokeStyle = '#1e263a1e'
        for (let x = -tile; x < tile; x += 6.4) {
          c.beginPath()
          c.moveTo(x, 0)
          c.lineTo(x + tile, tile)
          c.stroke()
        }
      }
    }
    if (kind === 'broderie') {
      // Tone-on-tone eyelet embroidery on gathered cotton.
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          c.save()
          c.translate(col * 64 + (row % 2 === 0 ? 14 : 46), row * 64 + 31)
          c.lineWidth = 2
          for (let i = 0; i < 5; i++) {
            c.rotate(tau / 5)
            c.beginPath()
            c.ellipse(0, -7, 2.5, 4.8, 0, 0, tau)
            c.fillStyle = '#1d3b1f33'
            c.fill()
            c.strokeStyle = '#ffffdd5b'
            c.stroke()
          }
          c.restore()
        }
      }
    }
    if (kind === 'jersey') {
      for (let x = 0; x < tile; x += 4) {
        c.fillStyle = x % 8 ? '#ffffff0b' : '#190a130e'
        c.fillRect(x, 0, 1, tile)
      }
    }
    // Slubs and yarn variation are larger than a pixel even after the
    // fine weave disappears into the camera's mip levels.
    const pile = kind === 'wool' || kind === 'herringbone'
    const satin = kind === 'satin' || kind === 'lotus'
    c.lineCap = 'round'
    for (let i = 0; i < (pile ? 7000 : 3000); i++) {
      const x = random() * tile,
        y = random() * tile
      const vertical = satin || kind === 'rib' || random() > 0.5
      const length = (satin ? 22 : pile ? 8 : 14) * random() + 1
      const fuzz = (pile ? 7 : 2) * (random() - 0.5)
      c.lineWidth = 0.6 + random() * (pile ? 2.4 : 1.2)
      c.strokeStyle = random() < 0.48 ? '#fff3d9' : '#261e2a'
      c.globalAlpha = (0.25 + random()) * (satin ? 0.038 : pile ? 0.125 : 0.074)
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + (vertical ? fuzz : length), y + (vertical ? length : fuzz))
      c.stroke()
    }
    c.globalAlpha = 1
    const grain = c.getImageData(0, 0, tile, tile)
    const depth = kind === 'wool' ? 27 : kind === 'satin' ? 6 : 15
    for (let i = 0; i < grain.data.length; i += 4) {
      const noise = (random() - 0.5) * depth
      for (let j = 0; j < 3; j++) grain.data[i + j] = grain.data[i + j]! + noise
    }
    c.putImageData(grain, 0, 0)
  })
  map.wrapS = map.wrapT = RepeatWrapping
  map.repeat.set(horizontal, vertical)
  map.anisotropy = 4
  map.flipY = false
  return map
}

// Keep the fabric relief independent of dye and printed flowers. Three
// samples height in red and microfacet roughness in green.
function weave(kind: Cloth, u: number, v: number) {
  const map = paint(256, 256, (ctx) => {
    const pixels = ctx.createImageData(256, 256)
    const rand = randomSequence(912)
    const knit = kind === 'rib'
    const smooth = kind === 'satin' || kind === 'lotus'
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const i = 4 * (y * 256 + x)
        const thread = (rand() - 0.5) * (smooth ? 12 : kind === 'wool' ? 74 : 38)
        const warp = Math.cos((tau * x) / 8 + 0.22 * Math.sin((tau * y) / 4))
        const weft = Math.cos(
          (tau * (y + (kind === 'herringbone' ? Math.abs((x % 16) - 8) : 0))) / 4,
        )
        const nap =
          Math.sin((tau * x) / 64 + 0.8 * Math.sin((tau * y) / 128)) +
          0.5 * Math.sin((tau * (x + y)) / 32)
        const diagonal = Math.sin((tau * (x * 3 + y * 2)) / 64 + 0.42 * nap)
        const grain =
          kind === 'leather' ? 22 * diagonal * nap : smooth ? 9 * diagonal : 16 * diagonal
        pixels.data[i] = 123 + thread + (knit ? 58 : 19) * warp + 16 * weft + 21 * nap + grain
        pixels.data[i + 1] = 232 + thread * 0.52 - (smooth ? 16 : 10) * nap - 8 * warp
        pixels.data[i + 3] = 255
      }
    ctx.putImageData(pixels, 0, 0)
  })
  map.colorSpace = NoColorSpace
  map.wrapS = map.wrapT = RepeatWrapping
  map.repeat.set(u, v)
  map.flipY = false
  map.anisotropy = 4
  return map
}

export function dressFabrics(model: Group, id: LocationId) {
  if (id === 'beidaihe') beachTextiles(model)
  const cloth = fabricByPlace[id]
  function swatch(part: string, kind: Cloth, u: number, v: number) {
    const piece = model.getObjectByName(part) as Mesh | undefined
    if (!piece || !(piece.material instanceof MeshStandardMaterial)) return
    const source = piece.material
    const silk = kind === 'satin' || kind === 'lotus'
    const knit = kind === 'rib' || kind === 'wool' || kind === 'herringbone'
    const leather = kind === 'leather'
    const relief = weave(kind, u, v)
    // The fibre lobe is tinted with the dye. It follows the key at grazing
    // angles while the diffuse weave remains visible head-on.
    piece.material = new MeshPhysicalMaterial({
      name: source.name,
      side: source.side,
      vertexColors: source.vertexColors,
      map: source.map ?? fabric('#' + source.color.getHexString(), kind, u, v),
      roughness: leather ? 0.69 : silk ? 0.66 : kind === 'jersey' ? 0.87 : 1,
      specularIntensity: leather ? 0.72 : silk ? 0.52 : 0.27,
      sheen: leather ? 0 : silk ? 0.53 : knit ? 0.4 : 0.21,
      sheenColor: source.color.clone().lerp(new Color(0xfff7ef), 0.28),
      sheenRoughness: silk ? 0.47 : knit ? 0.91 : 0.78,
      roughnessMap: relief,
      bumpMap: relief,
      bumpScale: silk ? 0.00063 : knit ? 0.00165 : 0.0011,
    })
    source.dispose()
  }
  swatch('outfit0', cloth, cloth === 'rib' ? 5 : 4, 2.6)
  if (id === 'beidaihe') return
  swatch('neckband', cloth === 'rib' ? 'rib' : 'crepe', 4, 2.5)
  swatch('sleeves', cloth, 2, 2.2)
  swatch('cuffs', cloth === 'wool' ? 'rib' : cloth, 1, 2.2)
  swatch('trousers', 'crepe', 2, 4)
  swatch('yoke', 'crepe', 3, 1.3)
  const skirt: Partial<Record<LocationId, Cloth>> = {
    yuyuantan: 'sakura',
    'summer-palace': 'lotus',
    orchard: 'broderie',
    'sunset-court': 'jersey',
    atelier: 'satin',
    'hutong-cafe': 'crepe',
    sanlitun: 'crepe',
  }
  swatch('skirt', skirt[id] ?? 'wool', 6, id === 'summer-palace' ? 3 : 3.5)
}

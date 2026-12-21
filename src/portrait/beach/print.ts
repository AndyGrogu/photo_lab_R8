import { DoubleSide, MeshStandardMaterial, RepeatWrapping, type Group, type Mesh } from 'three'
import { paint, tau } from '../../world/sets/common'

// Small scattered daisies on a yarn-dyed ground. Stamp complete repeats
// at the seams, including the petals that cross the edge of the swatch.
function daisy(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.rotate(x * 0.27)
  c.scale(r, r)
  for (let i = 0; i < 7; i++) {
    c.rotate(tau / 7)
    c.fillStyle = i % 2 ? '#ecf7ff' : '#fffffb'
    c.beginPath()
    c.ellipse(0, -0.58, 0.2, 0.48, 0.1, 0, tau)
    c.fill()
  }
  c.fillStyle = '#ffcf7e'
  c.beginPath()
  c.arc(0, 0, 0.24, 0, tau)
  c.fill()
  c.restore()
}

export function beachTextiles(model: Group) {
  const jersey = (model.getObjectByName('outfit0') as Mesh).material as MeshStandardMaterial
  const print = paint(512, 512, (c) => {
    c.fillStyle = '#' + jersey.color.getHexString()
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i += 4) {
      c.fillStyle = i % 8 ? '#ffffff17' : '#234e730e'
      c.fillRect(i, 0, 1, 512)
    }
    for (const [x, y, r] of [
      [13, 55, 32],
      [95, 82, 15],
      [276, 4, 21],
      [411, 162, 24],
      [131, 218, 29],
      [18, 319, 14],
      [254, 193, 13],
      [334, 377, 27],
      [395, 339, 12],
      [121, 428, 17],
      [229, 305, 9],
      [455, 472, 13],
    ] as const) {
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) daisy(c, x + dx, y + dy, r)
    }
  })
  print.wrapS = print.wrapT = RepeatWrapping
  print.repeat.set(4.6, 3.55)
  print.anisotropy = 4
  print.flipY = false
  jersey.color.set(0xffffff)
  jersey.map = print

  // Embroidered cotton, with the scalloped border along the cut hem (v = 0).
  const lace = paint(768, 768, (c) => {
    const ground = c.createLinearGradient(0, 0, 0, 768)
    ground.addColorStop(0, '#e4f4fe')
    ground.addColorStop(0.085, '#f2f8fa')
    ground.addColorStop(0.46, '#fffdfa')
    ground.addColorStop(0.85, '#eff7f9')
    ground.addColorStop(1, '#dfecf2')
    c.fillStyle = ground
    c.fillRect(0, 0, 768, 768)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    function sprig(x: number, y: number, size: number, angle: number, alpha: number) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      c.scale(size, size)
      c.globalAlpha = alpha
      c.strokeStyle = '#9bc9db'
      c.fillStyle = '#badcec'
      c.lineWidth = 3.6
      c.beginPath()
      c.moveTo(0, 43)
      c.bezierCurveTo(-16, 30, 13, 16, 0, 0)
      c.stroke()
      for (const k of [-1, 1]) {
        c.save()
        c.translate(0, k > 0 ? 29 : 21)
        c.scale(k, 1)
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(5, -16, 20, -14)
        c.quadraticCurveTo(16, -1, 0, 0)
        c.fill()
        c.restore()
      }
      c.translate(0, -11)
      for (let petal = 0; petal < 5; petal++) {
        c.rotate(tau / 5)
        c.beginPath()
        c.moveTo(0, -4)
        c.bezierCurveTo(-21, -20, -3, -34, 3, -25)
        c.bezierCurveTo(16, -24, 10, -9, 0, -4)
        c.stroke()
        c.beginPath()
        c.ellipse(0, -13, 3, 8, 0, 0, tau)
        c.fill()
      }
      c.beginPath()
      c.arc(0, 0, 4, 0, tau)
      c.fill()
      c.restore()
    }
    // Fine asymmetrical sprays in the ground, a denser floral border below.
    for (const [x, y, size, angle] of [
      [88, 135, 1.1, 0.6],
      [176, 223, 0.56, -0.7],
      [426, 103, 0.72, 0.43],
      [670, 180, 0.9, -0.73],
      [326, 354, 1.05, 0.44],
      [588, 390, 0.57, 0.95],
      [97, 508, 0.65, -0.63],
      [495, 564, 0.91, -0.54],
      [718, 520, 0.58, -0.7],
    ] as const)
      sprig(x, y, size, angle, 0.72)
    for (let i = 0; i < 6; i++) {
      const x = 128 * i
      c.strokeStyle = '#8dbcd6db'
      for (const [y, dip, width] of [
        [662, 80, 4],
        [673, 80, 2.5],
        [11, 18, 3],
      ] as const) {
        c.beginPath()
        c.moveTo(x, y)
        c.bezierCurveTo(x + 20, y + dip, x + 108, y + dip, x + 128, y)
        c.lineWidth = width
        c.stroke()
      }
      sprig(x + 64, 665, 1.2, 0, 0.9)
      sprig(x + 21, 648, 0.58, -0.6, 0.72)
      sprig(x + 107, 648, 0.58, 0.6, 0.72)
      for (let j = 0; j < 8; j++) {
        const t = (j + 0.5) / 8
        c.fillStyle = '#9ecbdb'
        c.beginPath()
        c.arc(x + t * 128, 687 + 240 * t * (1 - t), 3.5, 0, tau)
        c.fill()
      }
    }
  })
  lace.wrapS = RepeatWrapping
  lace.anisotropy = 4
  lace.repeat.x = 4
  const wrap = model.getObjectByName('beachLace') as Mesh
  const fabric = wrap.material as MeshStandardMaterial
  fabric.map = lace
  fabric.color.set(0xfafbf9)
  fabric.roughness = 0.96
  fabric.side = DoubleSide
}

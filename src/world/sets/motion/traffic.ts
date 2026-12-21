import * as T from 'three'
import type { World } from '../../types'
import { SCENES } from '../../catalog'
import { environment, instances, mesh, model, paint, shadowSpot, sun, surface } from '../common'
import { rainyStreet } from '../urban/night'
import { animateCars, finishCar } from './coupe'

function circuit(scene: T.Scene, asphalt: T.Texture) {
  const road = new T.MeshStandardMaterial({ map: asphalt, roughness: 0.91, color: 0xe7e8ed })
  mesh(scene, new T.PlaneGeometry(142, 60), road, [0, 0, -18]).rotation.x = -Math.PI / 2
  const white = new T.MeshStandardMaterial({ color: 0xc0bdb6 })
  const steel = new T.MeshStandardMaterial({ color: 0x8e9399, metalness: 0.42, roughness: 0.53 })
  const dark = new T.MeshStandardMaterial({ color: 0x283545, roughness: 0.75 })
  for (const z of [-17.25, -28.31]) {
    mesh(scene, new T.BoxGeometry(132, 0.018, 0.126), white, [0, 0, z])
    instances(scene, new T.BoxGeometry(1.2, 0.043, 0.86), white, 96, (o, color, i) => {
      o.position.set((i - 48) * 1.2, 0, z + (z < -20 ? -0.52 : 0.52))
      color.setHex(i % 2 === 0 ? 0xe42318 : 0xffffff)
    })
  }
  instances(scene, new T.BoxGeometry(2.3, 0.006, 0.095), white, 25, (o, _, i) => {
    o.position.set((i - 12) * 4.7, 0.002, -19.6)
  })
  // The parallel markings also serve as stationary detail for panning practice.
  const trackSign = paint(1536, 160, (ctx) => {
    ctx.fillStyle = '#102b3c'
    ctx.fillRect(0, 0, 1536, 160)
    ctx.fillStyle = '#edeae0'
    ctx.font = 'italic 900 89px Arial'
    ctx.fillText('APEX', 87, 109)
    ctx.font = 'italic 700 89px Arial'
    ctx.fillText('CIRCUIT', 377, 109)
    ctx.fillStyle = '#ed4023'
    for (let i = 0; i < 6; i++) {
      ctx.save()
      ctx.translate(888 + i * 96, 8)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(63, 0)
      ctx.lineTo(119, 72)
      ctx.lineTo(63, 144)
      ctx.lineTo(0, 144)
      ctx.lineTo(55, 72)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  })
  trackSign.wrapS = T.RepeatWrapping
  trackSign.repeat.x = 11
  mesh(scene, new T.BoxGeometry(108, 1.04, 0.32), dark, [0, 0.52, -32.2])
  mesh(
    scene,
    new T.PlaneGeometry(108, 1),
    new T.MeshStandardMaterial({ map: trackSign }),
    [0, 0.5, -32.03],
  )
  mesh(scene, new T.BoxGeometry(108, 0.048, 0.24), steel, [0, 1.057, -32.2])
  instances(scene, new T.BoxGeometry(0.061, 2.76, 0.064), steel, 30, (o, _, i) => {
    o.position.set((i - 15) * 3.6 - 1, 1.81, -32.56)
  })
  const grid = paint(64, 64, (ctx) => {
    ctx.strokeStyle = '#566471'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(64, 64)
    ctx.moveTo(0, 64)
    ctx.lineTo(64, 0)
    ctx.stroke()
  })
  grid.wrapS = grid.wrapT = T.RepeatWrapping
  grid.repeat.set(453, 11)
  mesh(
    scene,
    new T.PlaneGeometry(108, 2.62),
    new T.MeshBasicMaterial({ map: grid, transparent: true, opacity: 0.52, depthWrite: false }),
    [0, 1.905, -32.55],
  )
  scene.add(new T.HemisphereLight(0xe7f4ff, 0xf9e6dc, 1.53))
  sun(scene, [0, 0, -24], [-7, 11, 6.8], 16, 0xfff4de, 3.05)
  scene.environmentIntensity = 1.15
}

function lamps(car: T.Group) {
  const flare = paint(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.12, '#ffffffa8')
    g.addColorStop(0.39, '#ffffff36')
    g.addColorStop(1, '#ffffff00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  for (const front of [true, false]) {
    const tint = front ? 0xaeecff : 0xff214b
    const luminous = new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(13) })
    const glow = new T.SpriteMaterial({
      map: flare,
      color: tint,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    const x = front ? 1.81 : -1.98
    const y = front ? 0.592 : 0.7
    const z = front ? 0.695 : 0.793
    const headlamp = mesh(car, new T.SphereGeometry(1, 18, 8), luminous, [x, y, z])
    headlamp.scale.set(front ? 0.206 : 0.147, 0.042, 0.077)
    headlamp.rotation.z = front ? -0.1 : 0.03
    const sprite = new T.Sprite(glow)
    sprite.position.set(x, y, z + 0.109)
    sprite.scale.set(1.36, 1.08, 1)
    car.add(sprite)
    const spot = mesh(
      car,
      new T.PlaneGeometry(front ? 4 : 1.45, 3.6),
      new T.MeshBasicMaterial({
        map: flare,
        color: tint,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        opacity: 0.55,
      }),
      [front ? 3.3 : x, 0.012, 1.15],
    )
    spot.rotation.x = -Math.PI / 2
  }
}

export async function traffic(id: 'race' | 'neon'): Promise<World> {
  const scene = new T.Scene()
  const evening = id === 'neon'
  const [coupe, asphalt] = await Promise.all([
    model('red-sports-car', 4.44, 'z'),
    surface('clean_asphalt', 32, 14),
    evening ? undefined : environment(scene, 'autumn_road', 0.55, 97, 1.21),
  ])
  const rain = evening ? rainyStreet(scene, asphalt) : null
  if (!evening) circuit(scene, asphalt)
  const car = new T.Group()
  car.add(coupe)
  coupe.rotation.y = Math.PI / 2
  finishCar(car, evening)
  shadowSpot(car, [0, 0.009, 0], 5.91, 2.74, 0.9)
  shadowSpot(car, [0, 0.01, 0], 4.94, 2.14, 0.62)
  if (evening) lamps(car)
  return procession(scene, car, id, rain)
}

/** A shot samples absolute times that may be negative or out of order. */
export function procession(
  scene: T.Scene,
  car: T.Group,
  id: 'race' | 'neon',
  rain: T.LineSegments | null,
) {
  const evening = id === 'neon'
  const { speed, subjectDistanceM } = SCENES[id]
  const spacing = evening ? 14 : 15.5
  // Identical cars in a procession keep the repeat invisible when shooting wide.
  const convoy = new T.Group()
  convoy.add(car)
  for (const side of [-1, 1]) {
    const neighbour = car.clone()
    neighbour.position.x = side * spacing
    convoy.add(neighbour)
  }
  scene.add(convoy)
  const rotateWheels = animateCars(convoy)
  const subject = new T.Vector3(0, evening ? 0.592 : 0.9, -subjectDistanceM)
  function setTime(seconds: number) {
    const distance = seconds * speed
    const x = T.MathUtils.euclideanModulo(distance + spacing / 2, spacing) - spacing / 2
    subject.x = x
    // Place the headlight or the side window on the nominal subject plane.
    convoy.position.set(evening ? x - 1.81 : x, 0, subject.z - (evening ? 0.809 : 0.776))
    rotateWheels(distance)
    if (rain) rain.position.y = -T.MathUtils.euclideanModulo(seconds * 6.4, 9)
  }
  setTime(0)
  return { scene, subject, setTime }
}

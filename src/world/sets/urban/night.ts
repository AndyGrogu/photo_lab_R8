import * as T from 'three'
import { branch, instances, mesh, paint, randomSequence } from '../common'

function shopWindow(ctx: CanvasRenderingContext2D, i: number, neon: string, random: () => number) {
  ctx.save()
  ctx.translate(i * 384 + 21, 1220)
  ctx.fillStyle = '#090e17'
  ctx.fillRect(-5, -8, 352, 325)
  const lit = ctx.createLinearGradient(0, 0, 0, 305)
  lit.addColorStop(0, neon)
  lit.addColorStop(0.13, i % 2 === 0 ? '#995c46' : '#234560')
  lit.addColorStop(0.53, i % 2 === 0 ? '#472d37' : '#282a47')
  lit.addColorStop(1, '#121121')
  ctx.fillStyle = lit
  ctx.fillRect(3, 6, 336, 286)
  if (i === 7) {
    // A vinyl shop with its sleeves and record on display.
    for (let row = 0; row < 2; row++) {
      for (let j = 0; j < 6; j++) {
        ctx.fillStyle = ['#cc695b', '#253355', '#e4bf7c', '#495476', '#6b7163', '#326c8e'][
          Math.floor(random() * 6)
        ]!
        ctx.fillRect(3 + 56 * j, 127 + row * 67, 50, 50)
        ctx.fillStyle = '#120e1d'
        ctx.beginPath()
        ctx.arc(28 + 56 * j, 152 + row * 67, 16, 0, 2 * Math.PI)
        ctx.fill()
      }
    }
    ctx.fillStyle = '#090c14'
    ctx.beginPath()
    ctx.arc(159, 91, 57, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = neon
    ctx.beginPath()
    ctx.arc(159, 91, 16, 0, 2 * Math.PI)
    ctx.fill()
  } else if (i === 6 || i === 2) {
    for (let j = 0; j < 120; j++) {
      const x = 4 + 332 * random(),
        y = 126 + random() * 74
      ctx.strokeStyle = '#123125'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(x, 250)
      ctx.lineTo(x + 6, y)
      ctx.stroke()
      ctx.fillStyle = ['#ff9e47', '#f66088', '#ffede6', '#59816a'][j % 4]!
      ctx.beginPath()
      ctx.arc(x + 6, y, 3 + 6 * random(), 0, 2 * Math.PI)
      ctx.fill()
    }
    ctx.fillStyle = '#3e2936'
    ctx.fillRect(3, 208, 336, 84)
  } else {
    // Pendant lights and shelves vary from one storefront to the next.
    for (let j = 0; j < 4; j++) {
      const x = 45 + j * 81,
        y = 45 + 28 * random()
      ctx.fillStyle = '#18131b'
      ctx.fillRect(x - 2, 4, 4, y)
      ctx.beginPath()
      ctx.arc(x, y, 21, Math.PI, 2 * Math.PI)
      ctx.fill()
      const spot = ctx.createRadialGradient(x, y, 0, x, y, 62)
      spot.addColorStop(0, '#fff0b2')
      spot.addColorStop(0.24, '#ff9f42aa')
      spot.addColorStop(1, '#ff5d1300')
      ctx.fillStyle = spot
      ctx.fillRect(x - 60, y, 120, 68)
    }
    for (let row = 0; row < 2; row++) {
      ctx.fillStyle = '#141424'
      ctx.fillRect(3, 133 + 42 * row, 336, 7)
      for (let j = 0; j < 22; j++) {
        const h = 16 + random() * 17
        ctx.fillStyle = ['#21182c', '#48303e', '#7a5144', '#253641'][Math.floor(random() * 4)]!
        ctx.fillRect(9 + 15 * j, 133 + 42 * row - h, 8 + 3 * random(), h)
      }
    }
    ctx.fillStyle = '#171321'
    ctx.fillRect(3, 204, 336, 87)
    ctx.fillStyle = '#74414a'
    ctx.fillRect(3, 198, 336, 7)
  }
  ctx.fillStyle = '#101321'
  for (const x of [110, 219]) ctx.fillRect(x, 5, 9, 298)
  ctx.fillRect(3, 28, 336, 6)
  ctx.fillRect(3, 258, 336, 9)
  ctx.fillStyle = '#eee5bf17'
  for (let k = 0; k < 3; k++) {
    ctx.beginPath()
    ctx.moveTo(10 + 110 * k, 33)
    ctx.lineTo(90 + 110 * k, 33)
    ctx.lineTo(28 + 110 * k, 248)
    ctx.lineTo(10 + 110 * k, 248)
    ctx.fill()
  }
  ctx.restore()
}

function buildings() {
  const random = randomSequence(7588)
  const map = paint(3072, 1536, (ctx) => {
    ctx.fillStyle = '#0d1a31'
    ctx.fillRect(0, 0, 3072, 1536)
    const shops = ['夜茶', '小巷食堂', '滙光', '夜市', '旅店', '月光影院', '花店', '唱片行']
    const colors = [
      '#ff6956',
      '#20d5f0',
      '#fe945c',
      '#ff3a78',
      '#0bdecb',
      '#fc4a7a',
      '#ffb055',
      '#23d8fd',
    ]
    for (let i = 0; i < 8; i++) {
      const x = i * 384
      const color = colors[i]!
      ctx.fillStyle = i % 2 ? '#192633' : '#1c1d2d'
      ctx.fillRect(x + 12, 0, 360, 1536)
      for (let j = 0; j < 4; j++) {
        for (let k = 0; k < 3; k++) {
          const y = 66 + j * 251
          ctx.fillStyle = random() > 0.47 ? '#06121e' : random() > 0.55 ? '#ac614b' : '#146980'
          ctx.fillRect(x + 33 + k * 112, y, 99, 139)
          ctx.fillStyle = '#111a2b'
          ctx.fillRect(x + 81 + k * 112, y, 4, 139)
          ctx.fillRect(x + 33 + k * 112, y + 35, 99, 5)
        }
        ctx.fillStyle = '#172331'
        ctx.fillRect(x, 228 + j * 251, 384, 14)
      }
      shopWindow(ctx, i, color, random)
      ctx.strokeStyle = color
      ctx.lineWidth = 5
      ctx.shadowColor = color
      ctx.shadowBlur = 23
      ctx.strokeRect(x + 21, 1070, 342, 118)
      ctx.fillStyle = color
      ctx.font = 'bold 63px "Microsoft YaHei", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(shops[i]!, x + 192, 1155)
      ctx.shadowBlur = 0
      if (i % 2 === 0) {
        ctx.fillStyle = '#16111f'
        ctx.fillRect(x + 17, 685, 96, 367)
        ctx.shadowBlur = 16
        ctx.strokeRect(x + 22, 689, 85, 357)
        ctx.font = 'bold 63px "Microsoft YaHei", sans-serif'
        ctx.fillStyle = color
        const characters = ['營', '業', '中']
        characters.forEach((s, j) => ctx.fillText(s, x + 65, 791 + j * 109))
        ctx.shadowBlur = 0
      }
    }
  })
  map.wrapS = T.RepeatWrapping
  map.repeat.x = 4
  return map
}

function skyline(scene: T.Scene) {
  const random = randomSequence(701)
  const windows = paint(192, 384, (ctx) => {
    ctx.fillStyle = '#10182a'
    ctx.fillRect(0, 0, 192, 384)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 20; j++) {
        ctx.fillStyle = random() > 0.29 ? '#1c2844' : random() > 0.49 ? '#97bad7' : '#ffd095'
        ctx.fillRect(5 + i * 24, 5 + j * 19, 14, 8)
      }
  })
  const block = new T.MeshBasicMaterial({ map: windows })
  instances(scene, new T.BoxGeometry(), block, 40, (o, color, i) => {
    const side = i % 2 === 0 ? -1 : 1
    const across = i < 24
    const u = across ? Math.floor(i / 2) - 5.5 : Math.floor((i - 24) / 2) - 3.5
    const h = 17 + 24 * random()
    o.scale.set(10.2, h, 10.2)
    o.position.set(across ? u * 10 : side * 54, h / 2, across ? side * (33 + random() * 6) : u * 10)
    color.setScalar(0.28 + 0.39 * random())
  })
}

/** Reflect the actual shop coordinates into the road. Rain and the normal grain
 * break up the reflection, without rendering the scene twice on every shutter sample. */
export function rainyStreet(scene: T.Scene, asphalt: T.Texture) {
  const facade = buildings()
  const street = new T.MeshBasicMaterial({ map: facade, color: new T.Color(1.64, 1.64, 1.64) })
  mesh(scene, new T.PlaneGeometry(128, 16), street, [0, 8, -19])
  mesh(scene, new T.PlaneGeometry(128, 16), street, [6, 8, 19]).rotation.y = Math.PI
  skyline(scene)
  const wet = new T.ShaderMaterial({
    uniforms: { uRoad: { value: asphalt }, uWall: { value: facade } },
    vertexShader: `
    varying vec3 vPoint;
    void main(){
      vPoint=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(vPoint,1.);
    }`,
    fragmentShader: `
    uniform sampler2D uRoad;
    uniform sampler2D uWall;
    varying vec3 vPoint;
    void main(){
      vec3 dir=normalize(vPoint-cameraPosition);
      vec2 uv=vPoint.xz*.26;
      vec3 ground=texture2D(uRoad,uv).rgb;
      float ripple=texture2D(uRoad,uv*vec2(0.4,3.)).r-0.11;
      float face=dir.z>0.?1.:-1.;
      float t=max(0.,(19.-face*vPoint.z)/max(0.0001,abs(dir.z)));
      float hitX=vPoint.x+dir.x*t;
      vec2 reflected=vec2(face>0.?6.-hitX:hitX,-dir.y*t)/vec2(32.,16.);
      vec2 spread=vec2(.009,.085)*(0.4+2.*abs(dir.y));
      vec2 point=reflected+spread*(ripple*6.-0.18);
      vec3 mirror=vec3(0.);
      for(int i=-3;i<=3;i++){
        mirror+=texture2D(uWall,point+vec2(0.,spread.y*float(i)*.43),1.25).rgb;
      }
      float power=pow(1.-abs(dir.y),2.)*(1.-smoothstep(0.88,1.,reflected.y))*step(0.01,t);
      vec3 rgb=ground*vec3(.18,.23,.35)+mirror/7.*power*(.28+3.*ground.r);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`,
  })
  wet.addEventListener('dispose', () => asphalt.dispose())
  mesh(scene, new T.PlaneGeometry(126, 80), wet, [0, 0, 0]).rotation.x = -Math.PI / 2
  const trim = new T.MeshStandardMaterial({ color: 0x3d4155, roughness: 0.44 })
  mesh(scene, new T.BoxGeometry(128, 0.19, 2.4), trim, [0, 0.07, -17.93])
  mesh(scene, new T.BoxGeometry(128, 0.19, 2.4), trim, [0, 0.07, 17.93])
  instances(scene, new T.BoxGeometry(0.143, 15, 0.38), trim, 32, (o, _, i) => {
    o.position.set((i - 16) * 4, 7.5, -18.82)
  })
  mesh(scene, new T.BoxGeometry(128, 0.13, 0.74), trim, [0, 3.34, -18.6])
  for (const x of [0.52, 2, 3.48]) {
    const lantern = new T.MeshBasicMaterial({ color: new T.Color(1.85, 0.11, 0.034) })
    mesh(scene, new T.CylinderGeometry(0.038, 0.038, 0.47, 8), trim, [x, 3.08, -18.44])
    mesh(scene, new T.SphereGeometry(1, 16, 12), lantern, [x, 2.77, -18.44]).scale.set(
      0.133,
      0.2,
      0.133,
    )
    mesh(scene, new T.CylinderGeometry(0.079, 0.079, 0.045, 10), trim, [x, 2.58, -18.44])
  }
  const stripe = new T.MeshBasicMaterial({ color: 0x8f8d7b })
  instances(scene, new T.BoxGeometry(2.4, 0.006, 0.1), stripe, 27, (o, _, i) => {
    o.position.set((i - 13) * 4 + 0.71, 0.003, -9.2)
  })
  for (let i = 0; i < 3; i++) {
    const y = 4.04 + i * 0.32
    branch(
      scene,
      [
        [-14, y + 1, -17],
        [-7, y + 0.4, -16],
        [2, y, -16],
        [10, y + 0.75, -17],
      ],
      0.025,
      trim,
    )
  }
  scene.background = new T.Color(0x0e1730)
  const env = paint(512, 256, (ctx) => {
    ctx.fillStyle = '#22334a'
    ctx.fillRect(0, 0, 512, 256)
    ctx.drawImage(facade.image, 0, 32, 512, 127)
    ctx.fillStyle = '#d7246d'
    ctx.fillRect(32, 97, 104, 12)
    ctx.fillStyle = '#57efff'
    ctx.fillRect(283, 65, 76, 10)
  })
  env.mapping = T.EquirectangularReflectionMapping
  scene.environment = env
  scene.environmentIntensity = 2.3
  scene.add(new T.HemisphereLight(0xcad6ff, 0xff607a, 0.94))
  const blue = new T.DirectionalLight(0x53d9ff, 2.13)
  blue.position.set(3, 2, 1)
  const pink = new T.DirectionalLight(0xff3377, 3.9)
  pink.position.set(-2, 2, -3)
  scene.add(blue, pink)
  const random = randomSequence(352)
  const drops: number[] = []
  for (let i = 0; i < 1900; i++) {
    const x = random() * 22 - 11,
      y = random() * 9,
      z = -3 - random() * 14
    for (const layer of [0, 9]) drops.push(x, y + layer, z, x - 0.002, y + layer + 0.022, z)
  }
  const rain = new T.LineSegments(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(drops, 3)),
    new T.LineBasicMaterial({
      color: 0xb6d8f6,
      transparent: true,
      opacity: 0.18,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  rain.raycast = () => {}
  scene.add(rain)
  return rain
}

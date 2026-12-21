// Film the running 3-D rig on its own animation clock. Each frame comes from
// Sensor.capture with the same camera and lens model used by the shutter.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { withRenderer } from '../render/renderer.mjs'
import { guideDir } from '../edition.mjs'

// Start each continuous shot from a lesson on the same support or from
// an earlier spoken cue. Change supports only between shots.
const sequence = [
  [218, 219, 'waist', '抬手拂发', '手腕放松', '让眼神跟过来'],
  [221, 222, 'threeQuarter', '湖畔遮光', '保留掌缘', '不挡住眉眼'],
  ['arms', 225, 'full', '背影里的摆臂', '右臂往前送', '留住步子和长影'],
  [230, 231, 'waist', '雪中拢领', '指尖靠近围巾', '肩膀放松'],
  ['arms', 233, 'full', '坐在沙滩', '手肘先走，手腕跟上', '手指顺着膝盖垂下来'],
  ['arms', 234, 'full', '倚着海风', '右掌轻撑，肩膀放松', '脚跟着地，脚尖向外转'],
  ['eyes', 236, 'waist', '海边回眸', '目光先转过来', '肩膀再轻轻跟上'],
  [239, 240, 'waist', '展厅侧光', '双臂轻轻交叠', '眼睛转向光源'],
  ['eyes', 243, 'bust', '霓虹街角', '视线落向屏幕', '保留脸旁的夜色'],
  ['arms', 247, 'waist', '窗边坐姿', '身体坐稳', '指尖轻触鬓发'],
  [249, 250, 'waist', '树下侧身', '收回掌心', '留出发梢的空间'],
  ['eyes', 254, 'waist', '书店小坐', '目光落到书页', '等下巴轻轻收起'],
  [257, 259, 'full', '换步持拍', '拍框不出画', '看前脚如何落地'],
  ['arms', 262, 'waist', '迎着窗光', '轻托另一侧手肘', '抬头时松开肩颈'],
  [235, 235, 'bust', '一杯冰茶', '看眼角和嘴角', '在笑意刚起时按下'],
]
const full = process.argv.includes('--video')
const selected = process.argv
  .slice(2)
  .filter((s) => !s.startsWith('--'))
  .map(Number)
const fps = 24
const root = 'test-results/portrait-motion'
const frames = join(root, 'frames')
await mkdir(frames, { recursive: true })
const log = []
let offset = 0
const packet = (url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
const add = async (data, count) => {
  const bytes = packet(data)
  for (let i = 0; i < count; i++)
    await writeFile(join(frames, String(offset++).padStart(4, '0') + '.jpg'), bytes)
}
await withRenderer('courses/verify-lessons', async ({ page }) => {
  await page.evaluate(async () => {
    const { Studio } = await import('/src/studio/Studio.ts')
    const studio = new Studio(document.createElement('canvas'))
    studio.active = false
    window.rig = studio
  })
  for (const [index, [from, id, crop, title, cue1, cue2]] of sequence.entries()) {
    if (selected.length && !selected.includes(id)) continue
    const timing = id === from
    const scene = await page.evaluate(
      async ({ id, from, crop }) => {
        const { setup } = await import('/src/studio/Studio.ts')
        const { chapters, lessons } = await import('/src/courses/index.ts')
        const { CAST } = await import('/src/portrait/catalog.ts')
        const { stories } = await import('/src/portrait/stories/index.ts')
        const { planPosition, placeCamera, eyePoint } =
          await import('/src/portrait/scene/framing.ts')
        const { duration } = await import('/src/portrait/rig/reaction.ts')
        const { lensForFocalLength, updateCamera } = await import('/src/camera/index.ts')
        const s = window.rig
        const task = lessons[id - 1]
        const key = task.scene
        const target = setup(key, task, true)
        const look = stories[key].looks[task.look]
        const f = crop === 'full' ? 4 : look.view.f
        const lens = crop === 'full' ? 46 : look.view.lens
        const onSand = ['sand', 'recline'].includes(look.pose.stance)
        const view = {
          ...look.view,
          crop,
          lens,
          f,
          vertical: false,
          eyeX: onSand ? look.view.eyeX : 0.49,
        }
        target.state = updateCamera(target.state, {
          lens: lensForFocalLength(lens),
          focalLengthMm: lens,
          aperture: f,
        })
        target.point = eyePoint(key, view, look.pose.stance)
        target.pose = placeCamera(planPosition(key, view, look.pose.stance))
        target.vertical = false
        await s.load(key, target)
        s.apply(target)
        s.focus.prefocused = true
        if (id !== from) {
          const { cuePose } = await import('/src/portrait/direction/coaching.ts')
          const first =
            typeof from === 'number'
              ? setup(key, lessons[from - 1], true).direction.model
              : cuePose(look.pose, from === 'eyes' ? 2 : 1)
          s.sensor.poseActor(first)
          s.measure()
          s.sensor.poseActor(target.direction.model, true)
        }
        window.actionStart = performance.now()
        const sheet = document.createElement('canvas')
        sheet.width = 5 * 429 + 16
        sheet.height = 286
        window.sheet = sheet
        return {
          location: CAST[key].place.zh,
          chapter: chapters.findIndex((chapter) => chapter.id === task.chapter) + 1,
          seconds: id === from ? duration : 0.55,
          pose: s.pose,
          lens,
          f,
        }
      },
      { id, from, crop },
    )
    const count = full ? Math.round(scene.seconds * fps * (timing ? 1 : 2)) : 8
    const records = []
    for (let frame = 0; frame <= count; frame++) {
      const result = await page.evaluate(
        async ({ scene, timing, frame, count, index, title, cue1, cue2, id, full, total }) => {
          const s = window.rig
          const t = frame / count
          const moment = t * scene.seconds
          if (timing) s.setMoment(moment)
          else s.sensor.advancePose(window.actionStart + 1000 * moment)
          s.measure()
          const photo = await s.sensor.capture(s.frame, full ? 1170 : 750)
          const image = await createImageBitmap(photo.image)
          const sheet = window.sheet
          const step = Math.round(t * 4)
          if (frame === Math.round((step * count) / 4)) {
            sheet.getContext('2d').drawImage(image, step * 433, 0, 429, 286)
          }
          const data = {
            moment,
            eye: s.frame.eyeTarget,
            headFocus: s.frame.direction.headFocus,
            prop: s.frame.direction.propMargin,
            focus: s.frame.settings.focusDistanceM,
            near: s.frame.direction.focusPlaneM,
            pose: s.frame.pose,
            headroom: s.frame.direction.top,
            hair: s.sensor.actor.root.getObjectByName('Hair')?.morphTargetInfluences?.slice() ?? [],
          }
          if (frame === count) data.strip = sheet.toDataURL('image/jpeg', 0.956)
          if (full) {
            const canvas = document.createElement('canvas')
            canvas.width = 1440
            canvas.height = 810
            const c = canvas.getContext('2d')
            c.fillStyle = '#151819'
            c.fillRect(0, 0, 1440, 810)
            c.drawImage(image, 15, 15, 1170, 780)
            const text = (value, y, size = 22, color = '#eae6db', weight = 400) => {
              c.font = weight + ' ' + size + 'px "Microsoft YaHei", sans-serif'
              c.fillStyle = color
              c.fillText(value, 1214, y, 199)
            }
            const pale = '#acb4b3',
              coral = '#fc8a63'
            text('R8 Photo Lab', 67, 23, '#f3eee3', 700)
            text('人像专题    /    第 ' + scene.chapter + ' 章', 100, 16, pale)
            text(
              String(index + 1).padStart(2, '0') + '    /    ' + String(total).padStart(2, '0'),
              235,
              17,
              coral,
              600,
            )
            text(title, 295, 32, '#fffaf1', 600)
            text(scene.location, 342, 18, pale)
            text(cue1, 420, 21)
            text(cue2, 454, 21)
            text('第 ' + id + ' 课', 615, 18, pale)
            text(scene.lens + ' mm    F' + scene.f, 655, 23)
            text(timing ? '笑容计时   1×' : '动作慢放   0.5×', 727, 18, pale)
            c.fillStyle = '#3e4544'
            c.fillRect(1214, 755, 197, 3)
            c.fillStyle = coral
            c.fillRect(1214, 755, 197 * t, 3)
            data.image = canvas.toDataURL('image/jpeg', 0.965)
          }
          image.close()
          return data
        },
        { scene, timing, frame, count, index, title, cue1, cue2, id, full, total: sequence.length },
      )
      const { image, strip, ...record } = result
      if (strip)
        await writeFile(join(root, id + (timing ? '-smile' : '') + '-strip.jpg'), packet(strip))
      if (full) await add(image, frame === 0 ? 6 : frame === count ? 13 : 1)
      records.push(record)
      assert.deepEqual(record.pose, scene.pose)
      assert.notEqual(
        !!record.eye,
        record.headFocus,
        'Incorrect target on ' + id + ' frame ' + frame,
      )
      assert.ok(
        Math.abs(record.focus - record.near) < 0.0001,
        'Visible target not in focus on ' + id + ' frame ' + frame,
      )
    }
    console.log(
      id,
      title,
      records.length,
      'frames',
      'min top',
      Math.min(...records.map((r) => r.headroom)).toFixed(3),
    )
    log.push({ id, from, title, scene, records })
  }
  await page.evaluate(() => window.rig.dispose())
})
await writeFile(join(root, 'motion.json'), JSON.stringify(log, null, 2))
if (full) {
  const output = selected.length ? root : guideDir
  await mkdir(output, { recursive: true })
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-nostdin',
      '-y',
      '-framerate',
      String(fps),
      '-i',
      join(frames, '%04d.jpg'),
      '-frames:v',
      String(offset),
      '-c:v',
      'libx264',
      '-crf',
      '16',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      join(output, '动作与神情.mp4'),
    ],
    { windowsHide: true },
  )
  console.log('Saved', offset, 'frames', offset / fps, 'seconds')
}

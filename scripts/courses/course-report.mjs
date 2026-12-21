import {
  lessonsTotal,
  scenesTotal,
  backViews,
  propLessons,
  seats,
  expectedLight,
} from './course-coverage.mjs'
import { createServer } from 'vite'
import { guideDir } from '../edition.mjs'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  cacheDir: 'test-results/.vite-report',
})
try {
  const [
    rows,
    { lessons, courseOrder },
    { SCENES },
    { lightNames, propNames },
    { phrases },
    { stories },
    { cameraLabel, LENSES, shutterLabel, movieModeLabel, movieMode },
  ] = await Promise.all([
    readFile('test-results/lessons/render.json', 'utf8').then(JSON.parse),
    server.ssrLoadModule('/src/courses/index.ts'),
    server.ssrLoadModule('/src/world/catalog.ts'),
    server.ssrLoadModule('/src/portrait/session.ts'),
    server.ssrLoadModule('/src/portrait/direction/phrases.ts'),
    server.ssrLoadModule('/src/portrait/stories/index.ts'),
    server.ssrLoadModule('/src/camera/index.ts'),
  ])
  assert.equal(lessons.length, lessonsTotal)
  assert.equal(Object.keys(SCENES).length, scenesTotal)
  assert.equal(rows.length, lessons.length)
  const csv = [
    '课号,章,练习,Lesson,PDF页码,场景,Scene,类别,对照实验,照片风格,任务要求亲自按键,镜头,示范模式,焦距_mm,光圈_f,快门,快门_s,ISO,自动决定的参数,对焦方式,对焦距离_m,测光_EV100,白平衡参考_K,三脚架,示范得分,起始分,示范选择理由,佳能手册,目标焦平面_m,对焦偏差_mm,对焦目标,光位,姿势,手势,手持道具,镜头高度_m,机位半径_m,绕拍角度_deg,画幅,曝光偏差_EV,平均亮度,道具最小边距_pct',
  ]
  const check = (v) => {
    assert.notEqual(v, undefined)
    return typeof v === 'number' ? v : '"' + String(v).replaceAll('"', '""') + '"'
  }
  let operations = 0
  const names = new Set()
  for (const [i, r] of rows.sort((a, b) => a.lesson - b.lesson).entries()) {
    const l = lessons[i],
      s = r.settings,
      scene = SCENES[r.scene]
    assert.equal(l.id, r.lesson)
    assert.equal(l.scene, r.scene)
    assert.equal(r.errors.length, 0)
    assert.equal(r.score, 100)
    assert.ok(r.initial < 80)
    const p = r.portrait
    if (l.look !== undefined) {
      const { view, pose } = stories[l.scene].looks[l.look]
      assert.ok(p)
      assert.equal(s.lens, l.demo.lens)
      assert.equal(s.focalLengthMm, l.demo.focalLengthMm)
      assert.equal(s.aperture, l.demo.aperture)
      assert.ok(p.focusPlaneM > 0 && p.planeErrorM < 0.0001)
      assert.equal(p.focusTarget, backViews.includes(l.id) ? 'head' : 'eye')
      assert.equal(p.light, view.light ?? 'ambient')
      assert.equal(p.light, expectedLight(l.id))
      assert.equal(p.stance, seats[l.id] ?? pose.stance)
      assert.equal(p.hands, pose.hands)
      assert.equal(p.hands === 'hold', propLessons.includes(l.id))
      if (propLessons.includes(l.id)) assert.ok(p.propMargin >= 0.008, 'Prop margin in ' + l.id)
      assert.equal(p.vertical, view.vertical)
      assert.ok(
        Math.abs(p.bearing - view.bearing) < 0.01 && Math.abs(p.height - view.height) < 0.001,
        'Stale viewpoint in lesson ' + l.id,
      )
    }
    const op = l.goals.some((g) => g.type === 'operation')
    if (op) operations++
    names.add(scene.name.zh)
    const label = (k) => cameraLabel(k, s[k], 'zh', s)
    const mode = r.movie
      ? movieModeLabel(movieMode(s), 'zh')
      : s.mode === 'SCN'
        ? 'SCN · ' + label('scn')
        : s.mode === 'Filter'
          ? label('filter')
          : ['C1', 'C2'].includes(s.mode)
            ? s.mode + ' · ' + s.actualMode
            : s.mode
    const auto = [s.autoAperture && '光圈', s.autoShutter && '快门', s.autoIso && 'ISO']
      .filter(Boolean)
      .join('、')
    const line = [
      r.lesson,
      l.chapter,
      l.title.zh,
      l.title.en,
      courseOrder.indexOf(l) + 7,
      scene.name.zh,
      scene.name.en,
      r.movie ? '短片' : '照片',
      r.reference ? 'A/B' : '',
      label('style'),
      op ? '是' : '否',
      LENSES[s.lens].name,
      mode,
      s.focalLengthMm,
      s.aperture,
      shutterLabel(s.shutterSeconds).replace('″', '') + ' s',
      s.shutterSeconds,
      s.iso,
      auto || '—',
      label('af'),
      +s.focusDistanceM.toFixed(3),
      +r.meter.toFixed(2),
      s.wbKelvin,
      s.tripod ? '是' : '否',
      r.score,
      r.initial,
      l.why.zh,
      'https://cam.start.canon/zh/C013/manual/html/' + l.manual,
      p ? +p.focusPlaneM.toFixed(3) : '',
      p ? +(1000 * p.planeErrorM).toFixed(3) : '',
      p ? (p.focusTarget === 'head' ? '后脑' : '近眼') : '',
      p ? lightNames[p.light].zh : '',
      p ? phrases.stance[p.stance].label.zh : '',
      p ? phrases.hands[p.hands].label.zh : '',
      p?.hands === 'hold' ? propNames[l.scene].zh : '',
      p ? +p.height.toFixed(2) : '',
      p ? +p.radius.toFixed(3) : '',
      p ? +p.bearing.toFixed(1) : '',
      p ? (p.vertical ? '竖幅' : '横幅') : '',
      +r.exposure.toFixed(2),
      +r.luma.toFixed(3),
      p?.propMargin === undefined ? '' : +(p.propMargin * 100).toFixed(2),
    ]
    assert.equal(line.length, csv[0].split(',').length)
    csv.push(line.map(check).join(','))
  }
  assert.equal(operations, 43)
  assert.equal(names.size, Object.keys(SCENES).length)
  assert.ok(!csv.join('').includes('undefined'))
  const output = process.argv[2] ?? guideDir
  await mkdir(output, { recursive: true })
  await writeFile(output + '/lessons.csv', '\uFEFF' + csv.join('\r\n') + '\r\n')
  console.log(
    'PASS',
    csv.length - 1,
    'lessons,',
    names.size,
    'scenes,',
    operations,
    'graded control paths',
  )
} finally {
  await server.close()
}

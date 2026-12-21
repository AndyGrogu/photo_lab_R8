import { PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, test } from 'vitest'
import { lessons } from '../../src/courses'
import { settingReason } from '../../src/courses/reasons'
import { computeFrame, freshFocus, viewpoint, type Frame } from '../../src/studio/frame'
import { setup } from '../../src/studio/Studio'
import { SCENES } from '../../src/world/catalog'
import { foxPosition } from '../../src/world/sets/wildlife/fox-motion'

/** Run the same resolved preset through the live frame path, without a renderer. */
function at(id: number, demo = true): Frame {
  const lesson = lessons[id - 1]!
  const { state, pose, seconds, movie, lighting } = setup(lesson.scene, lesson, demo)
  const base = SCENES[lesson.scene]
  const info = lighting
    ? { ...base, lighting, ev100: lighting.ev100, kelvin: lighting.kelvin }
    : base
  const { x, y, z } = info.id === 'wildlife' ? foxPosition(seconds) : viewpoint(info, 0)
  return computeFrame(
    new PerspectiveCamera(),
    state,
    info,
    pose,
    new Vector3(x, y, z),
    seconds,
    freshFocus(),
    movie ?? null,
  )
}

describe('bilingual setting explanations', () => {
  test('camera, Quick Control and movie fields have compact explanations', () => {
    const still = at(55),
      movie = at(145)
    const photoFields = [
      'mode',
      'lens',
      'focalLengthMm',
      'aperture',
      'shutterSeconds',
      'iso',
      'compensation',
      'programShift',
      'focusDistanceM',
      'isOn',
      'tripod',
      'af',
      'afArea',
      'subject',
      'eye',
      'drive',
      'metering',
      'shutterMode',
      'antiFlicker',
      'wb',
      'style',
      'filter',
      'shootFilter',
      'filterLevel',
      'miniaturePosition',
      'servoWhole',
      'vehicleSpot',
      'displaySimulation',
      'exposureStep',
      'isoStep',
      'aeb',
      'aebOrder',
      'hdr',
      'focusBracket',
      'autoIsoMax',
      'minShutter',
      'jpeg',
      'area',
      'assist',
      'wbAB',
      'wbGM',
      'clarity',
      'alo',
      'aloDisableManual',
    ]
    for (const [frame, fields] of [
      [still, photoFields],
      [
        movie,
        [
          'fps',
          'resolution',
          'system',
          'recordSize',
          'crop',
          'digitalZoom',
          'digitalIs',
          'autoSlow',
          'movieFilter',
          'movieTimer',
        ],
      ],
    ] as const)
      for (const field of fields) {
        const en = settingReason(field, frame, 'en')
        const zh = settingReason(field, frame, 'zh')
        expect(en, field).toMatch(/[A-Za-z]/)
        expect(zh, field).toMatch(/[\u4e00-\u9fff]/)
        expect(en, field).not.toMatch(/[\u4e00-\u9fff]/)
        expect(en.length, field).toBeLessThan(110)
        expect(zh.length, field).toBeLessThan(50)
      }
    expect(settingReason('unknown', still, 'zh')).toBe('')
    expect(settingReason('movieTimer', still, 'en')).toBe('')
    expect(settingReason('mic', movie, 'zh')).toBe('')
  })

  test('uses the active depth limits and lens focus limit in metres', () => {
    const close = at(16, false)
    expect(close.tooClose).toBe(true)
    expect(settingReason('lens', close, 'en')).toContain(String(close.settings.minFocusM))
    expect(settingReason('lens', at(16), 'en')).not.toContain('Step back')
    expect(settingReason('aperture', at(23), 'zh')).toContain('毫米')
    expect(settingReason('aperture', at(23), 'zh')).not.toBe(
      settingReason('aperture', at(23, false), 'zh'),
    )
    expect(settingReason('aperture', at(26), 'en')).toContain('infinity')
    expect(settingReason('aperture', at(21), 'en')).not.toBe(
      settingReason('aperture', at(21, false), 'en'),
    )
  })

  test('compensation advice follows the snow exposure, not just the scene name', () => {
    const baseline = at(47, false)
    const brighter = at(47)
    expect(settingReason('compensation', baseline, 'zh')).toContain('加补偿')
    expect(settingReason('compensation', brighter, 'zh')).toContain('雪已经够亮')
    expect(settingReason('metering', at(49), 'zh')).toContain('中央')
    expect(settingReason('metering', at(49, false), 'zh')).toContain('背景')
  })

  test('advice responds to motion, framing, and selected shutter duration', () => {
    expect(settingReason('shutterSeconds', at(31), 'en')).not.toBe(
      settingReason('shutterSeconds', at(32), 'en'),
    )
    expect(settingReason('shutterSeconds', at(129), 'en')).not.toBe(
      settingReason('shutterSeconds', at(130), 'en'),
    )
    expect(settingReason('af', at(115), 'en')).toContain('One-Shot')
    expect(settingReason('af', at(116), 'en')).toContain('Servo')
    expect(settingReason('subject', at(118), 'zh')).toContain('狐狸')
    expect(settingReason('area', { ...at(15), area: '1.6×' }, 'en')).toContain('640 mm')
  })

  test('distinguishes AUTO, a capped ISO, and a set light temperature', () => {
    expect(settingReason('iso', at(70), 'zh')).toContain('400')
    expect(settingReason('iso', at(43, false), 'en')).toContain('limit')
    expect(settingReason('wb', at(142), 'en')).toContain('3200 K')
    expect(settingReason('wb', at(73), 'en')).not.toBe(settingReason('wb', at(74), 'en'))
  })

  test('movie exposure, slow motion, and accelerated playback use the selected rates', () => {
    expect(settingReason('shutterSeconds', at(146), 'en')).toContain('50%')
    expect(settingReason('fps', at(148), 'en')).toContain('4 seconds')
    expect(settingReason('miniatureSpeed', at(152), 'zh')).toContain('10 秒')
    expect(settingReason('digitalIs', at(150, false), 'en')).toContain('lens IS')
    expect(settingReason('digitalIs', at(150), 'en')).toContain('crops')
  })

  test('uses the lighting frequency and highlights changes to colour and edge contrast', () => {
    expect(settingReason('antiFlicker', at(193, false), 'zh')).toContain('电子前帘')
    expect(settingReason('antiFlicker', at(193), 'en')).toContain('120 Hz')
    expect(settingReason('antiFlicker', at(200, false), 'zh')).toContain('INFO')
    expect(settingReason('antiFlicker', at(200), 'en')).toContain('100 Hz')
    expect(settingReason('wbAB', at(196), 'zh')).toContain('杯沿')
    expect(settingReason('wbAB', at(196), 'en')).toContain('B2')
    expect(settingReason('wbAB', at(196, false), 'en')).not.toContain('B2')
    expect(settingReason('clarity', at(192), 'zh')).toContain('棋子')
    expect(settingReason('clarity', at(192, false), 'zh')).not.toContain('棋子')
    expect(settingReason('alo', at(173), 'en')).toContain('INFO')
  })

  test('valid lesson frames never print an internal missing value', () => {
    const fields = [
      'mode',
      'iso',
      'aperture',
      'shutterSeconds',
      'lens',
      'metering',
      'af',
      'wb',
      'drive',
      'filter',
      'antiFlicker',
      'wbAB',
      'wbGM',
      'alo',
      'clarity',
      'recordSize',
    ]
    for (const lesson of lessons) {
      const frame = at(lesson.id)
      for (const lang of ['zh', 'en'] as const) {
        const text = fields.map((field) => settingReason(field, frame, lang)).join(' ')
        expect(text, String(lesson.id)).not.toMatch(/undefined|\bNaN\b|\bInfinity\b/)
      }
    }
  })
})

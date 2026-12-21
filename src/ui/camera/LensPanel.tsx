import { Aperture, ArrowLeftRight, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react'
import { cameraLabel, lensLimits, LENSES } from '../../camera'
import { assignDial, dialLabel, DIAL_ACTIONS, type DialChoice } from '../../camera/controlMaps'
import type { Studio } from '../../studio/Studio'
import { Modal, metres, useLocale } from '../shared'
import type { Drawer } from '../Inspector'
import { ManualFocus, PrimeReadout, Range } from '../Sliders'

interface Props {
  studio: Studio
  open: (item: Drawer) => void
  close: () => void
}
export function LensPanel({ studio: s, open, close }: Props) {
  const { lang, t } = useLocale()
  const a = s.frame.settings
  const lens = LENSES[a.lens]
  const aperture = lensLimits(a)
  const shared = a.lens === 'standard'
  const stops = shared ? (['AF', 'CONTROL', 'MF'] as const) : (['AF', 'MF'] as const)
  const key = s.ringKey
  const turn = (n: number) => s.controlStep(n)
  return (
    <Modal
      title={t('镜头操作', 'Lens controls')}
      close={close}
      className="live-panel lens-controls"
      subtitle={lens.name}
    >
      <div className="lens-detail">
        <div className="barrel">
          <div className="grip-fine" />
          <div className="barrel-label">
            <Aperture size={15} /> RF　{a.focalLengthMm} mm
          </div>
          <div className="grip-wide" />
          <div className="lever">
            <div className="lever-choices">
              {stops.map((position) => (
                <button
                  key={position}
                  disabled={a.focusBracket && position === 'MF'}
                  aria-pressed={s.lensMode === position}
                  onClick={() => s.setLensMode(position)}
                >
                  {position}
                </button>
              ))}
            </div>
            <span>STABILIZER</span>
            <div className="lever-choices">
              {[true, false].map((on) => (
                <button
                  key={String(on)}
                  aria-pressed={a.isOn === on}
                  disabled={!s.options.isOn}
                  onClick={() => s.set({ isOn: on })}
                >
                  {on ? 'ON' : 'OFF'}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="lens-stats">
          <span>
            f/{aperture.minAperture} – f/{aperture.maxAperture}
          </span>
          <span>
            {t('最近对焦', 'Closest focus')} {metres(aperture.minFocusM)}
          </span>
        </div>
        {a.lens === 'rf85' ? (
          <>
            <PrimeReadout studio={s} />
            <p>
              {t(
                '靠前后移动构图。最近对焦 0.35 m 从焦平面算起，此时镜头前端距主体约 0.21 m，全幅拍摄范围约 72 × 48 mm。近摄时有效光圈会变小，自动曝光会随之调整。',
                'Move to frame. At 0.35 m from the sensor, the lens front is about 0.21 m from the subject and a full-frame view covers 72 × 48 mm. Auto exposure accounts for reduced light at close focus.',
              )}
            </p>
          </>
        ) : (
          <Range
            label={t('变焦环', 'Zoom ring')}
            min={lens.minMm}
            max={lens.maxMm}
            value={a.focalLengthMm}
            onChange={(v) => s.set({ focalLengthMm: v })}
          />
        )}
        <p>
          {a.af === 'mf'
            ? t(
                '机背左上 MENU → 紫色 AF → 手动对焦峰值设置或对焦向导。轻触纹理，转对焦环让三角重合变绿。点右下放大镜复查，放大时会隐藏两项辅助。',
                'Rear MENU → magenta AF → MF peaking settings or Focus guide. Tap a detail. Turn the ring until the arrows meet in green. Tap the magnifier to check sharpness. Both aids hide in magnified view.',
              )
            : a.lens === 'rf85'
              ? t(
                  '人像先半按锁定近眼。近摄时注意前后晃动，对焦环和控制环可独立操作。',
                  'Half-press on the nearer eye. When shooting close, avoid swaying forward or back. Focus and control rings are independent.',
                )
              : shared
                ? t(
                    '左手转带毫米刻度的变焦环。镜身左侧开关决定最前端环的用途，AF 自动对焦，MF 手动对焦，CONTROL 调曝光项目。',
                    'Zoom with the ring marked in millimetres. The left switch selects AF, MF for manual focusing, or CONTROL to adjust exposure with the shared front ring.',
                  )
                : t(
                    '先在 100 mm 找主体，再转变焦环拉近。400 mm 端最大 f/8，半按复查快门和 ISO。对焦环与控制环独立。',
                    'Find the subject at 100 mm and zoom in. At 400 mm the lens opens to f/8. Half-press to check speed and ISO. Focus and control rings are separate.',
                  )}
        </p>
        {s.frame.tooClose && (
          <p className="limit-hint">
            {t(
              '从机顶焦平面标记量，至少留出 ' + metres(aperture.minFocusM) + '。退后再半按。',
              'Allow at least ' +
                metres(aperture.minFocusM) +
                ' from the focal plane mark on top. Step back and half-press again.',
            )}
          </p>
        )}
        {a.af === 'mf' && (
          <>
            <ManualFocus studio={s} />
            <div className="mf-actions">
              <button className="subtle" disabled={!s.canMagnify} onClick={() => s.cycleZoom()}>
                <ZoomIn size={15} />×{s.magnification}
              </button>
              <button
                className="subtle"
                aria-pressed={s.aids.peaking}
                onClick={() => s.setAids({ peaking: !s.aids.peaking })}
              >
                {t('峰值', 'Peaking')}
              </button>
              <button
                className="subtle"
                aria-pressed={s.aids.guide}
                onClick={() => s.setAids({ guide: !s.aids.guide })}
              >
                {t('向导', 'Guide')}
              </button>
              <button className="subtle" onClick={() => open('focusDistanceM')}>
                {t('精调', 'Fine tune')}
              </button>
            </div>
          </>
        )}
        {s.controlRing && (
          <>
            <label className="ring-select">
              {t('控制环', 'Control ring')}
              <select
                value={s.controls.dials.ring}
                onChange={(e) => {
                  s.setControls({
                    dials: assignDial(s.controls.dials, 'ring', e.target.value as DialChoice),
                  })
                }}
              >
                {DIAL_ACTIONS.ring.map((field) => (
                  <option key={field} value={field}>
                    {dialLabel(field, 'ring', lang)}
                  </option>
                ))}
              </select>
            </label>
            <div className="ring-value" onWheel={(e) => turn(e.deltaY < 0 ? 1 : -1)}>
              <button
                aria-label={t('控制环逆时针', 'Turn ring counterclockwise')}
                disabled={!s.canTurnRing}
                onClick={() => turn(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <b>{key ? cameraLabel(key, s.state[key], lang) : '—'}</b>
              <button
                aria-label={t('控制环顺时针', 'Turn ring clockwise')}
                disabled={!s.canTurnRing}
                onClick={() => turn(1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <p>
              {!key
                ? t(
                    '控制环已禁用。重新分配功能即可启用。',
                    'Assign a function to enable the control ring.',
                  )
                : s.options[key]
                  ? s.controls.dials.ring.startsWith('meter:')
                    ? t(
                        '食指保持半按快门，左手转控制环，看读数如何变化（模拟器按住 F，再用箭头或滚轮）。',
                        'Half-press the shutter and turn the control ring with your left hand. Watch the reading (hold F and use the arrows or wheel here).',
                      )
                    : t(
                        '直接转动镜头控制环调节（点击箭头或使用滚轮）。此分配与机身 C.Fn3 同步。',
                        'Turn the ring directly with the arrows or mouse wheel. This assignment is shared with C.Fn3.',
                      )
                  : t(
                      '当前模式锁定这项。转到创意拍摄区，再按需要给控制环分配可调项目。',
                      'This setting is locked. In a Creative Zone mode assign the ring an available control.',
                    )}
            </p>
          </>
        )}
      </div>
      <div className="dialog-actions">
        <button className="subtle" onClick={() => open('lens')}>
          <ArrowLeftRight size={14} />
          {t('更换镜头', 'Change lens')}
        </button>
        <button className="primary" onClick={close}>
          {t('完成', 'Done')}
        </button>
      </div>
    </Modal>
  )
}

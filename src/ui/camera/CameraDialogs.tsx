import { useState } from 'react'
import { settingReason } from '../../courses/reasons'
import {
  Check,
  ChevronRight,
  CircleDot,
  Eye,
  Focus,
  LockKeyhole,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react'
import {
  autoIsoMinShutter,
  shutterLabel,
  cameraLabel,
  evLabel,
  fieldLabel,
  focusPlanes,
  focusLabel,
  resetAssist,
  LENS_IDS,
  LENSES,
  modeLabel,
  MODES,
  movieSettingOptions,
  movieFieldLabel,
  movieLabel,
  movieMode,
  movieModeLabel,
  type CameraField,
  type Mode,
  type MovieField,
  type CameraState,
  type LensId,
} from '../../camera'
import type { Studio } from '../../studio/Studio'
import type { Release } from '../../studio/release'
import { LensPanel } from './LensPanel'
import { Range } from '../Sliders'
import { effectFields } from './assigned'
import { ModeCode, type Drawer } from '../Inspector'
import { FormatOptions } from './Formats'
import { Modal, useLocale, metres } from '../shared'
import { assistFields, type AssistMemory } from '../quick/assistMemory'

import { canRegister, type Presets } from '../../camera/custom'

export interface DialogProps {
  studio: Studio
  shutter: Release
  drawer: Drawer
  open: (field: Drawer) => void
  close: () => void
  register: (slot: 'C1' | 'C2') => void
  effects: AssistMemory
  fromBody: boolean
  setMode: (mode: Mode) => void
  presets: Presets
}

function ControlList({ studio: s, fields }: { studio: Studio; fields: readonly CameraField[] }) {
  const { lang } = useLocale()
  const opts = s.options,
    p = s.state
  return (
    <div className="option-list">
      {fields
        .filter((k) => opts[k])
        .map((k) => (
          <label key={k}>
            {fieldLabel(k, lang, p)}
            <select
              data-field={k}
              value={String(p[k])}
              onChange={(e) => s.set({ [k]: opts[k]!.find((v) => String(v) === e.target.value) })}
            >
              {opts[k]!.map((v) => (
                <option key={String(v)} value={String(v)}>
                  {cameraLabel(k, v, lang, p)}
                </option>
              ))}
            </select>
          </label>
        ))}
    </div>
  )
}

function Assist({ studio: s, close, effects }: Pick<DialogProps, 'studio' | 'close' | 'effects'>) {
  const { t } = useLocale()
  const { slots } = effects
  const [register, switchAction] = useState(false)
  return (
    <Modal
      title={t('创意辅助', 'Creative Assist')}
      close={close}
      className="live-panel"
      subtitle={t(
        '背景模糊的数字越小，光圈越大。调整时可直接观察左侧取景器。',
        'A smaller blur setting opens the aperture. Watch the finder as you adjust.',
      )}
    >
      <ControlList studio={s} fields={[...assistFields, 'assistKeep']} />
      <div className="assist-slots">
        {[1, 2, 3].map((i) => (
          <button
            className="subtle"
            key={i}
            disabled={!register && !slots[i]}
            onClick={() => {
              if (register) {
                effects.register(i, s.state)
                switchAction(false)
              } else s.set(slots[i]!)
            }}
          >
            {register ? t('保存到 ', 'Save to ') : ''}USER{i}
          </button>
        ))}
      </div>
      <div className="dialog-actions">
        <button className="text-button" onClick={() => switchAction(!register)}>
          {register ? t('取消', 'Cancel') : t('注册', 'Register')}
        </button>
        <button className="subtle" onClick={() => s.set(resetAssist(s.state))}>
          <RotateCcw size={14} />
          {t('重置', 'Reset')}
        </button>
        <button className="primary" onClick={close}>
          {t('完成', 'Done')}
        </button>
      </div>
    </Modal>
  )
}

export default function CameraDialog(props: DialogProps) {
  const { studio: s, shutter, drawer, open, close, setMode, presets, register } = props
  const { t, lang } = useLocale()
  const a = s.frame.settings
  const p = s.state
  const opts = s.options
  const [duration, setDuration] = useState(Math.max(1, Math.round(p.shutterSeconds)))
  const [mf, setMf] = useState(p.focusDistanceM)
  const choose = (field: CameraField, v: CameraState[CameraField]) => {
    if (field === 'mode') {
      const m = v as Mode
      if (props.fromBody) {
        close()
        setMode(m)
        return
      }
      setMode(m)
      if (s.movie && (m === 'SCN' || m === 'Filter')) return open('movieSettings')
      if (m === 'SCN' || m === 'Filter') return open(m === 'SCN' ? 'scn' : 'filter')
    } else if (field === 'lens') {
      const lens = v as LensId
      if (lens !== p.lens) s.set({ lens, focalLengthMm: LENSES[lens].mountMm })
    } else {
      s.set({ [field]: v })
      if (field === 'wb' && (v === 'kelvin' || v === 'custom'))
        return open(v === 'kelvin' ? 'kelvin' : 'customKelvin')
      if (field === 'drive' && v === 'timerContinuous') return open('timerCount')
      if (field === 'af' && v === 'mf') return open('focusDistanceM')
    }
    close()
  }

  if (drawer === 'mode') {
    return (
      <Modal
        close={close}
        title={t('模式转盘', 'Mode dial')}
        className="mode-dialog"
        subtitle={
          s.movie
            ? t(
                '短片记录开关已开启，显示各档实际短片模式。',
                'Movie switch on. Each position shows the movie exposure mode.',
              )
            : t(
                '基本拍摄区 · 创意拍摄区 · 自定义拍摄模式',
                'Basic Zone · Creative Zone · Custom modes',
              )
        }
      >
        <div className="choice-grid modes">
          {MODES.map((m) => (
            <button key={m} aria-pressed={m === p.mode} onClick={() => choose('mode', m)}>
              <ModeCode mode={m} />
              <span>
                {s.movie ? movieModeLabel(movieMode({ ...p, mode: m }), lang) : modeLabel(m, lang)}
              </span>
              {m === p.mode ? (
                <Check size={15} />
              ) : !props.fromBody && (m === 'SCN' || m === 'Filter') ? (
                <ChevronRight size={15} />
              ) : null}
            </button>
          ))}
        </div>
        <div className="dialog-actions">
          <button className="text-button" onClick={() => open('register')}>
            {t('注册到 C1 / C2', 'Register C1 / C2')} <ChevronRight size={16} />
          </button>
        </div>
      </Modal>
    )
  }

  if (drawer === 'lensControls') return <LensPanel studio={s} close={close} open={open} />
  if (drawer === 'lens')
    return (
      <Modal
        close={close}
        title={t('RF 镜头库', 'RF lens library')}
        subtitle={t(
          '全画幅 · RF 卡口 · 镜头光学防抖',
          'Full frame · RF mount · Optical image stabilization',
        )}
        className="lens-dialog"
      >
        <div className="lens-choices">
          {LENS_IDS.map((lens) => {
            const data = LENSES[lens],
              wide = lens === 'standard',
              prime = lens === 'rf85'
            return (
              <button
                key={lens}
                data-lens={lens}
                aria-pressed={p.lens === lens}
                onClick={() => choose('lens', lens)}
              >
                <div className="lens-render">
                  <div className={'lens-art ' + lens}>
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <h3>{data.name}</h3>
                <p>
                  {prime
                    ? t('中远摄定焦 · 人像与半微距', 'Prime · Portraits and half life-size macro')
                    : wide
                      ? t(
                          '标准变焦 · 人像、旅行与弱光',
                          'Standard zoom · Portraits, travel, low light',
                        )
                      : t('远摄变焦 · 飞鸟、运动与特写', 'Telezoom · Birds, action, details')}
                </p>
                <dl>
                  <dt>{t('光圈范围', 'Apertures')}</dt>
                  <dd>
                    {prime
                      ? a.exposureStep === 'half'
                        ? 'f/2–27'
                        : 'f/2–29'
                      : wide
                        ? 'f/2.8–22'
                        : 'f/5.6–32 → f/8–45'}
                  </dd>
                  <dt>{t('最近对焦', 'Closest focus')}</dt>
                  <dd>{prime ? '0.35 m' : wide ? '0.27 m AF / 0.24 m MF¹' : '0.88 m @ 200 mm'}</dd>
                  <dt>{t('防抖标称', 'Rated IS')}</dt>
                  <dd>
                    {data.isStops} {t('级', 'stops')} @ {data.maxMm} mm
                  </dd>
                  <dt>{t('最大放大倍率', 'Max. magnification')}</dt>
                  <dd>{data.maxMagnification}×</dd>
                  <dt>{t('重量', 'Weight')}</dt>
                  <dd>{data.weightG} g</dd>
                </dl>
                <span className="select-lens">
                  {p.lens === lens ? (
                    <>
                      <Check size={16} />
                      {t('已安装', 'Mounted')}
                    </>
                  ) : (
                    t('安装镜头', 'Mount lens')
                  )}
                </span>
              </button>
            )
          })}
        </div>
        <p className="fine-print">
          {t(
            '¹ 28mm 端。最近对焦距离从焦平面算起，随焦段变化。中间位置按已知数据估算。防抖等级是指定条件下的测试值。',
            '¹ At 28 mm. Focus distances start at the sensor and vary with zoom. Intermediate values are estimated. IS ratings refer to specific test conditions.',
          )}
        </p>
      </Modal>
    )

  if (drawer === 'isoSettings') {
    const minimum = autoIsoMinShutter(p)
    return (
      <Modal
        close={close}
        className="live-panel iso-settings"
        title={t('ISO 感光度设置', 'ISO speed settings')}
        subtitle={t(
          '手动与自动的感光度范围分别设置。L、H 为手动扩展档。',
          'Set manual and auto ranges separately. L and H are expanded manual values.',
        )}
      >
        <ControlList
          studio={s}
          fields={[
            'iso',
            'manualIsoMin',
            'manualIsoMax',
            'autoIsoMin',
            'autoIsoMax',
            'minShutter',
            'minShutterBias',
          ]}
        />
        {minimum ? (
          <div className="iso-preview">
            <div>
              <span>
                {t('目标下限', 'Threshold')} <b>{shutterLabel(minimum)}</b>
              </span>
              <span>
                {t('当前', 'Current')} <b>{shutterLabel(a.shutterSeconds)}</b> · ISO {a.iso}
              </span>
            </div>
            <p>
              {a.shutterSeconds > minimum
                ? t(
                    '已达到自动 ISO 上限。为保持曝光，快门会慢于设定下限。',
                    'At the Auto ISO limit, a slower shutter maintains exposure.',
                  )
                : t(
                    '自动标准以焦距倒数为参考。每加快一级，目标曝光时间减半。',
                    'Auto starts near the reciprocal of focal length. Each faster step halves the target time.',
                  )}
            </p>
          </div>
        ) : (
          <p className="fine-print">
            {t(
              '将模式设为 P 或 Av 并选择自动 ISO，即可调最低快门速度。',
              'Use P or Av with Auto ISO to set a minimum shutter speed.',
            )}
          </p>
        )}
        <div className="dialog-actions">
          <button className="primary" onClick={close}>
            {t('完成', 'Done')}
          </button>
        </div>
      </Modal>
    )
  }
  if (drawer === 'movieSettings' && s.movie) {
    const m = s.movie,
      choices = movieSettingOptions(p, m)
    return (
      <Modal
        close={close}
        title={t('短片记录设置', 'Movie settings')}
        subtitle={t(
          '无声 WebM 输出可在偏好设置中更改。高帧频用慢放模拟，停录后逐帧生成。',
          'Set silent WebM output size in Preferences. High frame rates simulate slow motion. Rendering starts after recording stops.',
        )}
      >
        <div className="video-output mono">
          {t('输出', 'Output')} · {s.movieWidth} × {(s.movieWidth * 9) / 16} · {s.movieRate}p
        </div>
        <div className="option-list">
          {(Object.keys(choices) as MovieField[]).map((key) => (
            <label key={key}>
              {movieFieldLabel(key, lang)}
              <select
                data-field={key}
                value={String(m[key])}
                onChange={(e) =>
                  s.setMovie({ [key]: choices[key]!.find((v) => String(v) === e.target.value) })
                }
              >
                {choices[key]!.map((v) => (
                  <option key={String(v)} value={String(v)}>
                    {movieLabel(key, v, lang)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="dialog-actions">
          <button className="primary" onClick={close}>
            {t('完成', 'Done')}
          </button>
        </div>
      </Modal>
    )
  }
  if (drawer === 'register') {
    const allowed = canRegister(p)
    return (
      <Modal
        close={close}
        title={t('自定义拍摄模式', 'Custom shooting modes')}
        subtitle={
          allowed
            ? t(
                '将当前曝光、对焦及拍摄设置存入机身。换镜、变焦和机位不会随之改变。',
                'Save the current camera settings. Lens, zoom and camera position stay independent.',
              )
            : t(
                '先拨到创意拍摄区，再注册。照片与短片分别记忆。',
                'Select a Creative Zone mode first. Photos and movies have separate registers.',
              )
        }
      >
        <div className="choice-grid">
          {(['C1', 'C2'] as const).map((slot) => (
            <button
              key={slot}
              disabled={!allowed}
              onClick={() => {
                register(slot)
                close()
              }}
            >
              <ModeCode mode={slot} />
              <span>
                {presets[slot]
                  ? t('更新', 'Replace') + ' · ' + presets[slot].mode
                  : t('注册设置', 'Register settings')}
              </span>
            </button>
          ))}
        </div>
      </Modal>
    )
  }

  if (drawer === 'bulb')
    return (
      <Modal
        close={close}
        title={t('B 门定时器', 'Bulb timer')}
        subtitle={t(
          '启用后按设定时长曝光，再按一次快门可提前结束并保存。关闭后按住快门，松开结束。',
          'Press again to end a timed exposure early and save. With the timer off, hold the shutter and release to finish.',
        )}
      >
        <div className="option-list">
          <label>
            {t('启用定时器', 'Use timer')}
            <input
              type="checkbox"
              checked={shutter.bulbTimer}
              onChange={(e) => {
                shutter.bulbTimer = e.target.checked
                s.notify()
              }}
            />
          </label>
          {shutter.bulbTimer && (
            <label>
              {t('曝光时间（秒）', 'Duration in seconds')}
              <input
                type="number"
                min={1}
                max={359999}
                value={duration}
                onChange={(e) => setDuration(+e.target.value)}
              />
            </label>
          )}
        </div>
        <div className="dialog-actions">
          <button
            className="primary"
            onClick={() => {
              s.set({ shutterSeconds: Math.max(1, Math.min(359999, Math.round(duration))) })
              close()
            }}
          >
            {t('确定', 'Set')}
          </button>
        </div>
      </Modal>
    )

  if (drawer === 'focusDistanceM')
    return (
      <Modal
        className="live-panel"
        close={close}
        title={t('手动对焦', 'Manual focus')}
        subtitle={
          t('焦平面至当前主体', 'Sensor to subject') +
          ' · ' +
          focusLabel(a, s.frame.subjectDistanceM)
        }
      >
        <div className="option-list">
          <label>
            {t('对焦距离（米）', 'Focus distance (m)')}
            <input
              type="number"
              min={a.minFocusM}
              max={1000}
              step={a.lens === 'rf85' ? 0.0001 : 0.01}
              value={mf}
              onChange={(e) => setMf(+e.target.value)}
            />
          </label>
          <label>
            {t('手动对焦峰值', 'MF peaking')}
            <input
              type="checkbox"
              checked={s.aids.peaking}
              onChange={(e) => s.setAids({ peaking: e.target.checked })}
            />
          </label>
        </div>
        <div className="dialog-actions">
          <button className="subtle" onClick={() => setMf(+a.minFocusM.toFixed(3))}>
            {t('最近', 'Near')} · {metres(a.minFocusM)}
          </button>
          <button className="subtle" onClick={() => setMf(1000)}>
            ∞
          </button>
          <button className="primary" onClick={() => choose('focusDistanceM', Math.min(mf, 1000))}>
            {t('确定', 'Set')}
          </button>
        </div>
      </Modal>
    )

  if (drawer === 'afPoint')
    return (
      <Modal
        close={close}
        title={t('选择自动对焦点', 'AF point selection')}
        subtitle={t(
          '轻触屏幕上的主体。也可按机背右上星号下方的对焦点选择键，再用十字键移动对焦点。',
          'Click a subject in the finder or use the arrow keys to move the AF point.',
        )}
      >
        <div className="choice-grid">
          <button
            disabled={s.centreOnly}
            onClick={() => {
              s.chooseAF(null)
              close()
            }}
          >
            <Focus />
            {t('自动选点', 'Auto selection')}
          </button>
          <button
            disabled={s.centreOnly}
            onClick={() => {
              s.chooseAF({ x: 0.5, y: 0.5 })
              close()
            }}
          >
            <CircleDot />
            {t('回到中央', 'Centre point')}
          </button>
          <button onClick={() => open('afArea')}>
            <Eye />
            {t('选择对焦区域', 'Choose AF area')}
          </button>
          <button onClick={() => open('subject')}>
            <Focus />
            {t('检测的被摄体', 'Subject to detect')}
          </button>
        </div>
      </Modal>
    )

  if (drawer === 'focusSeries') {
    const distance = focusPlanes(a)
    return (
      <Modal
        title={t('对焦包围拍摄', 'Focus bracketing')}
        close={close}
        subtitle={t(
          '使用三脚架，先对焦最近的细节。全按一次开始，之后自动向远处移焦。再次按快门停止，已拍的原图会保留。',
          'Use a tripod and focus on the closest detail. Press the shutter once to start, and again to stop. Original images are kept.',
        )}
      >
        <ControlList studio={s} fields={['focusBracket']} />
        {p.focusBracket && (
          <>
            <div className="option-list">
              <label>
                {fieldLabel('focusCount', lang)}
                <input
                  type="number"
                  data-field="focusCount"
                  min={2}
                  max={999}
                  defaultValue={p.focusCount}
                  onBlur={(e) => {
                    s.set({ focusCount: +e.target.value })
                    e.target.value = String(s.state.focusCount)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur()
                  }}
                />
              </label>
            </div>
            <ControlList
              studio={s}
              fields={['focusIncrement', 'focusSmooth', 'focusComposite', 'focusCrop']}
            />
            <div className="stack-output">
              <b>
                {t('预计 ', 'Approx. ')}
                {distance.length}
                {t(' 张', ' frames')} · {metres(distance[0]!)} → {metres(distance.at(-1)!)}
              </b>
              <small>
                {t(
                  '电子快门 · 自动对焦 · 到无穷远提前结束',
                  'Electronic shutter · AF · Stops at infinity',
                )}
              </small>
              {s.composite && (
                <small>
                  {t(
                    '深度合成将每张原片与合成片切换为 JPEG L，耗时及存储用量较高。首次建议试 3–5 张。',
                    'Depth compositing forces JPEG L on all originals and the result. Try 3–5 shots first to limit time and storage.',
                  )}
                </small>
              )}
            </div>
          </>
        )}
        <div className="dialog-actions">
          <button className="primary" onClick={close}>
            {t('完成', 'Done')}
          </button>
        </div>
      </Modal>
    )
  }
  if (drawer === 'assist') return <Assist studio={s} close={close} effects={props.effects} />
  if (drawer === 'hdrOptions') {
    return (
      <Modal
        close={close}
        title={t('HDR 模式拍摄', 'HDR mode shooting')}
        className="live-panel"
        subtitle={t(
          '移动被摄体优先减少重影。动态范围会依次模拟标准、暗、亮三次曝光并合成一张，移动物体可能重影。',
          'Moving subjects prioritizes a single instant. Dynamic range combines a normal, dark and bright exposure. Motion may cause ghosts.',
        )}
      >
        <ControlList studio={s} fields={['hdr', 'hdrRange', 'hdrEach', 'hdrAlign']} />
        {p.hdr !== 'off' && (
          <p className="fine-print">
            {t(
              'HDR 下曝光模拟与自动包围曝光不可用。',
              'Exposure simulation and AEB are disabled while HDR is active.',
            )}
          </p>
        )}
        <div className="dialog-actions">
          <button className="primary" onClick={close}>
            {t('完成', 'Done')}
          </button>
        </div>
      </Modal>
    )
  }
  if (drawer === 'custom' || drawer === 'bracketing') {
    const custom = drawer === 'custom'
    const fields: CameraField[] = custom
      ? ['exposureStep', 'isoStep', 'displaySimulation', 'aebAutoCancel', 'aebOrder', 'aebCount']
      : ['compensation', 'aebCount', 'aeb', 'aebOrder', 'aebAutoCancel', 'drive']
    return (
      <Modal
        close={close}
        title={custom ? t('自定义功能', 'Custom functions') : t('包围曝光', 'Exposure bracketing')}
        subtitle={
          custom
            ? t(
                '改变拨盘每格的调节幅度。想预览景深，按住机身上分配了景深预览的按钮（模拟器按住 V）。',
                'Change each dial step. Hold a button assigned to depth-of-field preview (V in the simulator).',
              )
            : t(
                '单拍逐张释放快门。连拍或自拍一次完成整组，完成后仍保留包围设置。',
                'Press once per frame in single drive. Continuous and timer modes finish one bracket per release. Settings stay active.',
              )
        }
      >
        <ControlList studio={s} fields={fields} />
        {!custom && s.brackets.length > 1 && (
          <div className="bracket-order">
            {s.brackets.map((ev, i) => (
              <span key={i} className={s.bracketIndex === i ? 'active' : ''}>
                {evLabel(ev)} EV
              </span>
            ))}
          </div>
        )}
        <div className="dialog-actions">
          {!custom && (
            <button className="subtle" onClick={() => s.set({ aeb: 0 })}>
              {t('取消包围', 'Disable AEB')}
            </button>
          )}
          <button className="primary" onClick={close}>
            {t('完成', 'Done')}
          </button>
        </div>
      </Modal>
    )
  }
  if (drawer === 'advanced' || drawer === 'movieSettings') {
    const groups: [string, CameraField[]][] = [
      [
        t('快门与测光', 'Shutter and metering'),
        ['shutterMode', 'drive', 'timerCount', 'metering', 'antiFlicker', 'displaySimulation'],
      ],
      [
        t('自动对焦', 'Autofocus'),
        ['af', 'afArea', 'releasePriority', 'servoWhole', 'subject', 'eye', 'vehicleSpot'],
      ],
      [
        t('色彩与降噪', 'Colour and noise reduction'),
        ['style', 'wb', 'kelvin', 'customKelvin', 'shootFilter', 'longExposureNR', 'highIsoNR'],
      ],
    ]
    const title = t('拍摄设置总览', 'Settings overview')
    return (
      <Modal
        className="settings-overview"
        close={close}
        title={title}
        subtitle={modeLabel(p.mode, lang)}
      >
        {drawer === 'advanced' && !s.movie && (
          <div className="option-list">
            <FormatOptions studio={s} />
          </div>
        )}
        <div className="quick-grid">
          <div className="settings-shortcuts">
            {drawer === 'advanced' && !s.movie && opts.autoIsoMax && (
              <button data-field="isoSettings" onClick={() => open('isoSettings')}>
                <small>
                  AUTO · {p.autoIsoMin}–{p.autoIsoMax}
                </small>
                <b>{t('ISO 感光度设置', 'ISO speed settings')}</b>
              </button>
            )}
            {drawer === 'advanced' && opts.exposureStep && (
              <button data-field="custom" onClick={() => open('custom')}>
                <small>C.Fn</small>
                <b>{t('自定义功能', 'Custom functions')}</b>
              </button>
            )}
            {drawer === 'advanced' && opts.aeb && (
              <button data-field="bracketing" onClick={() => open('bracketing')}>
                <small>AEB · {cameraLabel('aeb', p.aeb, lang, p)}</small>
                <b>{t('包围曝光', 'Bracketing')}</b>
              </button>
            )}
            {drawer === 'advanced' && opts.focusBracket && (
              <button data-field="focusSeries" onClick={() => open('focusSeries')}>
                <small>{cameraLabel('focusBracket', p.focusBracket, lang)}</small>
                <b>{t('对焦包围拍摄', 'Focus bracket')}</b>
              </button>
            )}
            {drawer === 'advanced' && opts.hdr && (
              <button data-field="hdrOptions" onClick={() => open('hdrOptions')}>
                <small>{t('HDR 模式拍摄', 'HDR mode shooting')}</small>
                <b>{cameraLabel('hdr', p.hdr, lang, p)}</b>
              </button>
            )}
            {opts.assistBlur && (
              <button data-field="assist" onClick={() => open('assist')}>
                <small>A+</small>
                <b>{t('创意辅助', 'Creative Assist')}</b>
              </button>
            )}
          </div>
          {groups.map(([title, fields]) => (
            <section className="settings-group" key={title}>
              <h3>{title}</h3>
              {fields
                .filter(
                  (key) =>
                    opts[key] ||
                    [
                      'shutterMode',
                      'drive',
                      'metering',
                      'af',
                      'afArea',
                      'subject',
                      'eye',
                      'style',
                      'wb',
                    ].includes(key) ||
                    (key === 'customKelvin' && p.wb === 'custom'),
                )
                .map((key) => {
                  const editable = !!opts[key] || key === 'customKelvin'
                  return (
                    <button
                      key={key}
                      data-field={key}
                      onClick={() => open(key)}
                      className={editable ? '' : 'muted'}
                    >
                      <small>
                        {fieldLabel(key, lang, p)}
                        {!editable && <LockKeyhole size={12} />}
                      </small>
                      <b>{cameraLabel(key, a[key], lang, p)}</b>
                    </button>
                  )
                })}
            </section>
          ))}
        </div>
        <div className="dialog-actions">
          {drawer !== 'advanced' && (
            <button className="subtle" onClick={() => open('advanced')}>
              {t('拍摄菜单', 'Menu')}
            </button>
          )}
          {!s.movie && (
            <button className="subtle" onClick={() => open('register')}>
              {t('注册 C1 / C2', 'Register C1 / C2')}
            </button>
          )}
          <button className="primary" onClick={close}>
            {t('完成', 'Done')}
          </button>
        </div>
      </Modal>
    )
  }
  const options = opts[drawer]
  const v = drawer === 'af' ? a.af : p[drawer]
  const title = fieldLabel(drawer, lang, p)
  if (drawer === 'customKelvin')
    return (
      <Modal close={close} title={title}>
        <div className="option-list">
          <label>
            {t('机身当前参考值约为 ', 'Current reference is about ')}
            {p.customKelvin} K
          </label>
          <p>
            {t(
              '在拍照取景中，按机背 Q/SET → 白平衡 → 自定义 → 机背右下角删除键。让同一光线下的白纸或灰卡充满画面，镜筒拨至 MF，以标准曝光拍摄。',
              'In stills live view use rear Q/SET → White balance → Custom → Erase at bottom right. Fill the view with a neutral card under the same light. Set the lens to MF and shoot at standard exposure.',
            )}
          </p>
          <button
            className="subtle"
            disabled={!s.canPlaceCard}
            onClick={() => {
              s.set({ wb: 'custom' })
              s.placeCard('register')
              close()
            }}
          >
            {t('放入 18% 灰卡并准备注册', 'Insert an 18% grey card to register')}
          </button>
          {!s.canPlaceCard && (
            <p>
              {t(
                '在创意拍摄区关闭包围、HDR、单色风格和滤镜后再拍灰卡。也可以在 MENU → 自定义白平衡导入已拍的照片。',
                'Shoot the card in a Creative Zone stills mode with bracketing, HDR, Monochrome and filters off. Or import a photo via MENU → Custom White Balance.',
              )}
            </p>
          )}
        </div>
      </Modal>
    )
  if (!options) {
    const mode: Mode =
      drawer === 'shutterSeconds' ? 'Tv' : drawer === 'aperture' ? 'Av' : s.movie ? 'M' : 'P'
    return (
      <Modal
        title={title}
        close={close}
        subtitle={t(
          '此项在当前设置下由相机控制，或受其他选项限制。',
          'The camera controls this setting, or another selection restricts it.',
        )}
      >
        <div className="locked-help">
          <LockKeyhole size={24} />
          <span>{cameraLabel(drawer, a[drawer], lang, p)}</span>
          {p.af === 'mf' && ['afArea', 'eye', 'subject'].includes(drawer) ? (
            <button className="primary" onClick={() => open('af')}>
              {t('切回自动对焦', 'Choose autofocus')}
            </button>
          ) : (
            <button
              className="primary"
              onClick={() => {
                close()
                setMode(mode)
              }}
            >
              {t('切换到', 'Switch to')} {mode}
            </button>
          )}
        </div>
      </Modal>
    )
  }

  const numeric = typeof v === 'number'
  const reason = settingReason(drawer, s.frame, lang)
  const note =
    drawer === 'displaySimulation'
      ? t(
          '实机可在自定义功能 3 → 自定义按钮分配景深预览。按住该按钮检查清晰范围（模拟器按住 V）。关闭显示模拟时仍按实际参数曝光。',
          'Assign depth-of-field preview under C.Fn 3 → Customize buttons. Hold that button (V in the simulator). Display simulation never changes the exposure of the shot.',
        )
      : drawer === 'iso'
        ? t(
            'A 为自动。数值越高，暗部噪点通常越多。',
            'Auto adjusts to light. Higher ISO adds noise, especially in shadows.',
          )
        : drawer === 'aperture'
          ? t(
              '数值越小，光圈越大，焦点前后的清晰范围越窄。',
              'Small f-numbers open the lens and reduce depth of field.',
            )
          : drawer === 'shutterSeconds'
            ? t(
                '短曝光凝固动作，长曝光把运动记录成轨迹。',
                'Short exposures freeze motion. Longer ones record a path.',
              )
            : drawer === 'shutterMode'
              ? t(
                  'R8 使用电子前帘或电子快门。电子快门下快速移动的主体可能出现变形。',
                  'The R8 has electronic first-curtain and electronic modes. Electronic shutters may distort fast movement.',
                )
              : drawer === 'metering'
                ? t(
                    '点测光约占画面中央 3%，局部约 5.9%。按 ✱ 可锁住当前曝光。',
                    'Spot covers about 3% at centre. Partial covers 5.9%. Press ✱ for AE lock.',
                  )
                : drawer === 'scn'
                  ? t(
                      '选择拍摄对象或技法。相机将调整曝光和自动对焦。',
                      'Pick a subject or technique to configure exposure and AF.',
                    )
                  : undefined

  const k = options.findIndex((value) => value === v)
  return (
    <Modal
      close={close}
      title={title}
      {...(note || reason ? { subtitle: note ?? reason } : {})}
      className={
        numeric ? 'numeric-dialog live-panel' : effectFields.includes(drawer) ? 'live-panel' : ''
      }
    >
      {numeric && options.length > 3 && (
        <div className="value-strip">
          <button onClick={() => s.step(drawer, -1)}>
            <Minus size={16} />
          </button>
          <Range
            label={title}
            value={Math.max(0, k)}
            min={0}
            max={options.length - 1}
            onChange={(i) => s.set({ [drawer]: options[i] })}
          />
          <button onClick={() => s.step(drawer, 1)}>
            <Plus size={16} />
          </button>
          <strong>{cameraLabel(drawer, v, lang, p)}</strong>
        </div>
      )}
      <div className={'choice-grid ' + (numeric ? 'numeric' : '')}>
        {options.map((option) => (
          <button
            key={String(option)}
            aria-pressed={option === v}
            onClick={() => choose(drawer, option)}
          >
            {cameraLabel(drawer, option, lang, p)}
            {!numeric && option === v && <Check size={14} />}
          </button>
        ))}
      </div>
      <div className="dialog-actions">
        {drawer === 'iso' && !s.movie && (
          <button data-field="isoSettings" className="subtle" onClick={() => open('isoSettings')}>
            {t('ISO 感光度设置', 'ISO speed settings')}
          </button>
        )}
        {drawer === 'iso' && s.movie && opts.extendedIso && (
          <button className="subtle" onClick={() => open('extendedIso')}>
            {t('短片扩展 ISO', 'Expanded movie ISO')}
          </button>
        )}
        {drawer === 'compensation' && (
          <button className="subtle" onClick={() => choose('compensation', 0)}>
            <RotateCcw size={15} />
            {t('清零', 'Reset')}
          </button>
        )}
        {drawer === 'af' && (
          <button className="subtle" onClick={() => open('afPoint')}>
            {t('选择对焦点', 'AF point')}
          </button>
        )}
        <button className="primary" onClick={close}>
          {t('完成', 'Done')}
        </button>
      </div>
    </Modal>
  )
}

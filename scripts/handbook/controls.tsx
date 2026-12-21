import { QuickMap } from './QuickMap'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import type { Lesson } from '../../src/courses/types'
import type { Operation } from '../../src/courses/chapters/operations'
import { DEFAULT_CAMERA } from '../../src/camera'
import { TOP_KEYS, BACK_KEYS, type HitArea, type BodyKey } from '../../src/camera/controls'
import { BackPlate } from '../../src/ui/body/diagram/Back'
import { Top } from '../../src/ui/body/diagram/Top'
import { Finishes, type Paint } from '../../src/ui/body/diagram/materials'

type Key = Exclude<BodyKey, 'half' | 'eraseAll'>
const pad = [
  '十字键 · 选择',
  'Cross keys',
  '在屏幕右侧，围绕 Q/SET。速控取景画面用上下键选项目、左右键改值。黑底速控用十字键选项目、拨盘改值。',
  'Around Q/SET on the right. In the live overlay, select with up/down and change with left/right. On the black display, select with the cross keys and adjust with a dial.',
] as const
export const labels: Record<Key, readonly [string, string, string, string]> = {
  shutter: [
    '快门按钮',
    'Shutter',
    '机顶右前方，食指自然落下的位置。默认先半按测光合焦，保持构图，再平稳按到底。半按也能离开菜单。',
    'On the front of the right grip, under your index finger. Half-press to meter and focus by default, then press fully. Half-press also leaves menus.',
  ],
  main: [
    '主拨盘',
    'Main dial',
    '机顶右侧快门后方，用食指转动。Av 定光圈，Tv 定快门。在取景速控中改值，在菜单中翻页。',
    'Behind the shutter, under your index finger. Set aperture in Av or shutter speed in Tv. Change values in live Quick Control and turn pages in menus.',
  ],
  quick: [
    '速控转盘',
    'Quick Control dial',
    '机顶右后方，靠近电源开关。用拇指转动，在菜单里选行。M 下默认调光圈，P、Tv、Av 下调补偿。',
    'At the rear of the right shoulder near the power switch. Use your thumb to select a menu row. The default in M is aperture, and in P, Tv or Av it controls compensation.',
  ],
  mode: [
    '模式转盘',
    'Mode dial',
    '机顶右肩有刻字的大转盘。转到所需标记。绿色 A+ 用于自动拍摄，Av 先选光圈，Tv 先选快门。',
    'The marked dial on the right shoulder. Choose green A+ for auto, Av to set aperture first or Tv to set shutter speed first.',
  ],
  movie: [
    '照片／短片开关',
    'Stills / movies',
    '在机顶左肩，拨到相机或摄像机图标。照片和短片各自保留一套速控布局。',
    'On the left shoulder. Select the camera or movie symbol. Photo and movie Quick Control layouts are separate.',
  ],
  record: [
    '短片按钮',
    'Movie button',
    '机顶模式转盘与手柄之间的红色小按钮。按一次开录，再按一次停录。看红色计时器确认。',
    'The red button between the Mode dial and grip. Press once to record, again to stop. Watch the red timer.',
  ],
  power: [
    '电源开关',
    'Power switch',
    '机顶右肩速控转盘旁。ON 打开，LOCK 锁定部分操控，OFF 关闭。转动拨盘没有反应时先检查这里。',
    'Beside the Quick Control dial. Use ON, LOCK for selected controls or OFF. Check this switch if the dials do not respond.',
  ],
  mfn: [
    'M-Fn',
    'M-Fn',
    '机顶快门与主拨盘之间的小按键。反复按切换功能组。照片模式第 3 组用后侧速控转盘调 ISO。',
    'Small button between shutter and Main. Press repeatedly to cycle groups. In stills, group 3 puts ISO on the Quick Control dial.',
  ],
  lens: [
    '镜头环',
    'Lens rings',
    '左手托住镜筒。变焦镜头用毫米刻度环取景，RF85 定焦靠移动机位改变景别。RF28–70 的前环可切换对焦和控制。',
    'Support the barrel. Frame with the marked ring on a zoom. With the RF85 prime, move to frame. The RF28–70 shares its focus/control ring.',
  ],
  afOn: [
    'AF-ON',
    'AF-ON',
    '机背右上，星号左边。右拇指按住启动自动对焦。把半按快门改成「开始测光」后，用它单独控制合焦。',
    'Upper right on the back, left of the star. Hold with your thumb to focus. Assign metering only to the shutter half-press for back-button focus.',
  ],
  afPoint: [
    '对焦点／放大',
    'AF point / magnify',
    '机背星号正下方。按一次后用十字键移动对焦点或 MF 向导框。自动对焦时再按 M-Fn 换区域，回放时按此键放大验焦。',
    'Below the star. Press, then move the AF point or MF guide with the cross keys. In AF use M-Fn for area. Press to magnify in playback.',
  ],
  aeLock: [
    '✱ 曝光锁',
    '✱ AE lock',
    '机背右上 AF-ON 右侧。对准要测光的区域后按下，看到 ✱ 再重构图。默认测光定时为 8 秒。',
    'On the right of AF-ON. Aim at the area to meter, press and check for the star before recomposing. The default timer is eight seconds.',
  ],
  menu: [
    'MENU',
    'MENU',
    '机背左上、取景器左下方。打开菜单，INFO 换组，主拨盘翻页，速控转盘选行。再按 MENU 退一级。',
    'Upper left, below and left of the eyepiece. INFO changes groups, Main turns pages and Quick Control selects rows. Press MENU again to go back.',
  ],
  info: [
    'INFO',
    'INFO',
    '机背十字键左上方。取景时切换信息页，回放时切换无信息、基本信息和拍摄信息。',
    'Above and left of the cross keys. Cycle shooting displays, or switch between clean view, basic info and shooting data in playback.',
  ],
  set: [
    'Q/SET',
    'Q/SET',
    '机背十字键中央。取景时按下进入速控。创意区默认左列第三格是「检测的被摄体」。在菜单中按它打开或确认。',
    'Centre of the cross keys. Press for Quick Control. In a Creative Zone stills mode, Subject to detect is third on the left by default. In menus it opens or confirms.',
  ],
  q: [
    '触屏 Q',
    'Touch Q',
    '取景画面右上角。轻触会打开速控。相同功能也能从十字键中央的 Q/SET 进入。',
    'At the upper right of live view. Tap for Quick Control. The centre Q/SET button also opens this screen.',
  ],
  play: [
    '回放',
    'Playback',
    '机背十字键下方的蓝色三角键。按它回放，转速控转盘换片，INFO 看柱状图。再次按回放键退出。',
    'Blue triangle below the cross keys. Turn Quick Control to browse. Press INFO for the histogram. Press Playback again to leave.',
  ],
  erase: [
    '删除／Fv 复位',
    'Erase / Fv reset',
    '机背回放键右侧。选点时把对焦点移回中央。回放时打开删除确认。Fv 取景时短按恢复所选项，长按恢复全部自动。',
    'Right of Playback. Centre the AF point during selection or open the erase confirmation during playback. In Fv tap to reset one value or hold to reset all.',
  ],
  up: pad,
  down: pad,
  left: pad,
  right: pad,
}
const grid: Key[] = ['menu', 'main', 'quick', 'set', 'info']
const custom: Key[] = ['menu', 'info', 'main', 'quick', 'set']
const routes: Record<Operation, Key[]> = {
  assistEdit: ['mode', 'set', 'main', 'menu'],
  assistSave: ['mode', 'set', 'main', 'info', 'menu'],
  assistReset: ['mode', 'set', 'aeLock', 'menu'],
  gridThirds: grid,
  gridFine: grid,
  gridDiagonal: grid,
  info: ['info'],
  quickAfArea: ['set', 'quick', 'main', 'info'],
  quickSubject: ['set', 'quick', 'main'],
  afPoint: ['afPoint', 'right', 'erase'],
  mfnIso: ['mfn', 'quick'],
  mfnDrive: ['mfn', 'main'],
  rgbHistogram: grid,
  wbShift: [...grid, 'up', 'erase'],
  blackIso: ['info', 'set', 'up', 'main'],
  aebMenu: [...grid, 'up'],
  afAreaMfn: ['afPoint', 'mfn'],
  flickerCheck: ['set', 'quick', 'info', 'main'],
  aeLock: ['aeLock'],
  afOn: ['afOn'],
  halfMeter: [...custom, 'afOn'],
  backFocus: [...custom, 'afOn'],
  rightSubject: [...custom, 'right'],
  dofButton: [...custom, 'mfn'],
  swapDials: custom,
  dialIso: custom,
  ringIso: [...custom, 'lens'],
  resetControls: [...custom, 'mfn'],
}

export function relatedKeys(lesson: Pick<Lesson, 'movie' | 'goals'>) {
  if (lesson.goals.some((goal) => goal.type === 'portrait'))
    return 'mode lens main set quick shutter play afPoint'
  const op = lesson.goals.find((g) => g.type === 'operation')
  const relevant: Key[] = op ? [...routes[op.action]] : lesson.movie ? ['movie', 'mode'] : ['mode']
  if (!op) {
    for (const g of lesson.goals) {
      if (g.type === 'wbMatch') relevant.push('menu', 'main', 'quick', 'set')
      const field =
        g.type === 'control' || g.type === 'movie' ? g.field : g.type === 'range' ? g.metric : null
      if (!field) continue
      if (['lens', 'isOn', 'focalLengthMm', 'focusDistanceM'].includes(field)) relevant.push('lens')
      else if (field === 'af' && g.type === 'control' && g.value === 'mf')
        relevant.push('lens', 'menu', 'info', 'main', 'quick', 'set', 'afPoint')
      else if (field.startsWith('assist')) relevant.push('set', 'main', 'menu')
      else if (field === 'kelvin' || field === 'wb') {
        relevant.push('menu', 'main', 'quick', 'set')
        if (g.type === 'control' && (g.value === 'white' || g.value === 'auto'))
          relevant.push('afPoint')
        if (g.type === 'control' && g.value === 'tungsten') relevant.push('mfn')
      } else if (field === 'iso') relevant.push('mfn', 'quick')
      else if (['aperture', 'shutterSeconds', 'compensation', 'programShift'].includes(field))
        relevant.push('main', 'quick')
      else if (
        [
          'af',
          'subject',
          'metering',
          'afArea',
          'style',
          'drive',
          'scn',
          'filter',
          'antiFlicker',
        ].includes(field)
      )
        relevant.push('set', 'quick', 'main')
      else if (g.type === 'control' && field !== 'mode' && field !== 'tripod')
        relevant.push('menu', 'set')
    }
  }
  relevant.push(lesson.movie ? 'record' : 'shutter', 'play')
  return [...new Set(relevant)].join(' ')
}

function camera(
  side: 'top' | 'back',
  width: number,
  height: number,
  keys: readonly HitArea[],
  draw: (p: Paint) => ReactNode,
) {
  const paint: Paint = (name) => 'url(#map-' + side + '-' + name + ')'
  return (
    <div className="location-picture" data-picture={side} hidden>
      <svg viewBox={'0 0 ' + width + ' ' + height} textAnchor="middle" aria-hidden="true">
        <Finishes id={'map-' + side + '-'} />
        {draw(paint)}
        {side === 'back' && (
          <>
            <image
              id="location-photo"
              x="52.5"
              y="105"
              width="165"
              height="110"
              preserveAspectRatio="xMidYMid meet"
            />
            <rect
              x="193"
              y="111"
              width="18"
              height="13"
              rx="1"
              fill="#131820ea"
              stroke="#fff"
              strokeWidth=".5"
            />
            <text x="202" y="121" fill="white" fontSize="11" fontWeight="700">
              Q
            </text>
          </>
        )}
      </svg>
      {keys.map(([key, x, y, w, h = w]) => {
        const [zh, en] = labels[key as Key]
        return (
          <button
            key={key}
            data-spot={key}
            aria-label={zh + ' · ' + en}
            style={{
              left: ((x - w / 2) / width) * 100 + '%',
              top: ((y - h / 2) / height) * 100 + '%',
              width: (w / width) * 100 + '%',
              height: (h / height) * 100 + '%',
            }}
          />
        )
      })}
    </div>
  )
}

export function ControlMap() {
  return (
    <dialog id="location" aria-labelledby="location-title">
      <div className="catalog-head">
        <div className="row">
          <h2 id="location-title">
            <span lang="zh-CN">在 EOS R8 上找按键</span>
            <span lang="en">Find a control on the R8</span>
          </h2>
          <button data-close className="square" aria-label="关闭 / Close">
            <X />
          </button>
        </div>
      </div>
      <div className="location-body">
        <div className="map-tabs">
          <button data-side="top">
            <span lang="zh-CN">机顶</span>
            <span lang="en">Top</span>
          </button>
          <button data-side="back">
            <span lang="zh-CN">机背</span>
            <span lang="en">Back</span>
          </button>
          <button data-side="quick">
            <span lang="zh-CN">Q 速控</span>
            <span lang="en">Quick</span>
          </button>
        </div>
        <QuickMap />
        <div id="find-keys">
          {camera('top', 400, 247, TOP_KEYS, (paint) => (
            <Top
              paint={paint}
              power="on"
              state={{ ...DEFAULT_CAMERA, mode: 'Av', lens: 'standard', focalLengthMm: 50 }}
              movie={false}
            />
          ))}
          {camera('back', 350, 240, BACK_KEYS, (paint) => (
            <BackPlate paint={paint} />
          ))}
          <div className="location-copy" aria-live="polite">
            {Object.entries(labels).map(([key, [zh, en, z, e]]) => (
              <div key={key} hidden data-about={key}>
                <b>
                  <span lang="zh-CN">{zh}</span>
                  <span lang="en">{en}</span>
                </b>
                <p lang="zh-CN">{z}</p>
                <p lang="en">{e}</p>
              </div>
            ))}
          </div>
          <div className="map-links">
            <small>
              <span lang="zh-CN">本课常用 · 点按键名查看位置</span>
              <span lang="en">This lesson · tap to locate</span>
            </small>
            <div id="location-keys">
              {Object.entries(labels).map(([key, [zh, en]]) => (
                <button key={key} hidden data-find={key}>
                  <span lang="zh-CN">{zh}</span>
                  <span lang="en">{en}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="map-note">
            <span lang="zh-CN">可直接点图中的按钮。示意图展示默认按键和标准变焦镜头。</span>
            <span lang="en">
              Tap a control in the drawing. It shows default assignments and the standard zoom lens.
            </span>
          </p>
        </div>
      </div>
    </dialog>
  )
}

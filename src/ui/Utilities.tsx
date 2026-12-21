import { download } from '../studio/album'
import { Fragment, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  RotateCcw,
} from 'lucide-react'
import type { Studio, Quality } from '../studio/Studio'
import { IconButton, Modal, useLocale, metres, sceneThumb } from './shared'
import { Range } from './Sliders'
import { lessons } from '../courses'
import { FormatOptions } from './camera/Formats'
import { vistas } from '../world/lookouts'

export function Movement({ studio: s, close }: { studio: Studio; close: () => void }) {
  const { t, lang } = useLocale()
  const { pose: p, lookout } = s
  const views = vistas(s.scene)
  const moment = lookout?.moment
  const [step, setStep] = useState(s.scene.subjectDistanceM < 1 ? 0.01 : 0.1)
  const move = (r: number, h: number, f: number) => s.nudge(r * step, h * step, f * step)
  const deg = (value: number) => ((value * 180) / Math.PI).toFixed(1) + '°'
  return (
    <Modal
      title={
        lookout
          ? t('360° 环顾与移动', '360° views and position')
          : t('精调机位', 'Fine positioning')
      }
      close={close}
      className="move-dialog"
      subtitle={
        lookout
          ? t(
              '选择机位会同时切换焦距。也可直接拖动取景器环顾，保留当前镜头。',
              'Choose a view to set position and focal length, or drag the viewfinder to look around with your current lens.',
            )
          : t(
              '先调整机位，观察前后景的相对大小，再转动镜头取景。近摄时用小步幅，移动后重新对焦。',
              'Move first to change perspective, then aim. Use small steps at close range and refocus after moving.',
            )
      }
    >
      {lookout && (
        <div className="vista-list">
          {views.map((view) => (
            <button
              key={view.bearing}
              onClick={() => {
                s.visit(view)
                close()
              }}
            >
              <ArrowUp
                size={19}
                aria-hidden
                style={{ transform: 'rotate(' + view.bearing + 'deg)' }}
              />
              <span>
                {view.name[lang]}
                <small className="mono">
                  {view.bearing}° · {view.mm} mm
                </small>
              </span>
            </button>
          ))}
          {moment && (
            <button
              className="vista-moment"
              onClick={() => {
                s.visit({ ...views[moment.index]!, mm: moment.mm }, moment.seconds)
                close()
              }}
            >
              <span>
                {moment.title[lang]}
                <small>
                  {t('暂停取景，按播放继续', 'Pauses live view. Press Play to resume.')}
                </small>
              </span>
              <strong>
                {t('定格', 'Freeze')} · {moment.mm} mm
              </strong>
            </button>
          )}
        </div>
      )}
      <div className="move-stats mono">
        {t('高度', 'Height')} {metres(p.y - (lookout?.floor ?? 0))} ·{' '}
        {lookout ? (
          <>
            {t('方向', 'View')} {Math.round((((-p.yaw * 180) / Math.PI) % 360) + 360) % 360}°
          </>
        ) : (
          <>
            {t('主体', 'Subject')} {metres(s.frame.subjectDistanceM)}
          </>
        )}{' '}
        · {t('俯仰', 'Tilt')} {deg(p.pitch)}
      </div>
      <div className="pad-wrap">
        <div className="move-pad">
          <span />
          <IconButton
            icon={ArrowUp}
            label={t('前进（W）', 'Forward (W)')}
            onClick={() => move(0, 0, 1)}
          />
          <span />
          <IconButton
            icon={ArrowLeft}
            label={t('向左（A）', 'Left (A)')}
            onClick={() => move(-1, 0, 0)}
          />
          <Compass size={23} />
          <IconButton
            icon={ArrowRight}
            label={t('向右（D）', 'Right (D)')}
            onClick={() => move(1, 0, 0)}
          />
          <span />
          <IconButton
            icon={ArrowDown}
            label={t('后退（S）', 'Back (S)')}
            onClick={() => move(0, 0, -1)}
          />
          <span />
        </div>
        <div className="move-height">
          <IconButton
            icon={ChevronUp}
            label={t('上升（E）', 'Raise (E)')}
            onClick={() => move(0, 1, 0)}
          />
          {t('高度', 'Height')}
          <IconButton
            icon={ChevronDown}
            label={t('下降（C）', 'Lower (C)')}
            onClick={() => move(0, -1, 0)}
          />
        </div>
        <div className="step-list">
          {[0.01, 0.1, 0.5, 1].map((value) => (
            <button aria-pressed={step === value} onClick={() => setStep(value)} key={value}>
              {value} m
            </button>
          ))}
        </div>
      </div>
      <div className="level-range">
        <span>{t('横滚', 'Roll')}</span>
        <Range
          min={-45}
          max={45}
          step={0.5}
          label={t('横滚', 'Roll')}
          value={(p.roll * 180) / Math.PI}
          onChange={(v) => {
            s.pose = { ...p, roll: (v * Math.PI) / 180 }
            s.nudge(0, 0, 0)
          }}
        />
        <b>{deg(p.roll)}</b>
      </div>
      <div className="dialog-actions">
        <button className="subtle" onClick={() => s.resetView()}>
          <RotateCcw size={14} />
          {t('复位机位', 'Reset')}
        </button>
        <button className="primary" onClick={close}>
          {t('完成', 'Done')}
        </button>
      </div>
    </Modal>
  )
}

export const guideUrl = (lang: string, section = 'index.html') =>
  'https://cam.start.canon/' + lang + '/C013/manual/html/' + section

async function credits() {
  const [sets, licenses] = await Promise.all([
    import('../../docs/sets.md?raw'),
    import('../../docs/THIRD_PARTY_NOTICES.md?raw'),
  ])
  download(
    new Blob([licenses.default, '\n\n', sets.default], { type: 'text/plain;charset=utf-8' }),
    'R8-Photo-Lab-Credits.txt',
  )
}

export function Help({
  close,
  begin,
  terms,
  reference,
}: {
  close: () => void
  begin: () => void
  terms: () => void
  reference: () => void
}) {
  const { lang, t } = useLocale()
  const controls = [
    {
      title: t('机顶 · 先决定谁控制曝光', 'Top plate · Decide who sets exposure'),
      rows: [
        [
          t('左肩与右肩', 'Left and right shoulders'),
          t(
            '左肩切换静止图像或短片，右肩开机并转模式转盘。绿色 A+ 适合先练对焦和构图。',
            'Choose stills or movies on the left. Power on and set the mode on the right. Start with green A+ for focus and framing.',
          ),
        ],
        [
          t('食指下的主拨盘', 'Main dial'),
          t(
            '在快门后方。Av 转它调光圈，Tv 调快门。M 也用它调快门。试着在 Av 从 f/2.8 收到 f/8，看远岸变化。',
            'Find it behind the shutter. Set aperture in Av or shutter speed in Tv and M. In Av compare the shore at f/2.8 and f/8.',
          ),
        ],
        [
          t('拇指下的速控转盘', 'Quick Control dial'),
          t(
            '在机顶靠后侧。M 用它调光圈。P、Tv、Av 半按测光后转它改补偿。Fv 先用它选项目，再转主拨盘改值。',
            'Near the back edge. Set aperture in M or compensation in P, Tv and Av after metering. In Fv select with this dial and change with Main.',
          ),
        ],
        [
          'M-Fn',
          t(
            '快门旁的小按钮。拍照时反复按到第 3 组，拇指转速控转盘设 ISO。第 2 组用主拨盘改驱动、速控转盘改对焦操作。',
            'The small button by the shutter. For stills cycle to pair 3 and use Quick Control for ISO. In pair 2 use Main for drive and Quick Control for AF operation.',
          ),
        ],
        [
          t('红色短片按钮', 'Red movie button'),
          t(
            '左肩拨至短片，按右肩红色按钮一次开录，再按停止。先稳定取景，停录后再移动。',
            'Choose movies on the left and press the red button on the right to start and stop. Settle before recording and move only after stopping.',
          ),
        ],
      ],
    },
    {
      title: t('机背 · 用拇指找到设置', 'Back · Find the control with your thumb'),
      rows: [
        [
          'MENU',
          t(
            '在屏幕左上方。按 INFO 换标签，主拨盘翻页，速控转盘选行。按十字键中央的 Q/SET 打开或确认，按 MENU 退一级，半按快门返回取景。',
            'At upper left. Use INFO for tabs, Main for pages and Quick Control for rows. Q/SET opens or confirms. MENU goes back. Half-press for live view.',
          ),
        ],
        [
          'Q/SET',
          t(
            '屏幕右侧十字键的中心。取景时按它打开速控，上下键或速控转盘选项目，左右键或主拨盘改值。试着将左列自动对焦区域改为单点。',
            'At the centre of the rear cross keys. Press for Quick Control. Use up/down or the Quick Control dial to select and left/right or Main to change. Try 1-point AF on the left.',
          ),
        ],
        [
          t('绿色 A+', 'Green A+'),
          t(
            '在 A+ 取景画面按 Q/SET 进入创意辅助。食指转主拨盘选背景模糊或亮度，按 Q/SET、转主拨盘调数，再按 Q/SET。INFO 注册 USER，星号重设，MENU 离开。试第 209 课。',
            'Press Q/SET in A+ live view for Creative Assist. Turn Main to Background blur or Brightness, press Q/SET, turn Main and confirm. INFO registers, the star resets and MENU exits. Try lesson 209.',
          ),
        ],
        [
          t('快门与倒计时', 'Shutter and countdowns'),
          t(
            '第 25 章练排障。单次 AF 未合焦时查看 AF 3 的释放优先设置。曝光后显示 BUSY，可检查拍摄 5 的长时间曝光降噪。标有 2× 的倒计时每半秒走一秒，成片按设定秒数曝光。手动按住 B 门和录像按实际时长计。',
            'Try chapter 25. Check release priority on AF 3 for a One-Shot miss, or Long exposure NR on Shoot 5 for BUSY after exposure. A 2× countdown runs at half a second per displayed second. The photo keeps the set duration. Held Bulb and movie recording use real time.',
          ),
        ],
        [
          t('人像引导', 'Portrait direction'),
          t(
            '打开「摄影课程」第 27 章「人像专题」先看分步对照。读模特的提问，分三句引导，再拖红色相机绕拍。半按检查近眼，全按拍照。在「调姿态」转动转盘，观察取景器里的变化。试试「侧眸浅笑」搭配「合手倚颊」。单手动作可在转盘中间切换左右手。Enter 应用，Esc 还原。',
            'Open Courses, chapter 27, and compare Before & after. Try three cues, drag the red camera, then half-press to check the near eye. In Fine-tune, spin a wheel to preview the pose in the viewfinder. Try Soft glance with Daydream. Choose Left or Right for one-handed poses. Press Enter to apply or Esc to restore.',
          ),
        ],
        [
          t('风光专题', 'Landscape photography'),
          t(
            '第 28 章可按地点筛选，或点场景名称选「风光」自由拍摄。先用第 269、270 课比较张家界全景与长焦，再用第 271 课拍一米内的松果。第 276–280 课练夕阳和夜间曝光。',
            'Filter chapter 28 by location or choose Landscapes in the scene browser. Compare wide and telephoto views in 269 and 270, then focus close in 271. Try sunset and night exposures in 276–280.',
          ),
        ],
        [
          t('显示网格线', 'Grid display'),
          t(
            '机背 MENU → 红色「拍摄 9」第 3 项「拍摄信息显示」→ 第 4 项「显示网格线」→ 3×3。绿色 A+ 改到拍摄 3 第 4 项，短片在拍摄 7 第 7 项。试试第 8、153、195 课。',
            'MENU → red Shoot 9, row 3 → Shooting info. disp. → row 4, Grid display → 3×3. In A+ use Shoot 3, row 4. In movies use Shoot 7, row 7. Try lessons 8, 153 and 195.',
          ),
        ],
        [
          'INFO',
          t(
            '在十字键左上方。取景时切到有柱状图的画面。图形左暗右亮，先检查重要高光是否挤在最右端。',
            'Above and left of the cross keys. Cycle to the histogram. Dark tones sit left and bright tones right. Check for highlights crowded at the right edge.',
          ),
        ],
        [
          'AF-ON  ·  ✱',
          t(
            '机背右上。创意拍摄区默认按 AF-ON 如同半按快门。要固定曝光，先把脸放中央点测，再按右侧星号，见锁定标记后重新构图。',
            'Upper right. In Creative Zone modes AF-ON normally acts like a half-press. Spot-meter a centred face, press the star to its right and check the lock icon before recomposing.',
          ),
        ],
        [
          t('对焦点选择／放大', 'AF point / magnify'),
          t(
            '在星号正下方。按一次，再用十字键移动对焦点。要改区域，先按此键再按 M-Fn。回放时用它放大检查眼睛。',
            'Directly below the star. Press once and move the point with the cross keys. Follow with M-Fn to change AF area. In playback magnify the eyes with this button.',
          ),
        ],
        [
          t('B 门定时器', 'Bulb timer'),
          t(
            '星空拍摄先上三脚架，转盘选 B。按 MENU → 拍摄 7 第 3 项 → 启用，再按 INFO。十字键选时、分、秒，Q/SET 进入，主拨盘调数，Q/SET 接受。按下键选确定。试第 69 课。',
            'Set up a tripod and choose B. MENU → Shoot 7, row 3 → Enable → INFO. Use Left or Right for hours, minutes or seconds. Press Q/SET, turn Main and press Q/SET again. Press Down for OK. Try lesson 69.',
          ),
        ],
        [
          t('自定义按键', 'Custom controls'),
          t(
            '机背 MENU → 橙色自定义功能 3 → 第 4 项「自定义按钮」。照片和短片分别设置。用第 201–208 课练习背键对焦、景深预览和控制环。',
            'Rear MENU → orange C.Fn3 → row 4, Customize buttons. Set the photo and movie columns independently. Try back-button focus, depth preview and control ring assignments in 201–208.',
          ),
        ],
        [
          t('三角回放键', 'Playback triangle'),
          t(
            '在十字键左下方。速控转盘选图，INFO 切换柱状图，机背上下键读拍摄信息。按放大键后，主拨盘改变倍率，十字键查看四角。',
            'Below and left of the cross keys. Browse with Quick Control. INFO shows the histogram. Up/down reviews data. Press Magnify, turn Main to zoom and use cross keys to pan.',
          ),
        ],
      ],
    },
    {
      title: t('镜头 · 先找主体，再检查细节', 'Lens · Find the subject, then check detail'),
      rows: [
        [
          t('变焦环', 'Zoom ring'),
          t(
            '左手托镜头，转带毫米刻度的环。先用广角找到主体，再转向长焦收紧取景。要改变前后大小关系，先换站位。',
            'Cradle the lens and turn the ring marked in millimetres. Start wide, then zoom in. Change your position to alter perspective.',
          ),
        ],
        [
          t('85 mm 定焦', '85 mm prime'),
          t(
            '按 L 安装 RF85mm F2。移动机位取景，人像对准近眼。最近对焦 0.35 m 从传感器算起，此时镜头前端距主体约 0.21 m。',
            'Press L to mount the RF85mm F2. Move to frame and focus on the nearer eye. Closest focus is 0.35 m from the sensor, about 0.21 m from the lens front.',
          ),
        ],
        [
          t('对焦／控制环', 'Focus / control ring'),
          t(
            'RF28–70mm 镜身左侧拨 MF，转前端环手动合焦。拨 CONTROL 后半按快门并转环，调已指定的曝光项目。RF100–400mm 和 RF85mm 的两个环独立。',
            'On the RF28–70mm use MF and the front ring to focus. At CONTROL, half-press and turn for the assigned setting. The RF100–400mm and RF85mm have separate rings.',
          ),
        ],
        [
          'STABILIZER',
          t(
            '镜筒侧面拨 ON 能减轻手震。小鸟动起来时要加快快门。近摄无法合焦时先退一步，从机身焦平面标记量距离。',
            'Switch ON at the side of the lens to reduce shake. For a moving bird use a faster shutter. If close focus fails, step back and measure from the camera’s focal plane mark.',
          ),
        ],
      ],
    },
  ]
  return (
    <Modal title={t('第一次拍摄', 'Your first photo')} close={close} className="help-dialog">
      <div className="help-start">
        <img src={sceneThumb('lake')} alt="" />
        <div>
          <h3>{t('先试试对焦和快门', 'Start with focus and shutter')}</h3>
          <p>
            {t(
              '机顶左肩拨到相机图标，右肩模式转盘选绿色 A+。食指轻压右前方快门至半程，确认对焦框落在船身，再平稳按到底。',
              'Select stills on the left shoulder and green A+ on the right. Half-press the front shutter button with your index finger. Check the frame on the hull, then press fully.',
            )}
          </p>
          <div className="help-links">
            <button className="primary" onClick={begin}>
              {t('开始第 1 课', 'Start lesson 1')}
            </button>
            <button className="subtle" onClick={terms}>
              {t('摄影词典', 'Glossary')}
            </button>
            <button className="subtle" onClick={reference}>
              {t('机身速查（F1）', 'Reference (F1)')}
            </button>
          </div>
        </div>
      </div>
      <div className="scroll help-content">
        {controls.map(({ title, rows }) => (
          <Fragment key={title}>
            <h3>{title}</h3>
            {rows.map(([name, text]) => (
              <div key={name}>
                <strong>{name}</strong>
                <span>{text}</span>
              </div>
            ))}
          </Fragment>
        ))}
        <h3>{t('在训练台操作', 'Using the training camera')}</h3>
        <p>
          {t(
            '打开「机身操作」找对应按键，在拨盘上滚动切换。右击虚拟快门半按，左击全按。也可先点取景画面放置焦点（按住 F 半按，空格释放快门）。看到「拍摄前请亲自完成」时，请先操作指定的机身按键。',
            'Open the body view and scroll a dial to turn it. Right-click the shutter to half-press and left-click to shoot. Tap the subject to position focus (hold F to half-press, Space to shoot). When a lesson says “Before shooting”, use the specified camera controls yourself.',
          )}
        </p>
        <p>
          {t(
            '拖动取景画面转向，右键拖动平移，变焦镜头可用滚轮调焦距。机位可前后、左右、升降和微调（W/S、A/D、C/E、Shift）。手动对焦时可微调对焦环（Alt 加滚轮）。',
            'Drag to aim, right-drag to shift and use the wheel on zoom lenses. Adjust distance, lateral position and height in coarse or fine steps (W/S, A/D, C/E, Shift). In MF trim focus with the ring (Alt plus wheel).',
          )}
        </p>
        <p>
          {t(
            '在风光场景点「360° 环顾」选择机位。定格后可以实拍，按播放继续。拍飞鸟或马鹿时，把「检测的被摄体」设为动物，用全区域自动对焦和伺服自动对焦，半按跟拍。R 复位机位。',
            'In landscapes, open 360° views to choose a position or freeze a moment. Shoot or press Play to resume. For birds and elk, set Subject to detect to Animals, choose Whole area AF and Servo, then hold a half-press. R resets your position.',
          )}
        </p>
        <p>
          {t(
            '在 Av 按机背十字键中央 Q/SET 进入速控（Q）。可用「Q 认图」练习找位置、选数值。练网格时按机背左上 MENU，主拨盘翻到拍摄 9，速控转盘选第 3 项「拍摄信息显示」。按 Q/SET 进入第 4 项「显示网格线」，确认后半按快门返回取景。A+ 看拍摄 3 第 4 项，短片看拍摄 7 第 7 项（G 可直达网格入口）。',
            'In Av press Q/SET in the centre of the cross keys for Quick Control (Q). Practise with Q icons. For a grid, press MENU at top left. Use Main for Shoot 9 and Quick Control for row 3, Shooting info. disp. Press Q/SET, select row 4, Grid display, and confirm. Half-press for live view. In A+ start at Shoot 3 row 4. In movies start at Shoot 7 row 7 (G jumps to the grid menu).',
          )}
        </p>
        <h3>{t('关于训练台', 'About the simulator')}</h3>
        <p>
          {t(
            '独立制作的 EOS R8 教学模拟器。可离线练习 ' +
              lessons.length +
              ' 节课。曝光、画角、景深和拖影使用相机参数计算，AF 识别、测光、色彩及防抖属教学近似。连续拍摄按标称间隔模拟场景时间，文件生成速度取决于显卡。',
            'An independent EOS R8 trainer with ' +
              lessons.length +
              ' offline lessons. Exposure, field of view, depth and motion use physical settings. AF, metering, colour and stabilization are approximations. Burst timing uses scene time and rendering speed depends on the GPU.',
          )}
        </p>
        <p>
          {t(
            '混合式自动可在静态照片旁保存快门前约 2–4 秒的无声片段。全景、HDR、手持夜景、夜景人像和创意滤镜为教学模拟。短片导出为无声 WebM，默认 720p。可在偏好里启用 4K 或全高清尺寸。高帧频用慢放模拟。停录后逐帧生成短片，分辨率越高，所需时间越长。',
            'Hybrid Auto can save a silent 2–4 second clip with each still. Panorama, HDR, handheld night, night portrait and creative filters preview the intended look. Silent WebM clips default to 720p. Enable the camera size in Preferences to record 4K or Full HD. High frame rates simulate slow motion. Clips render frame by frame after you stop. Higher resolutions take longer.',
          )}
        </p>
        <button className="credit-link" onClick={() => void credits()}>
          {t('保存场景来源与开源许可', 'Save asset credits and software licences')}
        </button>
        <a target="_blank" rel="noreferrer" href={guideUrl(lang)}>
          {t('佳能 EOS R8 高级用户指南（联网）', 'Canon EOS R8 Advanced User Guide (online)')}
          <ExternalLink size={14} />
        </a>
      </div>
    </Modal>
  )
}

export interface Preferences {
  quality: Quality
  fullVideo: boolean
  review: boolean
  audio: boolean
  showTips: boolean
}
export const defaults: Preferences = {
  quality: 'auto',
  fullVideo: false,
  review: true,
  audio: true,
  showTips: true,
}

export function Settings({
  studio,
  prefs,
  set,
  close,
}: {
  studio: Studio
  prefs: Preferences
  set: (value: Preferences) => void
  close: () => void
}) {
  const { t } = useLocale()
  return (
    <Modal
      title={t('偏好设置', 'Preferences')}
      close={close}
      subtitle={t(
        '照片和学习进度仅保存在这台电脑上。',
        'Your photographs and progress are stored locally on this computer.',
      )}
    >
      <div className="option-list">
        <label>
          {t('取景画质', 'Live view quality')}
          <select
            value={prefs.quality}
            onChange={(e) => set({ ...prefs, quality: e.target.value as Quality })}
          >
            <option value="auto">{t('自动调节', 'Adaptive')}</option>
            <option value="detail">{t('细节优先', 'Fine detail')}</option>
            <option value="performance">{t('流畅优先', 'Performance')}</option>
          </select>
        </label>
        {!studio.movie && <FormatOptions studio={studio} />}
        <label>
          {t('短片输出尺寸', 'Movie output size')}
          <select
            data-field="videoOutput"
            value={prefs.fullVideo ? 'native' : '720p'}
            onChange={(e) => set({ ...prefs, fullVideo: e.target.value === 'native' })}
          >
            <option value="720p">{t('720p · 流畅优先', '720p · Fast')}</option>
            <option value="native">
              {t('按相机设置 · 4K / 全高清', 'Camera setting · 4K / Full HD')}
            </option>
          </select>
        </label>
        <label>
          {t('拍摄后自动回放', 'Review after capture')}
          <input
            type="checkbox"
            checked={prefs.review}
            onChange={(e) => set({ ...prefs, review: e.target.checked })}
          />
        </label>
        <label>
          {t('快门与合焦提示音', 'Shutter and AF sounds')}
          <input
            type="checkbox"
            checked={prefs.audio}
            onChange={(e) => set({ ...prefs, audio: e.target.checked })}
          />
        </label>
        <label>
          {t('操作提示', 'Control hints')}
          <input
            type="checkbox"
            checked={prefs.showTips}
            onChange={(e) => set({ ...prefs, showTips: e.target.checked })}
          />
        </label>
      </div>
      <div className="dialog-actions">
        <button
          className="subtle"
          onClick={() => {
            set(defaults)
            studio.setFormat('3:2', 'S2', false)
          }}
        >
          {t('恢复默认', 'Reset defaults')}
        </button>
        <button className="primary" onClick={close}>
          {t('完成', 'Done')}
        </button>
      </div>
    </Modal>
  )
}

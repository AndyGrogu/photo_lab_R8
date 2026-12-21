import { edition } from '../../src/edition'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DEFAULT_CAMERA, LENSES } from '../../src/camera'
import { courseOrder, chapters, glossary, lessons } from '../../src/courses'
import { SCENES } from '../../src/world/catalog'
import { local, type Lang } from '../../src/i18n'
import { TOP_KEYS, BACK_KEYS } from '../../src/camera/controls'
import { Top } from '../../src/ui/body/diagram/Top'
import { BackPlate } from '../../src/ui/body/diagram/Back'
import { Finishes } from '../../src/ui/body/diagram/materials'
import { entries } from '../../src/ui/quick/reference'
import { Glyph } from '../../src/ui/quick/Glyph'
import { fieldLesson, fieldPractice, sceneTips } from './field'
import { labels } from './controls'
import { FoxPrintCredit } from './credits'
import { Figure, guide, verifyReport, type Row } from './page'

const number = (v: number) => String(v).padStart(3, '0')
const two = (v: number) => String(v).padStart(2, '0')
const image = (data: string) => 'data:image/jpeg;base64,' + data
const divider = ['top', 'back', 'quick', 'use', 'terms'] as const
const links = [
  local('机顶操作', 'Top controls'),
  local('机背操作', 'Rear controls'),
  local('Q 速控', 'Quick Control'),
  local('现场速查', 'Quick notes'),
  local('摄影词典', 'Glossary'),
]
export { courseOrder }
const lessonsStart = 7
const paperTitle = local('EOS R8 摄影实练手册', 'EOS R8 field guide')
interface PageData {
  lang: Lang
  rows: Row[]
  photos: string[]
  lake: string
  keyboard: string
}

function diagram(back: boolean, lang: Lang, photo: string) {
  const base = back ? 'rear-' : 'top-'
  const paint = (name: string) => 'url(#' + base + name + ')'
  // Labels sit outside the body and share target centres with the simulator.
  const pins = back
    ? ([
        ['menu', -23, 57],
        ['q', -23, 103],
        ['play', -23, 220],
        ['afOn', 273, 15],
        ['aeLock', 376, 48],
        ['afPoint', 376, 88],
        ['info', 376, 119],
        ['right', 376, 142],
        ['set', 376, 186],
        ['erase', 376, 213],
      ] as const)
    : ([
        ['lens', -17, 42],
        ['movie', -17, 171],
        ['mode', 194, 259],
        ['shutter', 424, 30],
        ['mfn', 424, 58],
        ['main', 424, 112],
        ['record', 205, 91],
        ['power', 424, 151],
        ['quick', 424, 193],
      ] as const)
  const index = lang === 'zh' ? 0 : 1
  return (
    <>
      <div className="plate">
        <svg viewBox={back ? '-41 -3 435 247' : '-40 0 485 276'} textAnchor="middle">
          <Finishes id={base} />
          {back ? (
            <>
              <BackPlate paint={paint} />
              <image
                x="52.5"
                y="105"
                width="165"
                height="110"
                preserveAspectRatio="xMidYMid slice"
                href={image(photo)}
              />
              <rect
                x="193"
                y="111"
                width="18"
                height="13"
                fill="#171717"
                stroke="white"
                strokeWidth=".6"
              />
              <text x="202" y="121" fill="white" fontSize="11" fontWeight="700">
                Q
              </text>
            </>
          ) : (
            <Top
              paint={paint}
              power="on"
              state={{ ...DEFAULT_CAMERA, mode: 'Av', lens: 'standard', focalLengthMm: 50 }}
              movie={false}
            />
          )}
          {pins.map(([key, x, y], i) => {
            const [, px, py] = (back ? BACK_KEYS : TOP_KEYS).find((p) => p[0] === key)!
            return (
              <g key={key}>
                <path
                  d={'M' + px + ' ' + py + ' L' + x + ' ' + y}
                  stroke="white"
                  strokeWidth="2.1"
                />
                <path
                  d={'M' + px + ' ' + py + ' L' + x + ' ' + y}
                  stroke="#c13619"
                  strokeWidth="1"
                />
                <circle cx={px} cy={py} r="3" fill="#e84522" stroke="white" strokeWidth="1.25" />
                <circle cx={x} cy={y} r="9.5" fill="#b92e13" />
                <text
                  x={x}
                  y={y + 3.75}
                  fontFamily="Arial"
                  fontWeight="700"
                  fontSize="10.7"
                  fill="white"
                >
                  {i + 1}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <div className="keys">
        {pins.map(([key], i) => (
          <div key={key}>
            <em>{i + 1}</em>
            <p>
              <strong>{labels[key][index]}</strong>　{labels[key][index + 2]}
            </p>
          </div>
        ))}
      </div>
    </>
  )
}

function quickMap(lang: Lang, keyboard: string) {
  const selected = entries[2]!
  const item = (e: typeof selected) => (
    <button key={e.id} data-q={e.id} aria-pressed={e === selected}>
      <Glyph id={e.id} value={e.value} text={e[lang]} />
    </button>
  )
  return (
    <>
      <div className="screen-demo">
        <img src={image(keyboard)} alt="" />
        <div className="r8-q">
          <div className="qc-col">{entries.slice(0, 6).map(item)}</div>
          <div className="qc-col qc-right">
            <button className="qc-return">
              <svg
                viewBox="0 0 34 28"
                fill="none"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 8h15a8 8 0 0 1 0 16H11M12 2 6 8l6 6" />
              </svg>
            </button>
            {entries.slice(6).map(item)}
          </div>
          <div className="qc-banner">
            <strong>{selected[lang]}</strong>
          </div>
          <div className="qc-strip" data-options="subject">
            {selected.values.map((v) => (
              <button key={String(v)} aria-pressed={String(v) === selected.value}>
                <Glyph id="subject" value={String(v)} text="" inOption />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="columns">
        {[entries.slice(0, 6), entries.slice(6)].map((column, i) => (
          <div className="q-names" key={i}>
            <h3>
              {i === 0
                ? lang === 'zh'
                  ? '左列'
                  : 'Left column'
                : lang === 'zh'
                  ? '右列 · 第 1 格为返回'
                  : 'Right column · row 1 returns'}
            </h3>
            {column.map((v, n) => (
              <div className={v === selected ? 'current' : ''} key={v.id}>
                <em>{n + 1 + i}</em>
                {v[lang]}
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}

export function renderPrint({ lang, rows, photos, lake, keyboard }: PageData) {
  verifyReport(rows)
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)
  const units = chapters.map((chapter) => lessons.filter((l) => l.chapter === chapter.id))
  const title = paperTitle[lang]
  const index = t('目录', 'Contents')
  const printPage = (id: string, no: number, name: string, content: ReactNode) => (
    <section className={'page ' + (id.startsWith('lesson-') ? 'exercise' : id)} id={id} key={id}>
      <div className="folio">
        <b>R8 PHOTO LAB</b>
        <span>{name}</span>
        <a href="#contents">{index}</a>
      </div>
      <main>{content}</main>
      <div className="page-number">
        <a href="#top">{links[0]![lang]}</a>
        <span> / </span>
        <a href="#back">{links[1]![lang]}</a>
        <span> / </span>
        <a href="#quick">{links[2]![lang]}</a>
        <span> / </span>
        <a href="#terms">{links[4]![lang]}</a>
        <b>{number(no)}</b>
      </div>
    </section>
  )
  const target = (n: number) => '#lesson-' + n
  const cue = (id: number, zh: string, en: string) => (
    <a href={target(id)}>
      <b>{number(id)}</b>　{t(zh, en)}
    </a>
  )
  const notes = t('实拍记录', 'Field notes')
  const navigation = t(
    '按你今天想拍的题材选一章。点页眉的目录返回。',
    'Choose a chapter for today’s subject. Tap Contents in the header to return.',
  )
  const keySource = (href: string) => (
    <a className="external" href={guide(lang, href)}>
      {t('佳能 EOS R8 高级用户指南', 'Canon EOS R8 Advanced User Guide')}　↗
    </a>
  )
  const lab = t('模拟示范', 'Simulated example')
  return renderToStaticMarkup(
    <>
      <section className="page cover" id="cover">
        <div className="cover-band">
          <b>R8 PHOTO LAB</b>
          <span>
            {edition}　 /　{t('简体中文', 'English')}
          </span>
        </div>
        <div className="cover-title">
          <span>EOS R8</span>
          <h1>{t('摄影实练手册', 'Field guide')}</h1>
        </div>
        <p>
          {t(
            '先认按键，再看取景，最后用自己的照片判断。',
            'Find the control. Frame the scene. Read your photograph.',
          )}
        </p>
        <img alt="" src={image(lake)} />
        <div className="cover-legend">
          <span>{t('山湖晴昼 · 三维模拟成片', 'Alpine lake · simulated photograph')}</span>
          <a href="#lesson-153">{t('练习', 'Exercise')}　153　↗</a>
        </div>
        <div className="stats">
          <span>
            <b>{chapters.length}</b> {t('章', 'chapters')}
          </span>
          <span>
            <b>{lessons.length}</b> {t('节实拍练习', 'exercises')}
          </span>
          <span>
            <b>{new Set(lessons.map((lesson) => lesson.scene)).size}</b> {t('个情境', 'scenes')}
          </span>
        </div>
        <div className="intro">
          {t('适用镜头', 'Lenses')}　
          {Object.values(LENSES)
            .map((lens) => lens.name)
            .join('  /  ')}
        </div>
        <a className="portrait-jump" href="#lesson-217">
          <b>
            {t('人像专题', 'Portraits')}　217–{units[26]!.at(-1)!.id}
          </b>
          <span>
            {t(
              '同一位模特，十二处场景，从开场到选片。',
              'Direct one model in twelve settings, from greeting to review.',
            )}
          </span>
          <b>↗</b>
        </a>
        <div className="bottom">
          <small>
            {t(
              '独立编写的摄影练习册，配合佳能初代 EOS R8 使用。',
              'Independent practice book for the original Canon EOS R8.',
            )}
          </small>
          <a href="#contents">{index}　→</a>
        </div>
      </section>
      {printPage(
        'contents',
        2,
        title,
        <>
          <h1>{index}</h1>
          <p className="standfirst">{navigation}</p>
          <div className="jump-links">
            {divider.map((anchor, i) => (
              <a key={anchor} href={'#' + anchor}>
                <b>{number(i === 4 ? lessonsStart + lessons.length : 3 + i)}</b>
                {links[i]![lang]}
              </a>
            ))}
          </div>
          <div className="contents-list">
            {chapters.map((c, i) => {
              const group = units[i]!,
                first = group[0]!.id
              return (
                <a
                  href={target(first)}
                  key={c.id}
                  className={group[0]!.look !== undefined ? 'portrait-link' : undefined}
                >
                  <em>{two(c.id)}</em>
                  <strong>{c.title[lang]}</strong>
                  <span>
                    {number(first)} - {number(group.at(-1)!.id)}
                  </span>
                </a>
              )
            })}
          </div>
          <aside>
            <h3>{t('第一次拿起相机', 'First time with the R8')}</h3>
            <p>
              {t(
                '先看机顶、机背图，从第 1 课开始。第 8、153、195 课练网格。人像从第 217 课开始，先商量拍摄和分享范围。手脚左右以她为准，机位左右以你为准。一次说一句，等她回应，随时可以暂停。',
                'Study the camera maps and try lesson 1. Practise grids in 8, 153 and 195. Portraits begin at 217. Agree on what to shoot and share. Use her left and right for poses and yours for camera moves. Give one cue at a time and leave room for a pause.',
              )}
            </p>
            <p>
              {t(
                '每课单独一页。第 223–226 页练排障，第 227 页起练机内直出，230 页起练人像，278 页起练风光。样片由训练台生成，自动参数会因现场光线改变。链接到佳能说明书的部分需联网。',
                'Each exercise fits one page. Troubleshooting starts on page 223, Picture Styles on 227, portraits on 230 and landscapes on 278. Images are simulated. Automatic settings respond to the available light. Canon guide links require internet.',
              )}
            </p>
          </aside>
        </>,
      )}
      {printPage(
        'top',
        3,
        t('按键地图　01', 'Control map　01'),
        <>
          <h1>{t('机顶，食指和拇指各管什么', 'On top, under finger and thumb')}</h1>
          <p className="standfirst">
            {t(
              '镜头朝前。用左手托镜筒，右手食指轻搭在快门上。',
              'Point the lens forward. Support the barrel with your left hand and rest your index finger on the shutter.',
            )}
          </p>
          {diagram(false, lang, lake)}
          {keySource('UG-00_Before_0110.html')}
        </>,
      )}
      {printPage(
        'back',
        4,
        t('按键地图　02', 'Control map　02'),
        <>
          <h1>{t('机背，从取景切到回放', 'On the back, from view to playback')}</h1>
          <p className="standfirst">
            {t(
              '从左上的 MENU 开始，顺着屏幕找到 Q，再移到右手拇指下面。',
              'Find MENU at the upper left. Look across the screen for Q, then check the controls beneath your thumb.',
            )}
          </p>
          {diagram(true, lang, lake)}
          {keySource('UG-01_Preparations_0100.html')}
        </>,
      )}
      {printPage(
        'quick',
        5,
        t('按键地图　03', 'Control map　03'),
        <>
          <h1>{t('Q 速控，先选项目再改值', 'Quick Control in two steps')}</h1>
          <p className="standfirst">
            {t(
              '照片 Av 档，出厂布局。按机背十字键中央的 Q/SET。拇指转速控转盘选两侧项目，食指转主拨盘改下排的值。也可用上下键选项目、左右键改值。',
              'In Av stills with the default layout, press Q/SET in the centre of the cross keys. Turn Quick Control to select a side icon, then Main to adjust the bottom row. Up/Down selects and Left/Right adjusts.',
            )}
          </p>
          {quickMap(lang, keyboard)}
          <aside>
            <h3>{t('先做一次', 'Try this')}</h3>
            <p>
              {t(
                '拍鸟时选左列第 3 格。底栏从左到右为自动、人物、动物、车辆、无。选择动物，半按快门回到取景。若先按 INFO 切到黑底拍摄信息屏，再按 Q/SET，则由十字键选项目，两个拨盘都能改值。',
                'For birds, use left row 3. The bottom row shows Auto, People, Animals, Vehicles and None. Select Animals and half-press to return. On the black settings display reached with INFO, press Q/SET, select with the cross keys and use either dial to adjust.',
              )}
            </p>
          </aside>
          {keySource('UG-01_Preparations_0120.html')}
        </>,
      )}
      {printPage(
        'use',
        6,
        t('现场速查', 'Quick notes'),
        <>
          <h1>{t('拍摄前，检查这四处', 'Four checks before a shoot')}</h1>
          <div className="checklist">
            <div>
              <h3>{t('01　网格与水平', '01　Grid and level')}</h3>
              <p>
                {t(
                  '按机背左上 MENU。用 INFO 找红色拍摄组，主拨盘选页，速控转盘选行，按 Q/SET 进入「拍摄信息显示」。',
                  'Press MENU at upper left. INFO finds red Shoot, Main selects a page and Quick Control selects a row. Press Q/SET to open Shooting info. disp.',
                )}
              </p>
              <div className="routing">
                {[
                  t('照片 P、Av、Tv、M 等', 'Creative Zone stills'),
                  t('照片 A+ 等', 'Basic Zone stills'),
                  t('短片', 'Movies'),
                ].map((label, i) => (
                  <span key={label}>
                    {label}
                    <b>
                      {t('拍摄 ', 'Shoot ') +
                        [9, 3, 7][i] +
                        t('　第 ', '　row ') +
                        [3, 4, 7][i] +
                        t(' 项', '')}
                    </b>
                  </span>
                ))}
              </div>
              <p>
                {t(
                  '选第 4 项「显示网格线」，按 Q/SET。3×3 找三分点，6×4 看建筑边缘。按 Q/SET 保存，半按快门退出。',
                  'Select row 4, Grid display. Press Q/SET. Use 3×3 for thirds or 6×4 for architecture. Confirm with Q/SET and half-press to exit.',
                )}
              </p>
              {cue(8, '近眼落点', 'Place an eye')} {cue(153, '船与湖面', 'Lake and boat')}{' '}
              {cue(195, 'A+ 构图', 'Compose in A+')}
            </div>
            <div>
              <h3>{t('02　焦点', '02　Focus')}</h3>
              <p>
                {t(
                  '静物先用单次自动对焦，迎面移动试伺服。按星号下方的对焦点选择键，十字键移动，删除键回中央，M-Fn 切换区域。半按快门检查焦框。镜筒若在 MF，先切回 AF。',
                  'Try One-Shot for a still subject and Servo as it approaches. Press AF point selection below the star. Move with the cross keys, centre with Erase and change area with M-Fn. Check the frame on a half-press. Set the lens to AF first.',
                )}
              </p>
              {cue(160, '移点与回中', 'Move and centre')} {cue(202, '背键对焦', 'Back-button AF')}{' '}
              {cue(217, '人像引导', 'Direct a portrait')}
            </div>
            <div>
              <h3>{t('03　快门与 ISO', '03　Shutter speed and ISO')}</h3>
              <p>
                {t(
                  '在 Av 先定光圈，半按看快门够不够快。按快门旁 M-Fn 到第 3 组，转速控转盘升高 ISO。需要凝固动作时，用 Tv 和主拨盘先定快门。镜头防抖只能减轻手抖，主体动作仍会留下拖影。',
                  'In Av set the aperture and half-press to check speed. Press M-Fn next to the shutter for group 3 and raise ISO with Quick Control. For movement, choose Tv and set the speed with Main. Lens IS reduces camera shake. A moving subject may still blur.',
                )}
              </p>
              {cue(161, '拨盘调 ISO', 'Dial in ISO')}{' '}
              {cue(197, '黑底速控', 'Black settings display')}
            </div>
            <div>
              <h3>{t('04　白平衡', '04　White balance')}</h3>
              <p>
                {t(
                  '拍摄 4 第 1 项选 AWB，按星号下的选点键比较氛围与白色优先。要固定色温，选 K 后转主拨盘，每格 100 K。取景速控选白平衡，按 INFO 打开偏移图，十字键校正，速控转盘调包围。',
                  'In Shoot 4 row 1 select AWB. Press AF point selection below the star to compare priorities. For a fixed temperature choose K and turn Main in 100 K steps. In live Quick Control select white balance and press INFO. The cross keys shift colour. Quick Control sets bracketing.',
                )}
              </p>
              {cue(73, '保留暖色', 'Keep warmth')} {cue(186, '白瓷与茶', 'White porcelain')}{' '}
              {cue(196, '偏移校正', 'WB shift')}
            </div>
          </div>
          {keySource('UG-04_Shooting-1_0470.html')}
        </>,
      )}
      {courseOrder.map((source, i) => {
        const l = fieldLesson(source),
          row = rows[source.id - 1]!,
          chapter = chapters[l.chapter - 1]!
        const section = two(l.chapter) + '　/　' + chapter.title[lang]
        const first = units[l.chapter - 1]![0]!.id === l.id
        const s = row.settings
        const portrait = l.portrait
        const cueTip = portrait && (
          <div className="prepare cue-tip">
            <h3>
              {t(
                '第 ' + (portrait.quiz.step + 1) + ' 句为什么这样说',
                'Why cue ' + (portrait.quiz.step + 1) + ' works',
              )}
            </h3>
            <p>{portrait.quiz.explain[lang]}</p>
          </div>
        )
        const photo = photos[source.id - 1]!
        const focus = +s.focusDistanceM.toFixed(2)
        const logo = number(l.id)
        return printPage(
          'lesson-' + l.id,
          lessonsStart + i,
          t('实拍练习', 'Field exercise'),
          <>
            <div className="section-name">
              {first ? <h1>{section}</h1> : <span>{section}</span>}
              <b>
                {portrait
                  ? portrait.name[lang] + ' · ' + portrait.framingLabel[lang]
                  : SCENES[l.scene].name[lang]}
              </b>
            </div>
            <h2>
              <span>{logo}</span> {l.title[lang]}
            </h2>
            <p className="task">{l.task[lang]}</p>
            <div
              className="spread"
              data-light={portrait?.guide.light}
              data-focus-target={portrait?.guide.focusTarget}
              data-portrait={portrait && (portrait.view.vertical ? 'vertical' : 'horizontal')}
            >
              <div>
                <h3>{lab}</h3>
                <Figure row={row} photo={photo} index={l.id} />
                <div className="small-data">
                  <div>
                    {t('对焦距离', 'Focused at')}
                    <b>{focus} m</b>
                  </div>
                  {portrait && (
                    <div>
                      {t('镜头高度', 'Lens height')}
                      <b>{portrait.view.height} m</b>
                    </div>
                  )}
                  <div>
                    {t('白平衡', 'White balance')}
                    <b>≈ {Math.round(s.wbKelvin)} K</b>
                  </div>
                  <div>
                    {t('测光参考', 'Meter at ISO 100')}
                    <b>EV {+row.meter.toFixed(1)}</b>
                  </div>
                  {row.movie && (
                    <div>
                      {t('短片', 'Movie')}
                      <b>
                        {row.movie.resolution} · {row.movie.fps}p
                      </b>
                    </div>
                  )}
                </div>
                {portrait && (
                  <div className="prepare">
                    <h3>{t('准备相机', 'Set up the R8')}</h3>
                    <p>
                      <strong>{portrait.guide.lightLabel[lang]}</strong> · {portrait.setup[lang]}
                    </p>
                  </div>
                )}
                {!portrait?.view.vertical && cueTip}
              </div>
              <div>
                <h3>
                  {portrait ? t('现场引导', 'Direct the portrait') : t('实机操作', 'On your R8')}
                </h3>
                {portrait && first && (
                  <p className="session-line">
                    <strong>{t('开场', 'Greeting')}</strong>
                    {portrait.welcome[lang]}
                  </p>
                )}
                <div className="steps">
                  {l.steps.map((step, j) => (
                    <div key={j}>
                      <em>{j + 1}</em>
                      <p>
                        {portrait && <strong>{portrait.guide.labels[j]![lang]}</strong>}
                        {step![lang]}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="why">
                  {portrait && (
                    <>
                      <h3>{t('摄影师怎么站', 'Where to stand')}</h3>
                      <p>{l.concept[lang]}</p>
                    </>
                  )}
                  <h3>{t('为什么这样拍', 'Why this works')}</h3>
                  <p>{l.why[lang]}</p>
                </div>
                {portrait?.view.vertical && cueTip}
              </div>
            </div>
            <div className="what">
              <section>
                <h3>
                  {portrait ? t('拍完给她看', 'Show her the shot') : t('摄影原理', 'Principle')}
                </h3>
                <p>{portrait ? portrait.encourage[lang] : l.concept[lang]}</p>
              </section>
              <section>
                <h3>
                  {portrait
                    ? t('如果想再试一次', 'If you want another take')
                    : t('换个场景也能练', 'Try it nearby')}
                </h3>
                <p>{portrait ? portrait.correction[lang] : sceneTips[l.scene][lang]}</p>
              </section>
            </div>
            {portrait && l.look === 3 && (
              <p className="session-line">
                <strong>{t('收工', 'Wrap up')}</strong>
                {portrait.close[lang]}
              </p>
            )}
            {l.scene === 'wildlife' && <FoxPrintCredit />}
            <div className="notes">
              <div>
                <b>{notes}</b>
                <span>ISO</span>
                <span>f/</span>
                <span>{t('快门', 'Speed')}</span>
                <span>{t('日期', 'Date')}</span>
              </div>
              <div>
                <span>
                  {portrait ? t('我会怎么说', 'My own words') : t('下次想改进', 'Next time')}
                </span>
              </div>
              <div>{keySource(l.manual)}</div>
            </div>
          </>,
        )
      })}
      {Array.from({ length: glossary.length / 5 }, (_, part) => {
        const start = part * 5
        return printPage(
          part === 0 ? 'terms' : 'terms-' + part,
          lessons.length + lessonsStart + part,
          title,
          <>
            <h1>
              {links[4]![lang]}{' '}
              <span className="group-no">
                {two(start + 1)} - {two(start + 5)}
              </span>
            </h1>
            <div className="glossary">
              {glossary.slice(start, start + 5).map((entry, j) => (
                <section key={j}>
                  <h2>
                    <em>{two(start + j + 1)}</em> {entry.term[lang]}
                  </h2>
                  <p>{entry.definition[lang]}</p>
                  <div>
                    <a href={target(entry.lesson)}>
                      {t('试拍', 'Try')} {number(entry.lesson)} ↗
                    </a>
                    <span>{fieldPractice(entry)[lang]}</span>
                  </div>
                </section>
              ))}
            </div>
            <div className="term-pager">
              {Array.from({ length: 8 }, (_, n) => (
                <a
                  key={n}
                  className={n === part ? 'is-active' : ''}
                  href={'#terms' + (n ? '-' + n : '')}
                >
                  {two(1 + n * 5)} - {two(n * 5 + 5)}
                </a>
              ))}
            </div>
          </>,
        )
      })}
    </>,
  )
}

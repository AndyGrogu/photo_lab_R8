import { beginnerPath, intents } from '../../src/courses/discovery'
import { experiments } from '../../src/courses/experiments'
import { isUserStyle, pictureStyles } from '../../src/camera/pictureStyles'
import { edition } from '../../src/edition'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  Aperture,
  ArrowUpRight,
  BookA,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Globe2,
  List,
  Printer,
  Search,
  X,
} from 'lucide-react'
import { chapters, lessons, glossary, type Lesson } from '../../src/courses'
import {
  apertureLabel,
  cameraLabel,
  evLabel,
  fieldLabel,
  isoLabel,
  LENSES,
  shutterLabel,
  movieLabel,
  movieModeLabel,
  movieMode,
  movieFieldLabel,
  type MovieSettings,
  type MovieField,
  type CameraField,
  type ResolvedCamera,
} from '../../src/camera'
import { SCENES } from '../../src/world/catalog'
import { LIGHT_LABELS, type StudioLighting } from '../../src/world/lighting'
import { lightValue } from '../../src/courses/chapters/lighting'
import { ReferenceSections } from '../../src/ui/learning/ReferenceSections'
import { ControlMap, relatedKeys } from './controls'
import { Credits, FoxPrintCredit } from './credits'
import { local, type Localized, type Lang } from '../../src/i18n'
import { fieldLesson, fieldPractice, sceneTips } from './field'

export type Row = {
  lesson: number
  scene: Lesson['scene']
  score: number
  errors: string[]
  settings: ResolvedCamera
  movie: MovieSettings | null
  clip?: string
  reference?: string
  pf3?: string
  video?: { duration: number; fps: number }
  lighting?: StudioLighting
  study?: [string, string]
  portrait?: {
    light: string
    focusTarget: string
    stance: string
    hands: string
    vertical: boolean
    height: number
    bearing: number
    planeErrorM: number
  }
  distance: number
  bracketEV: number
  meter: number
}

export function verifyReport(rows: Row[]) {
  if (
    rows.length !== lessons.length ||
    lessons.some((l, i) => {
      const row = rows[i]!
      const notes = l.look !== undefined && fieldLesson(l).portrait
      return (
        l.id !== row.lesson ||
        l.scene !== row.scene ||
        row.errors.length ||
        !!l.movie !== !!row.movie ||
        (l.movie && !row.video) ||
        row.score !== 100 ||
        (l.scene === 'studio-portrait' && !row.lighting) ||
        !row.settings ||
        !!experiments[l.id] !== !!row.reference ||
        (notes &&
          (!row.portrait ||
            row.portrait.light !== notes.guide.light ||
            row.portrait.focusTarget !== notes.guide.focusTarget ||
            row.portrait.stance !== notes.pose.stance ||
            row.portrait.hands !== notes.pose.hands ||
            row.portrait.vertical !== notes.view.vertical ||
            row.portrait.height !== notes.view.height ||
            !(Math.abs(row.portrait.bearing - notes.view.bearing) < 0.01) ||
            !(row.portrait.planeErrorM < 0.0001) ||
            row.settings.lens !== l.demo.lens ||
            row.settings.focalLengthMm !== l.demo.focalLengthMm ||
            row.settings.aperture !== l.demo.aperture))
      )
    })
  )
    throw new Error('Run npm run test:lessons before building the guide.')
}

const serial = (i: number) => String(i).padStart(3, '0')
const chapterNo = (i: number) => String(i).padStart(2, '0')
const anchor = (i: number) => '#lesson-' + i
const metres = (m: number) => (m === null ? '∞' : +m.toFixed(2) + ' m')
const copy = (zh: string, en: string) => (
  <>
    <span lang="zh-CN">{zh}</span>
    <span lang="en">{en}</span>
  </>
)
const pair = (value: Localized) => copy(value.zh, value.en)
const translate = (fn: (language: Lang) => string) => copy(fn('zh'), fn('en'))
const label = (s: ResolvedCamera, field: CameraField, lang: Lang) =>
  cameraLabel(field, s[field], lang, s)
export const guide = (lang: Lang, manual: string) =>
  'https://cam.start.canon/' + lang + '/C013/manual/html/' + manual

function Contents({ items }: { items: ReturnType<typeof fieldLesson>[] }) {
  return (
    <dialog id="catalog" aria-labelledby="toc-title" open>
      <section className="catalog-head">
        <div className="row">
          <h2 id="toc-title">{copy('练习目录', 'Lessons')}</h2>
          <span id="progress-count" className="mono">
            <b id="count">0</b> / {items.length}
          </span>
          <button className="square mobile" data-close>
            <X />
            {copy('关闭', 'Close')}
          </button>
        </div>
        <progress value={0} max={items.length} aria-labelledby="count" />
        <label className="search">
          <Search />
          <span className="sr-only">{copy('搜索课程', 'Search lessons')}</span>
          <input
            id="search"
            type="search"
            autoComplete="off"
            placeholder="搜索课号、主题或参数"
            data-en="Search number, topic or setting"
          />
        </label>
        <div className="filters">
          <button
            data-filter="path"
            data-path={beginnerPath.map((l) => l.id).join(',')}
            aria-pressed="false"
          >
            {copy('入门路线', 'Path')}
          </button>
          <button data-filter="all" aria-pressed="true">
            {copy('全部', 'All')}
          </button>
          <button data-filter="todo" aria-pressed="false">
            {copy('待练习', 'To try')}
          </button>
          <button data-filter="done" aria-pressed="false">
            {copy('已练过', 'Practised')}
          </button>
          <button data-filter="portrait" aria-pressed="false">
            {copy('人像专题', 'Portraits')}
          </button>
        </div>
      </section>
      <nav id="chapter-list">
        {chapters.map((chapter) => (
          <details key={chapter.id} data-chapter={chapter.id} open={chapter.id === 1}>
            <summary>
              <b className="mono">{chapterNo(chapter.id)}</b>
              <span>{pair(chapter.title)}</span>
              <ChevronDown />
            </summary>
            {items
              .filter((l) => l.chapter === chapter.id)
              .map((l) => (
                <a
                  key={l.id}
                  href={anchor(l.id)}
                  data-lesson={l.id}
                  data-match={
                    intents
                      .filter((i) => i.ids.includes(l.id) || i.chapter === l.chapter)
                      .map((i) => i.match.source)
                      .join('|') || undefined
                  }
                >
                  <span className="mono">{serial(l.id)}</span>
                  <span>{pair(l.title)}</span>
                  <Check />
                </a>
              ))}
          </details>
        ))}
        <p id="no-results" className="empty" hidden>
          {copy(
            '没有匹配的课程，请更换关键词或筛选条件。',
            'No matching lessons. Try another term or filter.',
          )}
        </p>
      </nav>
      <p className="storage">
        {copy(
          '实机记录只存于此浏览器，与桌面成绩分开。',
          'Practice stays in this browser, separate from desktop scores.',
        )}
      </p>
    </dialog>
  )
}

function Glossary() {
  return (
    <dialog id="glossary" aria-labelledby="terms-title">
      <section className="catalog-head">
        <div className="row">
          <h2 id="terms-title">{copy('摄影词典', 'Glossary')}</h2>
          <span className="mono">{glossary.length}</span>
          <button className="square" data-close>
            <X />
            {copy('关闭', 'Close')}
          </button>
        </div>
        <label className="search">
          <Search />
          <span className="sr-only">{copy('搜索词条', 'Find a term')}</span>
          <input
            type="search"
            id="terms-search"
            autoComplete="off"
            placeholder="搜索中英文术语"
            data-en="Find terms in either language"
          />
        </label>
      </section>
      <section id="terms">
        {glossary.map((entry, i) => (
          <details key={entry.term.en} data-term={i}>
            <summary>
              <span>
                {pair(entry.term)}
                <small>{copy(entry.term.en, entry.term.zh)}</small>
              </span>
              <ChevronDown />
            </summary>
            <p>{pair(entry.definition)}</p>
            <p>
              <strong>{copy('试一试', 'Try this')}</strong>
              {pair(fieldPractice(entry))}
            </p>
            <a href={anchor(entry.lesson)}>
              {copy('第 ' + entry.lesson + ' 课', 'Lesson ' + entry.lesson)} ·{' '}
              {pair(fieldLesson(lessons[entry.lesson - 1]!).title)}
              <ChevronRight />
            </a>
          </details>
        ))}
        <p className="empty" id="no-terms" hidden>
          {copy(
            '没有匹配的词条。可尝试 ISO、景深或 Servo。',
            'No matching terms. Try ISO, aperture or Servo.',
          )}
        </p>
      </section>
    </dialog>
  )
}

function Settings({ row }: { row: Row }) {
  const s = row.settings
  const fields: CameraField[] = ['af']
  if (s.af !== 'mf') fields.push('afArea')
  if (s.subject !== 'auto' && s.af !== 'mf') fields.push('subject', 'eye')
  if (!row.movie) fields.push('drive', 'shutterMode', 'metering')
  fields.push('compensation', 'wb', 'style', 'isOn', 'tripod')
  const movieKeys: MovieField[] = ['system', 'resolution', 'fps', 'crop', 'digitalIs']
  if (row.movie && s.mode === 'Filter') movieKeys.push('movieFilter', 'miniatureSpeed')
  if (s.aeb) fields.push('aebCount', 'aeb', 'aebOrder')
  if (!row.movie && s.mode === 'Filter') {
    if (s.filter === 'toy') fields.push('toyTone')
    if (s.filter === 'miniature') fields.push('miniatureAxis', 'miniaturePosition')
    if (['soft', 'fisheye', 'watercolor', 'grainy'].includes(s.filter)) fields.push('filterLevel')
  }
  if (!row.movie && s.mode === 'SCN' && s.scn === 'panning') fields.push('panEffect')
  if (!row.movie && s.mode === 'SCN' && s.scn === 'food') fields.push('foodTone')
  if (s.hdr !== 'off') fields.push('hdr')
  if (s.hdr === 'range') fields.push('hdrRange', 'hdrAlign', 'hdrEach')
  if (s.exposureStep === 'half') fields.push('exposureStep')
  if (s.isoStep === 'full') fields.push('isoStep')
  if (s.displaySimulation !== 'exposureDof') fields.push('displaySimulation')
  return (
    <details className="settings">
      <summary>
        {copy('完整示范参数', 'Example settings')}
        <ChevronDown />
      </summary>
      <dl>
        <div>
          <dt>{copy('对焦距离', 'Focused at')}</dt>
          <dd>{metres(s.focusDistanceM)}</dd>
        </div>
        <div>
          <dt>{copy('景深估算', 'Estimated depth')}</dt>
          <dd>
            {metres(s.dof.nearM)} – {metres(s.dof.farM)}
          </dd>
        </div>
        <div>
          <dt>{copy('现场测光', 'Meter reading')}</dt>
          <dd>{+row.meter.toFixed(1)} EV · ISO 100</dd>
        </div>
        {s.aeb !== 0 && (
          <div>
            <dt>{copy('本张包围偏移', 'Bracket offset')}</dt>
            <dd>{evLabel(row.bracketEV)} EV</dd>
          </div>
        )}
        {row.movie &&
          movieKeys.map((field) => (
            <div key={field}>
              <dt>{translate((lang) => movieFieldLabel(field, lang))}</dt>
              <dd>{translate((lang) => movieLabel(field, row.movie![field], lang))}</dd>
            </div>
          ))}
        {fields.map((field) => (
          <div key={field}>
            <dt>{translate((lang) => fieldLabel(field, lang, s))}</dt>
            <dd>
              {translate((lang) => label(s, field, lang))}
              {field === 'wb' && ' · ' + Math.round(s.wbKelvin) + ' K'}
            </dd>
          </div>
        ))}
      </dl>
      <p>
        {copy(
          '参数来自模拟器的示范成片。自动项会随光线变化，景深按全画幅、约 0.029 mm 弥散圈估算。',
          'These settings describe the simulator image. Auto values follow the light. Depth assumes a full-frame sensor and an acceptable circle of about 0.029 mm.',
        )}
      </p>
    </details>
  )
}

export function Figure({ photo, row, index }: { photo: string; row: Row; index: number }) {
  const s = row.settings,
    scene = SCENES[row.scene]
  function mode(lang: Lang) {
    if (row.movie) return movieModeLabel(movieMode(s), lang)
    switch (s.mode) {
      case 'Filter':
        return label(s, 'filter', lang)
      case 'Hybrid':
        return label(s, 'mode', lang)
      case 'SCN':
        return 'SCN · ' + label(s, 'scn', lang)
      case 'C1':
      case 'C2':
        return s.mode + ' · ' + s.actualMode
      default:
        return s.mode
    }
  }
  const controls = [
    [local('焦距', 'Focal length'), s.focalLengthMm + ' mm', false],
    [local('光圈', 'F-stop'), apertureLabel(s.aperture), s.autoAperture],
    [local('快门', 'Shutter'), shutterLabel(s.shutterSeconds), s.autoShutter],
    [local('ISO', 'ISO'), isoLabel(s.iso), s.autoIso],
  ] as const
  return (
    <figure>
      <img
        loading="lazy"
        decoding="async"
        className={row.clip ? 'clip-poster' : undefined}
        src={'data:image/jpeg;base64,' + photo}
        alt={serial(index) + ' · ' + scene.name.zh + ' / ' + scene.name.en}
      />
      {row.clip && (
        <video
          controls
          playsInline
          loop
          muted
          preload="none"
          aria-label={serial(index) + ' · ' + scene.name.zh + ' / ' + scene.name.en}
          poster={'data:image/jpeg;base64,' + photo}
          src={'data:video/webm;base64,' + row.clip}
        />
      )}
      <figcaption>
        {row.movie && (
          <div className="optics">
            <strong>{copy('示范短片', 'Example movie')}</strong>
            <span>
              {row.movie.system} · {movieLabel('resolution', row.movie.resolution, 'en')} ·{' '}
              {row.movie.fps}p
            </span>
            <span>
              {copy('回放', 'Playback')} {+row.video!.duration.toFixed(2)} s
            </span>
          </div>
        )}
        <div className="optics">
          <strong>{translate(mode)}</strong>
          <span>{LENSES[s.lens].name}</span>
        </div>
        <dl className="exif">
          {controls.map(([name, value, auto]) => (
            <div key={name.en}>
              <dt>
                {pair(name)}
                {auto && <small>{copy('自动', 'Auto')}</small>}
              </dt>
              <dd className="mono">{value}</dd>
            </div>
          ))}
        </dl>
        {row.lighting && <LampSettings lighting={row.lighting} />}
        <Settings row={row} />
      </figcaption>
    </figure>
  )
}

function LampSettings({ lighting }: { lighting: StudioLighting }) {
  const fields = Object.keys(LIGHT_LABELS) as (keyof StudioLighting)[]
  return (
    <dl className="lamps">
      {fields.map((field) => (
        <div key={field}>
          <dt>{pair(LIGHT_LABELS[field])}</dt>
          <dd>{translate((lang) => lightValue(field, lighting[field], lang))}</dd>
        </div>
      ))}
    </dl>
  )
}

function Sheet({
  lesson,
  row,
  photo,
}: {
  lesson: ReturnType<typeof fieldLesson>
  row: Row
  photo: string
}) {
  const l = lesson
  const portrait = l.portrait
  const trial = experiments[l.id]
  const style = isUserStyle(row.settings.style) ? pictureStyles[row.settings.style] : undefined
  const chapter = chapters[l.chapter - 1]!
  const terms = glossary.map((word, i) => ({ word, i })).filter((t) => t.word.lesson === l.id)
  return (
    <article
      id={'lesson-' + l.id}
      hidden={l.id !== 1}
      data-sheet={l.id}
      data-scene={l.scene}
      data-portrait={portrait && (portrait.view.vertical ? 'vertical' : 'horizontal')}
      data-light={portrait?.guide.light}
      data-focus-target={portrait?.guide.focusTarget}
      data-subject={Object.values(SCENES[l.scene].subject).join(' ')}
    >
      <div className="overline">
        <b>{copy('第 ' + serial(l.id) + ' 课', 'Lesson ' + serial(l.id))}</b>
        <i />
        {chapterNo(chapter.id)} · {pair(chapter.title)}
      </div>
      <h1 tabIndex={-1}>{pair(l.title)}</h1>
      <p className="task">{pair(l.task)}</p>
      <div className="spread">
        <section className="visual">
          <div className="subhead">
            <h2>{copy('模拟示范', 'Simulated example')}</h2>
            <span>
              {portrait ? (
                <>
                  {pair(portrait.name)} · {pair(portrait.framingLabel)}
                </>
              ) : (
                pair(SCENES[l.scene].name)
              )}
            </span>
          </div>
          <Figure row={row} photo={photo} index={l.id} />
          {trial && (
            <details className="course-pair">
              <summary>
                {copy(
                  '展开 A 对照样本，与上图 B 比较',
                  'Show reference A and compare with B above',
                )}
              </summary>
              <p>
                <b>A · </b>
                {pair(trial.a)}
              </p>
              <img src={row.reference} alt="A" loading="lazy" decoding="async" />
              <p>
                <b>B · </b>
                {pair(trial.b)}
              </p>
              <details>
                <summary>{pair(trial.question)}</summary>
                <p>{pair(trial.explain)}</p>
              </details>
            </details>
          )}
          {style && (
            <div className="field-profile">
              <b>{pair(style.label)}</b>
              <p>
                {copy(
                  '保存普通版文件，用 EOS Utility 写入对应位置。示范按公开配方近似显示，颜色请以真机为准。',
                  'Save the compatible file and register it with EOS Utility. The simulated preview approximates the published recipe. Judge colour on your camera.',
                )}
              </p>
              <a download={style.file} href={'data:application/octet-stream;base64,' + row.pf3}>
                ↓ {style.file}
              </a>
              <a href={style.source} target="_blank" rel="noreferrer">
                FilmTone ↗
              </a>
            </div>
          )}
          {portrait && (
            <div className="camera-prep">
              <h3>{copy('准备相机', 'Set up the R8')}</h3>
              <p>
                <strong>{pair(portrait.guide.lightLabel)}</strong> · {pair(portrait.setup)}
              </p>
              <details>
                <summary>
                  {copy('换个场景也能练', 'Try it nearby')}
                  <ChevronDown />
                </summary>
                <p>{pair(portrait.guide.lightTip)}</p>
                {portrait.guide.support && <p>{pair(portrait.guide.support)}</p>}
                {portrait.guide.propTip && <p>{pair(portrait.guide.propTip)}</p>}
                {portrait.guide.focusTarget !== 'head' && !portrait.guide.support && (
                  <p>{pair(sceneTips[l.scene])}</p>
                )}
              </details>
              <details className="light-study">
                <summary>
                  {copy('比用光 · 反光板', 'Compare reflector fill')}
                  <ChevronDown />
                </summary>
                <p>
                  {copy(
                    '保持姿势和机位不变。用 M 固定光圈、快门和 ISO，轻触照片比较暗部。',
                    'Keep the pose and camera fixed. In M, lock aperture, shutter speed and ISO. Tap the photo to compare shadows.',
                  )}
                </p>
                <label>
                  <input type="checkbox" />
                  <span>{copy('加反光板', 'Add reflector')}</span>
                  <img
                    data-light="back"
                    loading="lazy"
                    src={row.study![0]}
                    alt="侧逆光 / Backlight"
                  />
                  <img
                    data-light="reflector"
                    loading="lazy"
                    src={row.study![1]}
                    alt="加反光板 / With reflector"
                  />
                </label>
                <p>{pair(portrait.guide.reflector)}</p>
              </details>
            </div>
          )}
        </section>
        <section className="practice">
          <div className="subhead">
            <h2>
              {portrait ? copy('现场引导', 'Direct the portrait') : copy('实机操作', 'On your R8')}
            </h2>
            <button className="location-button" data-locate={relatedKeys(l)}>
              <Camera />
              {copy('按键位置', 'Find buttons')}
            </button>
          </div>
          {portrait && (
            <>
              <p className="invitation">
                {copy(
                  '先问她愿不愿意试。说一句，等她回应。手脚左右以她为准，机位左右以你为准。',
                  'Ask first, then give one cue at a time. Use her left and right for poses and yours for camera positions.',
                )}
              </p>
              <details className="speak" open={l.look === 0}>
                <summary>
                  {copy('开拍前，先问问她', 'Before the first shot')}
                  <ChevronDown />
                </summary>
                <p>{pair(portrait.welcome)}</p>
              </details>
            </>
          )}
          <ol>
            {l.steps.map((step, i) => (
              <li key={i}>
                {portrait && <strong>{pair(portrait.guide.labels[i]!)}</strong>}
                {pair(step)}
              </li>
            ))}
          </ol>
          {portrait && (
            <>
              <details className="speak compare-cues">
                <summary>
                  {copy('为什么这样说', 'Why these words')}
                  <ChevronDown />
                </summary>
                <p>
                  {copy(
                    '比较第 ' + (portrait.quiz.step + 1) + ' 句与另一种说法。',
                    'Compare cue ' + (portrait.quiz.step + 1) + ' with this alternative.',
                  )}
                </p>
                <p className="alternate">{pair(portrait.quiz.alternative)}</p>
                <p>{pair(portrait.quiz.explain)}</p>
              </details>
              <h3>
                {copy('摄影师怎么站', 'Where to stand')} · {copy('镜头高度', 'Lens height')}{' '}
                {portrait.view.height} m
              </h3>
              <p>{pair(l.concept)}</p>
            </>
          )}
          <h3>{copy('为什么这样拍', 'Why this works')}</h3>
          <p>{pair(l.why)}</p>
        </section>
      </div>
      <div className="reading">
        <section>
          <h3>
            {portrait ? copy('拍完给她看', 'Show her the shot') : copy('摄影原理', 'Principle')}
          </h3>
          <p>{pair(portrait ? portrait.encourage : l.concept)}</p>
        </section>
        <section>
          <h3>
            {portrait
              ? copy('如果想再试一次', 'If you want another take')
              : copy('换个场景也能练', 'Try it nearby')}
          </h3>
          <p>{pair(portrait ? portrait.correction : sceneTips[l.scene])}</p>
        </section>
      </div>
      {portrait && (
        <details className="speak wrap" open={l.look === 3}>
          <summary>
            {copy('收工，和她一起选片', 'Wrap up and choose together')}
            <ChevronDown />
          </summary>
          <p>{pair(portrait.close)}</p>
        </details>
      )}
      <footer>
        <div className="related">
          <button data-reference>{copy('机身与镜头速查', 'Camera reference')}</button>
          <button data-credits>{copy('素材与许可', 'Credits')}</button>
          {terms.map(({ word, i }) => (
            <button key={i} data-word={i}>
              <BookA />
              {pair(word.term)}
            </button>
          ))}
        </div>
        <a lang="zh-CN" target="_blank" rel="noreferrer" href={guide('zh', l.manual)}>
          佳能官方指南（需联网）
          <ArrowUpRight />
        </a>
        <a lang="en" target="_blank" rel="noreferrer" href={guide('en', l.manual)}>
          Canon guide (online)
          <ArrowUpRight />
        </a>
      </footer>
      {l.scene === 'wildlife' && <FoxPrintCredit />}
      <div className="paper-only">
        <b>{copy('实拍记录', 'Field notes')}</b>
        <span>ISO</span>
        <span>f/</span>
        <span>{copy('快门', 'Shutter')}</span>
        <span>{copy('日期', 'Date')}</span>
      </div>
    </article>
  )
}

export function renderGuide(rows: Row[], photos: string[]) {
  const items = lessons.map(fieldLesson)
  return renderToStaticMarkup(
    <>
      <header>
        <button className="mobile square" id="open-catalog">
          <List />
          {copy('目录', 'Contents')}
        </button>
        <div className="brand">
          <Aperture size={30} />
          <b>
            R8 <span>Photo Lab</span>
          </b>
          <small>{edition}</small>
        </div>
        <strong id="book-title">{copy('EOS R8 随身练习册', 'EOS R8 Field Guide')}</strong>
        <nav>
          <button id="open-terms">
            <BookA />
            {copy('摄影词典', 'Glossary')}
          </button>
          <button id="print">
            <Printer />
            {copy('打印本课', 'Print lesson')}
          </button>
          <button id="lang">
            <Globe2 />
            {copy('EN', '中文')}
          </button>
        </nav>
      </header>
      <div id="book">
        <Contents items={items} />
        <main>
          <p id="volatile" hidden>
            {copy(
              '浏览器未开放本地储存，练习标记仅本次有效。',
              'Local storage is blocked. Practice marks last for this session.',
            )}
          </p>
          {items.map((lesson, i) => (
            <Sheet key={lesson.id} lesson={lesson} row={rows[i]!} photo={photos[i]!} />
          ))}
          <div id="tools">
            <a id="previous">
              <ChevronLeft />
              {copy('上一课', 'Previous')}
            </a>
            <button id="mark" aria-pressed="false">
              <span className="mark">
                <Camera />
                {copy('标记实机练过', 'Mark as practised')}
              </span>
              <span className="marked">
                <CircleCheck />
                {copy('实机已练过', 'Practised')}
              </span>
            </button>
            <a id="next">
              {copy('下一课', 'Next')}
              <ChevronRight />
            </a>
          </div>
          <p className="mobile storage">
            {copy(
              '实机记录仅保存在当前浏览器，与桌面成绩分开。',
              'Practice stays in this browser, separate from desktop scores.',
            )}
          </p>
        </main>
      </div>
      <ControlMap />
      <Glossary />
      <dialog id="reference" aria-labelledby="reference-title">
        <section className="catalog-head">
          <div className="row">
            <h2 id="reference-title">{copy('机身与镜头速查', 'Camera reference')}</h2>
            <button className="square" data-close>
              <X />
              {copy('关闭', 'Close')}
            </button>
          </div>
          <label className="search">
            <Search />
            <span className="sr-only">{copy('搜索机身与镜头', 'Search camera and lenses')}</span>
            <input
              type="search"
              id="ref-search"
              placeholder="搜索机身、按键或镜头"
              data-en="Search controls, settings or lenses"
            />
          </label>
        </section>
        <div className="reference-list">
          <ReferenceSections lang="zh" />
          <ReferenceSections lang="en" />
          <p className="empty" id="no-ref" hidden>
            {copy('没有找到相关章节', 'No matching sections')}
          </p>
        </div>
      </dialog>
      <Credits />
    </>,
  )
}

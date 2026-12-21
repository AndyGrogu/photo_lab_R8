import { lazy, Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { BookOpen, Camera, ChevronRight, X } from 'lucide-react'
import { lensForFocalLength, type Mode, updateCamera } from './camera'
import { courseOrder, lessons, scoreLesson, type Lesson } from './courses'
import type { Lang } from './i18n'
import { Studio, setup } from './studio/Studio'
import { inside } from './studio/frame'
import { Release, type Capture, type SavedCapture } from './studio/release'
import type { Picture } from './studio/sensor'
import { eraseShot, tagShot, listAlbum, saveShot, type Tags, type RecordInfo } from './studio/album'
import { focusSound, shutterSound } from './studio/sounds'
import { SCENES } from './world/catalog'
import type { SceneId } from './world/types'
import { Header, type Page } from './ui/Header'
import { isPortrait } from './portrait/catalog'
import { stories } from './portrait/stories'
import { eyePoint, planPosition } from './portrait/scene/framing'
import { useAssistMemory } from './ui/quick/assistMemory'
import { useLayouts } from './ui/quick/Layout'
import { Finder } from './ui/finder/Finder'
import { useDisplay, nextInfo, patchProfile, type CameraScreen } from './ui/view'
import { Lighting } from './ui/portrait/Lighting'
import { Inspector, type Drawer } from './ui/Inspector'
import { lessonTarget } from './ui/body/bodyGuide'
import { playbackDefaults } from './ui/body/BodyPlayback'
import { BodyPanel, directionalAF } from './ui/body/BodyPanel'
import { useCustomModes } from './ui/camera/CustomModes'
import { attempt, resumeLesson, type Progress, type PracticeMode } from './courses/progress'
import { Wayfinder, type Section } from './ui/learning/LearningPath'
import { stageLesson, experiments } from './courses/experiments'
import { beginnerPath, nextPractice } from './courses/discovery'
import { CourseLibrary, Glossary, Guide, TaskBar } from './ui/learning/Courses'
import { Movement, Help, Settings, defaults } from './ui/Utilities'
import { LocaleContext, useLocal } from './ui/shared'

const DirectionPanel = lazy(() => import('./ui/portrait/DirectionPanel'))
const Reference = lazy(() => import('./ui/learning/Reference'))
const CameraDialog = lazy(() => import('./ui/camera/CameraDialogs'))
const Gallery = lazy(() => import('./ui/gallery/Gallery'))
const SceneBrowser = lazy(() => import('./ui/SceneBrowser'))
const Playback = lazy(() =>
  import('./ui/gallery/Review').then(({ Playback }) => ({ default: Playback })),
)
const Compare = lazy(() =>
  import('./ui/gallery/Review').then(({ Compare }) => ({ default: Compare })),
)
const Demo = lazy(() => import('./ui/gallery/Review').then(({ Demo }) => ({ default: Demo })))
type Popup =
  | 'manual'
  | 'lighting'
  | 'terms'
  | 'scenes'
  | 'move'
  | 'help'
  | 'settings'
  | 'demo'
  | 'compare'
  | 'experiment'
  | null

export function App({ studio: s }: { studio: Studio }) {
  useSyncExternalStore(s.subscribe, s.snapshot)
  const [lang, language] = useLocal<Lang>('language', 'zh')
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)
  const [prefs, prefer] = useLocal('preferences', defaults)
  const [playPrefs, configureReplay] = useLocal('playback', playbackDefaults)
  const [progress, updateProgress] = useLocal<Progress>('training', {})
  const [recent, remember] = useLocal('recentLesson', 1)
  const [pathStep, onPath] = useLocal('beginnerStep', 0)
  const [welcome, showWelcome] = useLocal('welcome', true)
  const [section, openSection] = useState<Section | null>(null)
  const [page, go] = useState<Page>('studio')
  const [homePanel, home] = useLocal<'controls' | 'body'>('shootingPanel', 'body')
  const [panel, tab] = useState<'controls' | 'body' | 'lesson'>(homePanel)
  const [lesson, enrol] = useState<Lesson>()
  const effects = useAssistMemory(!!lesson)
  const memory = useCustomModes(s, !!lesson)
  const layout = useLayouts(!!s.movie, !!lesson)
  const { view, setView, resetPractice } = useDisplay(!!s.movie, !!lesson)
  const [screen, screenTo] = useState<CameraScreen>(null)
  const histogram = view.profiles[view.info - 1]!.histogram
  const [popup, pop] = useState<Popup>(null)
  const [drawer, open] = useState<Drawer | null>(null)
  const [album, replace] = useState<RecordInfo[]>([])
  const [referenceId, setReferenceId] = useState<number>()
  const reference = referenceId ? album.find((item) => item.id === referenceId) : undefined
  const experiment = lesson && experiments[lesson.id]
  const activeLesson = useMemo(
    () => lesson && stageLesson(lesson, reference?.frame),
    [lesson, reference],
  )
  const [current, inspect] = useState(0)
  const [other, contrast] = useState(0)
  const [afterReview, back] = useState<Page>('studio')
  const [albumOrder, order] = useState<number[]>([])
  const fromGallery = page === 'playback' && afterReview === 'gallery'
  const reviewCount = fromGallery ? albumOrder.length : album.length
  const [practice, setPractice] = useState<PracticeMode>('guided')
  const [showHints, hints] = useLocal('lessonHints', true)
  const solo = !!lesson && practice === 'solo'
  const coach = showHints && !solo
  function requestHelp() {
    setPractice('guided')
    hints(true)
    toast(
      t(
        '已转为引导练习。重新开始独立考核后才计入独立成绩。',
        'Switched to guided practice. Restart a solo test to earn a solo score.',
      ),
    )
  }
  const [picture, example] = useState<Picture | null>(null)
  const exampleId = useRef(0)
  const [message, show] = useState('')
  const timer = useRef(0)
  const spaceHeld = useRef(false)
  function toast(text: string) {
    window.clearTimeout(timer.current)
    show(text)
    timer.current = window.setTimeout(() => show(''), 2900)
  }

  const selected = album.find((a) => a.id === current)
  const second = album.find((a) => a.id === other)
  const paired = selected?.baselineId
    ? album.find((item) => item.id === selected.baselineId)
    : undefined
  const completed = Object.values(progress).filter((p) => p!.best >= 80).length
  const displayError = (error: unknown) => {
    console.error(error)
    toast(
      t(
        '无法保存，请检查本机可用空间后重试。',
        'Could not save. Check local storage and try again.',
      ),
    )
  }
  async function save(image: Capture) {
    const { image: blob, digest, ...meta } = image
    const assessment =
      activeLesson && !image.frame.card && !!activeLesson.movie === image.video
        ? scoreLesson(activeLesson, image.frame, image.recordedSeconds)
        : null
    const sample = experiment && !reference && assessment
    const result = sample ? null : assessment
    const takenAt = Date.now()
    const record = await saveShot(
      {
        ...meta,
        hasDigest: !!digest,
        ...(assessment && { practice }),
        ...(sample && {
          reference: { accepted: sample.grades.every((g) => g.passed), grades: sample.grades },
        }),
        ...(reference && result && { baselineId: reference.id }),
        result,
        takenAt,
        favorite: false,
        protected: false,
        rating: 0,
        lessonId: assessment ? lesson!.id : null,
      },
      blob,
      digest,
    )
    replace((old) => [record, ...old])
    if (lesson && result) {
      const id = lesson.id
      updateProgress((old) => ({ ...old, [id]: attempt(old[id], result, practice, takenAt) }))
    }
    return record
  }
  function review(record: SavedCapture) {
    const { id, video } = record
    // Change stages only after a whole shutter release, including a burst.
    if (record.reference?.accepted) setReferenceId(id)
    if (record.baselineId) pop('experiment')
    if (record.practice === 'solo' && !record.reference) setPractice('guided')
    if (prefs.review || lesson || video) {
      show('')
      back('studio')
      inspect(id)
      go('playback')
    } else toast(t('已保存至本机相册', 'Saved to album'))
  }
  const events = { save, review, display: s.notify, failed: displayError }
  const [release] = useState(() => new Release(s, events))
  release.events = events
  const disabled = release.active || s.busy
  useEffect(() => {
    if (s.sweep?.progress === 1) release.up()
  }, [s.sweep?.progress, release])
  const buffering =
    page === 'studio' &&
    s.mode === 'Hybrid' &&
    !s.movie &&
    s.ready &&
    !popup &&
    !drawer &&
    (!release.active || release.delay > 0)
  useEffect(() => {
    return buffering ? release.bufferScene() : undefined
  }, [release, buffering, s.scene.id])
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    document.title =
      'R8 Photo Lab · ' +
      (lang === 'zh' ? 'EOS R8 虚拟摄影训练系统' : 'EOS R8 Virtual Photography Simulator')
  }, [lang])
  useEffect(() => {
    void listAlbum().then(replace).catch(displayError)
    const first = setup('lake')
    first.state = updateCamera(first.state, { mode: 'Av', aperture: 5.6, af: 'oneShot' })
    void s.load('lake', first)
    return () => {
      s.dispose()
      window.clearTimeout(timer.current)
    }
  }, [s])
  useEffect(() => {
    s.quality = prefs.quality
    s.fullVideo = prefs.fullVideo
    s.showHistogram = histogram
    s.invalidate()
  }, [s, prefs, histogram])
  useEffect(() => {
    if (s.half || release.active || !s.powered || view.expanded || s.loading) screenTo(null)
  }, [s.half, release.active, s.powered, s.loading, view.expanded])
  useEffect(() => {
    screenTo(null)
    if (s.movie && view.info === 5) setView({ info: 1 })
    if (s.movie && panel === 'lesson' && !lesson) tab(homePanel)
  }, [!!s.movie])
  const menuOpen =
    screen?.type === 'menu' ||
    screen?.type === 'grid' ||
    screen?.type === 'wbSource' ||
    screen?.type === 'buttons' ||
    screen?.type === 'play'
  useEffect(() => {
    s.active =
      page === 'studio' &&
      !menuOpen &&
      !['scenes', 'settings', 'help', 'demo', 'terms', 'manual'].includes(popup ?? '')
  }, [s, page, popup, menuOpen])
  useEffect(() => {
    if (release.flash && prefs.audio && s.frame.settings.shutterMode === 'efcs') shutterSound()
  }, [release.flash])
  useEffect(() => {
    if (
      s.afActive &&
      s.mode !== 'Hybrid' &&
      prefs.audio &&
      s.singleAF &&
      !s.frame.tooClose &&
      s.frame.settings.shutterMode === 'efcs'
    )
      focusSound()
  }, [s.afActive])

  function displayScreen(value: CameraScreen) {
    if (value) {
      if (!s.ready || disabled) return
      setView({ expanded: false })
      tab('body')
      if (s.half) s.endHalf()
    }
    screenTo(
      value?.type === 'quick' && !value.field && s.mode === 'A+' && !s.movie && view.info !== 5
        ? { type: 'assist' }
        : value,
    )
  }
  const quick = () => displayScreen({ type: 'quick', field: null })
  const terms = () => pop('terms')
  function close() {
    ++exampleId.current
    example(null)
    pop(null)
    open(null)
    screenTo(null)
  }
  function openPath(section: Section) {
    navigate('courses')
    openSection(section)
  }
  function freeShoot() {
    showWelcome(false)
    close()
    if (lesson) exitLesson()
    else go('studio')
  }
  function navigate(next: Page) {
    if (disabled) return
    close()
    show('')
    if (next === 'courses') openSection(null)
    go(next)
  }
  function scene(id: SceneId, presetLook?: number) {
    if (disabled) return
    enrol(undefined)
    setReferenceId(undefined)
    s.leaveTraining()
    if (isPortrait(id) && (!s.movie || presetLook !== undefined)) tab('lesson')
    else if (panel === 'lesson') tab(homePanel)
    const initial = setup(id)
    const info = SCENES[id]
    initial.state = updateCamera(s.state, {
      lens: initial.state.lens,
      focalLengthMm: info.focalLengthMm,
      focusDistanceM: info.subjectDistanceM,
    })
    if (isPortrait(id) && presetLook !== undefined) {
      showWelcome(false)
      initial.direction = {
        look: presetLook,
        light: stories[id].looks[presetLook]!.view.light ?? 'ambient',
        step: 0,
        retried: false,
        model: stories[id].looks[presetLook]!.pose,
      }
      initial.state = updateCamera(initial.state, {
        mode: 'Av',
        aperture: 4,
        af: 'servo',
        afArea: 'whole',
        subject: 'people',
        eye: 'auto',
        iso: 0,
      })
      s.setFormat('3:2', s.size, false)
      setView({ expanded: false })
    }
    navigate('studio')
    void s.load(id, initial, presetLook === undefined ? s.movie : null)
  }
  function beginPath(next: Lesson, mode: 'guided' | 'solo' = 'guided') {
    start(next, mode, true)
  }
  function start(next: Lesson, mode: 'guided' | 'solo' = 'guided', path = false) {
    onPath(path ? beginnerPath.indexOf(next) + 1 : 0)
    showWelcome(false)
    s.setFormat('3:2', s.size, false)
    setPractice(mode)
    setReferenceId(undefined)
    enrol(next)
    remember(next.id)
    navigate('studio')
    tab('lesson')
    resetPractice()
    layout.resetPractice()
    memory.restart()
    effects.restart()
    release.bulbTimer = next.start.mode === 'B'
    s.autoPan = true
    void s.load(next.scene, setup(next.scene, next))
  }
  function exitLesson() {
    s.leaveTraining()
    enrol(undefined)
    setReferenceId(undefined)
    tab(homePanel)
    go('studio')
  }
  function setMode(mode: Mode) {
    if (mode !== s.state.mode) release.bulbTimer = false
    memory.select(mode)
  }
  function turnDial(mode: Mode) {
    const changed = s.state.mode !== mode
    setMode(mode)
    if (changed && view.modeGuide && !s.movie && mode !== 'C1' && mode !== 'C2') {
      displayScreen({ type: 'dialGuide' })
    }
  }
  function register(slot: 'C1' | 'C2') {
    memory.register(slot)
    toast(
      (lesson
        ? t('本课临时设置已注册到 ', 'Practice settings registered to ')
        : t('当前设置已注册到 ', 'Settings registered to ')) + slot,
    )
  }
  function openRecord(a: RecordInfo, ids: number[]) {
    inspect(a.id)
    order(ids)
    back('gallery')
    navigate('playback')
  }
  function stepRecord(d: number) {
    const ids = fromGallery ? albumOrder : album.map((a) => a.id)
    const i = ids.indexOf(current)
    inspect(ids[(i + d + ids.length) % ids.length]!)
  }
  async function removeRecord(item: RecordInfo) {
    if (item.protected) return
    await eraseShot(item.id)
    replace((old) => old.filter((a) => a.id !== item.id))
  }
  async function erase(item: RecordInfo) {
    await removeRecord(item)
    if (fromGallery) order(albumOrder.filter((id) => id !== item.id))
    if (reviewCount > 1) stepRecord(1)
    else navigate('gallery')
  }
  async function tag(item: RecordInfo, patch: Tags) {
    await tagShot(item.id, patch)
    replace((old) => old.map((a) => (a.id === item.id ? { ...a, ...patch } : a)))
  }
  const favorite = (item: RecordInfo) => tag(item, { favorite: !item.favorite })
  function playback() {
    if (album.length) {
      inspect(album[0]!.id)
      back('studio')
      navigate('playback')
    } else navigate('gallery')
  }
  const reviewedLesson =
    page === 'playback' && selected?.lessonId
      ? lessons.find((l) => l.id === selected.lessonId)
      : undefined
  const exampleLesson = reviewedLesson ?? lesson
  const exampleStep =
    exampleLesson === lesson ? activeLesson : exampleLesson && stageLesson(exampleLesson)
  async function demo() {
    const target = exampleStep
    if (!target || disabled) return
    if (solo) requestHelp()
    const id = ++exampleId.current
    pop('demo')
    example(null)
    const rig =
      s.ready && s.scene.id === target.scene ? s : new Studio(document.createElement('canvas'))
    try {
      if (rig !== s) {
        rig.active = false
        await rig.load(target.scene)
      }
      const shot = await rig.reference(setup(target.scene, target, true))
      if (id === exampleId.current) example(shot)
    } catch (error) {
      if (id === exampleId.current) {
        console.error(error)
        close()
        toast(
          t(
            '示范暂时无法显示，请重新载入场景。',
            'Unable to render the example. Load the scene again.',
          ),
        )
      }
    } finally {
      if (rig !== s) rig.dispose()
    }
  }
  function followPosition() {
    if (!s.direction || !isPortrait(s.scene.id)) return
    const id = s.scene.id
    const { view, pose } = stories[id].looks[s.direction.look]!
    if (lesson) setPractice('demo')
    s.setFormat('3:2', s.size, view.vertical)
    s.set({
      mode: 'Av',
      lens: lensForFocalLength(view.lens),
      focalLengthMm: view.lens,
      aperture: view.f,
      iso: 0,
      compensation: 0,
      afArea: 'whole',
      af: 'servo',
      eye: 'auto',
      subject: 'people',
    })
    s.setPortraitLight(view.light ?? 'ambient')
    s.compose(planPosition(id, view, pose.stance), eyePoint(id, view, pose.stance))
    toast(
      lesson
        ? t('机位已应用，本张标为跟拍。', 'Camera position applied. This take is guided.')
        : t('已转到示范机位', 'Example position applied.'),
    )
  }
  async function applyDemo() {
    if (!exampleLesson || !exampleStep) return
    if (exampleLesson.look !== undefined) {
      start(exampleLesson, 'guided', lesson === exampleLesson && !!pathStep)
      toast(t('请自己说出三句引导，再移动机位。', 'Try all three cues, then move the camera.'))
      return
    }
    if (exampleStep.goals.some((g) => g.type === 'operation')) {
      if (exampleLesson !== lesson || !reference)
        start(exampleLesson, 'guided', lesson === exampleLesson && !!pathStep)
      else navigate('studio')
      tab('body')
      toast(
        t(
          '请在右侧机身完成本课操作，示范不会替你按键。',
          'Follow the highlighted controls on the camera to practise this lesson.',
        ),
      )
      return
    }
    const initial = setup(exampleLesson.scene, exampleStep, true)
    s.setFormat('3:2', s.size, false)
    setPractice('demo')
    if (lesson !== exampleLesson) {
      onPath(0)
      setReferenceId(undefined)
    }
    enrol(exampleLesson)
    remember(exampleLesson.id)
    tab('controls')
    navigate('studio')
    resetPractice()
    layout.resetPractice()
    memory.restart()
    effects.restart()
    if (s.scene.id !== exampleLesson.scene || !!s.movie !== !!initial.movie || !s.ready)
      await s.load(exampleLesson.scene, initial)
    s.apply(initial)
    if (exampleLesson === lesson && reference) s.restoreView(reference.frame)
    release.bulbTimer = initial.state.mode === 'B'
    if (exampleLesson.goals.some((goal) => goal.type === 'prefocus')) s.startHalf(true)
    toast(
      initial.movie
        ? t(
            '已载入短片示范设置。按机顶红色短片拍摄按钮开始或停止录制。',
            'Example loaded. Press the red movie button on top to start or stop.',
          )
        : t(
            '已载入示范。按下快门试拍，或在「本课」中重练。',
            'Example loaded. Press the shutter, or restart in Guide.',
          ),
    )
  }

  useEffect(() => {
    const moveKeys = ['KeyA', 'KeyS', 'KeyD', 'KeyW', 'KeyC', 'KeyE', 'ShiftLeft']
    function key(e: KeyboardEvent) {
      if (e.type === 'keyup') {
        if (e.code === 'Space') {
          spaceHeld.current = false
          release.up()
        }
        if (e.code === 'KeyV' && s.previewing) s.preview(false)
        if (e.code === 'KeyF' && s.half && !release.active) s.endHalf()
        if (moveKeys.includes(e.code) || e.key.startsWith('Arrow')) s.key(e.code, false)
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const dialog = document.querySelector('dialog[open]')
      if (
        e.code === 'KeyF' &&
        !e.repeat &&
        !disabled &&
        s.ready &&
        (drawer || (page === 'playback' && !dialog))
      ) {
        if (drawer !== 'lensControls') navigate('studio')
        s.startHalf()
        return
      }
      if (dialog) return
      if (e.code === 'F1' && !disabled) {
        e.preventDefault()
        pop('manual')
        return
      }
      if (e.target instanceof HTMLSelectElement) return
      if (
        e.target instanceof HTMLInputElement &&
        (e.target.type !== 'range' || e.key.startsWith('Arrow'))
      )
        return
      if (page !== 'studio') {
        if (e.key === 'Escape') navigate(page === 'playback' ? afterReview : 'studio')
        if (page === 'playback') {
          if (e.key === 'ArrowLeft') stepRecord(-1)
          if (e.key === 'ArrowRight') stepRecord(1)
        }
        return
      }
      if (s.movie && release.delay && ['KeyQ', 'Enter'].includes(e.code)) {
        release.cancel()
        return
      }
      if (screen) {
        if (e.code === 'KeyF' || e.code === 'Space') screenTo(null)
        else return
      }
      if (e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) {
          spaceHeld.current = true
          release.down()
        }
        return
      }
      if (s.sweep) {
        if (e.key === 'Escape') release.cancel()
        else if (e.key.startsWith('Arrow')) {
          e.preventDefault()
          s.key(e.code, true)
        }
        return
      }
      if (
        e.key === 'Escape' &&
        (release.videoProgress !== null ||
          release.delay ||
          s.exposure ||
          release.exposing ||
          release.burst ||
          release.sequence)
      ) {
        release.cancel()
        return
      }
      if (e.code === 'KeyI' && release.active && s.state.focusBracket) {
        release.skipMerge()
        toast(t('停止合成，保留原片', 'Composite cancelled. Originals retained.'))
        return
      }
      if (!s.ready || (release.active && !s.recording)) return
      if (e.code === 'KeyV' && !s.movie) {
        if (!e.repeat) s.preview(true)
        return
      }
      if (e.code === 'KeyF') {
        if (!e.repeat) s.startHalf()
        return
      }
      if (moveKeys.includes(e.code)) {
        if (!e.repeat) s.key(e.code, true)
        return
      }
      if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        if (s.manualPan && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) s.key(e.code, true)
        else directionalAF(s, e.key.slice(5).toLowerCase())
        return
      }
      if (e.repeat) return
      if (e.key === 'Escape') {
        if (s.magnification !== 1) s.zoomView(1)
        else if (view.expanded) setView({ expanded: false })
        else s.chooseAF(null)
      }
      if (e.code === 'Tab') {
        e.preventDefault()
        setView({ expanded: !view.expanded })
      }
      if (e.code === 'KeyO' && s.canTurn) s.turnCamera()
      if (e.code === 'KeyG') displayScreen({ type: 'grid' })
      if (e.code === 'KeyZ') s.cycleZoom()
      if (e.code === 'KeyI') setView({ info: nextInfo(view, !!s.movie) })
      if (e.code === 'KeyH' && !s.creativeFilter)
        setView(patchProfile(view, { histogram: !histogram }))
      if (e.code === 'KeyR') s.resetView()
      if (disabled || s.locked) return
      if (e.code === 'KeyM') open('mode')
      if (e.code === 'KeyL') open('lens')
      if (e.code === 'KeyQ') quick()
      if (e.code === 'Slash') pop('help')
      if (e.code === 'KeyT') terms()
    }
    const releaseKeys = () => {
      spaceHeld.current = false
      release.up()
      s.blur(release.active)
    }
    const pointerUp = () => {
      if (!spaceHeld.current) release.up()
    }
    window.addEventListener('pointerup', pointerUp)
    window.addEventListener('pointercancel', pointerUp)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', releaseKeys)
    return () => {
      window.removeEventListener('pointerup', pointerUp)
      window.removeEventListener('pointercancel', pointerUp)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', releaseKeys)
    }
  })

  const checks =
    activeLesson && !solo && page === 'studio' && !s.loading && !s.failed
      ? scoreLesson(activeLesson, s.gradingFrame)
      : null
  const lookingAway = !!s.lookout && !inside(s.frame)
  const aim =
    coach &&
    !lookingAway &&
    checks &&
    activeLesson?.goals.find((g, i) => g.type === 'place' && !checks.grades[i]!.passed)
  const guideAlignment =
    coach &&
    panel === 'lesson' &&
    checks &&
    activeLesson?.goals.some(
      (g, i) => g.type === 'portrait' && g.intent === 'alignment' && !checks.grades[i]!.passed,
    )
  const physicalTask = activeLesson?.goals.find((g) => g.type === 'operation')
  const lessonProps =
    lesson && activeLesson
      ? {
          lesson: activeLesson,
          stage: experiment ? (reference ? ('B' as const) : ('A' as const)) : null,
          restore: reference ? () => s.restoreView(reference.frame) : undefined,
          demo,
          terms,
          checks,
          coach,
          pathStep,
          mode: practice,
          toggleCoach: () => (solo ? requestHelp() : hints(!showHints)),
          test: () => start(lesson, 'solo', !!pathStep),
          restart: () => start(lesson, solo ? 'solo' : 'guided', !!pathStep),
          pause: exitLesson,
          open: () => {
            screenTo(null)
            tab('lesson')
          },
          practice: () => {
            screenTo(null)
            tab('body')
          },
          manualFocus: s.frame.settings.af === 'mf',
          backFocus: s.controls.still.half !== 'afOn',
          highScore: (solo ? progress[lesson.id]?.independent : progress[lesson.id]?.best) ?? 0,
          busy: disabled || s.loading,
        }
      : null
  const controls = (
    <BodyPanel
      screen={screen}
      layout={layout}
      effects={effects}
      screenTo={displayScreen}
      task={coach ? physicalTask?.action : undefined}
      target={coach ? lessonTarget(activeLesson, checks) : undefined}
      bridge={{
        memory,
        release,
        prefs,
        prefer,
        language,
        playPrefs,
        configureReplay,
        browse: (action) => displayScreen({ type: 'play', action }),
        balance: (type) => displayScreen({ type }),
        manual: () => {
          screenTo(null)
          pop('manual')
        },
      }}
      studio={s}
      release={release}
      open={open}
      mode={turnDial}
      view={view}
      setView={setView}
      playback={{
        album,
        tag,
        remove: removeRecord,
        analyse: (item) => {
          inspect(item.id)
          back('studio')
          navigate('playback')
        },
      }}
      toast={toast}
      inLesson={!!lesson}
    />
  )
  const inReview = selected?.lessonId === lesson?.id && lesson
  const pathReview = !!pathStep && !!inReview && !fromGallery
  const following = pathReview
    ? beginnerPath[pathStep]
    : reviewedLesson && courseOrder[courseOrder.indexOf(reviewedLesson) + 1]
  const resumePath = !lesson && pathStep ? nextPractice(progress) : undefined
  return (
    <LocaleContext.Provider value={lang}>
      <div
        className={
          'app lang-' +
          lang +
          (!prefs.showTips ? ' hide-hints' : '') +
          (page === 'studio' && view.expanded ? ' fullscreen' : '')
        }
      >
        <Header
          page={page}
          navigate={navigate}
          completed={completed}
          count={lessons.length}
          album={album.length}
          disabled={disabled}
          language={() => {
            show('')
            language(lang === 'zh' ? 'en' : 'zh')
          }}
          help={() => pop('help')}
          settings={() => pop('settings')}
        />
        <div className="studio-layout" hidden={page !== 'studio'}>
          <Finder
            studio={s}
            frozen={disabled && !s.recording}
            touchRelease={() => {
              release.down('touch')
              release.up()
            }}
            screen={screen}
            displayScreen={displayScreen}
            layout={layout.fields}
            view={view}
            setView={setView}
            lights={() => pop('lighting')}
            openScenes={() => {
              if (!disabled) pop('scenes')
            }}
            onMove={() => pop('move')}
            videoProgress={release.videoProgress}
            cancelCapture={() => release.cancel()}
            elapsed={release.elapsed}
            delay={release.delay}
            flash={release.flash}
            burst={release.burst}
            sequence={release.sequence}
            digest={release.digestReady}
            target={aim && aim.type === 'place' ? aim : null}
            showAlignment={!!guideAlignment}
            lessonBar={
              lessonProps ? (
                <TaskBar {...lessonProps} lookingAway={lookingAway} />
              ) : welcome ? (
                <Wayfinder choose={openPath} free={freeShoot} disabled={disabled} />
              ) : null
            }
          />
          {!view.expanded && (
            <Inspector
              switchMedia={memory.switchMedia}
              studio={s}
              open={open}
              shutter={release}
              panel={panel}
              quick={quick}
              menu={() => displayScreen({ type: 'menu' })}
              setPanel={(p) => {
                screenTo(null)
                tab(p)
                if (!lesson && p !== 'lesson') home(p)
              }}
              last={album[0]}
              playback={playback}
              body={controls}
              directing={
                isPortrait(s.scene.id) && !s.movie ? (
                  <Suspense fallback={null}>
                    <DirectionPanel
                      key={s.scene.id + '-' + (lesson?.id ?? 'free') + '-' + solo}
                      studio={s}
                      site={s.scene.id}
                      practice={lessonProps}
                      assist={followPosition}
                      library={() => navigate('courses')}
                      locked={disabled || !s.ready || s.locked}
                    />
                  </Suspense>
                ) : null
              }
              lesson={lessonProps ? <Guide {...lessonProps} /> : null}
            />
          )}
          {view.expanded && (
            <button
              className="compact-shutter"
              aria-label={t('拍摄', 'Capture')}
              onPointerDown={() => release.down()}
              onPointerUp={() => release.up()}
            >
              <Camera size={20} />
            </button>
          )}
        </div>
        {page === 'courses' && (
          <CourseLibrary
            initial={section}
            begin={beginPath}
            shoot={freeShoot}
            free={scene}
            portraitScene={!lesson && s.direction ? s.scene.id : undefined}
            terms={terms}
            current={lesson ?? resumePath?.lesson ?? resumeLesson(courseOrder, progress, recent)}
            resume={
              lesson
                ? () => navigate('studio')
                : resumePath
                  ? () => beginPath(resumePath.lesson, resumePath.mode)
                  : undefined
            }
            progress={progress}
            start={start}
            close={() => navigate('studio')}
          />
        )}
        <Suspense fallback={null}>
          {(page === 'gallery' || fromGallery) && (
            <Gallery
              album={album}
              hidden={fromGallery}
              open={openRecord}
              comparePair={(a, b) => {
                inspect(a.id)
                contrast(b.id)
                pop('compare')
              }}
              star={favorite}
              close={() => navigate('studio')}
            />
          )}
          {page === 'playback' && selected && (
            <Playback
              key={selected.id}
              item={selected}
              close={() => navigate(afterReview)}
              gallery={() => navigate('gallery')}
              erase={() => void erase(selected)}
              star={() => void favorite(selected)}
              multiple={reviewCount > 1}
              step={stepRecord}
              retake={() => {
                if (selected.reference && inReview && !fromGallery) navigate('studio')
                else if (reviewedLesson && selected.practice === 'solo')
                  start(reviewedLesson, 'solo', pathReview)
                else if (selected.lessonId && !inReview)
                  start(lessons.find((l) => l.id === selected.lessonId)!)
                else navigate('studio')
              }}
              recall={() => {
                exitLesson()
                setView({ expanded: false })
                if (isPortrait(selected.frame.scene)) tab('lesson')
                void s.recall(selected)
              }}
              compare={paired ? () => pop('experiment') : undefined}
              continuing={!!inReview && !fromGallery && !!reference}
              path={pathReview ? (following ? 'next' : 'end') : null}
              next={
                following
                  ? () => start(following, 'guided', pathReview)
                  : pathReview
                    ? () => openPath('path')
                    : undefined
              }
              demo={reviewedLesson ? demo : undefined}
              test={reviewedLesson ? () => start(reviewedLesson, 'solo', pathReview) : undefined}
            />
          )}
          {drawer && (
            <CameraDialog
              key={drawer}
              drawer={drawer}
              studio={s}
              shutter={release}
              open={open}
              close={close}
              fromBody={panel === 'body'}
              setMode={panel === 'body' ? turnDial : setMode}
              presets={memory.bank.slots}
              effects={effects}
              register={register}
            />
          )}
          {popup === 'scenes' && (
            <SceneBrowser
              current={s.scene.id}
              choose={scene}
              close={close}
              practice={start}
              progress={progress}
            />
          )}
          {popup === 'lighting' && <Lighting studio={s} close={close} />}
          {popup === 'move' && <Movement studio={s} close={close} />}
          {popup === 'manual' && <Reference close={close} />}
          {popup === 'help' && (
            <Help
              close={close}
              reference={() => pop('manual')}
              terms={terms}
              begin={() => start(lessons[0]!)}
            />
          )}
          {popup === 'terms' && <Glossary close={close} start={start} />}
          {popup === 'settings' && <Settings studio={s} prefs={prefs} set={prefer} close={close} />}
          {popup === 'compare' && selected && second && (
            <Compare a={selected} b={second} close={close} />
          )}
          {popup === 'experiment' && selected && paired && (
            <Compare a={paired} b={selected} close={close} />
          )}
          {popup === 'demo' && exampleStep && (
            <Demo
              lesson={exampleStep}
              original={reviewedLesson ? selected : undefined}
              picture={picture}
              apply={applyDemo}
              close={close}
            />
          )}
        </Suspense>
        {message && (
          <div className="toast" role="status">
            {message}
            <button onClick={() => show('')}>
              <X size={14} />
            </button>
          </div>
        )}
        {page === 'studio' && s.failed && (
          <button className="recovery" onClick={() => navigate('courses')}>
            <BookOpen size={16} />
            {t('摄影课程', 'Courses')}
            <ChevronRight size={16} />
          </button>
        )}
      </div>
    </LocaleContext.Provider>
  )
}

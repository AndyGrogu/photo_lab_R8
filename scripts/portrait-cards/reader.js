const $ = (id) => document.getElementById(id)
const all = (sel) => Array.from(document.querySelectorAll(sel))
const sessions = JSON.parse($('data').textContent)
const cards = sessions.flatMap((session) => session.cards.map((card) => ({ ...card, session })))
const steps = all('#steps button')
const responses = all('#responses button')
const filters = all('#filters button')
const key = 'r8.portrait.cards'
const t = (zh, en) => (language === 'zh' ? zh : en)
const copy = (pair) => pair[language]
const pad = (n) => String(n).padStart(2, '0')
const marked = (el, on) => el.setAttribute('aria-pressed', on)
const reviewed = new Set()
const saved = new Set()
let language = 'zh',
  index = 0,
  step = 0,
  rehearse = false,
  adjust = false
let shown = true,
  filter = 0,
  storing = true
// Each card has six steps. The second feedback line can be saved independently.
const adjustLine = steps.length
const lineCount = steps.length + 1
const position = () => index * lineCount + (adjust ? adjustLine : step)
const valid = (n, size) => Number.isInteger(n) && n >= 0 && n < size

try {
  const record = JSON.parse(localStorage.getItem(key) ?? '{}')
  if (record.language === 'en') language = 'en'
  if (valid(record.position, cards.length * lineCount)) {
    index = Math.floor(record.position / lineCount)
    step = record.position % lineCount
    adjust = step === adjustLine
    if (adjust) step = 4
  }
  rehearse = record.rehearse === true
  if (Array.isArray(record.reviewed))
    for (const i of record.reviewed) if (valid(i, cards.length)) reviewed.add(i)
  if (Array.isArray(record.saved))
    for (const i of record.saved) if (valid(i, cards.length * lineCount)) saved.add(i)
} catch {
  // Mobile file viewers may deny storage. The lesson still works in memory.
  storing = false
}

function save() {
  if (!storing) return
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        language,
        position: position(),
        rehearse,
        reviewed: [...reviewed],
        saved: [...saved],
      }),
    )
  } catch {
    storing = false
  }
}

function light(id) {
  return {
    yuyuantan: t(
      '左前方的光很柔，先看她眼睛里有没有亮点。若花影落在眼下，试着沿树荫边缘挪一步。',
      'Look for soft light from the front left in both eyes. If blossom shadows fall under the eyes, move along the edge of the shade.',
    ),
    'summer-palace': t(
      '右前方的湖光可以托亮脸。先避开让她眯眼的反光，再检查水面的亮斑有没有碰到脸。',
      'Try the light from the front right. Avoid reflections that make her squint, then check for sparkles touching her face.',
    ),
    ditan: t(
      '从左后方找金色发丝光，右前方留些柔光照亮脸。轻轻挪一步，避开从头顶冒出的树干。',
      'Look for gold on her hair from behind on the left and soft fill from the front right. Move until tree trunks clear her head.',
    ),
    'palace-snow': t(
      '让右前方的雪地反光落在眼睛里。先看脸够不够亮，再看雪里还有没有细节。冷了就暂停。',
      'Use reflected light from the snow in front on the right. Check her face first and then the snow detail. Pause for warmth whenever needed.',
    ),
    beidaihe: t(
      '留意沙地的反光，检查脸和海面的亮部。太阳刺眼时移到伞下，给眼睛一点适应的时间。',
      'Check reflected light from the sand and highlights on her skin and the water. In harsh sunlight, use the shade of a parasol and let her eyes adjust.',
    ),
    'gallery-798': t(
      '左上方的天光很柔，先看眼窝是否太暗。让她退到光斑边缘试试，给作品和其他观众留足空间。',
      'Check the eye sockets under the soft skylight on the left. Try the edge of the light and leave space for other visitors and artworks.',
    ),
    sanlitun: t(
      '左前方橱窗照脸，右后的粉色光留给头发。若彩光横切过鼻尖，沿着橱窗换个位置。',
      'Let the shop window light her face from the front left. Keep pink light behind her on the right for the hair. Move along the window if colour cuts across her nose.',
    ),
    'hutong-cafe': t(
      '左前方窗光照亮近眼，右后的暖光留给背景。若镜片或玻璃反光抢眼，先挪自己的机位。',
      'Use the front-left window for the nearer eye and keep the warm light behind her on the right. Move your camera first if glass catches a distracting reflection.',
    ),
    orchard: t(
      '让阳光从右后方穿过树叶，找发梢上的亮边。焦点留给近眼，挪动机位，让青苹果和眼睛各有位置。',
      'Let light through the leaves from behind on the right. Focus on the near eye and shift until the apple and her eyes have room of their own.',
    ),
    'book-aisle': t(
      '用左前方天光照亮近眼。靠书架一点，看看书脊形成的前景有没有盖住睫毛。确认过道还留得出通行空间。',
      'Use daylight from the front left. Move near the shelf and watch the blurred spines at the edge of her lashes. Keep the aisle clear.',
    ),
    'sunset-court': t(
      '把夕阳留在她左后方。看肩膀和头发边缘的光，让场地线指向她步伐的前方，避开膝盖和脚踝。',
      'Keep sunset behind her on the left. Watch the light on her shoulders and hair. Let the lines lead into the step and clear her knees and ankles.',
    ),
    atelier: t(
      '用右前方高窗塑造脸部明暗。先让近眼接住窗光，再挪开机位让画架和鼻尖分开，留一点暗部。',
      'Try light from a high window on the right. Find the catchlight in the near eye, then separate the easel from her profile and keep a little shadow.',
    ),
  }[id]
}

function ask({ pose: { stance, hands, expression }, guide }) {
  if (step === 0)
    return t(
      '先商量想拍的感觉。怎样让她知道随时可以停下来？',
      'How would you agree on the mood and let her know she can pause at any time?',
    )
  if (step === 1)
    return {
      chair: t(
        '怎样先请她坐稳，再轻轻转动肩膀？',
        'How can she sit comfortably before turning her shoulders?',
      ),
      sand: t(
        '坐在干沙上，怎样让她给双腿和支撑手留点空间？',
        'On dry sand, where could she rest her hand to leave room for her legs?',
      ),
      recline: t(
        '想让她斜倚，先找哪一个舒服的支点？',
        'Where could she find support before leaning back?',
      ),
      easy: t(
        '如何请她先站稳，再借周围的景物确定朝向？',
        'How would you help her settle on both feet and face a familiar landmark?',
      ),
      weightL: t(
        '看图里的肩线。怎样请她用自己的左脚支撑，另一边轻松一点？',
        'Look at her shoulders. How would you invite her to rest on her left foot and relax the other side?',
      ),
      weightR: t(
        '看图里的肩线。怎样让她稳稳站在自己的右脚上？',
        'Look at her shoulders. How would you help her settle onto her right foot?',
      ),
      stepL: t(
        '想让她左脚在前。怎么说，能像散步时恰好停下？',
        'You want her left foot ahead. How could she pause as if out on a stroll?',
      ),
      stepR: t(
        '想让她右脚在前。怎么说，脚步会显得轻松？',
        'You want her right foot ahead. How could you make the step feel easy?',
      ),
      cross: t(
        '想让她轻轻交叠脚踝。如果不好站，你会给她什么选择？',
        'Invite her to cross her ankles lightly. What choice would you give her if that feels unsteady?',
      ),
    }[stance]
  if (step === 2) {
    if (guide.prop)
      return t(
        '请她拿好' + guide.prop.zh + '。怎样松开指尖，又能握得稳？',
        guide.prop.en + ' · How could she keep a secure grip and relax her fingertips?',
      )
    if (hands === 'rest')
      return t(
        '怎样让她放稳支撑的手，同时把肩膀放松？',
        'Where could she rest her hand so her shoulder stays relaxed?',
      )
    if (hands.startsWith('hair'))
      return t(
        '怎样邀请她自己理一下鬓发，同时把眼睛留出来？',
        'How could she tuck her hair back while leaving her eyes clear?',
      )
    if (hands.startsWith('palm'))
      return t(
        '给摊开的手心安排一个小任务。她可以想象在接什么？',
        'Give her open palm a small task. What might she imagine catching?',
      )
    if (hands.startsWith('collar'))
      return t(
        '想请她整理衣领。怎样说能让指尖轻轻带过？',
        'How could she adjust her own collar with a light touch?',
      )
    if (hands === 'shade')
      return t(
        '看看额头和手影。怎样让她舒服地挡光，眼睛仍然明亮？',
        'Study the hand shadow. How can she shade her face without hiding her eyes?',
      )
    return t(
      '看她手和肩的位置。怎样给双手一件轻松又具体的事做？',
      'Notice her hands and shoulders. What easy, specific job could you give her hands?',
    )
  }
  if (step === 3 && guide.focusTarget === 'head')
    return t(
      '从背后看，怎样请她朝远处一点看，让头发与肩线分开？',
      'From behind, what landmark could she face to separate hair from shoulder?',
    )
  if (step === 3 && guide.outline)
    return t(
      '怎么请她只回一下头，让你刚好看到近眼？',
      'How could you invite a glance back just far enough to reveal the near eye?',
    )
  if (step === 3)
    return {
      serene: t(
        '想拍闭眼的瞬间。先征得同意，再约定什么时候可以睁眼。',
        'Ask if she’d like to close her eyes for a moment. How will she know when to open them?',
      ),
      calm: t(
        '帮她找一个舒服的视线落点。怎样把安静的感觉留在脸上？',
        'Give her gaze a comfortable place to rest. How would you hold a quiet moment?',
      ),
      smile: t(
        '给她一个看得见的方向，再试着唤起一点浅笑。你会怎么说？',
        'Give her a point to look at. How might you invite a small smile?',
      ),
      laugh: t(
        '想拍到真的笑意。刚才你们一起经历的哪件小事，可以唤起笑声？',
        'What little moment you shared could bring back a real laugh?',
      ),
      curious: t(
        '她正在看什么？试着用一个小问题引出好奇。',
        'What might she be noticing? Ask one question to invite curiosity.',
      ),
    }[expression]
  if (step === 4)
    return adjust
      ? t(
          '只改一个小地方。你会怎样先问她愿不愿意试试？',
          'Choose one small change. How would you ask if she’d like to try it?',
        )
      : t(
          '看着这张照片，说出一个你真心喜欢的细节。',
          'Look at this frame. Which detail can you genuinely compliment?',
        )
  return t(
    '怎样邀请她一起选片，并让她安心表达不想保留的照片？',
    'How would you invite her to pick favourites and say which pictures she’d rather delete?',
  )
}

function pinState() {
  const active = saved.has(position())
  marked($('pin'), active)
  const label = active ? t('已收藏', 'Saved') : t('收藏这句', 'Save line')
  $('pin').querySelector('span').textContent = label
  $('pin').setAttribute('aria-label', label)
  $('pin').title = label
}

function stepName({ pose, guide }, line) {
  if (line === 1 && guide.seat)
    return pose.stance === 'recline' ? t('斜倚', 'Lean') : t('坐姿', 'Sit')
  if (line === 2 && guide.prop) return t('持物', 'Prop')
  if (line === 2 && pose.hands === 'rest') return t('支撑', 'Rest')
  if (line === 3 && guide.outline)
    return guide.focusTarget === 'head' ? t('背影', 'Back') : t('回眸', 'Turn')
  return t(...steps[line].dataset.pair.split('|'))
}

function thumb(i, line) {
  const card = cards[i]
  const button = $('thumb').content.firstElementChild.cloneNode(true)
  button.setAttribute(
    'aria-current',
    i === index && (line === undefined || position() % lineCount === line),
  )
  button.querySelector('img').src = card.src
  button.querySelector('b').textContent = card.lesson
  button.querySelector('.done').hidden = !reviewed.has(i)
  button.querySelector('.pin').hidden = ![...saved].some((n) => Math.floor(n / lineCount) === i)
  const title = copy(card.title)
  button.title = title
  if (line === undefined) {
    button.querySelector('span').textContent = title
    button.onclick = () => select(i, cards[index].session === card.session ? 1 : 0)
  } else {
    const label =
      line === adjustLine
        ? responses[1].textContent
        : line === 4
          ? responses[0].textContent
          : stepName(card, line)
    button.querySelector('span').textContent = title + ' · ' + label
    button.onclick = () => select(i, line)
  }
  return button
}

function film() {
  const start = index - (index % 4)
  $('strip').replaceChildren(...[0, 1, 2, 3].map((n) => thumb(start + n)))
}

function gallery() {
  const labels = [t('全部', 'All'), t('未练', 'To do'), t('复习', 'Saved')]
  const counts = [cards.length, cards.length - reviewed.size, saved.size]
  filters.forEach((button, i) => {
    button.textContent = labels[i] + ' ' + counts[i]
    marked(button, i === filter)
  })
  $('cards').replaceChildren()
  if (!counts[filter]) {
    const empty = document.createElement('p')
    empty.textContent =
      filter === 2
        ? t('遇到想再练的话，点「收藏这句」。', 'Tap Save line on a cue to practise it again here.')
        : t('已练完全部提词卡。试试重新拍一组。', 'All cards practised. Try a fresh take on a set.')
    $('cards').append(empty)
  }
  sessions.forEach((session, n) => {
    const group = document.createElement('section')
    const h = document.createElement('h3')
    h.textContent = copy(session.place) + '  /  ' + copy(session.name)
    const choices = document.createElement('div')
    session.cards.forEach((_, j) => {
      const i = n * 4 + j
      if (filter === 2) {
        for (let k = 0; k < lineCount; k++)
          if (saved.has(i * lineCount + k)) choices.append(thumb(i, k))
      } else if (filter === 0 || !reviewed.has(i)) choices.append(thumb(i))
    })
    if (choices.childElementCount) {
      group.append(h, choices)
      $('cards').append(group)
    }
  })
  $('cards').scrollTop = 0
}

function cue() {
  const card = cards[index]
  const { session, cues, quiz } = card
  const message = [
    session.welcome,
    ...cues,
    adjust ? card.correction : card.encourage,
    session.close,
  ][step]
  steps.forEach((el, i) => el.setAttribute('aria-current', i === step ? 'step' : 'false'))
  marked($('read'), !rehearse)
  marked($('try'), rehearse)
  marked(responses[0], !adjust)
  marked(responses[1], adjust)
  $('responses').hidden = step !== 4
  $('model-question').hidden = step !== quiz.step + 1
  $('model-question').textContent = copy(session.name) + ' · ' + copy(quiz.question)
  $('line').textContent = shown ? copy(message) : ask(card)
  $('line').classList.toggle('question', !shown)
  $('label').textContent = shown ? t('可以这样说', 'You could say') : t('用自己的话说', 'Your turn')
  $('compare').hidden = !shown || step !== quiz.step + 1
  $('hint').hidden = !$('compare').hidden || step === 4
  $('hint').textContent = [
    t(
      '换成她喜欢的称呼。先等她答应，再举起相机。',
      'Use her preferred name. Wait for her agreement before lifting the camera.',
    ),
    t(
      '左右以她为准。也可以指向两人都看得见的地方。',
      'Use her left and right or point to a landmark you can both see.',
    ),
    t(
      '先用自己的手示范，给她一点时间试。',
      'Show her with your own hands, then give her time to try.',
    ),
    card.guide.focusTarget === 'head'
      ? t('从背后看肩线和发梢的间隙。', 'Watch the gap between hair and shoulder.')
      : t(
          '先选好机位，等神情一变就拍。',
          'Get into position before you ask. Shoot as her expression changes.',
        ),
    '',
    t(
      '聊聊这次真实拍到的细节。问清哪些照片可以保留，哪些可以分享。',
      'Mention a detail from the shoot. Check what she’s happy to keep and what you may share.',
    ),
  ][step]
  $('prev').disabled = step === 0
  let action = t('下一句', 'Next')
  if (step === 3) action = t('拍后回看', 'Review')
  if (step === 4)
    action = index % 4 === 3 ? t('一起收工', 'Wrap up') : t('完成 · 下一张', 'Finish & next')
  if (step === 5)
    action =
      index >= cards.length - 4
        ? t('完成 · 选片', 'Finish & pick')
        : t('完成 · 下一站', 'Finish & next')
  $('go').querySelector('span').textContent = shown ? action : t('看示范', 'Reveal')
  pinState()
  save()
}

function cardView() {
  const card = cards[index]
  const { view, session, guide } = card
  const rear = guide.focusTarget === 'head'
  for (const line of [1, 2, 3]) steps[line].textContent = stepName(card, line)
  $('stage').classList.toggle('vertical', view.vertical)
  $('photo').src = card.src
  $('photo').alt = copy(card.title)
  $('place').textContent = copy(session.place)
  $('person').textContent = copy(session.name)
  $('session').textContent =
    t('第 ' + card.lesson + ' 课', 'Lesson ' + card.lesson) +
    '  ·  ' +
    pad((index % 4) + 1) +
    ' / 04'
  $('setting').textContent =
    (view.lens === 85 ? t('85 mm 定焦', '85 mm prime') : view.lens + ' mm') + '   ·   f/' + view.f
  $('title').textContent = copy(card.title)
  $('brief').textContent = copy(card.brief)
  $('progress').textContent = t('已练 ', 'Done ') + reviewed.size + ' / ' + cards.length
  const crop = {
    full: t('全身', 'Full length'),
    threeQuarter: t('七分身', 'Three-quarter'),
    waist: t('半身', 'Waist up'),
    bust: t('胸像', 'Bust'),
    close: t('面部特写', 'Close-up'),
  }
  $('meta').textContent = [
    copy(card.title),
    view.vertical ? t('竖拍', 'Vertical') : t('横拍', 'Horizontal'),
    crop[view.crop],
    $('setting').textContent,
  ].join(' · ')
  $('idea').textContent = copy(card.brief)
  $('light-name').textContent = copy(guide.lightLabel)
  $('light').textContent =
    guide.light !== 'ambient' || rear ? copy(guide.lightTip) : light(session.id)
  $('focus').textContent = copy(guide.check)
  $('reflector').textContent = copy(guide.reflector)
  $('study').open = false
  $('study').querySelector('input').checked = false
  all('#study img').forEach((el, i) => (el.src = card.study[i]))
  for (const [id, value] of [
    ['support', guide.support],
    ['grip', guide.propTip],
  ]) {
    $(id).hidden = !value
    $(id).textContent = value ? copy(value) : ''
  }
  $('framing').textContent = copy(card.framing)
  $('why').textContent = copy(card.reason)
  // The photographer starts at the bottom of the diagram. In SVG a negative
  // rotation takes a downward vector to the photographer's right.
  $('map-camera').setAttribute('transform', 'rotate(' + -view.bearing + ')')
  $('map-shoulders').setAttribute('transform', 'rotate(' + -card.pose.body + ')')
  $('map-face').setAttribute('transform', 'rotate(' + -card.pose.face + ')')
  const direction = view.bearing > 0 ? t('右', 'right') : t('左', 'left')
  $('move').textContent = t(
    (view.bearing === 0 ? '留在下方起点。' : '从下方起点向' + direction + '绕。') +
      '镜头离地约 ' +
      view.height +
      ' 米。' +
      (rear ? '背影朝箭头方向，留意肩线。' : '箭头表示脸朝哪边，眼神可以单独引导。'),
    (view.bearing === 0
      ? 'Stay at the bottom marker. '
      : 'Move ' + direction + ' from the bottom marker. ') +
      'Lens height about ' +
      view.height +
      ' m. ' +
      (rear
        ? 'The arrow points away from you. Check the shoulders.'
        : 'The arrow follows her nose. Use the face cue for her gaze.'),
  )
  $('alternative').textContent = copy(card.quiz.alternative)
  $('better').textContent = copy(card.cues[card.quiz.step])
  $('model-reply').textContent = copy(card.quiz.reply)
  $('explain').textContent = copy(card.quiz.explain)
  $('request').textContent = copy(card.change.request)
  $('invitation').textContent = copy(card.change.answer)
  film()
  cue()
}

function translate() {
  document.documentElement.lang = t('zh-CN', 'en')
  all('[data-pair]').forEach((el) => (el.textContent = t(...el.dataset.pair.split('|'))))
  all('[data-label]').forEach((el) =>
    el.setAttribute('aria-label', t(...el.dataset.label.split('|'))),
  )
  document.title = $('tool').textContent + ' · R8 Photo Lab'
  cardView()
}

function revealInView() {
  // Keep the current cue and the controls together even on a small landscape phone.
  const top = $('prompt').getBoundingClientRect().top
  const end = $('line').getBoundingClientRect().bottom
  const bottom = document.querySelector('footer').getBoundingClientRect().top
  if (end > bottom && top > 0)
    document.querySelector('main').scrollTop += Math.min(top, end - bottom + 10)
}

function move(line) {
  adjust = line === adjustLine
  step = adjust ? 4 : line
  shown = !rehearse
  cue()
  revealInView()
}

function select(i, line) {
  $('gallery').close()
  index = i
  adjust = line === adjustLine
  step = adjust ? 4 : line
  shown = !rehearse
  cardView()
  document.querySelector('main').scrollTop = 0
  revealInView()
}

function openSheet(id) {
  $(id).showModal()
  const paper = $(id).querySelector('.paper')
  if (paper) paper.scrollTop = 0
}

function openGallery() {
  filter = 0
  gallery()
  openSheet('gallery')
  $('cards').querySelector('[aria-current=true]').scrollIntoView({ block: 'nearest' })
}

steps.forEach((button, i) => (button.onclick = () => move(i)))
responses.forEach((button, i) => (button.onclick = () => move(i ? adjustLine : 4)))
filters.forEach(
  (button, i) =>
    (button.onclick = () => {
      filter = i
      gallery()
    }),
)
$('read').onclick = () => {
  rehearse = false
  move(position() % lineCount)
}
$('try').onclick = () => {
  rehearse = true
  move(position() % lineCount)
}
$('lang').onclick = () => {
  language = t('en', 'zh')
  translate()
  revealInView()
}
$('show').onclick = () => {
  $('picture').querySelector('img').src = cards[index].src
  openSheet('picture')
}
$('picture').onclick = () => $('picture').close()
$('browse').onclick = openGallery
$('angle').onclick = () => openSheet('tips')
for (const panel of [$('map'), $('study')])
  panel.ontoggle = () => {
    if (panel.open) panel.scrollIntoView({ block: 'nearest' })
  }
$('compare').onclick = () => openSheet('words')
$('again').onclick = () => {
  $('words').close()
  $('try').click()
}
$('pin').onclick = () => {
  const id = position()
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  pinState()
  film()
  save()
}
$('help').onclick = () => {
  $('storage').textContent = storing
    ? t(
        '记录保存在当前浏览器，与电脑课程分开。移动文件或清除浏览器数据后，记录可能消失。',
        'Progress stays in this browser, separate from desktop lessons. Moving this file or clearing the browser may erase it.',
      )
    : t(
        '当前浏览器无法保存离线文件的进度，本次打开期间仍可练习。',
        'This browser cannot save progress for local files. You can still practise in this session.',
      )
  openSheet('about')
}
all('[data-close]').forEach((button) => (button.onclick = () => button.closest('dialog').close()))
$('prev').onclick = () => move(step - 1)
$('go').onclick = () => {
  if (!shown) {
    shown = true
    cue()
    revealInView()
  } else if (step < 4 || (step === 4 && index % 4 === 3)) move(step + 1)
  else {
    reviewed.add(index)
    if (step === 4) select(index + 1, 1)
    else if (index < cards.length - 4) select(index + 4 - (index % 4), 0)
    else {
      cardView()
      openGallery()
    }
  }
}
shown = !rehearse
translate()
revealInView()

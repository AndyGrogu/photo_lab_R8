const exercises = JSON.parse(document.getElementById('drills').textContent)
const $ = (id) => document.getElementById(id)
const t = (zh, en) => (language ? en : zh)
const two = (n) => String(n).padStart(2, '0')
const storageKey = 'r8.pocket.drills.01'
const picture = $('picture')
const tool = $('spot')
const stepImage = $('screen')
let best = {}
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}')
  for (const [index, { steps }] of exercises.entries()) {
    const n = saved[index]
    if (Number.isInteger(n) && n >= 0 && n <= steps.length) best[index] = n
  }
} catch {
  /* Local files on some mobile readers have no storage. */
}
let group = 0,
  language = 0,
  step = 0,
  timer = 0
let assisted = new Set()

function nav() {
  $('brand').textContent = t('EOS R8 · 机身点按练习', 'EOS R8 · Body drills')
  $('label').textContent = t('选择一组练习', 'Pick a drill')
  $('all').textContent = t('已练 ', 'Done ') + Object.keys(best).length + ' / ' + exercises.length
  $('lang').textContent = t('EN', '中文')
  $('aside-note').textContent = $('fineprint').textContent = t(
    '在图中点按控件。转动拨盘或重复按键的动作，点一下对应位置即可。首次找对得 1 分，提示和重试不计分。记录仅存于当前浏览器。画面来自 R8 Photo Lab 模拟器。',
    'Tap the pictured control once, even for dial turns or repeated presses. Earn one point per first try without a hint. Results stay in this browser. Images are from R8 Photo Lab.',
  )
  const menu = $('menu'),
    list = document.querySelector('nav')
  menu.replaceChildren()
  list.replaceChildren()
  exercises.forEach(({ title, steps }, i) => {
    const score = best[i] === undefined ? '' : best[i] + '/' + steps.length
    const text = two(i + 1) + '  ' + title[language]
    menu.add(new Option(text + (score ? ' · ' + score : ''), i))
    const row = document.createElement('button')
    const count = document.createElement('small')
    count.textContent = two(i + 1)
    const mark = document.createElement('em')
    mark.textContent = score
    row.append(count, document.createTextNode(title[language]), mark)
    row.setAttribute('aria-current', String(i === group))
    row.onclick = () => start(i)
    list.append(row)
  })
  menu.value = String(group)
  document.documentElement.lang = t('zh-CN', 'en')
  document.title = 'R8 Photo Lab · ' + t('机身点按练习', 'Body drills')
}
function feedback(msg, style = '') {
  $('info').textContent = msg
  $('info').className = style
}
function start(i) {
  window.clearTimeout(timer)
  timer = 0
  group = i
  step = 0
  assisted = new Set()
  nav()
  show()
}
function show() {
  const item = exercises[group],
    total = item.steps.length
  const completed = step === total
  const { view, zone, src } = item.frames[language][step]
  const part = { top: t('机顶', 'Top'), back: t('机背', 'Back'), screen: t('触摸屏', 'LCD') }[view]
  $('eyebrow').textContent =
    'EOS R8  /  ' +
    (completed ? t('实拍核对', 'Field check') : part) +
    '   ·   ' +
    t('关联课 ', 'Lesson ') +
    String(item.lesson).padStart(3, '0')
  $('official').href =
    'https://cam.start.canon/' + t('zh', 'en') + '/C013/manual/html/' + item.reference
  $('official').textContent = t('对照佳能说明书 ↗', 'Canon manual ↗')
  $('about').textContent = t('图像与来源', 'Image credits')
  $('count').textContent = completed ? t('完成', 'Done') : two(step + 1) + ' / ' + two(total)
  const ticks = Array.from({ length: total }, (_, i) => {
    const tick = document.createElement('i')
    tick.className = step > i ? 'past' : step === i ? 'current' : ''
    return tick
  })
  $('progress').replaceChildren(...ticks)
  $('lead').textContent = completed ? item.check[language] : item.intro[language]
  $('question').textContent = completed ? item.title[language] : item.steps[step][language]
  stepImage.src = src
  stepImage.alt = part + ' · ' + $('question').textContent
  $('notes').hidden = !completed
  if (completed) {
    $('notes').open = true
    $('summary').textContent = t('拿起相机，完整走一遍', 'On your own camera')
    $('practice').replaceChildren(
      ...item.steps.map(([zh, en, where, how], i) => {
        const li = document.createElement('li')
        const b = document.createElement('b')
        b.textContent = t(zh, en)
        if (assisted.has(i)) b.className = 'repeat'
        li.append(b, document.createTextNode(t(where, how)))
        return li
      }),
    )
  }
  $('miss').className = ''
  picture.classList.toggle('active', !completed)
  tool.hidden = completed
  tool.className = ''
  $('back').disabled = step === 0
  $('retry').textContent = t('重练本组', 'Restart')
  $('back').textContent = t('上一步', 'Back')
  $('next').hidden = !completed
  $('next').textContent =
    group === exercises.length - 1 ? t('从头练习', 'First drill') : t('下一组', 'Next drill')
  $('hint').hidden = completed
  $('hint').textContent = t('显示位置', 'Show me')
  if (completed) {
    const score = total - assisted.size
    if (best[group] === undefined || score > best[group]) {
      best[group] = score
      try {
        localStorage.setItem(storageKey, JSON.stringify(best))
      } catch {
        /* Retain this session. */
      }
      nav()
    }
    feedback(
      t('首次找对 ', 'First try ') +
        score +
        ' / ' +
        total +
        '  ·  ' +
        t('最佳 ', 'Best ') +
        best[group] +
        ' / ' +
        total,
      'good',
    )
    return
  }
  const [x, y, w, h] = zone
  Object.assign(tool.style, {
    left: (x + w / 2) * 100 + '%',
    top: (y + h / 2) * 100 + '%',
    width: w * 100 + '%',
    height: h * 100 + '%',
  })
  tool.setAttribute('aria-label', item.steps[step][language + 2])
  if (assisted.has(step)) help()
  else
    feedback(
      t(
        '在图上点出正确位置。拨盘和连续按键点一次即可。',
        'Tap the control in the image once, including dials and repeated presses.',
      ),
    )
}
function help() {
  if (timer || tool.hidden) return
  assisted.add(step)
  tool.className = 'marked'
  feedback(exercises[group].steps[step][language + 2], 'help')
}
$('hint').onclick = help
$('retry').onclick = () => start(group)
$('next').onclick = () => start((group + 1) % exercises.length)
$('menu').onchange = (e) => start(+e.target.value)
$('back').onclick = () => {
  if (timer || step === 0) return
  step--
  show()
}
$('lang').onclick = () => {
  if (timer) return
  language = 1 - language
  nav()
  show()
}
picture.onclick = (e) => {
  if (timer || tool.hidden) return
  if (e.target !== tool) {
    const rect = picture.getBoundingClientRect()
    const miss = $('miss')
    miss.className = ''
    miss.style.left = e.clientX - rect.left + 'px'
    miss.style.top = e.clientY - rect.top + 'px'
    void miss.offsetWidth
    miss.className = 'show'
    help()
    return
  }
  $('miss').className = ''
  tool.className = 'hit'
  feedback(exercises[group].steps[step][language + 2], 'good')
  timer = window.setTimeout(() => {
    step++
    timer = 0
    show()
  }, 650)
}
start(0)

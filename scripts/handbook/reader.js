const byId = (name) => document.getElementById(name)
const all = (selector, parent = document) => [...parent.querySelectorAll(selector)]
const catalog = byId('catalog')
const dictionary = byId('glossary')
const credits = byId('credits')
const search = byId('search')
const termsSearch = byId('terms-search')
const reference = byId('reference')
const refSearch = byId('ref-search')
const wide = matchMedia('(min-width: 961px)')
const chapters = all('[data-chapter]')
const sheets = all('[data-sheet]')
const order = all('[data-lesson]').map((link) => Number(link.dataset.lesson))
const links = all('[data-lesson]').sort(
  (a, b) => Number(a.dataset.lesson) - Number(b.dataset.lesson),
)
const path = document.querySelector('[data-path]').dataset.path.split(',').map(Number)
const intents = links.map((link) => link.dataset.match && new RegExp(link.dataset.match))
const terms = all('[data-term]')
const storageKey = 'r8-field-guide-v0.1'
const norm = (value) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
const searchable = sheets.map((sheet, i) =>
  norm(sheet.dataset.subject + sheet.textContent + links[i].textContent),
)
const done = new Set()
let language = 'zh-CN'
let active = 1
let statusFilter = 'all'

// Storage on local HTML files is subject to browser and private-mode settings.
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (saved) {
    if (saved.language === 'en') language = 'en'
    if (Number.isInteger(saved.active) && sheets[saved.active - 1]) active = saved.active
    if (Array.isArray(saved.done))
      for (const n of saved.done) {
        if (Number.isInteger(n) && sheets[n - 1]) done.add(n)
      }
  }
} catch {
  byId('volatile').hidden = false
}

function remember() {
  if (!byId('volatile').hidden) return
  try {
    localStorage.setItem(storageKey, JSON.stringify({ language, active, done: [...done] }))
  } catch {
    byId('volatile').hidden = false
  }
}

function changeLanguage() {
  document.documentElement.lang = language
  document.title =
    (language === 'en' ? 'EOS R8 Field Guide' : 'EOS R8 随身练习册') + ' · R8 Photo Lab'
  for (const input of [search, termsSearch, refSearch]) {
    input.dataset.zh ||= input.placeholder
    input.placeholder = language === 'en' ? input.dataset.en : input.dataset.zh
  }
}

function showMatches() {
  const query = norm(search.value)
  const exact = Number(/^(?:#|第|lesson)?(\d+)(?:节|课)?$/.exec(query)?.[1])
  const byNumber = exact >= 1 && exact <= sheets.length
  let seen = 0
  links.forEach((link, i) => {
    const finished = done.has(i + 1)
    const status =
      statusFilter === 'path'
        ? path.includes(i + 1)
        : statusFilter === 'portrait'
          ? sheets[i].hasAttribute('data-portrait')
          : statusFilter === 'all' || (statusFilter === 'done') === finished
    const found = byNumber
      ? exact === i + 1
      : searchable[i].includes(query) || (intents[i] && intents[i].test(query))
    link.hidden = !(found && status)
    if (!link.hidden) seen++
  })
  for (const chapter of chapters) {
    chapter.hidden = !chapter.querySelector('a:not([hidden])')
    chapter.open = !!query || statusFilter !== 'all' || chapter.contains(links[active - 1])
  }
  byId('no-results').hidden = seen > 0
}

function updateProgress() {
  byId('count').textContent = done.size
  document.querySelector('progress').value = done.size
  byId('mark').setAttribute('aria-pressed', String(done.has(active)))
  links.forEach((link, i) => link.classList.toggle('done', done.has(i + 1)))
  showMatches()
}

function revealCurrent() {
  const selected = links[active - 1]
  if (catalog.open && !selected.hidden) {
    const list = byId('chapter-list')
    const rect = selected.getBoundingClientRect(),
      bounds = list.getBoundingClientRect()
    if (rect.top < bounds.top || rect.bottom > bounds.bottom)
      list.scrollTop += rect.top - bounds.top - 70
  }
}

function setLink(key, id) {
  const link = byId(key)
  if (sheets[id - 1]) link.href = '#lesson-' + id
  else link.removeAttribute('href')
  link.setAttribute('aria-disabled', String(!link.hasAttribute('href')))
}

function updateNavigation() {
  const sequence = statusFilter === 'path' && path.includes(active) ? path : order
  setLink('next', sequence[sequence.indexOf(active) + 1])
  setLink('previous', sequence[sequence.indexOf(active) - 1])
}

function openLesson() {
  const match = location.hash.match(/^#lesson-(\d+)$/)
  const requested = match && Number(match[1])
  if (requested && sheets[requested - 1]) active = requested
  sheets.forEach((sheet, i) => {
    sheet.hidden = i + 1 !== active
    if (sheet.hidden) sheet.querySelector('video')?.pause()
    if (i + 1 === active) links[i].setAttribute('aria-current', 'page')
    else links[i].removeAttribute('aria-current')
  })
  updateNavigation()
  updateProgress()
  revealCurrent()
  sheets[active - 1].querySelector('h1').focus({ preventScroll: true })
  window.scrollTo(0, 0)
  remember()
}

function layout() {
  catalog.close()
  if (wide.matches) {
    catalog.show()
    revealCurrent()
  }
}

function searchTerms() {
  const query = norm(termsSearch.value)
  const matches = []
  for (const item of terms) {
    item.hidden =
      !norm(item.querySelector('summary').textContent).includes(query) &&
      !norm(item.querySelector('p').textContent).includes(query)
    item.open = false
    if (!item.hidden) matches.push(item)
  }
  byId('no-terms').hidden = matches.length > 0
  byId('terms').scrollTop = 0
  if (matches.length === 1) matches[0].open = true
}

function openTerms(i) {
  termsSearch.value = ''
  searchTerms()
  dictionary.showModal()
  if (i !== undefined) {
    const item = terms[i]
    item.open = true
    item.scrollIntoView({ block: 'start' })
    item.querySelector('summary').focus({ preventScroll: true })
  } else if (wide.matches) termsSearch.focus()
}

byId('open-catalog').onclick = () => {
  catalog.showModal()
  revealCurrent()
}
byId('open-terms').onclick = () => openTerms()
byId('print').onclick = () => window.print()
byId('lang').onclick = () => {
  language = language === 'en' ? 'zh-CN' : 'en'
  changeLanguage()
  remember()
}
byId('mark').onclick = () => {
  if (done.has(active)) done.delete(active)
  else done.add(active)
  updateProgress()
  remember()
}
for (const button of all('[data-filter]'))
  button.onclick = () => {
    statusFilter = button.dataset.filter
    updateNavigation()
    for (const option of all('[data-filter]'))
      option.setAttribute('aria-pressed', String(option === button))
    showMatches()
    byId('chapter-list').scrollTop = 0
  }
const locator = byId('location')
const spots = all('[data-spot]', locator)
const shortcuts = all('[data-find]', locator)
const showLocation = (key) => {
  byId('find-quick').hidden = true
  byId('find-keys').hidden = false
  const activeSpot = spots.find((button) => button.dataset.spot === key)
  const side = activeSpot.closest('[data-picture]').dataset.picture
  for (const picture of all('[data-picture]', locator))
    picture.hidden = picture.dataset.picture !== side
  for (const tab of all('[data-side]', locator))
    tab.setAttribute('aria-pressed', String(tab.dataset.side === side))
  for (const area of spots) area.setAttribute('aria-pressed', String(area === activeSpot))
  for (const button of shortcuts)
    button.setAttribute('aria-pressed', String(button.dataset.find === key))
  for (const entry of all('[data-about]', locator)) entry.hidden = entry.dataset.about !== key
}
for (const button of spots) button.onclick = () => showLocation(button.dataset.spot)
for (const button of shortcuts) button.onclick = () => showLocation(button.dataset.find)
const showIcon = (id) => {
  const key = locator.querySelector('[data-icon="' + id + '"]')
  const choice = locator.querySelector('[data-strip="' + id + '"] [aria-pressed=true]')
  for (const button of all('[data-icon]', locator))
    button.setAttribute('aria-pressed', String(button === key))
  for (const list of all('[data-strip]', locator)) list.hidden = list.dataset.strip !== id
  for (const tip of all('[data-tip]', locator)) tip.hidden = tip.dataset.tip !== id
  byId('icon-caption').textContent = choice.dataset[language === 'en' ? 'e' : 'z']
}
for (const button of all('[data-icon]', locator))
  button.onclick = () => showIcon(button.dataset.icon)
for (const button of all('[data-strip] button', locator))
  button.onclick = () => {
    const strip = button.closest('[data-strip]')
    const options = all('button', strip)
    for (const option of options) option.setAttribute('aria-pressed', String(option === button))
    const icons = all('[data-icon="' + strip.dataset.strip + '"] .map-value', locator)
    icons.forEach((icon, i) => (icon.hidden = options[i] !== button))
    showIcon(strip.dataset.strip)
  }
byId('map-return').onclick = () => showLocation('set')
for (const tab of all('[data-side]', locator))
  tab.onclick = () => {
    if (tab.dataset.side === 'quick') {
      byId('find-quick').hidden = false
      byId('find-keys').hidden = true
      for (const control of all('[data-side]', locator))
        control.setAttribute('aria-pressed', String(control === tab))
      showIcon('subject')
      return
    }
    const locations = all(
      '[data-spot]',
      locator.querySelector('[data-picture="' + tab.dataset.side + '"]'),
    ).map((el) => el.dataset.spot)
    const first = all('[data-find]:not([hidden])', locator).find((btn) =>
      locations.includes(btn.dataset.find),
    )
    showLocation(first ? first.dataset.find : tab.dataset.side === 'top' ? 'main' : 'set')
  }
for (const button of all('[data-locate]'))
  button.onclick = () => {
    const keys = button.dataset.locate.split(' ')
    for (const chip of shortcuts) {
      const i = keys.indexOf(chip.dataset.find)
      chip.hidden = i < 0
      chip.style.order = i
    }
    const example = sheets[active - 1].querySelector('img').src
    byId('location-photo').setAttribute('href', example)
    byId('example-camera-view').src = example
    showLocation(keys[0])
    locator.showModal()
    locator.querySelector('.location-body').scrollTop = 0
  }

for (const button of all('[data-close]')) button.onclick = () => button.closest('dialog').close()
// The compact layout turns every table row into a labelled record.
for (const table of all('.reference-text table')) {
  const headers = all('thead th', table).map((th) => th.textContent)
  for (const row of all('tbody tr', table))
    Array.from(row.cells).forEach((cell, i) => {
      cell.dataset.label = headers[i]
      const content = document.createElement('span')
      content.append(...cell.childNodes)
      cell.append(content)
    })
}
function filterManual() {
  const value = norm(refSearch.value)
  const matches = []
  for (const item of all('.reference-sections[lang="' + language + '"] details')) {
    item.hidden = !norm(item.textContent).includes(value)
    item.open = false
    if (!item.hidden) matches.push(item)
  }
  if (matches.length === 1) matches[0].open = true
  byId('no-ref').hidden = matches.length !== 0
  reference.querySelector('.reference-list').scrollTop = 0
}
refSearch.oninput = filterManual
for (const button of all('[data-reference]'))
  button.onclick = () => {
    refSearch.value = ''
    filterManual()
    reference.showModal()
  }
for (const button of all('[data-credits]')) button.onclick = () => credits.showModal()
for (const button of all('[data-word]'))
  button.onclick = () => openTerms(Number(button.dataset.word))
for (const modal of [catalog, dictionary]) {
  modal.addEventListener('click', (event) => {
    const anchor = event.target.closest('a')
    if (!anchor) return
    if (modal === dictionary || !wide.matches) modal.close()
    if (anchor.hash === location.hash) openLesson()
  })
}
search.oninput = () => {
  showMatches()
  byId('chapter-list').scrollTop = 0
}
search.onkeydown = (event) => {
  if (event.key === 'Enter') catalog.querySelector('a:not([hidden])')?.click()
}
termsSearch.oninput = searchTerms
window.addEventListener('hashchange', openLesson)
window.addEventListener('keydown', (event) => {
  if (
    locator.open ||
    reference.open ||
    dictionary.open ||
    credits.open ||
    (!wide.matches && catalog.open) ||
    event.target.matches('input') ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey
  )
    return
  if (event.key === 'ArrowRight') byId('next').click()
  if (event.key === 'ArrowLeft') byId('previous').click()
  if (event.key === '/') {
    event.preventDefault()
    if (!wide.matches) catalog.showModal()
    search.focus()
  }
})
wide.addEventListener('change', layout)
changeLanguage()
layout()
openLesson()

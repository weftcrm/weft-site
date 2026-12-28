const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const t = (en, it) => (document.documentElement.lang === 'it' ? it : en)
const sales = $('.switch')
const flow = $('.flow')
const guard = $('.guard')
const preview = $('.desk')
const undo = $('.undo')
const redo = $('.redo')
const log = $('#log ol')
const list = $('.tasks')
const taskTemplate = list.firstElementChild.cloneNode(true)
const form = $('.task-tools form')
const input = $('#new-task')
const theme = document.documentElement
const mode = $('.mode')
const colour = $('#colour')
let selected = 0
let view = 'activities'
let allowed = true
let denied = false
let state = {
  sales: false,
  tasks: all('[data-task]').map((button) => ({ label: button.textContent.trim(), done: false })),
  drafts: [],
}

function announce(text) {
  $('#confirmation').textContent = text
}
function label(key, text) {
  $('[data-key="' + key + '"] span').textContent = text
}
function item(text) {
  const row = document.createElement('li')
  row.textContent = text
  return row
}

// Each reversible CRM action captures its previous state, including any plugin
// changes made by the action. Presentation preferences stay outside the log.
const historyStack = []
const future = []
function showHistory() {
  const events = historyStack
    .slice()
    .reverse()
    .map(({ label, actor }) => {
      const row = item(label)
      if (actor) row.dataset.actor = actor
      return row
    })
  if (!events.length) {
    const row = item(t('No actions yet', 'Nessuna azione'))
    row.className = 'blank'
    events.push(row)
  }
  log.replaceChildren(...events)
  if (historyStack.length > 2) log.scrollTop = 0
  for (const button of [undo, $('[data-key="Z"]')]) {
    button.setAttribute('aria-disabled', !historyStack.length)
  }
  for (const button of [redo, $('[data-key="Y"]')]) {
    button.setAttribute('aria-disabled', !future.length)
  }
}
function record(change) {
  historyStack.push({ before: state, ...change })
  future.length = 0
  restore(change, change.after)
  announce(change.label)
}
function restore(change, snapshot) {
  const active = document.activeElement
  const inside = preview.contains(active)
  state = snapshot
  denied = false
  if (change.view) view = change.view
  if (view === 'activities' && active.hasAttribute('data-task'))
    selected = Number(active.dataset.task)
  else if (change.index !== undefined) selected = change.index
  render()
  // Undo can remove the focused task or switch views. Keep keyboard focus here.
  if (inside && (!active.isConnected || active.closest('[hidden]'))) {
    const target = view === 'activities' ? $('[data-selected]') : $('[data-view=quotes]')
    target.focus({ preventScroll: true })
  }
}
function undoLast() {
  const last = historyStack.pop()
  if (!last) return
  future.push(last)
  restore(last, last.before)
  announce(t('Undone · ', 'Annullato · ') + last.label)
}
function redoLast() {
  const next = future.at(-1)
  if (!next) return
  if (next.actor && !canQuote(next.actor)) return
  historyStack.push(future.pop())
  restore(next, next.after)
  announce(t('Redone · ', 'Ripetuto · ') + next.label)
}
undo.onclick = undoLast
redo.onclick = redoLast

function showView(next) {
  view = next === 'quotes' && state.sales ? 'quotes' : 'activities'
  $('#activities').hidden = view !== 'activities'
  $('#quotes').hidden = view !== 'quotes'
  $('.hint').hidden = view !== 'activities'
  for (const tab of all('[data-view]')) {
    tab.setAttribute('aria-pressed', tab.dataset.view === view)
  }
}
for (const button of all('[data-view]')) button.onclick = () => showView(button.dataset.view)

function choose(index) {
  selected = Math.min(index, state.tasks.length - 1)
  const task = state.tasks[selected]
  all('[data-task]').forEach((button, i) => button.toggleAttribute('data-selected', i === selected))
  label('T', (task.done ? t('Reopen', 'Riapri') : t('Complete', 'Completa')) + ' · ' + task.label)
}
function toggleTask(index) {
  const task = state.tasks[index]
  const verb = task.done ? t('Reopened', 'Riaperta') : t('Completed', 'Completata')
  const tasks = state.tasks.map((entry, i) => (i === index ? { ...task, done: !task.done } : entry))
  record({
    label: verb + ' · ' + task.label,
    after: { ...state, tasks },
    view: 'activities',
    index,
  })
}
function showTasks() {
  while (list.children.length > state.tasks.length) list.lastElementChild.remove()
  state.tasks.forEach(({ label, done }, i) => {
    if (!list.children[i]) list.append(taskTemplate.cloneNode(true))
    const button = list.children[i].firstElementChild
    button.dataset.task = i
    button.lastElementChild.textContent = label
    button.setAttribute('aria-pressed', done)
  })
  choose(selected)
  $('[data-run=T] span').textContent = state.tasks[0].done
    ? t('Reopen the call', 'Riapri la chiamata')
    : t('Check off a call', 'Spunta la chiamata')
}
list.addEventListener('focusin', (e) => {
  if (e.target.hasAttribute('data-task')) choose(Number(e.target.dataset.task))
})
list.onclick = (e) => {
  const button = e.target.closest('button')
  if (button) toggleTask(Number(button.dataset.task))
}
list.onkeydown = (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const tasks = all('[data-task]')
    tasks[(selected + (e.key === 'ArrowDown' ? 1 : -1) + tasks.length) % tasks.length].focus()
  }
}
function editTask(open) {
  showView('activities')
  form.hidden = !open
  $('.task-tools .add').hidden = open
  if (open) input.focus({ preventScroll: true })
  else {
    form.reset()
    input.setCustomValidity('')
  }
}
$('.task-tools .add').onclick = () => editTask(true)
$('.cancel').onclick = () => {
  editTask(false)
  $('.task-tools .add').focus()
}
input.oninvalid = input.oninput = () =>
  input.setCustomValidity(
    input.value.trim() ? '' : t('Enter an activity name.', 'Inserisci il nome dell’attività.'),
  )
form.onkeydown = (e) => {
  if (e.key === 'Escape') $('.cancel').click()
}
form.onsubmit = (e) => {
  e.preventDefault()
  const name = input.value.trim()
  if (!name) return
  editTask(false)
  const tasks = [...state.tasks, { label: name, done: false }]
  record({
    label: t('Added · ', 'Aggiunta · ') + name,
    after: { ...state, tasks },
    view: 'activities',
    index: tasks.length - 1,
  })
  list.lastElementChild.firstElementChild.focus()
}
preview.onkeydown = (e) => {
  if (e.target.closest('input') || e.altKey || e.repeat) return
  const key = e.key.toLowerCase()
  if (key !== 'z' && key !== 'y') return
  e.preventDefault()
  if (key === 'y' || e.shiftKey) redoLast()
  else undoLast()
}

function toggleSales() {
  record({
    label: state.sales
      ? t('Sales disabled', 'Sales disattivato')
      : t('Sales enabled', 'Sales attivato'),
    after: { ...state, sales: !state.sales },
  })
}
sales.onclick = toggleSales
for (const button of all('.enable'))
  button.onclick = () => {
    toggleSales()
    if (button.closest('.desk')) $('.ask').focus()
    else $('.route button').focus()
  }
function showSales() {
  const enabled = state.sales
  sales.setAttribute('aria-checked', enabled)
  $('.switch span').textContent = enabled ? t('On', 'Attivo') : t('Off', 'Disattivato')
  $('#sales-items').hidden = !enabled
  $('.inactive').hidden = enabled
  $('[data-view=quotes]').hidden = !enabled
  $('.ask').hidden = !enabled
  $('.off').hidden = enabled
  $('.example .enable').hidden = enabled
  label('S', enabled ? t('Disable Sales', 'Disattiva Sales') : t('Enable Sales', 'Attiva Sales'))
}

// The diagram is a local example. Neither path sends data to a service.
const draftName = (n) => t('Quote ', 'Preventivo ') + n
const author = (actor) =>
  actor === 'ai' ? t('Drafted by AI', 'Bozza dell’AI') : t('Drafted by you', 'Bozza creata da te')
function showDrafts() {
  const count = state.drafts.length
  $('[data-view=quotes] span').hidden = !count
  $('[data-view=quotes] span').textContent = count
  $('#quotes .empty').hidden = !!count
  const rows = $('#quotes ol')
  rows.hidden = !count
  rows.replaceChildren(
    ...state.drafts
      .map((actor, i) => {
        const row = item('')
        for (const text of [draftName(i + 1), author(actor)]) {
          const span = document.createElement('span')
          span.textContent = text
          row.append(span)
        }
        return row
      })
      .reverse(),
  )
  if (count) rows.scrollTop = 0
}
function showRoute(actor) {
  const count = state.drafts.length
  const disabled = !state.sales
  const blocked = disabled || !allowed
  if (actor) flow.dataset.route = actor
  else delete flow.dataset.route
  flow.toggleAttribute('data-blocked', blocked)
  $('.denied').hidden = !denied || disabled
  guard.setAttribute('aria-checked', allowed)
  $('.gate-label span').textContent = allowed ? t('Allowed', 'Consentito') : t('Denied', 'Negato')
  label(
    'P',
    allowed
      ? t('Deny quote creation', 'Nega la creazione di preventivi')
      : t('Allow quote creation', 'Consenti di creare preventivi'),
  )
  const reason = disabled
    ? t('Sales is off', 'Sales disattivato')
    : t('Permission denied', 'Permesso negato')
  const title = blocked ? reason : count ? draftName(count) : t('Quote', 'Preventivo')
  const message = blocked
    ? actor
      ? t('No quote created', 'Nessun preventivo creato')
      : t('Blocked for you and AI', 'Bloccato per te e per l’AI')
    : count
      ? author(state.drafts.at(-1))
      : t('Choose a route', 'Scegli un percorso')
  $('.result strong').textContent = title
  $('.result span').textContent = message
  $('.example-note').textContent = disabled
    ? t('Enable Sales to try the two routes.', 'Attiva Sales per provare i due percorsi.')
    : !allowed
      ? t('Neither route can create a quote.', 'Nessuno dei due percorsi può creare un preventivo.')
      : count
        ? t('Drafts in the demo · ', 'Bozze nella demo · ') + count
        : t('Try either action in the demo.', 'Prova le due azioni nella demo.')
  if (actor) {
    for (const animation of flow.getAnimations({ subtree: true })) {
      if (animation.animationName) animation.currentTime = 0
    }
  }
}
function togglePermission() {
  allowed = !allowed
  denied = false
  showRoute()
  announce(
    allowed
      ? t('Quote creation allowed', 'Creazione preventivi consentita')
      : t('Quote creation denied', 'Creazione preventivi negata'),
  )
}
guard.onclick = togglePermission
function canQuote(actor) {
  if (state.sales && allowed) return true
  denied = true
  showRoute(actor)
  announce($('.result strong').textContent + ' · ' + $('.result span').textContent)
  return false
}
function quote(actor) {
  if (!canQuote(actor)) return
  const drafts = [...state.drafts, actor]
  record({
    label: draftName(drafts.length) + ' · ' + author(actor),
    view: 'quotes',
    actor,
    after: { ...state, drafts },
  })
  showRoute(actor)
}
for (const button of all('[data-quote]')) button.onclick = () => quote(button.dataset.quote)
function render() {
  showSales()
  showView(view)
  showTasks()
  showDrafts()
  showRoute()
  showHistory()
}
// Seed a completed activity in the example, with the same undo path as a click.
toggleSales()
toggleTask(2)
choose(0)
$('#confirmation').textContent = ''

// Compare the two contrast ratios against the chosen sRGB background.
function foreground(hex) {
  const linear = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const v = parseInt(channel, 16) / 255
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
  return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05) ? '#000' : '#fff'
}
function updateTheme() {
  const color = colour.value
  theme.toggleAttribute('data-tinted', color !== colour.defaultValue)
  theme.style.setProperty('--action', color)
  theme.style.setProperty('--foreground', foreground(color))
  preview.style.setProperty('--font', $('#font').value)
  $('output[for=colour]').value = color.toUpperCase()
  for (const button of all('[data-colour]'))
    button.setAttribute('aria-pressed', button.dataset.colour === color)
  for (const [id, target] of [
    ['size', preview],
    ['radius', theme],
  ]) {
    const value = $('#' + id).value + 'px'
    target.style.setProperty('--' + id, value)
    $('output[for=' + id + ']').value = value
  }
  for (const button of [mode, $('.night')])
    button.setAttribute('aria-pressed', theme.classList.contains('dark'))
}
function toggleMode() {
  theme.classList.toggle('dark')
  updateTheme()
}
function cycleColour() {
  const colours = all('[data-colour]').map((button) => button.dataset.colour)
  colour.value = colours[(colours.indexOf(colour.value) + 1) % colours.length]
  updateTheme()
}
mode.onclick = $('.night').onclick = toggleMode
$('.controls').oninput = updateTheme
for (const button of all('[data-colour]'))
  button.onclick = () => {
    colour.value = button.dataset.colour
    updateTheme()
  }
$('.reset').onclick = () => {
  for (const field of all('.controls input')) field.value = field.defaultValue
  $('#font').selectedIndex = 0
  theme.classList.remove('dark')
  updateTheme()
}
updateTheme()

const dialog = $('dialog')
const search = dialog.querySelector('input')
const entries = all('dialog [data-key]')
if (!/Mac|iPhone|iPad/.test(navigator.platform)) {
  all('.shortcut kbd').forEach((el) => (el.textContent = 'Ctrl K'))
}
const available = () =>
  entries.filter((e) => !e.hidden && e.getAttribute('aria-disabled') !== 'true')
const normal = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
function filter() {
  const words = normal(search.value).split(/\s+/)
  for (const entry of entries) {
    const name = normal(entry.querySelector('span').textContent)
    entry.hidden = !words.every((word) => name.includes(word))
    entry.removeAttribute('data-current')
  }
  for (const section of all('.results .commands,.results nav'))
    section.hidden = [...section.children].every((entry) => entry.hidden)
  $('.results p').hidden = entries.some((e) => !e.hidden)
  if (document.activeElement === search) available()[0]?.setAttribute('data-current', '')
  $('.results').scrollTop = 0
}
search.oninput = filter
search.onfocus = filter
search.onblur = () => entries.forEach((entry) => entry.removeAttribute('data-current'))
function setSearch(active) {
  search.hidden = !active
  $('.search h2').hidden = active
  $('.find').hidden = active
  if (active) {
    search.focus()
    search.select()
  }
}
$('.find').onclick = () => setSearch(true)
function openPalette() {
  search.value = ''
  setSearch(false)
  filter()
  dialog.showModal()
  available()[0].focus()
}
for (const button of all('.shortcut')) button.onclick = openPalette
dialog.onclick = (e) => {
  if (e.target === dialog || e.target.closest('a,.close')) dialog.close()
}
function reveal(control, region = control) {
  control.focus({ preventScroll: true })
  const fits = region.clientHeight < innerHeight - $('header').offsetHeight - 38
  const destination = fits ? region : control
  destination.scrollIntoView({ block: 'center', behavior: 'instant' })
}

// Each shortcut runs the same handler as its corresponding on-page control.
const actions = {
  S: [toggleSales, () => sales, $('.loom')],
  P: [togglePermission, () => guard, flow],
  Q: [() => quote('you'), () => $('.route [data-quote=you]'), flow],
  A: [() => quote('ai'), () => $('.route [data-quote=ai]'), flow],
  T: [() => toggleTask(selected), () => $('[data-selected]'), preview],
  N: [() => editTask(true), () => input, preview],
  Z: [undoLast, () => undo, preview],
  Y: [redoLast, () => redo, preview],
  D: [toggleMode, () => mode, $('.studio')],
  C: [cycleColour, () => colour, $('.studio')],
}
for (const button of all('dialog button[data-key],[data-run]')) {
  const [run, target, region] = actions[button.dataset.key ?? button.dataset.run]
  button.onclick = () => {
    if (button.getAttribute('aria-disabled') === 'true') return
    if (dialog.open) dialog.close()
    if (button.dataset.run === 'T') choose(0)
    run()
    if (button.dataset.run === 'A') {
      const result = !state.sales ? $('.off .enable') : denied ? $('.denied a') : $('#quotes ol')
      reveal(result, preview)
    } else reveal(target(), region)
  }
}
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (!e.repeat) dialog.open ? dialog.close() : openPalette()
    return
  }
  if (!dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
  const choices = available()
  const editing = document.activeElement === search
  if (e.key === 'Escape') {
    e.preventDefault()
    dialog.close()
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const index = choices.indexOf(document.activeElement)
    const next = e.key === 'ArrowDown' ? index + 1 : index < 0 ? -1 : index - 1
    if (choices.length) choices.at(next % choices.length).focus()
  } else if (editing) {
    if (e.key === 'Enter' && !e.repeat) {
      e.preventDefault()
      choices[0]?.click()
    }
  } else if (e.key === '/') {
    e.preventDefault()
    setSearch(true)
  } else if (!e.repeat) {
    const picked = choices.find((item) => item.dataset.key === e.key.toUpperCase())
    if (picked) {
      e.preventDefault()
      picked.click()
    }
  }
})

// Some browsers stop scrolling when only a sliver of the control is visible.
// Check after native tab navigation so the sticky header never hides the focus ring.
document.addEventListener('focusin', ({ target }) => {
  if (target.tabIndex < 0 || !target.matches('main :focus-visible, footer :focus-visible')) return
  requestAnimationFrame(() => {
    if (document.activeElement !== target) return
    const box = target.getBoundingClientRect()
    if (box.top < $('header').offsetHeight + 6 || box.bottom > innerHeight - 6) {
      target.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  })
})

const nav = all('header nav a')
const sections = nav.map((a) => $(a.hash))
let currentSection
function markSection() {
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const index = bottom
    ? sections.length - 1
    : sections.findLastIndex((section) => section.getBoundingClientRect().top <= innerHeight * 0.35)
  if (index === currentSection) return
  currentSection = index
  nav.forEach((a, i) => {
    if (i === index) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', markSection, { passive: true })
window.addEventListener('resize', markSection)
theme.classList.add('js')
requestAnimationFrame(markSection)

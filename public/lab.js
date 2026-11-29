import { duration, gases, measure, version } from './physics.js?v=1.3.1'
import { initAqueous, renderAqueousArchive } from './aqueous.js?v=1.3.1'

const get = id => document.getElementById(id)
const form = get('settings')
const chart = get('chart')
const particles = get('particles')
const storageKey = 'matter-lab.runs.v1'
const defaultNote = 'Completed runs are saved in this browser.'
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let history = []
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]')
  if (Array.isArray(stored)) {
    history = stored.filter(run => run?.version === version && Object.hasOwn(gases, run.settings?.gas))
  }
} catch {
  get('save-status').textContent = 'The saved browser archive could not be loaded.'
}

function readSettings() {
  const data = new FormData(form)
  return {
    gas: data.get('gas'),
    initial: Number(data.get('initial')),
    target: Number(data.get('target')),
    volume: Number(data.get('volume')),
    amount: Number(data.get('amount')),
  }
}

let settings = readSettings()
let start = null
let elapsed = 0
let previousFrame = 0
let current = measure(settings, 0)
const dots = Array.from({ length: 66 }, () => {
  const angle = Math.random() * Math.PI * 2
  const speed = 0.4 + Math.random()
  return { x: Math.random(), y: Math.random(), vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed }
})

function canvasArea(canvas) {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const scale = devicePixelRatio || 1
  const pixelsWide = Math.round(width * scale)
  const pixelsHigh = Math.round(height * scale)
  if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
    canvas.width = pixelsWide
    canvas.height = pixelsHigh
  }
  const context = canvas.getContext('2d')
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.clearRect(0, 0, width, height)
  return { context, width, height }
}

function drawChart() {
  if (!chart.clientWidth) return
  const { context, width, height } = canvasArea(chart)
  const first = measure(settings, 0).pressure
  const last = measure(settings, duration).pressure
  const padding = Math.max(1, Math.abs(last - first) * 0.15)
  const min = Math.max(0, Math.min(first, last) - padding)
  const max = Math.max(first, last) + padding
  const bottom = height - 26
  const x = time => 61 + time / duration * (width - 80)
  const y = pressure => bottom - (pressure - min) / (max - min) * (bottom - 14)
  context.font = '12px system-ui'
  for (let index = 0; index <= 4; index++) {
    const pressure = min + (max - min) * index / 4
    const row = y(pressure)
    context.fillStyle = '#dce3d8'
    context.fillRect(x(0), row, x(duration) - x(0), 1)
    context.fillStyle = '#576a62'
    context.textAlign = 'right'
    context.fillText(pressure.toFixed(1), x(0) - 8, row + 4)
    context.textAlign = index === 4 ? 'right' : 'center'
    context.fillText(index * 5 + ' s', x(index * 5), height - 5)
  }
  const gradient = context.createLinearGradient(0, 14, 0, bottom)
  gradient.addColorStop(0, '#78b58875')
  gradient.addColorStop(1, '#78b58810')
  context.beginPath()
  context.moveTo(x(0), bottom)
  context.lineTo(x(0), y(first))
  context.lineTo(x(elapsed), y(current.pressure))
  context.lineTo(x(elapsed), bottom)
  context.closePath()
  context.fillStyle = gradient
  context.fill()
  context.beginPath()
  context.moveTo(x(0), y(first))
  context.lineTo(x(elapsed), y(current.pressure))
  context.strokeStyle = '#388060'
  context.lineWidth = 2
  context.stroke()
  context.beginPath()
  context.arc(x(elapsed), y(current.pressure), 4, 0, 2 * Math.PI)
  context.fillStyle = '#b64e2c'
  context.fill()
}

function render() {
  current = measure(settings, elapsed)
  get('pressure').textContent = current.pressure.toFixed(1)
  get('temperature').textContent = current.celsius.toFixed(1)
  get('density').textContent = current.density.toFixed(3)
  get('speed').textContent = current.speed.toFixed(0)
  get('elapsed').textContent = elapsed.toFixed(1).padStart(4, '0') + ' / ' + duration + ' s'
  get('status').textContent = start !== null ? 'Running' : elapsed === duration ? 'Complete' : 'Ready'
  get('export').disabled = elapsed !== duration
  get('run').disabled = start !== null
  get('parameters').disabled = start !== null
  drawChart()
}

function saveRun() {
  history.unshift({ version, settings: { ...settings }, date: new Date().toISOString() })
  try {
    localStorage.setItem(storageKey, JSON.stringify(history))
    get('save-status').textContent = 'Run saved to the experiment archive.'
  } catch {
    get('save-status').textContent = 'Browser storage failed. Download the CSV before reloading.'
  }
  showRecords()
}

function frame(now) {
  const delta = Math.min((now - previousFrame) / 1000, 0.05)
  previousFrame = now
  if (start !== null) {
    elapsed = Math.min(duration, (now - start) / 1000)
    if (elapsed === duration) {
      start = null
      saveRun()
    }
    render()
  }
  if (particles.clientWidth) {
    const { context, width, height } = canvasArea(particles)
    const pace = Math.min(current.speed / 1800, 1)
    const color = current.celsius >= 60 ? '#fac088' : '#b2ebc6'
    const count = Math.round(20 + settings.amount / 0.1 * 46)
    for (const dot of dots.slice(0, count)) {
      if (!motion.matches) {
        dot.x += dot.vx * pace * delta * height / width
        dot.y += dot.vy * pace * delta
        if (dot.x < 0 || dot.x > 1) dot.vx *= -1
        if (dot.y < 0 || dot.y > 1) dot.vy *= -1
        dot.x = Math.max(0, Math.min(1, dot.x))
        dot.y = Math.max(0, Math.min(1, dot.y))
      }
      context.beginPath()
      context.arc(17 + dot.x * (width - 34), 5 + dot.y * (height - 10), 2, 0, 2 * Math.PI)
      context.fillStyle = color
      context.shadowColor = color
      context.shadowBlur = 8
      context.fill()
    }
  }
  requestAnimationFrame(frame)
}

function switchView(view) {
  for (const [section, tab] of [['aqueous', 'aqueous-tab'], ['bench', 'bench-tab'], ['archive', 'history-tab']]) {
    get(section).hidden = section !== view
    if (section === view) get(tab).setAttribute('aria-current', 'page')
    else get(tab).removeAttribute('aria-current')
  }
  document.title = 'Matter Lab | ' + get(view).querySelector('h1').textContent
  if (view === 'bench') render()
  if (view === 'archive') showRecords()
}

function showRecords() {
  const aqueousCount = renderAqueousArchive()
  get('count').textContent = history.length + aqueousCount
  const records = get('records')
  records.replaceChildren()
  records.hidden = !history.length && (aqueousCount > 0 || get('aq-records').childElementCount > 0)
  if (!history.length && !records.hidden) {
    const message = document.createElement('p')
    message.className = 'empty'
    message.textContent = 'Complete an experiment to see it here.'
    records.append(message)
  }
  for (const run of history) {
    const row = document.createElement('div')
    row.className = 'record'
    const info = document.createElement('div')
    const title = document.createElement('strong')
    const metadata = document.createElement('p')
    title.textContent = gases[run.settings.gas].label + ' · ' + run.settings.initial + ' to ' + run.settings.target + ' °C'
    metadata.textContent = new Date(run.date).toLocaleString() + ' · ' + run.settings.volume + ' L · ' + run.settings.amount + ' mol'
    info.append(title, metadata)
    const open = document.createElement('button')
    open.className = 'secondary'
    open.textContent = 'Open run'
    open.disabled = start !== null
    open.addEventListener('click', () => {
      settings = { ...run.settings }
      for (const [key, value] of Object.entries(settings)) form.elements.namedItem(key).value = value
      elapsed = duration
      get('save-status').textContent = 'Viewing a completed run.'
      switchView('bench')
      get('bench-tab').focus()
    })
    row.append(info, open)
    records.append(row)
  }
}

form.addEventListener('submit', event => {
  event.preventDefault()
  if (start !== null) return
  settings = readSettings()
  elapsed = 0
  start = performance.now()
  get('save-status').textContent = 'Recording the temperature ramp.'
  showRecords()
  render()
})
form.addEventListener('input', () => {
  if (!form.checkValidity() || start !== null) return
  settings = readSettings()
  elapsed = 0
  get('save-status').textContent = defaultNote
  render()
})
get('reset').addEventListener('click', () => {
  start = null
  elapsed = 0
  form.reset()
  get('parameters').disabled = false
  settings = readSettings()
  get('save-status').textContent = defaultNote
  showRecords()
  render()
})
get('export').addEventListener('click', () => {
  const lines = ['time_s,temperature_c,pressure_kpa,density_kg_m3,rms_speed_m_s,gas,volume_l,amount_mol,model']
  for (let time = 0; time <= duration; time++) {
    const data = measure(settings, time)
    lines.push([time, data.celsius, data.pressure, data.density, data.speed, settings.gas, settings.volume, settings.amount, version].join(','))
  }
  const url = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'matter-lab-gas-chamber.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})
get('aqueous-tab').addEventListener('click', () => switchView('aqueous'))
get('bench-tab').addEventListener('click', () => switchView('bench'))
get('history-tab').addEventListener('click', () => switchView('archive'))
new ResizeObserver(drawChart).observe(chart)
initAqueous(showRecords)
showRecords()
render()
requestAnimationFrame(frame)
clearTimeout(window.matterLabBoot)

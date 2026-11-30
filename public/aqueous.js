import { describe, maxActions, stocks } from './stock.js?v=1.4.0'
import { doseCurve, isTitration } from './titration.js?v=1.4.0'
import { renderContents, solutionColor } from './contents.js?v=1.4.0'
import { meetsDilutionTarget, meetsEndpointTarget, meetsCrystalTarget } from './milestones.js?v=1.4.0'

const get = id => document.getElementById(id)
const prefix = 'matter-lab.aqueous.v1.'
const reproducibleKey = 'matter-lab.achievement.reproducible-result'
const periods = [
  'H . . . . . . . . . . . . . . . . He',
  'Li Be . . . . . . . . . . B C N O F Ne',
  'Na Mg . . . . . . . . . . Al Si P S Cl Ar',
  'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
  'Cs Ba * Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
  'Fr Ra ** Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
  '. . La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
  '. . Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr',
]
const names = { H: 'Hydrogen', C: 'Carbon', O: 'Oxygen', Na: 'Sodium', Mg: 'Magnesium',
  S: 'Sulfur', Cl: 'Chlorine', K: 'Potassium', Ca: 'Calcium' }
const catalog = new Map(Object.entries(stocks))
catalog.set('water', { name: 'Pure water', formula: 'H2O', elements: ['H', 'O'] })
catalog.set('hcl', { name: 'Hydrochloric acid (titration sample)', formula: 'HCl', elements: ['H', 'Cl'] })
catalog.set('naoh', { name: 'Sodium hydroxide (titrant)', formula: 'NaOH', elements: ['Na', 'O', 'H'] })
let current = null
let busy = false
let saved = false

function node(tag, text, className) {
  const element = document.createElement(tag)
  if (text !== undefined) element.textContent = text
  if (className) element.className = className
  return element
}

function stockMode() {
  const id = get('reagent').value
  if (id === 'water') return 'water'
  if (id === 'hcl' || id === 'naoh') return 'protocol'
  return 'salt'
}

function configureDose() {
  const mode = stockMode()
  const dose = get('dose')
  get('amount-field').hidden = dose.disabled = mode === 'protocol'
  get('amount-unit').textContent = mode === 'water' ? 'Water at 25 °C (g)' : 'Amount (mmol)'
  dose.min = mode === 'water' ? 1 : 0.01
  dose.max = mode === 'water' ? 1000 : 10
  if (dose.dataset.mode !== mode) dose.value = mode === 'water' ? 250 : 1
  dose.dataset.mode = mode
  get('dispense-stock').textContent = mode === 'protocol' ? 'Start acid–base titration' : mode === 'water' ? 'Dispense water' : 'Add to beaker'
  setControls()
}

function selectElement(symbol, number) {
  for (const button of get('elements').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.symbol === symbol))
  }
  get('all-stock').setAttribute('aria-pressed', String(!symbol))
  get('element-tile').hidden = !symbol
  get('element-tile').textContent = symbol || ''
  get('element-name').textContent = symbol ? (names[symbol] || symbol) + ' · Atomic number ' + number : 'All stockroom supplies'
  const options = [...catalog].filter(([, stock]) => !symbol || stock.elements.includes(symbol))
  get('stock-count').textContent = options.length ? options.length + (options.length === 1 ? ' supply' : ' supplies') :
    'No bench supply contains this element.'
  get('dose-controls').hidden = options.length === 0
  get('reagent').replaceChildren(...options.map(([id, stock]) => new Option(stock.name + ' · ' + stock.formula, id)))
  configureDose()
}

function renderTable() {
  // Detached f-block rows keep the standard 18-column table compact.
  const firstNumbers = [1, 3, 11, 19, 37, 55, 87, 57, 89]
  periods.forEach((period, row) => {
    let number = firstNumbers[row]
    period.split(' ').forEach((symbol, column) => {
      if (symbol === '.') return
      const range = symbol.startsWith('*')
      const available = Object.hasOwn(names, symbol)
      const cell = node(range ? 'span' : 'button', undefined, 'element')
      cell.style.gridArea = (row + 1) + ' / ' + (column + 1)
      if (range) {
        cell.textContent = row === 5 ? '57–71' : '89–103'
        cell.classList.add('range')
        number += 15
      } else {
        const atomicNumber = number++
        cell.append(node('small', atomicNumber), node('b', symbol))
        cell.classList.toggle('in-stock', available)
        cell.dataset.symbol = symbol
        cell.setAttribute('aria-label', available ? names[symbol] + ' reagents' : symbol + ' · atomic number ' + atomicNumber)
        cell.addEventListener('click', () => selectElement(symbol, atomicNumber))
      }
      get('elements').append(cell)
    })
  })
  selectElement(null)
}

async function solve(actions) {
  const response = await fetch('/api/aqueous', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ actions }),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Calculation failed.')
  return result
}

function setControls() {
  get('crystal-prediction').disabled = busy || !current || current.actions.length > 0
  const full = current?.actions.length >= maxActions
  const titrating = isTitration(current)
  for (const id of ['dose-controls', 'heat-controls', 'water-controls']) {
    get(id).disabled = busy || !current || full || titrating
  }
  get('start-titration').disabled = busy || !current || (current.actions.length > 0 && !saved)
  get('start-titration').title = current?.actions.length && !saved ? 'Save this run or choose New run to start a titration.' : ''
  get('dispense-stock').disabled = stockMode() === 'protocol' && get('start-titration').disabled
  get('dispense-stock').title = stockMode() === 'protocol' ? get('start-titration').title : ''
  get('titration-controls').disabled = busy || !titrating || full
  get('aq-reset').disabled = busy
  get('aq-save').disabled = busy || !current?.actions.length || saved
}

function journalRows(run) {
  let dispensed = 0
  return run.readings.map((reading, step) => {
    const row = node('tr')
    const action = run.actions[step - 1]
    let label = isTitration(run) ? 'Start with 25 g pure water' : 'Start with 1 kg pure water'
    if (action) label = describe(action)
    if (action?.type === 'titrate') {
      dispensed += Math.round(action.ml * 100)
      label += ' · ' + (dispensed / 100).toFixed(2) + ' mL total'
    }
    for (const value of [step, label, reading.pH.toFixed(4), Number(reading.temp.toFixed(2)), reading.mu.toPrecision(5)]) {
      row.append(node('td', value))
    }
    return row
  })
}

function dissolvedTotals(reading) {
  const elements = ['Na', 'Cl', 'Ca', 'K', 'Mg', 'C(4)', 'S(6)'].filter(key => reading[key] > 0)
  if (!elements.length) return ''
  const totals = elements.map(key => key + ' ' + (1000 * reading[key]).toPrecision(4))
  return 'Dissolved totals (mmol/kg water) · ' + totals.join(' · ')
}

async function update(actions) {
  if (busy) return
  busy = true
  setControls()
  get('aq-status').textContent = 'Calculating equilibrium…'
  try {
    const next = await solve(actions)
    const reading = next.readings.at(-1)
    const titrating = isTitration(next)
    for (const id of ['stockroom', 'heat-form', 'water-form', 'start-titration']) get(id).hidden = titrating
    get('titration-panel').hidden = !titrating
    get('aq-intro').textContent = titrating ? 'Measure how pH changes with each burette addition.' :
      'Select an element, dispense a reagent, and measure the solution at equilibrium.'
    get('live-curve').replaceChildren(...(titrating ? [doseCurve(next)] : []))
    get('aq-log').replaceChildren(...journalRows(next))
    get('aq-ph').textContent = reading.pH.toFixed(3)
    get('aq-temp').textContent = Number(reading.temp.toFixed(2))
    get('aq-totals').textContent = dissolvedTotals(reading)
    renderContents(get('beaker-contents'), next)
    const color = solutionColor(next)
    get('solution-color').textContent = 'Solution · ' + color
    get('sample-glass').setAttribute('aria-label', color + ' aqueous solution in a glass beaker')
    get('solid-precipitate').hidden = !Object.values(next.contents?.solidsMol || {}).some(amount => amount > 0)
    get('aq-mu').textContent = reading.mu.toPrecision(3)
    get('heat').value = Number(reading.temp.toFixed(2))
    current = next
    if (!actions.length || titrating) get('crystal-prediction').value = ''
    saved = false
    get('aq-status').textContent = actions.length === maxActions ? 'Step limit reached. Save this run.' :
      actions.length ? 'Equilibrium calculated for step ' + actions.length + '.' : 'Ready · 1 kg of pure water'
  } catch (error) {
    get('aq-status').textContent = error.message + (current ? ' Previous readings retained.' : ' Choose New run to retry.')
    if (!current) {
      get('beaker-contents').replaceChildren(node('h4', 'Contents unavailable'),
        node('p', 'The initial equilibrium calculation did not complete. Choose New run to retry when the server is available.', 'note'))
      get('solution-color').textContent = 'Solution · unavailable'
      get('sample-glass').setAttribute('aria-label', 'Bench beaker with unavailable solution state')
    }
  } finally {
    busy = false
    setControls()
  }
}

function sameValues(a, b) {
  if (a === b) return true
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false
  return Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(key => Object.hasOwn(b, key) && sameValues(a[key], b[key]))
}

function archiveCard(run, onVerified) {
  const rows = journalRows(run)
  const box = node('section', undefined, 'panel archive-run')
  const header = node('div', undefined, 'record')
  const info = node('div')
  info.append(node('strong', (isTitration(run) ? 'HCl–NaOH titration' : 'Aqueous bench') + ' · ' + run.actions.length + ' steps'),
    node('p', new Date(run.date).toLocaleString() + ' · Final pH ' + run.readings.at(-1).pH.toFixed(3)))
  const verify = node('button', 'Replay and verify', 'secondary')
  const message = node('p', undefined, 'verify-result')
  const inventory = node('div')
  if (run.contents) renderContents(inventory, run)
  else inventory.textContent = 'Replay this run to calculate the final beaker contents.'
  message.setAttribute('role', 'status')
  verify.onclick = async () => {
    verify.disabled = true
    message.textContent = 'Recalculating the saved actions…'
    try {
      const fresh = await solve(run.actions)
      if (!sameValues(run.provenance, fresh.provenance) || run.inputSha256 !== fresh.inputSha256) {
        message.textContent = 'Verification failed. The model, database, engine, or generated input has changed.'
      } else if (!sameValues(run.readings, fresh.readings)) {
        message.textContent = 'Verification failed. The recalculated readings differ from the saved run.'
      } else if (run.reportedInputSha256 && (run.reportedInputSha256 !== fresh.reportedInputSha256 || !sameValues(run.contents, fresh.contents))) {
        message.textContent = 'Verification failed. The beaker contents or reporting input differs from the saved run.'
      } else {
        renderContents(inventory, fresh)
        message.textContent = 'Verified · All ' + fresh.readings.length + ' snapshots match exactly, including the starting water.'
        onVerified()
      }
    } catch (error) {
      message.textContent = 'Replay failed. ' + error.message
    } finally {
      verify.disabled = false
    }
  }
  header.append(info, verify)
  const details = node('details', undefined, 'archive-details')
  const table = node('table')
  table.append(get('aq-log').parentElement.tHead.cloneNode(true))
  table.createTBody().append(...rows)
  details.append(node('summary', 'Saved readings'), table,
    node('p', dissolvedTotals(run.readings.at(-1))),
    node('p', run.provenance.engine + ' · ' + run.provenance.database))
  if (isTitration(run)) details.append(doseCurve(run))
  if (run.crystalPrediction) details.append(node('p', 'Predicted solid · ' + run.crystalPrediction))
  details.append(node('h3', 'Final beaker contents'), inventory)
  box.append(header, message, details)
  return box
}

export function renderAqueousArchive() {
  const list = get('aq-records')
  list.replaceChildren()
  let count = 0
  try {
    const entries = []
    const comparison = node('section', undefined, 'panel')
    function showComparison() {
      if (comparison.childElementCount) return
      comparison.append(node('h2', 'Reproducible Result'), node('p', 'A saved aqueous run passed replay verification.'))
      if (entries.length < 2) {
        comparison.append(node('p', 'Save a second aqueous run to compare final readings.'))
        return
      }
      const selectors = ['First run', 'Second run'].map((label, index) => {
        const field = node('label', label)
        const select = node('select')
        for (const { run } of entries) {
          select.append(node('option', new Date(run.date).toLocaleString() + ' · ' +
            (isTitration(run) ? 'Titration' : 'Aqueous bench') + ' · ' + run.actions.length + ' steps'))
        }
        select.selectedIndex = index
        field.append(select)
        comparison.append(field)
        return select
      })
      const table = node('table')
      function compare() {
        const readings = selectors.map(select => entries[select.selectedIndex].run.readings.at(-1))
        table.replaceChildren()
        const header = table.createTHead().insertRow()
        for (const title of ['Final reading', 'First run', 'Second run']) header.append(node('th', title))
        const body = table.createTBody()
        for (const [label, key, format] of [['pH', 'pH', v => v.toFixed(4)], ['Temperature (°C)', 'temp', v => v.toFixed(2)],
          ['Ionic strength (mol/kg water)', 'mu', v => v.toPrecision(5)]]) {
          body.insertRow().append(node('th', label), ...readings.map(r => node('td', format(r[key]))))
        }
      }
      selectors.forEach(select => { select.onchange = compare })
      compare()
      comparison.append(table)
    }
    function unlockComparison() {
      showComparison()
      comparison.hidden = false
      try {
        localStorage.setItem(reproducibleKey, '1')
      } catch {
        comparison.append(node('p', 'Browser storage could not save this achievement.'))
      }
    }
    let damaged = false
    for (const key of Object.keys(localStorage).filter(key => key.startsWith(prefix))) {
      try {
        const run = JSON.parse(localStorage.getItem(key))
        entries.push({ run, card: archiveCard(run, unlockComparison) })
      } catch {
        damaged = true
      }
    }
    entries.sort((a, b) => b.run.date.localeCompare(a.run.date))
    const firstMix = entries.some(({ run }) => meetsDilutionTarget(run))
    const endpoint = firstMix && entries.some(({ run }) => meetsEndpointTarget(run))
    const crystal = endpoint && entries.find(({ run }) => meetsCrystalTarget(run))
    get('crystal-challenge').hidden = !endpoint
    get('calcite-card').hidden = !crystal
    if (crystal) get('calcite-yield').textContent = 'Modeled yield · ' +
      (crystal.run.contents.solidsMol.Calcite * 1e6).toFixed(5) + ' µmol in the saved reference batch.'
    get('milestone-progress').textContent = crystal ? 'Crystal Finder earned. Open the calcite product card to inspect your result.' :
      endpoint ? 'Endpoint Found earned. The Crystal Finder challenge is open.' :
      firstMix ? 'First Mix earned. For Endpoint Found, sample pH 6.98918 ± 0.02 during the HCl–NaOH titration and save the curve.' :
      'First Mix: add sodium chloride to pure water, dilute with water, then save. Both dissolved totals must match the calculated molality within 1 × 10⁻¹⁰ mol/kg water.'
    if (entries.length) {
      if (localStorage.getItem(reproducibleKey) === '1') showComparison()
      list.append(comparison)
      comparison.hidden = !comparison.childElementCount
    }
    list.append(...entries.map(item => item.card))
    count = entries.length
    if (damaged) list.append(node('p', 'Some stored aqueous runs could not be read.'))
  } catch {
    list.append(node('p', 'Browser storage is unavailable.'))
  }
  return count
}

export function initAqueous(refreshArchive) {
  renderTable()
  get('all-stock').onclick = () => selectElement(null)
  get('reagent').onchange = configureDose
  get('backdrop').onchange = () => { get('beaker-stage').dataset.backdrop = get('backdrop').value }
  get('start-titration').onclick = () => update([{ type: 'prepare-acid' }])
  get('titration-form').onsubmit = event => {
    event.preventDefault()
    update([...current.actions, { type: 'titrate', ml: get('titrant-ml').valueAsNumber }])
  }
  get('dose-form').onsubmit = event => {
    event.preventDefault()
    const mode = stockMode()
    if (mode === 'protocol') return update([{ type: 'prepare-acid' }])
    const amount = get('dose').valueAsNumber
    const action = mode === 'water' ? { type: 'dilute', grams: amount } : { type: 'add', stock: get('reagent').value, mmol: amount }
    update([...current.actions, action])
  }
  get('heat-form').onsubmit = event => {
    event.preventDefault()
    update([...current.actions, { type: 'temperature', celsius: get('heat').valueAsNumber }])
  }
  get('water-form').onsubmit = event => {
    event.preventDefault()
    update([...current.actions, { type: 'dilute', grams: get('water').valueAsNumber }])
  }
  get('aq-reset').onclick = () => update([])
  get('aq-save').onclick = () => {
    if (!current?.actions.length || saved || busy) return
    const run = { ...current, date: new Date().toISOString() }
    const prediction = get('crystal-prediction').value
    if (prediction && !get('crystal-challenge').hidden) run.crystalPrediction = prediction
    try {
      const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
      localStorage.setItem(prefix + id, JSON.stringify(run))
      saved = true
      get('aq-status').textContent = 'Run saved. Open the archive to replay it.'
      if (run.crystalPrediction) get('aq-status').textContent = meetsCrystalTarget(run) ?
        'Run saved. Your prediction and the calcite amount match the reference.' :
        'Run saved. Crystal Finder requires the two reference doses, the correct mineral, and its reference yield. Start a new run to try again.'
      setControls()
      refreshArchive()
    } catch {
      get('aq-status').textContent = 'Browser storage failed. This run is still on the bench.'
    }
  }
  update([])
}

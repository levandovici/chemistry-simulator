import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import PhreeqC from 'phreeqc_yldev'
import { maxActions, stocks, titration } from './public/stock.js'

const asset = path => readFile(new URL(import.meta.resolve('phreeqc_yldev/dist/' + path)))
const digest = data => createHash('sha256').update(data).digest('hex')
// SYS returns all species active in this calculation, including trace species.
// "elements" also returns redox subtotals, which are excluded from atom totals below.
const contentsReport = `USER_PUNCH 1
-headings species_list element_list water_mol water_kg solid_list
-start
10 total = SYS("aq", n, names$, kinds$, amounts)
20 list$ = ""
30 FOR i = 1 TO n
40 IF amounts(i) > 0 THEN list$ = list$ + names$(i) + "=" + STR_E$(amounts(i),20,12) + "|"
50 NEXT i
60 species$ = list$
70 total = SYS("elements", n, names$, kinds$, amounts)
80 list$ = ""
90 FOR i = 1 TO n
100 IF amounts(i) > 0 THEN list$ = list$ + names$(i) + "=" + STR_E$(amounts(i),20,12) + "|"
110 NEXT i
120 elements$ = list$
130 list$ = ""
140 total = SYS("equi", n, names$, kinds$, amounts)
150 FOR i = 1 TO n
160 IF amounts(i) > 0 THEN list$ = list$ + names$(i) + "=" + STR_E$(amounts(i),20,12) + "|"
170 NEXT i
180 PUNCH species$, elements$, TOTMOLE("water"), TOT("water"), list$
-end`

function parseAmounts(list) {
  const result = {}
  for (const entry of list.split('|').filter(Boolean)) {
    const [name, amount] = entry.split('=')
    const moles = Number(amount)
    if (!name || !Number.isFinite(moles) || moles <= 0) throw new Error('Invalid PHREEQC inventory')
    result[name] = moles
  }
  return result
}

let model
async function loadModel() {
  const [database, binary] = await Promise.all([asset('database/phreeqc.dat'), asset('phreeqc.wasm')])
  return {
    database: database.toString('utf8'),
    provenance: {
      model: 'matter-lab-aqueous-1',
      engine: 'IPhreeqc / phreeqc_yldev 0.1.0',
      engineSha256: digest(binary),
      database: 'phreeqc.dat',
      databaseSha256: digest(database),
    },
  }
}

export class InvalidExperiment extends Error {}

function inRange(value, min, max) {
  return Number.isFinite(value) && value >= min && value <= max
}

function validate(actions) {
  if (!Array.isArray(actions) || actions.length > maxActions) {
    throw new InvalidExperiment('Use an action list with at most ' + maxActions + ' steps.')
  }
  const titrating = actions[0]?.type === 'prepare-acid'
  return actions.map((action, index) => {
    if (titrating) {
      if (index === 0) return { type: 'prepare-acid' }
      if (action?.type === 'titrate' && inRange(action.ml, 0.01, 25) && Number(action.ml.toFixed(2)) === action.ml) {
        return { type: 'titrate', ml: action.ml }
      }
      throw new InvalidExperiment('Choose a NaOH dose from 0.01 to 25 mL in 0.01 mL increments.')
    }
    if (action?.type === 'titrate' || action?.type === 'prepare-acid') {
      throw new InvalidExperiment('Start the titration with a fresh acid sample.')
    }
    if (action?.type === 'add' && typeof action.stock === 'string' && Object.hasOwn(stocks, action.stock)
        && inRange(action.mmol, 0.01, 10)) {
      return { type: 'add', stock: action.stock, mmol: action.mmol }
    }
    if (action?.type === 'temperature' && inRange(action.celsius, 5, 60)) {
      return { type: 'temperature', celsius: action.celsius }
    }
    if (action?.type === 'dilute' && inRange(action.grams, 1, 1000)) {
      return { type: 'dilute', grams: action.grams }
    }
    throw new InvalidExperiment('Choose a stocked reagent (0.01–10 mmol), water (1–1000 g), or temperature (5–60 °C).')
  })
}

export async function calculate(requestedActions) {
  const actions = validate(requestedActions)
  const titrating = actions[0]?.type === 'prepare-acid'
  const balanceOutput = titrating ? '\n  -water true\n  -charge_balance true' : ''
  const blocks = [`SELECTED_OUTPUT
  -reset false
  -high_precision true
  -pH true
  -temperature true
  -ionic_strength true
  -totals Na Cl Ca K Mg C(4) S(6)${balanceOutput}
SOLUTION 1
  -water ${titrating ? titration.sampleMl / 1000 : 1}
  temp 25
  pH 7 charge
END`]
  const usesDilution = actions.some(action => action.type === 'dilute')
  if (usesDilution || titrating) blocks.push('COPY solution 1 2\nEND')
  const precipitating = !titrating
  if (precipitating) blocks.push('EQUILIBRIUM_PHASES 1\n  Calcite 0 0\n  Gypsum 0 0\nEND')
  const usePhases = precipitating ? 'USE equilibrium_phases 1\n' : ''
  const savePhases = precipitating ? 'SAVE equilibrium_phases 1\n' : ''
  for (const [i, action] of actions.entries()) {
    if (action.type === 'prepare-acid') {
      blocks.push(`USE solution 1\nREACTION 1\n  HCl 1\n  ${titration.sampleMl * titration.mmolPerMl} millimoles\nSAVE solution 1\nEND`)
      continue
    }
    if (action.type === 'titrate') {
      // Mix in the carrier water and add its NaOH in one equilibrium calculation.
      blocks.push(`MIX ${i + 1}\n  1 1\n  2 ${action.ml / titration.sampleMl}\nREACTION ${i + 1}\n  NaOH 1\n  ${action.ml * titration.mmolPerMl} millimoles\nSAVE solution 1\nEND`)
      continue
    }
    if (action.type === 'dilute') {
      // Solution 2 is the original 1 kg water sample at 25 °C.
      blocks.push(`MIX ${i + 1}\n  1 1\n  2 ${action.grams / 1000}\n${usePhases}SAVE solution 1\n${savePhases}END`)
      continue
    }
    const change = action.type === 'add'
      ? `REACTION ${i + 1}\n  ${stocks[action.stock].formula} 1\n  ${action.mmol} millimoles`
      : `REACTION_TEMPERATURE ${i + 1}\n  ${action.celsius}`
    blocks.push(`USE solution 1\n${usePhases}${change}\nSAVE solution 1\n${savePhases}END`)
  }
  const input = blocks.join('\n') + '\n'
  const reportedInput = contentsReport + '\n' + input
  model ??= loadModel().catch(error => {
    model = undefined
    throw error
  })
  const { database, provenance } = await model
  const solver = await PhreeqC.create(database)
  try {
    const output = solver.run(reportedInput)
    const readings = output.map(({ species_list, element_list, water_mol, water_kg, solid_list, ...reading }) => reading)
    const columns = ['pH', 'temp', 'mu', 'Na', 'Cl', 'Ca', 'K', 'Mg', 'C(4)', 'S(6)']
    if (titrating) columns.push('mass_H2O', 'charge')
    if (readings.length !== actions.length + 1 ||
        readings.some(row => columns.some(key => !Number.isFinite(row[key])))) {
      throw new Error('Incomplete PHREEQC selected output')
    }
    const last = output.at(-1)
    if (!(last.water_mol > 0 && last.water_kg > 0)) throw new Error('Missing solvent inventory')
    const speciesMol = parseAmounts(last.species_list)
    speciesMol.H2O = last.water_mol
    const elementsMol = Object.fromEntries(Object.entries(parseAmounts(last.element_list))
      .filter(([name]) => /^[A-Z][a-z]?$/.test(name)))
    return {
      actions,
      provenance: { ...provenance, model: titrating ? 'matter-lab-titration-1' : 'matter-lab-aqueous-3' },
      inputSha256: digest(input),
      reportedInputSha256: digest(reportedInput),
      contents: { speciesMol, elementsMol, waterKg: last.water_kg, solidsMol: parseAmounts(last.solid_list || '') },
      readings,
    }
  } finally {
    solver.destroy()
  }
}

import { stocks, titration } from './stock.js?v=1.4.0'

const colorlessStocks = new Set(['nacl', 'nahco3', 'cacl2', 'kcl', 'mgso4'])
const minerals = {
  Calcite: { label: 'Calcium carbonate · calcite (CaCO₃)', gramsPerMol: 100.086 },
  Gypsum: { label: 'Calcium sulfate dihydrate · gypsum (CaSO₄·2H₂O)', gramsPerMol: 172.17 },
}

export function solutionColor(run) {
  const known = run.actions.every(action => action.type === 'add' ? colorlessStocks.has(action.stock) :
    ['temperature', 'dilute', 'prepare-acid', 'titrate'].includes(action.type))
  const liquid = known ? 'Colorless' : 'Color uncharacterized'
  const precipitating = Object.values(run.contents?.solidsMol || {}).some(amount => amount > 0)
  return precipitating ? liquid + ' with white precipitate' : liquid
}

function suppliedMaterials(actions) {
  let water = actions[0]?.type === 'prepare-acid' ? titration.sampleMl : 1000
  const amounts = new Map()
  for (const action of actions) {
    if (action.type === 'dilute') water += action.grams
    if (action.type === 'add') {
      const stock = stocks[action.stock]
      const label = stock.name + ' (' + stock.formula + ')'
      amounts.set(label, (amounts.get(label) || 0) + action.mmol)
    }
    if (action.type === 'prepare-acid') amounts.set('Hydrochloric acid (HCl)', titration.sampleMl * titration.mmolPerMl)
    if (action.type === 'titrate') {
      water += action.ml
      const label = 'Sodium hydroxide (NaOH)'
      amounts.set(label, (amounts.get(label) || 0) + action.ml * titration.mmolPerMl)
    }
  }
  return [['Water (H₂O)', Number(water.toPrecision(8)) + ' g'],
    ...[...amounts].map(([name, mmol]) => [name, Number(mmol.toPrecision(8)) + ' mmol'])]
}

function el(tag, text) {
  const item = document.createElement(tag)
  if (text !== undefined) item.textContent = text
  return item
}

function quantityList(rows) {
  const list = el('dl')
  list.className = 'quantity-list'
  for (const [label, value] of rows) list.append(el('dt', label), el('dd', value))
  return list
}

function mol(value) {
  return (value >= 0.001 ? Number(value.toPrecision(5)) : value.toExponential(3)) + ' mol'
}

export function renderContents(container, run) {
  const { elementsMol, speciesMol, waterKg, solidsMol = {} } = run.contents
  const open = container.querySelector('details')?.open || false
  const inputs = el('div')
  inputs.append(el('h4', 'Materials added'), quantityList(suppliedMaterials(run.actions)))
  const elements = el('div')
  elements.append(el('h4', 'Dissolved element totals'), quantityList(Object.entries(elementsMol)
    .sort(([a], [b]) => a.localeCompare(b)).map(([name, amount]) => [name, mol(amount)])))
  const solids = Object.entries(solidsMol).filter(([, amount]) => amount > 0).sort((a, b) => b[1] - a[1])
  const solidPanel = el('div')
  solidPanel.append(el('h4', 'Precipitated solids'))
  if (solids.length) {
    solidPanel.append(quantityList(solids.map(([name, amount]) => {
      const mineral = minerals[name]
      if (!mineral) return [name + ' (solid)', mol(amount)]
      const milligrams = amount * mineral.gramsPerMol * 1000
      return [mineral.label, mol(amount) + ' · ' + Number(milligrams.toPrecision(5)) + ' mg']
    })))
  } else {
    const none = el('p', 'None at equilibrium')
    none.className = 'note'
    solidPanel.append(none)
  }
  const groups = el('div')
  groups.className = 'inventory-groups'
  groups.append(inputs, elements, solidPanel)

  const species = Object.entries(speciesMol).sort((a, b) => b[1] - a[1])
  const visibleSpecies = species.filter(([formula, amount]) => formula === 'H2O' || amount >= 1e-6)
  const traceSpecies = species.filter(([formula, amount]) => formula !== 'H2O' && amount < 1e-6)
  const speciesSection = el('div')
  speciesSection.className = 'species-inventory'
  speciesSection.append(el('h4', 'Dissolved species at equilibrium'),
    el('p', 'PHREEQC redistributes the added material among these aqueous species after every step. Solvent water at equilibrium is ' +
      Number((waterKg * 1000).toPrecision(7)) + ' g; solute species below 1.000e-6 mol are grouped as trace species.'),
    quantityList(visibleSpecies.map(([formula, amount]) => [formula === 'H2O' ? 'Water (solvent)' : formula, mol(amount)])))
  if (traceSpecies.length) {
    const details = el('details')
    details.open = open
    details.append(el('summary', 'Trace species (' + traceSpecies.length + ')'),
      quantityList(traceSpecies.map(([formula, amount]) => [formula, mol(amount)])))
    speciesSection.append(details)
  }
  const appearance = el('p', 'Expected liquid color · ' + solutionColor(run))
  appearance.className = 'note'
  container.replaceChildren(groups, speciesSection, appearance)
}

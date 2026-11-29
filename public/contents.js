import { stocks, titration } from './stock.js?v=1.3.1'

const colorlessStocks = new Set(['nacl', 'nahco3', 'cacl2', 'kcl', 'mgso4'])
export function solutionColor(run) {
  const known = run.actions.every(action => action.type === 'add' ? colorlessStocks.has(action.stock) :
    ['temperature', 'dilute', 'prepare-acid', 'titrate'].includes(action.type))
  return known ? 'Colorless' : 'Color uncharacterized'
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
  const { elementsMol, speciesMol, waterKg } = run.contents
  const open = container.querySelector('details')?.open || false
  const inputs = el('div')
  inputs.append(el('h4', 'Materials added'), quantityList(suppliedMaterials(run.actions)))
  const elements = el('div')
  elements.append(el('h4', 'Elements in solution'), quantityList(Object.entries(elementsMol)
    .sort(([a], [b]) => a.localeCompare(b)).map(([name, amount]) => [name, mol(amount)])))
  const groups = el('div')
  groups.className = 'inventory-groups'
  groups.append(inputs, elements)
  const species = Object.entries(speciesMol).sort((a, b) => b[1] - a[1])
  const details = el('details')
  details.className = 'species-inventory'
  details.open = open
  details.append(el('summary', 'Equilibrium species (' + species.length + ')'),
    el('p', 'PHREEQC amounts include the solvent and trace species. Solvent water at equilibrium is ' +
      Number((waterKg * 1000).toPrecision(7)) + ' g.'),
    quantityList(species.map(([formula, amount]) => [formula, mol(amount)])))
  const appearance = el('p', 'Expected liquid color · ' + solutionColor(run))
  appearance.className = 'note'
  container.replaceChildren(groups, details, appearance)
}

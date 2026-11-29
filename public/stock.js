// Quantities are millimoles of the whole formula, including its counterions.
export const stocks = {
  nacl: { name: 'Sodium chloride', formula: 'NaCl', elements: ['Na', 'Cl'] },
  nahco3: { name: 'Sodium bicarbonate', formula: 'NaHCO3', elements: ['Na', 'H', 'C', 'O'] },
  cacl2: { name: 'Calcium chloride', formula: 'CaCl2', elements: ['Ca', 'Cl'] },
  kcl: { name: 'Potassium chloride', formula: 'KCl', elements: ['K', 'Cl'] },
  mgso4: { name: 'Magnesium sulfate', formula: 'MgSO4', elements: ['Mg', 'S', 'O'] },
}

export const maxActions = 32

export function describe(action) {
  if (action.type === 'dilute') return 'Add ' + action.grams + ' g pure water at 25 °C'
  if (action.type === 'temperature') return 'Set temperature to ' + action.celsius + ' °C'
  return 'Add ' + action.mmol + ' mmol ' + stocks[action.stock].name.toLowerCase()
}

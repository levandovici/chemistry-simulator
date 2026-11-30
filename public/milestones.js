// PHREEQC reports dissolved totals in mol/kg water.
export function meetsDilutionTarget(run) {
  let saltMmol = 0
  let waterGrams = 1000
  let dilutedSalt = false
  for (const action of run.actions) {
    if (action.type === 'add' && action.stock === 'nacl') saltMmol += action.mmol
    else if (action.type === 'dilute') {
      dilutedSalt ||= saltMmol > 0
      waterGrams += action.grams
    } else if (action.type !== 'temperature') return false
  }
  const final = run.readings.at(-1)
  const expected = saltMmol / waterGrams
  return dilutedSalt && ['Na', 'Cl'].every(ion => Math.abs(final[ion] - expected) <= 1e-10)
}

export function meetsEndpointTarget(run) {
  return run.actions[0]?.type === 'prepare-acid' && run.actions.some((action, i) =>
    action.type === 'titrate' && Math.abs(run.readings[i + 1].pH - 6.98918) <= 0.02)
}

export function meetsCrystalTarget(run) {
  const [first, second] = run.actions
  return run.crystalPrediction === 'Calcite' && run.actions.length === 2 &&
    first.type === 'add' && first.stock === 'nahco3' && first.mmol === 1 &&
    second.type === 'add' && second.stock === 'cacl2' && second.mmol === 1 &&
    Math.abs(run.contents?.solidsMol?.Calcite - 6.90751743858e-6) <= 1e-11
}

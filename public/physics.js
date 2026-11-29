export const gasConstant = 8.314462618
export const duration = 20
export const version = 'ideal-gas-1'
export const gases = {
  air: { label: 'Dry air', molarMass: 0.028965 },
  nitrogen: { label: 'Nitrogen', molarMass: 0.0280134 },
  helium: { label: 'Helium', molarMass: 0.0040026 },
}

export function measure(settings, time) {
  const fraction = Math.min(1, Math.max(0, time / duration))
  const celsius = settings.initial + (settings.target - settings.initial) * fraction
  const kelvin = celsius + 273.15
  const molarMass = gases[settings.gas].molarMass
  return {
    celsius,
    pressure: settings.amount * gasConstant * kelvin / settings.volume,
    density: 1000 * settings.amount * molarMass / settings.volume,
    speed: Math.sqrt(3 * gasConstant * kelvin / molarMass),
  }
}

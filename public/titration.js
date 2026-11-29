import { titration } from './stock.js?v=1.3.1'

export function isTitration(run) {
  return run?.actions[0]?.type === 'prepare-acid'
}

function svgNode(tag, attributes, text) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
  if (text !== undefined) element.textContent = text
  return element
}

export function doseCurve(run) {
  let hundredths = 0
  const points = run.actions.map((action, index) => {
    if (action.type === 'titrate') hundredths += Math.round(action.ml * 100)
    return { ml: hundredths / 100, pH: run.readings[index + 1].pH }
  })
  const last = points.at(-1)
  const target = titration.sampleMl
  const xmax = Math.max(30, Math.ceil(last.ml / 10) * 10)
  const x = ml => 38 + ml / xmax * 416
  const y = pH => 158 - pH * 10
  const figure = document.createElement('figure')
  figure.className = 'dose-curve'
  const heading = document.createElement('figcaption')
  heading.textContent = 'Titration curve'
  const chart = svgNode('svg', { viewBox: '0 0 480 204', role: 'img',
    'aria-label': 'PHREEQC pH versus cumulative NaOH dose. Individual readings are in the notebook.' })
  for (const tick of [0, 3.5, 7, 10.5, 14]) {
    chart.append(svgNode('line', { x1: x(0), x2: x(xmax), y1: y(tick), y2: y(tick), stroke: '#d7ded4' }),
      svgNode('text', { x: 30, y: y(tick) + 4, 'text-anchor': 'end' }, tick))
  }
  for (const ml of [0, xmax / 2, xmax]) {
    chart.append(svgNode('text', { x: x(ml), y: 176, 'text-anchor': 'middle' }, ml))
  }
  chart.append(svgNode('text', { x: 8, y: 12 }, 'pH'),
    svgNode('text', { x: 246, y: 198, 'text-anchor': 'middle' }, 'Total NaOH (mL)'),
    svgNode('line', { x1: x(target), x2: x(target), y1: y(0), y2: y(14), stroke: '#965032', 'stroke-dasharray': '5 4' }),
    svgNode('polyline', { points: points.map(p => x(p.ml) + ',' + y(p.pH)).join(' '),
      fill: 'none', stroke: '#33694e', 'stroke-width': 2 }))
  for (const p of points) {
    const point = svgNode('circle', { cx: x(p.ml), cy: y(p.pH), r: 3.5, fill: '#265447' })
    point.append(svgNode('title', {}, p.ml.toFixed(2) + ' mL · pH ' + p.pH.toFixed(4)))
    chart.append(point)
  }
  const summary = document.createElement('p')
  summary.className = 'note'
  const equivalence = points.find(p => p.ml === target)
  const observation = equivalence ? 'Sampled at pH ' + equivalence.pH.toFixed(4) + '.' :
    last.ml > target ? 'The doses crossed equivalence without sampling it.' : 'Dashed line marks stoichiometric equivalence.'
  summary.textContent = last.ml.toFixed(2) + ' mL dispensed · Equivalence at ' + target.toFixed(2) + ' mL. ' + observation
  figure.append(heading, chart, summary)
  return figure
}

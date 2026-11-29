import assert from 'node:assert/strict'
import test from 'node:test'
import { calculate, InvalidExperiment } from '../chemistry.js'
import { stocks } from '../public/stock.js'

test('a saved action sequence reproduces every live PHREEQC snapshot', async () => {
  const actions = [
    { type: 'add', stock: 'nahco3', mmol: 1 },
    { type: 'temperature', celsius: 40 },
    { type: 'add', stock: 'cacl2', mmol: 1 },
  ]
  const live = []
  for (let steps = 0; steps <= actions.length; steps++) {
    const run = await calculate(actions.slice(0, steps))
    live.push(run.readings.at(-1))
  }
  const saved = JSON.parse(JSON.stringify(await calculate(actions)))
  const replay = await calculate(saved.actions)
  assert.equal(replay.provenance.model, 'matter-lab-aqueous-1')
  assert.equal(replay.inputSha256, '72763b99b04b1bac4128980b76e68db89f0f0d4441064ac1e3971c1e7fd5b385')
  assert.deepEqual(replay, saved)
  assert.deepEqual(replay.readings, live)
  assert.ok(live[0].pH > 6.99 && live[0].pH < 7.01)
  assert.ok(live[1].pH > 8 && live[1].pH < 8.5)
  assert.ok(live[2].pH < live[1].pH)
  assert.equal(live[3].temp, 40)
  assert.ok(Math.abs(live[3].Cl - 2 * live[3].Ca) < 1e-10)
})

test('successive dilutions conserve dissolved salt and replay the live readings', async () => {
  const actions = [
    { type: 'add', stock: 'nacl', mmol: 1 },
    { type: 'temperature', celsius: 40 },
    { type: 'dilute', grams: 1000 },
    { type: 'dilute', grams: 500 },
    { type: 'add', stock: 'kcl', mmol: 1 },
  ]
  const run = await calculate(actions)
  assert.equal(run.provenance.model, 'matter-lab-aqueous-2')
  assert.equal(run.readings.length, actions.length + 1)
  for (let step = 0; step <= actions.length; step++) {
    const live = await calculate(actions.slice(0, step))
    assert.deepEqual(live.readings.at(-1), run.readings[step])
  }
  // NaCl contributes one mmol each of Na and Cl to 1, then 2, then 2.5 kg water.
  for (const [step, kg] of [[2, 1], [3, 2], [4, 2.5]]) {
    for (const ion of ['Na', 'Cl']) assert.ok(Math.abs(run.readings[step][ion] - 0.001 / kg) < 1e-10)
  }
  assert.ok(Math.abs(run.readings[3].temp - 32.5) < 1e-6)
  assert.ok(Math.abs(run.readings[5].Cl - 0.0008) < 1e-10)
  assert.deepEqual(await calculate(JSON.parse(JSON.stringify(run.actions))), run)
})

test('every stocked formula dissolves and separate beakers start clean', async () => {
  const results = await Promise.all(Object.keys(stocks).map(stock => calculate([{ type: 'add', stock, mmol: 10 }])))
  for (const { readings } of results) {
    assert.equal(readings[0].Na, 0)
    assert.equal(readings[0].Mg, 0)
    assert.ok(readings[1].mu > 0.009)
  }
  assert.equal(results.at(-1).readings[1].Na, 0)
})

test('unsupported actions and values are rejected before solving', async () => {
  for (const actions of [null, Array(33).fill(null), [{ type: 'add', stock: '__proto__', mmol: 1 }],
    [{ type: 'add', stock: 'nacl', mmol: -1 }], [{ type: 'temperature', celsius: 61 }],
    [{ type: 'temperature', celsius: '25' }], [{ type: 'dilute', grams: 0 }],
    [{ type: 'dilute', grams: 1001 }], [{ type: 'dilute', grams: '250' }]]) {
    await assert.rejects(calculate(actions), InvalidExperiment)
  }
})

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
  assert.deepEqual(replay, saved)
  assert.deepEqual(replay.readings, live)
  assert.ok(live[0].pH > 6.99 && live[0].pH < 7.01)
  assert.ok(live[1].pH > 8 && live[1].pH < 8.5)
  assert.ok(live[2].pH < live[1].pH)
  assert.equal(live[3].temp, 40)
  assert.ok(Math.abs(live[3].Cl - 2 * live[3].Ca) < 1e-10)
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
    [{ type: 'temperature', celsius: '25' }]]) {
    await assert.rejects(calculate(actions), InvalidExperiment)
  }
})

import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const port = 3217
const origin = 'http://127.0.0.1:' + port

async function waitForServer(child) {
  for (let attempt = 0; attempt < 50; attempt++) {
    if (child.exitCode !== null) throw new Error('Server exited before listening')
    try {
      const response = await fetch(origin + '/')
      if (response.ok) return
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  throw new Error('Server did not start')
}

async function stopServer(child) {
  if (child.exitCode === null) child.kill()
  if (child.exitCode === null) await once(child, 'exit')
}

test('browser asset query versions match the package release', async () => {
  const version = JSON.parse(await readFile('package.json', 'utf8')).version
  for (const file of ['public/index.html', 'public/lab.js', 'public/aqueous.js', 'public/contents.js', 'public/titration.js']) {
    const source = await readFile(file, 'utf8')
    const versions = [...source.matchAll(/\?v=([0-9]+\.[0-9]+\.[0-9]+)/g)].map(match => match[1])
    assert.ok(versions.length, file + ' has no versioned browser asset')
    assert.deepEqual([...new Set(versions)], [version], file + ' has a stale asset query version')
  }
})

test('static assets revalidate instead of using stale cached copies', async () => {
  const child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  try {
    await waitForServer(child)
    const response = await fetch(origin + '/lab.js?v=1.4.0')
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-cache, must-revalidate')
    const etag = response.headers.get('etag')
    assert.ok(etag)
    assert.equal((await response.arrayBuffer()).byteLength, Number(response.headers.get('content-length')))

    const revalidated = await fetch(origin + '/lab.js?v=1.4.0', { headers: { 'If-None-Match': etag } })
    assert.equal(revalidated.status, 304)
    await revalidated.arrayBuffer()

    const api = await fetch(origin + '/api/aqueous', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ actions: [] }),
    })
    assert.equal(api.status, 200)
    assert.equal(api.headers.get('cache-control'), 'no-store')
    const run = await api.json()
    assert.ok(run.contents.speciesMol.H2O > 0)
  } finally {
    await stopServer(child)
  }
})

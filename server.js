import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { calculate, InvalidExperiment } from './chemistry.js'

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/lab.js', ['lab.js', 'text/javascript']],
  ['/physics.js', ['physics.js', 'text/javascript']],
  ['/aqueous.js', ['aqueous.js', 'text/javascript']],
  ['/contents.js', ['contents.js', 'text/javascript']],
  ['/stock.js', ['stock.js', 'text/javascript']],
  ['/titration.js', ['titration.js', 'text/javascript']],
  ['/milestones.js', ['milestones.js', 'text/javascript']],
  ['/aqueous.css', ['aqueous.css', 'text/css']],
])

let activeCalculations = 0
async function solve(request, response) {
  const json = (status, data) => response.writeHead(status, {
    'Content-Type': 'application/json', 'Cache-Control': 'no-store',
  }).end(JSON.stringify(data))
  if (request.method !== 'POST') return response.writeHead(405, { Allow: 'POST' }).end()
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    return json(415, { error: 'Send an application/json experiment.' })
  }
  if (activeCalculations >= 4) return json(503, { error: 'The bench is busy. Try again.' })
  activeCalculations++
  try {
    let length = 0
    const chunks = []
    for await (const chunk of request) {
      length += chunk.length
      if (length > 16384) return json(413, { error: 'Experiment is too large.' })
      chunks.push(chunk)
    }
    let experiment
    try {
      experiment = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    } catch {
      return json(400, { error: 'Invalid JSON experiment.' })
    }
    return json(200, await calculate(experiment?.actions))
  } catch (error) {
    if (error instanceof InvalidExperiment) return json(400, { error: error.message })
    console.error('PHREEQC calculation failed', error.message)
    return json(500, { error: 'PHREEQC could not calculate this experiment.' })
  } finally {
    activeCalculations--
  }
}

createServer(async (request, response) => {
  const path = request.url.split('?')[0]
  if (path === '/api/aqueous') return solve(request, response)
  const asset = assets.get(path)
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  if (!asset) {
    response.writeHead(404).end('Page not found')
    return
  }
  try {
    const body = await readFile(new URL('./public/' + asset[0], import.meta.url))
    const etag = '"' + createHash('sha256').update(body).digest('hex') + '"'
    const headers = {
      'Content-Type': asset[1] + '; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache, must-revalidate',
      ETag: etag,
    }
    if (request.headers['if-none-match'] === etag) {
      response.writeHead(304, headers).end()
      return
    }
    response.writeHead(200, { ...headers, 'Content-Length': body.length })
      .end(request.method === 'GET' ? body : undefined)
  } catch {
    response.writeHead(500).end('Could not load lab asset')
  }
}).listen(Number(process.env.PORT || 3000), '0.0.0.0', () => {
  console.log('Matter Lab is listening on port ' + (process.env.PORT || 3000))
})

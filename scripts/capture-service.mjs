/**
 * The capture service — one HTTP endpoint in front of `design-capture.mjs`.
 *
 * The dashboard cannot do this itself. Rendering a clip needs a real browser, a
 * real ffmpeg and ~90 seconds; a serverless function has none of those and
 * would time out even on a generous plan. So the dashboard asks this process to
 * run the job, and this process runs the same CLI a human would.
 *
 *   npm run capture:serve
 *   CAPTURE_TOKEN=... CAPTURE_ORIGIN=http://localhost:5173 npm run capture:serve
 *
 * ── Why it shells out instead of importing ─────────────────────────────────
 * One implementation, two entry points. The CLI stays the source of truth for
 * what a capture is; the service only owns queueing, auth and progress. A crash
 * in the child kills one job rather than the server, and puppeteer's memory is
 * released when the process exits.
 *
 * ── Why polling and not SSE ────────────────────────────────────────────────
 * Jobs are short and there is one client. `GET /jobs/:id` through any proxy is
 * one line of dashboard code; a stream is more machinery for the same result.
 *
 * Endpoints
 *   POST /capture        { slug, url, selector?, scroll?, seconds?, fps?, fade?,
 *                          hold?, loop?, upload? }
 *   POST /capture-file   the body IS the video; the recipe travels in the query
 *                        string (slug, seconds, fps, fade, loop, start, crop)
 *   GET  /jobs/:id       the job, its progress and (when done) the manifest
 *   GET  /jobs           recent jobs
 *   GET  /health         { ok, busy }
 *   GET  /               a help page, so opening the URL in a browser makes sense
 *
 * `scroll: true` makes a page film rather than a section clip; its `seconds` is
 * the film's length, and length is speed.
 *
 * Auth is `x-capture-token`. With no CAPTURE_TOKEN set, one is generated and
 * printed at startup — the service never runs open, because it writes to the
 * portfolio bucket with the service role.
 */
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { loadEnv } from './lib/env.mjs'

loadEnv()

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const SCRIPT = path.join(HERE, 'design-capture.mjs')

const PORT = Number(process.env.CAPTURE_PORT || 8787)
const HOST = process.env.CAPTURE_HOST || '127.0.0.1'
const ORIGIN = process.env.CAPTURE_ORIGIN || '*'
const TOKEN = process.env.CAPTURE_TOKEN || crypto.randomBytes(16).toString('hex')

const MAX_JOBS = 20
const UPLOAD_DIR = path.join(ROOT, '.cache', 'uploads')
const jobs = new Map()
let running = null

const json = (res, status, body) => {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json',
    'access-control-allow-origin': ORIGIN,
    'access-control-allow-headers': 'content-type, x-capture-token',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'cache-control': 'no-store',
  })
  res.end(payload)
}

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
      if (data.length > 64 * 1024) reject(new Error('body too large'))
    })
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {})
      } catch {
        reject(new Error('invalid json'))
      }
    })
    req.on('error', reject)
  })

const publicJob = (job) => ({
  id: job.id,
  status: job.status,
  slug: job.slug,
  mode: job.mode,
  progress: job.progress,
  manifest: job.manifest || null,
  error: job.error || null,
  startedAt: job.startedAt,
  finishedAt: job.finishedAt || null,
  // the tail is for a human reading the dashboard, not for the client to parse
  log: job.log.slice(-6),
})

function start(job, body) {
  const args = ['--json', '--slug', body.slug]
  if (body.input) {
    // manual path: a file the dashboard uploaded, not a page to seek
    args.push('--input', body.input)
    if (body.start) args.push('--start', String(body.start))
    if (body.crop) args.push('--crop', String(body.crop))
    if (body.period) args.push('--period', String(body.period))
  } else {
    args.push('--url', body.url)
    if (body.selector) args.push('--selector', String(body.selector))
    // a page film: the viewport over scroll positions instead of one section
    if (body.scroll) args.push('--scroll')
    if (body.scroll && body.hold != null) args.push('--hold', String(body.hold))
    if (body.scroll && body.posterAt != null) args.push('--poster', String(body.posterAt))
  }
  if (body.seconds) args.push('--seconds', String(body.seconds))
  if (body.fps) args.push('--fps', String(body.fps))
  if (body.fade !== undefined && body.fade !== null) args.push('--fade', String(body.fade))
  if (body.loop) args.push('--loop', 'true')
  if (body.upload !== false) args.push('--upload')

  job.status = 'running'
  job.startedAt = new Date().toISOString()
  job.log.push(`$ design-capture ${args.join(' ')}`)

  const child = spawn(process.execPath, [SCRIPT, ...args], { cwd: ROOT })
  let buffer = ''

  const handle = (event) => {
    if (event.event === 'start') {
      job.mode = event.mode
      job.progress = { done: 0, total: event.captureFrames || event.frames || 0 }
      job.log.push(`capturing ${event.frames} frames as ${event.mode}`)
    } else if (event.event === 'frame') {
      job.progress = { done: event.done, total: event.total }
    } else if (event.event === 'done') {
      job.manifest = event.manifest
      job.status = 'done'
      job.finishedAt = new Date().toISOString()
      job.log.push(`done — ${event.manifest.keys?.thumb || event.manifest.keys?.still}`)
    } else if (event.event === 'error') {
      job.status = 'failed'
      job.error = event.message
      job.log.push(`error: ${event.message}`)
    }
  }

  child.stdout.on('data', (chunk) => {
    buffer += chunk
    let index
    while ((index = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, index).trim()
      buffer = buffer.slice(index + 1)
      if (!line) continue
      try {
        handle(JSON.parse(line))
      } catch {
        job.log.push(line.slice(0, 200))
      }
    }
  })

  child.stderr.on('data', (chunk) => {
    const text = String(chunk).trim()
    if (text) job.log.push(text.slice(0, 200))
  })

  child.on('close', (code) => {
    if (job.status === 'running') {
      job.status = job.manifest ? 'done' : 'failed'
      job.error = job.manifest ? null : `capture exited with code ${code}`
    }
    job.finishedAt = job.finishedAt || new Date().toISOString()
    running = null
    // the upload is a transport detail, not an asset — the clip lives in storage
    if (body.input) fs.rm(body.input, { force: true }, () => {})
  })
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'access-control-allow-origin': ORIGIN,
      'access-control-allow-headers': 'content-type, x-capture-token',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-max-age': '600',
    })
    return res.end()
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)

  if (url.pathname === '/health') return json(res, 200, { ok: true, busy: Boolean(running) })

  // A browser hitting the root used to get `{"error":"bad token"}`, which reads
  // like the service is broken. It isn't — it just has no token header. Say so.
  if (req.method === 'GET' && url.pathname === '/') {
    const busy = running ? 'busy — one job running' : 'idle'
    res.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
    })
    return res.end(`<!doctype html>
<meta charset="utf-8">
<title>capture service</title>
<style>
  body{font:14px/1.5 ui-sans-serif,system-ui,sans-serif;margin:3rem auto;max-width:44rem;padding:0 1.5rem;color:#111}
  code{background:#f3f3f3;padding:.15em .4em;border-radius:4px}
  li{margin:.35rem 0}
</style>
<h1 style="font-size:1.25rem;margin:0 0 .25rem">Capture service</h1>
<p style="color:#666;margin:0 0 1.5rem">Running. ${busy}.</p>
<p>Every request except this page needs <code>x-capture-token</code>. Opening a URL in a
browser never sends it, so <code>{"error":"bad token"}</code> here just means "no header".</p>
<ul>
  <li><code>GET /health</code> — liveness, no token</li>
  <li><code>POST /capture</code> — start a job</li>
  <li><code>GET /jobs/:id</code> — progress and manifest</li>
  <li><code>GET /jobs</code> — recent jobs</li>
</ul>
<p>The dashboard sends the token from <code>VITE_CAPTURE_TOKEN</code>. Use the CLI
(<code>npm run designs:capture</code>) if you want to watch a capture by hand.</p>`)
  }

  if (req.headers['x-capture-token'] !== TOKEN) return json(res, 401, { error: 'bad token' })

  if (req.method === 'GET' && url.pathname === '/jobs') {
    return json(res, 200, { jobs: [...jobs.values()].map(publicJob) })
  }

  const match = /^\/jobs\/([a-f0-9]+)$/.exec(url.pathname)
  if (req.method === 'GET' && match) {
    const job = jobs.get(match[1])
    return job ? json(res, 200, publicJob(job)) : json(res, 404, { error: 'no such job' })
  }

  /* Manual path: the body IS the video. Raw bytes rather than multipart, so
     there is no parser to get wrong and no dependency to add. The recipe
     travels in the query string; the file is deleted when the job ends. */
  if (req.method === 'POST' && url.pathname === '/capture-file') {
    if (running) return json(res, 409, { error: 'a capture is already running', job: running })

    const slug = String(url.searchParams.get('slug') || '').trim()
    if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
      return json(res, 400, { error: 'slug must be lowercase letters, digits and dashes' })
    }

    const declared = Number(req.headers['content-length'] || 0)
    if (declared > 300 * 1024 * 1024) return json(res, 413, { error: 'file too large (300 MB)' })

    const id = crypto.randomBytes(8).toString('hex')
    const type = String(req.headers['content-type'] || 'video/mp4')
    const ext = type.includes('quicktime') ? '.mov' : type.includes('webm') ? '.webm' : '.mp4'
    fs.mkdirSync(UPLOAD_DIR, { recursive: true })
    const file = path.join(UPLOAD_DIR, `${id}${ext}`)

    try {
      await pipeline(req, fs.createWriteStream(file))
    } catch (error) {
      fs.rmSync(file, { force: true })
      return json(res, 400, { error: `could not read upload: ${error.message}` })
    }

    if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
      fs.rmSync(file, { force: true })
      return json(res, 400, { error: 'empty upload' })
    }

    const number = (name) => (url.searchParams.has(name) ? Number(url.searchParams.get(name)) : undefined)
    const job = {
      id,
      status: 'queued',
      slug,
      mode: null,
      progress: { done: 0, total: 0 },
      manifest: null,
      error: null,
      log: [],
    }
    jobs.set(job.id, job)
    running = job.id
    while (jobs.size > MAX_JOBS) jobs.delete(jobs.keys().next().value)

    start(job, {
      slug,
      input: file,
      start: number('start'),
      crop: url.searchParams.get('crop') || 'top',
      period: number('period') || null,
      seconds: number('seconds'),
      fps: number('fps'),
      fade: number('fade'),
      loop: ['1', 'true'].includes(url.searchParams.get('loop')),
      upload: url.searchParams.get('upload') !== '0',
    })

    return json(res, 202, { id })
  }

  if (req.method === 'POST' && url.pathname === '/capture') {
    let body
    try {
      body = await readBody(req)
    } catch (error) {
      return json(res, 400, { error: error.message })
    }

    const slug = String(body.slug || '').trim()
    const target = String(body.url || '').trim()
    if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
      return json(res, 400, { error: 'slug must be lowercase letters, digits and dashes' })
    }
    if (!/^https?:\/\//.test(target)) {
      return json(res, 400, { error: 'url must be absolute' })
    }
    if (running) {
      return json(res, 409, { error: 'a capture is already running', job: running })
    }

    const job = {
      id: crypto.randomBytes(8).toString('hex'),
      status: 'queued',
      slug,
      mode: null,
      progress: { done: 0, total: 0 },
      manifest: null,
      error: null,
      log: [],
    }
    jobs.set(job.id, job)
    running = job.id

    // keep the map from growing without bound
    while (jobs.size > MAX_JOBS) jobs.delete(jobs.keys().next().value)

    start(job, body)
    return json(res, 202, { id: job.id })
  }

  return json(res, 404, { error: 'not found' })
})

server.listen(PORT, HOST, () => {
  const shown = process.env.CAPTURE_TOKEN ? 'from CAPTURE_TOKEN' : TOKEN
  console.log(`capture service on http://${HOST}:${PORT}`)
  console.log(`token: ${shown}`)
  if (!process.env.CAPTURE_TOKEN) {
    console.log('(generated — set CAPTURE_TOKEN to keep it stable between runs)')
  }
  console.log(`origin: ${ORIGIN}`)
})

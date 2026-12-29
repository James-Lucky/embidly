import express from 'express'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expire, hash, openStore, record, report, token } from './store.mjs'
import { packageReader, receiveTip } from './sources.mjs'

const sessionTime = 12 * 3_600_000

const loopback = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

function directLocalRequest(req) {
  return loopback.has(req.socket.localAddress) && loopback.has(req.socket.remoteAddress)
    && !Object.keys(req.headers).some(key => key === 'forwarded' || key.startsWith('x-forwarded-'))
}

function limit(max) {
  const buckets = new Map()
  let reset = 0
  return (req, res, next) => {
    if (Date.now() > reset) {
      buckets.clear()
      reset = Date.now() + 60_000
    }
    const key = req.socket.remoteAddress
    const value = (buckets.get(key) || 0) + 1
    if (value > max || buckets.size >= 20_000) return res.status(429).end()
    buckets.set(key, value)
    next()
  }
}

function sessionHash(req) {
  const cookie = req.get('Cookie')?.match(/(?:^|;\s*)fc_admin=([\w-]{43})(?:;|$)/)
  return hash(cookie?.[1] || '')
}

export function analytics({ env = process.env, root = process.cwd(), db = openStore(env.FLOTCHAT_DATA_DIR), fetcher } = {}) {
  const app = express()
  app.disable('x-powered-by')
  const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
  const legacy = env.FLOTCHAT_LEGACY_PACKAGE ?? path.basename(pkg.repository.url, '.git')
  const names = [pkg.name]
  if (legacy && legacy !== pkg.name && /^[\w.-]+$/.test(legacy)) names.push(legacy)
  const packages = packageReader(names, fetcher)
  const origin = env.FLOTCHAT_ORIGIN ? new URL(env.FLOTCHAT_ORIGIN).origin : null
  if (origin && !origin.startsWith('https://')) throw Error('FLOTCHAT_ORIGIN requires HTTPS')
  // Test credentials are valid only on this local server instance, even if another server shares the database.
  const testKind = !origin && env.FLOTCHAT_LOCAL_TEST_LOGIN === '1'
    && (!env.NODE_ENV || env.NODE_ENV === 'development') ? 'local-' + token() : null
  const assets = path.join(root, 'server', 'admin')
  const json = express.json({ limit: '1kb', inflate: false })
  const cookie = { httpOnly: true, secure: Boolean(origin), sameSite: 'strict', path: '/admin' }
  expire(db)
  const cleanup = setInterval(() => expire(db), 3_600_000)
  cleanup.unref()
  app.closeStore = () => { clearInterval(cleanup); db.close() }

  app.use(['/admin', '/api/analytics', '/api/webhooks/buymeacoffee'], (req, res, next) => {
    res.set({
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    })
    const host = req.get('host')
    if (origin ? host !== new URL(origin).host : !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host))
      return res.status(403).end()
    const expected = origin || 'http://' + host
    if (req.baseUrl !== '/api/webhooks/buymeacoffee' &&
      ((req.method !== 'GET' || req.get('Origin')) && req.get('Origin') !== expected))
      return res.status(403).end()
    next()
  })

  app.post('/api/analytics', limit(1200), json, (req, res) => {
    if (req.get('DNT') === '1' || req.get('Sec-GPC') === '1') return res.status(204).end()
    res.status(record(db, req.body, req.get('User-Agent') || '')).end()
  })
  app.post('/api/webhooks/buymeacoffee', express.raw({ type: 'application/json', limit: '64kb', inflate: false }),
    (req, res) => res.status(receiveTip(db, req.body, req.get('x-signature-sha256'), env.BMC_WEBHOOK_SECRET)).end())

  app.get('/admin', (req, res) => res.sendFile(path.join(assets, 'index.html')))
  app.get('/admin/ui.js', (req, res) => res.sendFile(path.join(assets, 'ui.js')))
  app.get('/admin/ui.css', (req, res) => res.sendFile(path.join(assets, 'ui.css')))
  app.use('/admin', (req, res, next) => {
    if (testKind && directLocalRequest(req)) {
      res.locals.testKind = testKind
      res.set('X-Flotchat-Local-Test', '1')
    }
    next()
  })
  app.post('/admin/login', limit(12), json, (req, res) => {
    const code = req.body?.code
    if (typeof code !== 'string') return res.status(401).end()
    const local = res.locals.testKind && /^[0-9]{1,64}$/.test(code)
    if (!local && !db.prepare("DELETE FROM credentials WHERE digest=? AND kind='code' AND expires>?")
      .run(hash(code.trim()), Date.now()).changes) return res.status(401).end()
    const id = token()
    db.prepare('INSERT INTO credentials VALUES (?, ?, ?)')
      .run(hash(id), local ? res.locals.testKind : 'session', Date.now() + sessionTime)
    res.cookie('fc_admin', id, { ...cookie, maxAge: sessionTime }).status(204).end()
  })
  app.use('/admin', (req, res, next) => {
    const session = db.prepare("SELECT expires FROM credentials WHERE digest=? AND kind IN ('session', ?) AND expires>?")
      .get(sessionHash(req), res.locals.testKind ?? null, Date.now())
    if (!session) {
      if (res.locals.testKind) res.set('X-Flotchat-Local-Test', '1')
      return res.status(401).end()
    }
    res.locals.expires = session.expires
    next()
  })
  app.post('/admin/logout', (req, res) => {
    db.prepare('DELETE FROM credentials WHERE digest=?').run(sessionHash(req))
    res.clearCookie('fc_admin', cookie).status(204).end()
  })
  app.post('/admin/review', json, (req, res) => {
    const { session, reviewed } = req.body ?? {}
    if (typeof session !== 'string' || typeof reviewed !== 'boolean') return res.status(400).end()
    const result = db.prepare('UPDATE flags SET reviewed=? WHERE session=?').run(Number(reviewed), session)
    res.status(result.changes ? 204 : 404).end()
  })
  app.get('/admin/data', async (req, res) => {
    const days = Number(req.query.days || 30)
    if (![7, 30, 90].includes(days)) return res.status(400).end()
    const now = Date.now()
    const info = report(db, days, now)
    const coffee = /^https:\/\/(?:www\.)?buymeacoffee\.com\/[a-z0-9_-]+\/?$/i.test(env.VITE_BUY_ME_A_COFFEE_URL?.trim() ?? '')
    const registry = await packages(days, now)
    const remaining = res.locals.expires - Date.now()
    if (remaining <= 0) return res.status(401).end()
    res.json({ ...info, coffee, webhook: Boolean(env.BMC_WEBHOOK_SECRET), packages: registry, remaining })
  })
  app.use(['/admin','/api/analytics','/api/webhooks/buymeacoffee'], (req, res) => res.status(404).end())
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    res.status([400, 413, 415].includes(error.status) ? error.status : 500).end()
  })
  return app
}

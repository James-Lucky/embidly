import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { analytics } from './analytics.mjs'
import { DAY, day, expire, issueCode, openStore, record, report } from './store.mjs'
import { packageReader } from './sources.mjs'

const visit = () => ({ visitor: randomUUID(), session: randomUUID(), device: 'desktop', source: 'github', action: 'visit' })
async function setup(t, overrides = {}) {
  const db = openStore(':memory:')
  const secret = randomUUID()
  const env = { BMC_WEBHOOK_SECRET: secret, ...overrides }
  const app = analytics({ env, db, fetcher: () => Promise.resolve(new Response(null, { status: 404 })) })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.close(); app.closeStore() })
  const origin = 'http://127.0.0.1:' + server.address().port
  const post = (path, body, headers = {}) => fetch(origin + path, {
    method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Origin: origin, ...headers },
  })
  const data = (cookie = '', days = 7) => fetch(origin + '/admin/data?days=' + days, { headers: { cookie } })
  return { db, post, data, secret }
}

test('protected data, single-use codes, session expiry, origin checks and revocation', async t => {
  const { db, post, data } = await setup(t)
  assert.equal((await data()).status, 401)
  const code = issueCode(db)
  assert.equal((await post('/admin/login', { code }, { Origin: 'https://example.com' })).status, 403)
  const login = await post('/admin/login', { code })
  assert.equal(login.status, 204)
  const header = login.headers.get('set-cookie')
  assert.match(header, /HttpOnly/)
  assert.match(header, /SameSite=Strict/)
  const cookie = header.split(';')[0]
  assert.equal((await post('/admin/login', { code })).status, 401)
  assert.equal((await data(cookie, 10000)).status, 400)
  const response = await data(cookie)
  assert.match(response.headers.get('cache-control'), /no-store/)
  assert.equal((await response.json()).packages[0].status, 'unpublished')
  assert.equal((await post('/admin/logout', {}, { cookie })).status, 204)
  assert.equal((await data(cookie)).status, 401)
  const expired = issueCode(db)
  db.exec('UPDATE credentials SET expires = 1')
  assert.equal((await post('/admin/login', { code: expired })).status, 401)
})

test('local test mode accepts arbitrary digits and restricts the session to a direct connection', async t => {
  const { post, data, db } = await setup(t, { FLOTCHAT_LOCAL_TEST_LOGIN: '1' })
  const challenge = await data()
  assert.equal(challenge.status, 401)
  assert.equal(challenge.headers.get('x-flotchat-local-test'), '1')
  for (const code of ['', 'abc', '42x', '-1', '1.3', '5'.repeat(65), 1234])
    assert.equal((await post('/admin/login', { code })).status, 401)
  const forwarded = { 'X-Forwarded-For': '192.0.2.1' }
  assert.equal((await post('/admin/login', { code: '1234' }, forwarded)).status, 401)
  for (const code of ['0', '0012517', '987654321']) {
    const login = await post('/admin/login', { code })
    assert.equal(login.status, 204)
    const cookie = login.headers.get('set-cookie').split(';')[0]
    assert.equal((await data(cookie)).status, 200)
    assert.equal((await post('/admin/review', {}, { cookie, ...forwarded })).status, 401)
    assert.equal(db.prepare("SELECT count(*) n FROM credentials WHERE kind='session'").get().n, 0)
    assert.equal((await post('/admin/logout', {}, { cookie })).status, 204)
    assert.equal((await data(cookie)).status, 401)
  }
})

test('numeric test sign-in is disabled by default and in production', async t => {
  for (const env of [{}, { NODE_ENV: 'production', FLOTCHAT_LOCAL_TEST_LOGIN: '1' }]) {
    const { post, data, db } = await setup(t, env)
    assert.equal((await data()).headers.get('x-flotchat-local-test'), null)
    assert.equal((await post('/admin/login', { code: '56789' })).status, 401)
    assert.equal((await post('/admin/login', { code: issueCode(db) })).status, 204)
  }
})

test('event validation, privacy signals, rate cap and manual review', async t => {
  const { db, post, data } = await setup(t)
  const event = visit()
  const send = (body, headers) => post('/api/analytics', body, headers)
  assert.equal((await send(event, { DNT: '1' })).status, 204)
  assert.equal((await send(event, { 'Sec-GPC': '1' })).status, 204)
  assert.equal((await send({ ...event, action: 'arbitrary text' })).status, 400)
  assert.equal((await send({ ...event, device: 'invalid' })).status, 400)
  assert.equal((await send({ ...event, visitor: null })).status, 400)
  assert.equal(report(db, 7).visitors, 0)
  assert.equal((await send(event)).status, 204)
  for (let n = 0; n < 10; n++) await send({ ...event, action: 'npm' })
  const before = report(db, 7)
  assert.equal(before.visitors, 1)
  assert.equal(before.sessions, 1)
  assert.equal(before.pending, 1)
  assert.equal(before.counts.npm, 10)
  assert.equal(JSON.stringify(before).includes(event.session), false)
  const session = before.flags[0].session
  assert.equal((await post('/admin/review', { session, reviewed: true })).status, 401)
  const login = await post('/admin/login', { code: issueCode(db) })
  const cookie = login.headers.get('set-cookie').split(';')[0]
  for (const reviewed of [true, false]) {
    assert.equal((await post('/admin/review', { session, reviewed }, { cookie })).status, 204)
    assert.equal((await (await data(cookie)).json()).pending, reviewed ? 0 : 1)
  }
  for (let n = 0; n < 89; n++) record(db, event, '')
  assert.equal((await send(event)).status, 429)
  expire(db, Date.now() + 91 * DAY)
  assert.equal(report(db, 90).visitors, 0)
  assert.equal((await data(cookie)).status, 401)
})

test('signed live tips, independent currencies, retries and out-of-order refunds', async t => {
  const { db, post, secret } = await setup(t)
  const created = Math.floor(Date.now() / 1000)
  const event = { type: 'donation.created', live_mode: true, created,
    data: { id: 12, status: 'succeeded', currency: 'USD', amount: 5.35, created_at: created } }
  const send = (body, key = secret) => post('/api/webhooks/buymeacoffee', body, {
    'x-signature-sha256': createHmac('sha256', key).update(JSON.stringify(body)).digest('hex'),
  })
  assert.equal((await send(event, 'wrong')).status, 401)
  assert.equal((await send({ ...event, live_mode: false })).status, 204)
  assert.equal(report(db, 7).tips.length, 0)
  for (const type of ['donation.refunded', 'donation.created', 'donation.refunded'])
    assert.equal((await send({ ...event, type })).status, 204)
  for (let i = 0; i < 2; i++)
    await send({ ...event, data: { ...event.data, id: 13, currency: 'JPY', amount: 100 } })
  const totals = report(db, 7).tips
  assert.deepEqual(totals.map(tip => ({ ...tip })), [
    { currency: 'JPY', payments: 1, gross: 100, refunds: 0 },
    { currency: 'USD', payments: 1, gross: 535, refunds: 535 },
  ])
  expire(db, Date.now() + 91 * DAY)
  assert.equal(report(db, 90).tips.length, 0)
})

test('npm date windows, version sorting, caching and offline reporting', async () => {
  let requests = 0
  let offline = false
  const now = Date.now()
  const read = packageReader(['flotchat'], async url => {
    requests++
    if (offline) throw Error()
    return Response.json({ downloads: url.includes('versions') ? { '1.0': 4, '1.1': 7 } :
      Array.from({ length: 90 }, (_, i) => ({ day: day(now - (90-i)*DAY), downloads: 2 })) })
  })
  const [week] = await read(7, now)
  assert.equal(week.total, 14)
  assert.deepEqual(week.versions[0], ['1.1', 7])
  assert.equal((await read(30, now))[0].total, 60)
  assert.equal((await read(90, now))[0].total, 180)
  assert.equal(requests, 2)
  offline = true
  assert.equal((await read(7, now + 16 * 60000))[0].stale, true)
  const unavailable = packageReader(['flotchat'], async () => { throw Error() })
  assert.equal((await unavailable(7))[0].status, 'offline')
})

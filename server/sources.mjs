import { createHmac, timingSafeEqual } from 'node:crypto'
import { DAY, day, hash } from './store.mjs'

export function receiveTip(db, raw, signature, secret) {
  if (!secret) return 503
  if (!Buffer.isBuffer(raw) || !/^[\da-f]{64}$/i.test(signature || '')) return 401
  const expected = createHmac('sha256', secret).update(raw).digest()
  if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return 401
  let event
  try { event = JSON.parse(raw.toString('utf8')) } catch { return 400 }
  if (!event || typeof event.live_mode !== 'boolean') return 400
  const mark = key => db.prepare('INSERT OR REPLACE INTO settings VALUES (?, ?)').run(key, new Date().toISOString())
  if (!event.live_mode) {
    mark('lastTest')
    return 204
  }
  if (!['donation.created', 'donation.refunded'].includes(event.type)) return 204
  const data = event.data
  if (!data || !Number.isSafeInteger(data.id) || typeof data.amount !== 'number'
    || !/^[A-Z]{3}$/.test(data.currency) || !Number.isSafeInteger(data.created_at)) return 400
  const refund = event.type === 'donation.refunded' || data.status === 'refunded' || data.refunded === 'true'
  if (!refund && data.status !== 'succeeded') return 204
  const paid = data.created_at * 1000
  const refunded = refund ? (data.refunded_at ?? event.created) * 1000 : null
  if (paid <= 0 || paid > Date.now() + 300_000 || (refund &&
    (!Number.isSafeInteger(refunded) || refunded < paid || refunded > Date.now() + 300_000))) return 400
  if ((refunded ?? paid) < Date.now() - 90 * DAY) return 204
  const digits = new Intl.NumberFormat('en', { style: 'currency', currency: data.currency })
    .resolvedOptions().maximumFractionDigits
  const amount = Math.round(data.amount * 10 ** digits)
  if (!Number.isSafeInteger(amount) || amount <= 0) return 400

  // Retry-safe, even when the refund arrives before the payment notification.
  db.prepare(`INSERT INTO donations VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(payment) DO UPDATE SET refunded=coalesce(donations.refunded,excluded.refunded)`)
    .run(hash(String(data.id)), data.currency, amount, paid, refunded)
  mark('lastTipEvent')
  return 204
}

async function request(url, fetcher) {
  const response = await fetcher(url, { signal: AbortSignal.timeout(5000) })
  if (response.status === 404) return null
  if (!response.ok) throw Error('Registry unavailable')
  return response.json()
}

async function downloads(name, now, fetcher) {
  const encoded = encodeURIComponent(name)
  const range = day(now - 90 * DAY) + ':' + day(now - DAY)
  const api = 'https://api.npmjs.org'
  const [daily, versions] = await Promise.all([
    request(`${api}/downloads/range/${range}/${encoded}`, fetcher),
    request(`${api}/versions/${encoded}/last-week`, fetcher).catch(() => null),
  ])
  if (!daily) {
    const listing = await request('https://registry.npmjs.org/' + encoded + '/latest', fetcher)
    return { name, status: listing ? 'waiting' : 'unpublished' }
  }
  if (!Array.isArray(daily.downloads) || !daily.downloads.length) throw Error('Missing download totals')
  const series = daily.downloads.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d.day)
    && Number.isSafeInteger(d.downloads) && d.downloads >= 0)
  if (series.length !== daily.downloads.length) throw Error('Invalid download totals')
  return {
    name, status: 'available', series,
    versions: Object.entries(versions?.downloads ?? {}).filter(([, n]) => Number.isSafeInteger(n) && n >= 0)
      .sort((a, b) => b[1] - a[1]),
  }
}

// Coalesce concurrent dashboard requests. Keep the last successful report on a transient outage.
export function packageReader(names, fetcher = fetch) {
  const cache = new Map()
  async function read(name, now) {
    const entry = cache.get(name)
    if (entry?.until > now) return entry.promise
    const next = { until: now + 900_000, last: entry?.last }
    next.promise = downloads(name, now, fetcher).then(result => {
      next.last = { ...result, checked: new Date(now).toISOString() }
      return next.last
    }).catch(() => {
      next.until = now + 60_000
      return entry?.last ? { ...entry.last, stale: true } : { name, status: 'offline' }
    })
    cache.set(name, next)
    return next.promise
  }
  return async (days, now = Date.now()) => Promise.all(names.map(async name => {
    const data = await read(name, now)
    if (!data.series) return data
    const series = data.series.slice(-days)
    return { ...data, series, total: series.reduce((n, d) => n + d.downloads, 0) }
  }))
}

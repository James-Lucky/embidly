import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { createHash, randomBytes } from 'node:crypto'

export const DAY = 86_400_000
export const day = time => new Date(time).toISOString().slice(0, 10)
export const hash = value => createHash('sha256').update(value).digest('hex')
export const token = () => randomBytes(32).toString('base64url')

export function openStore(directory = process.env.FLOTCHAT_DATA_DIR || '.flotchat-private') {
  const memory = directory === ':memory:'
  if (!memory) mkdirSync(directory, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(memory ? directory : path.join(directory, 'analytics.sqlite'))
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS credentials (
      digest TEXT PRIMARY KEY, kind TEXT NOT NULL, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS events (
      at INTEGER NOT NULL, visitor TEXT NOT NULL, session TEXT NOT NULL,
      action TEXT NOT NULL, device TEXT NOT NULL, source TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS by_date ON events(at);
    CREATE INDEX IF NOT EXISTS by_session ON events(session, at);
    CREATE TABLE IF NOT EXISTS flags (
      session TEXT PRIMARY KEY, reason TEXT NOT NULL, last INTEGER NOT NULL, reviewed INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS donations (
      payment TEXT PRIMARY KEY, currency TEXT NOT NULL, amount INTEGER NOT NULL,
      paid INTEGER NOT NULL, refunded INTEGER
    );
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    INSERT OR IGNORE INTO settings VALUES ('started', datetime('now'));
  `)
  return db
}

export function issueCode(db) {
  const code = randomBytes(18).toString('base64url')
  db.prepare("DELETE FROM credentials WHERE kind='code'").run()
  db.prepare("INSERT INTO credentials VALUES (?, 'code', ?)").run(hash(code), Date.now() + 600_000)
  return code
}

export function expire(db, now = Date.now()) {
  db.prepare('DELETE FROM credentials WHERE expires <= ?').run(now)
  db.prepare('DELETE FROM events WHERE at < ?').run(now - 90 * DAY)
  db.prepare('DELETE FROM flags WHERE last < ?').run(now - 90 * DAY)
  db.prepare('DELETE FROM donations WHERE coalesce(refunded, paid) < ?').run(now - 90 * DAY)
}

export const actions = new Set([
  'visit', 'install', 'code', 'npm', 'github', 'docs', 'support', 'faq',
  'video', 'finished', 'chat', 'message', 'vite', 'next', 'cra',
  'coffee_header', 'coffee_footer', 'coffee_menu'
])
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function record(db, body, userAgent, now = Date.now()) {
  const { visitor, session, action, device, source } = body ?? {}
  if (![visitor, session].every(x => typeof x === 'string' && uuid.test(x))
    || !actions.has(action) || !['desktop', 'tablet', 'mobile'].includes(device)
    || !['direct', 'search', 'github', 'npm', 'social', 'other'].includes(source)) return 400

  // A session belongs to one random browser ID. Neither raw ID is retained.
  const sid = hash(visitor + session).slice(0, 24)
  const { total, clicks } = db.prepare(`SELECT count(*) total,
    sum(action IN ('coffee_header','coffee_footer','coffee_menu','npm','install')) clicks
    FROM events WHERE session=? AND at>?`).get(sid, now - 60_000)
  if (total >= 100) return 429
  db.prepare('INSERT INTO events VALUES (?,?,?,?,?,?)')
    .run(now, hash(visitor).slice(0, 24), sid, action, device, source)
  const link = action.startsWith('coffee_') || action === 'npm' || action === 'install'
  const reason = link && clicks >= 9 ? '10+ link clicks or install copies in a minute'
    : total >= 39 ? '40+ actions in a minute'
    : /bot\b|crawler|spider|headlesschrome|slurp/i.test(userAgent) ? 'Automated browser signature' : null
  if (reason) {
    db.prepare(`INSERT INTO flags (session, reason, last) VALUES (?, ?, ?)
      ON CONFLICT(session) DO UPDATE SET last=excluded.last,
      reason=CASE WHEN excluded.reason='Automated browser signature' THEN flags.reason ELSE excluded.reason END`)
      .run(sid, reason, now)
  }
  return 204
}

export function report(db, days, now = Date.now()) {
  const start = Date.parse(day(now)) - (days - 1) * DAY
  const totals = db.prepare(`SELECT count(DISTINCT visitor) visitors,
    count(DISTINCT session) sessions FROM events WHERE at>=?`).get(start)
  const series = Array.from({ length: days }, (_, i) => ({ date: day(start + i * DAY) }))
  const counts = {}
  for (const row of db.prepare(`SELECT cast((at-?)/86400000 AS INTEGER) idx, action, count(*) n
    FROM events WHERE at>=? GROUP BY idx,action`).all(start, start)) {
    if (!series[row.idx]) continue
    series[row.idx][row.action] = row.n
    counts[row.action] = (counts[row.action] || 0) + row.n
  }
  const breakdown = column => db.prepare(`SELECT ${column} label, count(*) n FROM events
    WHERE action='visit' AND at>=? GROUP BY ${column} ORDER BY n DESC`).all(start)
  const flags = db.prepare(`SELECT f.session, f.reason, f.last, f.reviewed,
      count(*) events, max(e.source) source, max(e.device) device,
      sum(e.action='npm') npm, sum(e.action LIKE 'coffee_%') coffee, sum(e.action='install') installs
    FROM flags f JOIN events e ON e.session=f.session
    WHERE f.last>=? AND e.at>=? GROUP BY f.session ORDER BY f.reviewed ASC,f.last DESC LIMIT 100`)
    .all(start, start)
  const pending = db.prepare('SELECT count(*) n FROM flags WHERE last>=? AND reviewed=0').get(start).n
  const tips = db.prepare(`SELECT currency,
    sum(paid>=?) payments, sum(CASE WHEN paid>=? THEN amount ELSE 0 END) gross,
    sum(CASE WHEN refunded>=? THEN amount ELSE 0 END) refunds
    FROM donations WHERE paid>=? OR refunded>=? GROUP BY currency ORDER BY currency`)
    .all(start, start, start, start, start)
  const settings = Object.fromEntries(db.prepare('SELECT * FROM settings').all().map(r => [r.key, r.value]))
  return { ...totals, days, series, counts, devices: breakdown('device'), sources: breakdown('source'),
    flags, pending, tips, ...settings, generated: new Date(now).toISOString() }
}

const $ = selector => document.querySelector(selector)
const icons = {
  overview: 'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',
  visitors: 'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M13 7a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1 7.2 0 M17 4a3.5 3.5 0 0 1 0 6.6M18 15a4 4 0 0 1 3 4v2',
  packages: 'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  tips: 'M3 9h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 10h2a3 3 0 1 1 0 6h-2 M6 3v2 M10 3v2 M14 3v2',
  review: 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6z M12 8v4 M12 16v.1',
  connections: 'M9 15l6-6 M10 6l2-2a5.66 5.66 0 0 1 8 8l-2 2 M14 18l-2 2a5.66 5.66 0 0 1-8-8l2-2',
  clicks: 'M10 10l11 4-4.5 2.5L14 21z M5 5 3 3 M10 5V2 M5 10H2 M15 5l2-2 M5 15l-2 2',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2z M3 10h18 M7 3v4 M17 3v4',
  refresh: 'M20 10a8.4 8.4 0 0 0-15-3L3 10 M3 5v5h5 M4 14a8.4 8.4 0 0 0 15 3l2-3 M21 19v-5h-5',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5',
  external: 'M14 3h7v7 M21 3 10 14 M10 4H4v16h16v-6',
  logout: 'M10 3H4v18h6 M9 12h12 M16 7l5 5-5 5',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  code: 'M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16',
  chart: 'M4 20V4 M4 20h17 M8 15l4-5 4 2 5-7',
  check: 'M4 12l5 5L20 6',
}
const pages = {
  overview: ['Overview', 'Website activity, package downloads and tips.'],
  visitors: ['Website', 'How visitors find Flotchat and use the setup guide.'],
  packages: ['npm packages', 'Registry downloads and interest from your website.'],
  tips: ['Tips', 'Buy Me a Coffee payments, refunds and link performance.'],
  review: ['Activity review', 'Review unusual patterns in anonymous website sessions.'],
  connections: ['Connections', 'Manage where your dashboard gets its data.'],
}
const names = {
  visit: 'Page views', install: 'Install command copies', code: 'Code copies', npm: 'npm link clicks',
  docs: 'Documentation clicks', github: 'GitHub clicks', support: 'Support opens', faq: 'FAQ opens',
  video: 'Video plays & resumes', finished: 'Video completions', chat: 'Floating chat opens',
  message: 'Preview messages', vite: 'Vite', next: 'Next.js', cra: 'Create React App',
  coffee_header: 'Header', coffee_menu: 'Mobile menu', coffee_footer: 'Footer',
}
const labels = { direct: 'Direct / internal', github: 'GitHub', search: 'Search', social: 'Social', npm: 'npm',
  other: 'Other sites', desktop: 'Desktop', mobile: 'Mobile', tablet: 'Tablet' }
const num = n => n == null ? '—' : n.toLocaleString('en-US')
const escape = text => String(text).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const date = d => new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const stamp = d => date(d) + ' · ' + new Date(d).toISOString().slice(11, 16) + ' UTC'
const money = (amount, currency) => {
  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'code' })
  return formatter.format(amount / 10 ** formatter.resolvedOptions().maximumFractionDigits)
}
const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]}"/></svg>`
const pill = (label, state = '') => `<span class="pill ${state}">${escape(label)}</span>`
const empty = message => `<p class="empty">${escape(message)}</p>`
const card = (heading, body, sub = '', extra = '') => `<section class="panel">
  <div class="panel-head"><div><h2>${heading}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</div>${body}</section>`
const stat = (key, label, value, hint) => `<section class="stat">
  <div><i class="tone-${key}">${icon(key)}</i>${label}</div>
  <strong>${escape(value)}</strong><small>${escape(hint)}</small></section>`
const grid = (...items) => `<div class="grid">${items.join('')}</div>`
const row = (label, value) => `<div class="row"><span>${label}</span><b>${value}</b></div>`
const count = action => data.counts[action] ?? 0
const coffeeKeys = ['coffee_header', 'coffee_menu', 'coffee_footer']
const coffeeClicks = () => coffeeKeys.reduce((sum, k) => sum + count(k), 0)
const bars = (pairs, color = '') => {
  const max = Math.max(1, ...pairs.map(([, n]) => n))
  return `<div class="bars ${color}">${pairs.map(([label, n]) => `<div>
    <div><span>${escape(label)}</span><b>${num(n)}</b></div>
    <div class="track"><div style="width:${100 * n / max}%"></div></div></div>`).join('')}</div>`
}
const actionBars = (keys, color) => bars(keys.map(k => [names[k], count(k)]), color)
const groups = list => list.length ? bars(list.map(item => [labels[item.label], item.n]), 'teal') : empty('No page views in this period.')
const registry = () => data.packages.filter(pkg => pkg.series)
const tipTotal = () => data.tips.length === 1 ? money(data.tips[0].gross - data.tips[0].refunds, data.tips[0].currency)
  : data.tips.length > 1 ? data.tips.length + ' currencies' : data.webhook && data.lastTipEvent ? '0' : '—'
const tipHint = () => data.tips.length ? 'After refunds, before fees' : !data.webhook ? 'Webhook not configured'
  : !data.lastTipEvent ? 'Waiting for live payments' : 'No payments in this period'
let data, page, metric
let pendingRequest = 0
let observer

function metrics() {
  const list = {}
  for (const pkg of registry()) list[pkg.name] = {
    title: pkg.name + ' downloads', values: pkg.series.map(d => [d.day, d.downloads]),
  }
  for (const key of ['visit', 'install', 'npm', 'code', 'chat', 'coffee']) {
    list['site-' + key] = {
      title: names[key] ?? 'Tip link clicks',
      values: data.series.map(d => [d.date, key === 'coffee' ? coffeeKeys.reduce((n, k) => n + (d[k] ?? 0), 0) : d[key] ?? 0]),
    }
  }
  return list
}

function chartCard() {
  const list = metrics()
  if (!Object.hasOwn(list, metric)) metric = page === 'visitors' ? 'site-visit' : Object.keys(list)[0]
  const select = `<select id="metric" aria-label="Chart metric">${Object.entries(list).map(([key, item]) =>
    `<option value="${escape(key)}" ${key === metric ? 'selected' : ''}>${escape(item.title)}</option>`).join('')}</select>`
  return card('Activity over time', `<div id="graph" tabindex="0" role="group" aria-label="Daily counts. Use the left and right arrow keys to inspect each day."></div>
    <div class="legend"><span id="legend"></span><b id="point" aria-live="polite"></b></div>`,
    '<span id="period"></span>', select)
}

function drawChart() {
  const graph = $('#graph')
  if (!graph) return
  const { title, values } = metrics()[metric]
  const w = graph.clientWidth, h = 212, left = 41, right = w - 10, bottom = h - 28
  const max = Math.max(1, ...values.map(([, n]) => n))
  const step = Math.max(1, Math.round(10 ** Math.floor(Math.log10(max)) / 4))
  const top = Math.max(4, Math.ceil(max / 4 / step) * step * 4)
  const x = i => left + i * (right - left) / Math.max(1, values.length - 1)
  const y = n => bottom - (bottom - 12) * n / top
  const points = values.map(([, n], i) => x(i) + ',' + y(n)).join(' ')
  const ticks = Math.min(values.length, w < 450 ? 3 : 6)
  const axis = Array.from({ length: ticks }, (_, i) => Math.round(i * (values.length - 1) / Math.max(1, ticks - 1)))
  const tick = n => Intl.NumberFormat('en', { notation: 'compact' }).format(n)
  graph.innerHTML = `<svg width="100%" height="${h}" aria-hidden="true">
    <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="#a87ae1" stop-opacity=".4"/><stop offset="1" stop-color="#a87ae1" stop-opacity=".03"/></linearGradient></defs>
    ${[0,1,2,3,4].map(i => `<text x="${left-10}" y="${y(i*top/4)+4}" text-anchor="end">${tick(i*top/4)}</text>
      <path d="M${left} ${y(i*top/4)}H${right}" stroke="#eae6ed" stroke-dasharray="4 4"/>`).join('')}
    ${axis.map(i => `<text x="${x(i)}" y="${h-4}" text-anchor="${i === values.length-1 ? 'end' : 'middle'}">${date(values[i][0])}</text>`).join('')}
    <polygon fill="url(#area)" points="${left},${bottom} ${points} ${x(values.length-1)},${bottom}"/>
    <polyline fill="none" stroke="#8751bf" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${points}"/>
    <path id="guide" stroke="#a57fcf" stroke-dasharray="3 4"/>
    <circle id="marker" r="5" fill="#8751bf" stroke="white" stroke-width="2"/>
  </svg>`
  $('#period').textContent = date(values[0][0]) + ' – ' + date(values.at(-1)[0]) + ' · UTC'
  $('#legend').textContent = title
  let current
  function highlight(i) {
    current = Math.max(0, Math.min(values.length - 1, i))
    const [day, n] = values[current]
    $('#marker').setAttribute('cx', x(current))
    $('#marker').setAttribute('cy', y(n))
    $('#guide').setAttribute('d', `M${x(current)} 12V${bottom}`)
    $('#point').textContent = date(day) + ' · ' + num(n)
  }
  highlight(values.length - 1)
  graph.onpointermove = event => highlight(Math.round((event.clientX - graph.getBoundingClientRect().left - left)
    * (values.length - 1) / (right - left)))
  graph.onkeydown = event => {
    if (['ArrowRight', 'ArrowLeft'].includes(event.key)) {
      event.preventDefault()
      highlight(current + (event.key === 'ArrowRight' ? 1 : -1))
    }
  }
}
function packageStatus(pkg) {
  if (pkg.stale) return pill('Cached', 'warn')
  if (pkg.series) return pill('Available', 'good')
  return pill({ offline: 'Unavailable', unpublished: 'Not listed', waiting: 'Awaiting data' }[pkg.status])
}

function packageStats() {
  return card('Package downloads', data.packages.map((pkg, i) => `
    <div class="package"><i>${icon('packages')}</i><div><b>${escape(pkg.name)}</b>
    <small>${i ? 'Original package' : 'Current name'}</small></div>
    ${packageStatus(pkg)}<strong>${num(pkg.total)}</strong></div>`).join(''),
    'Completed days reported by npm.', page === 'packages' ? '' : '<a href="#packages">Details →</a>')
}

function stats() {
  const available = registry()
  const total = available.length ? available.reduce((sum, p) => sum + p.total, 0) : null
  const hint = available.length === 1 ? available[0].name + ' only' : available.length ? 'All available packages' : 'No registry data'
  return `<div class="stats">
    ${stat('visitors', 'Visitors', num(data.visitors), num(data.sessions) + ' sessions · ' + num(count('visit')) + ' views')}
    ${stat('packages', 'npm downloads', num(total), hint)}
    ${stat('clicks', 'npm link clicks', num(count('npm')), num(count('install')) + ' install command copies')}
    ${stat('tips', 'Tips', tipTotal(), tipHint())}</div>`
}

function overview() {
  const summary = card('Website actions', actionBars(['install', 'code', 'chat', 'docs', 'github']),
    'Tracking since ' + date(data.started.slice(0, 10)) + ' · UTC', '<a href="#visitors">All →</a>')
  const queue = card('Activity review', `<div class="callout">
    <i class="tone-${data.pending ? 'tips' : 'visitors'}">${icon(data.pending ? 'review' : 'check')}</i>
    <div><b>${data.pending ? num(data.pending) + ' awaiting review' : 'No pending reviews'}</b>
    <p>${data.pending ? 'Check bursts of activity and possible bots.' : 'Unusual sessions will appear here.'}</p></div></div>`,
    '', '<a href="#review">View →</a>')
  return stats() + `<div class="split">${chartCard()}${summary}</div><div class="split">${packageStats()}${queue}</div>`
}

function visitors() {
  return `<div class="stats">
    ${stat('visitors', 'Visitors', num(data.visitors), 'Estimated unique browsers')}
    ${stat('chart', 'Page views', num(count('visit')), 'Includes repeat views')}
    ${stat('connections', 'Sessions', num(data.sessions), '30 min inactivity timeout')}
    ${stat('code', 'Code copies', num(count('code')), 'Excludes install commands')}</div>` +
    `<div class="split">${chartCard()}${card('Framework interest', actionBars(['vite','next','cra']),
      'Setup guide selections. The default tab counts only when clicked.')}</div>` +
    grid(card('Traffic sources', groups(data.sources), 'Page views by referrer category.'),
      card('Screen sizes', groups(data.devices), 'Page views by browser width.'),
      card('Guide & demo', actionBars(['video','finished','chat','message','faq','support']), 'Preview messages count the inline and sample chats.'),
      card('Developer actions', actionBars(['install','code','npm','docs','github']), 'Copies count only when the clipboard action succeeds.')) +
    `<p class="note">Visitors are estimates based on browser IDs. Private browsing, blocked tracking and multiple devices affect these figures. Counts include sessions flagged for review.</p>`
}

function packages() {
  return packageStats() +
    `<div class="split">${chartCard()}${card('From the website',
      actionBars(['npm','install','docs'], 'teal') +
      '<p class="note">A click or a copied command does not confirm a download. npm reports aggregate downloads, including repeated and automated requests.</p>')}</div>` +
    grid(...data.packages.map(pkg => card(escape(pkg.name) + ' versions',
      pkg.versions?.length ? bars(pkg.versions.slice(0, 6)) +
        (pkg.versions.length > 6 ? `<details><summary>More versions</summary>${bars(pkg.versions.slice(6))}</details>` : '')
        : empty(pkg.status === 'unpublished' ? 'No public listing found for this name.' : 'No version breakdown available.'),
      'Last week from npm, independent of the date filter.', packageStatus(pkg)))) +
    `<p class="note">npm reports complete UTC days through yesterday. Website totals include today. Registry data is cached for up to 15 minutes.</p>`
}

function tips() {
  const payments = data.tips.reduce((n, t) => n + t.payments, 0)
  return `<div class="stats">
    ${stat('tips', 'Tips', tipTotal(), tipHint())}
    ${stat('check', 'Payments', data.tips.length || data.lastTipEvent ? num(payments) : '—', 'One-time donations')}
    ${stat('clicks', 'Tip link clicks', num(coffeeClicks()), 'Across all placements')}
    ${stat('connections', 'Profile link', data.coffee ? 'Enabled' : 'Hidden', 'Website configuration')}</div>` +
    grid(card('Payments by currency', data.tips.length ? data.tips.map(t => `<div class="balance">
      ${row('Gross donations', money(t.gross, t.currency))}${row('Refunds', money(t.refunds,t.currency))}
      ${row('Before fees', money(t.gross - t.refunds,t.currency))}</div>`).join('') :
      empty(data.webhook ? 'No verified payments or refunds received in this period.' : 'Connect Buy Me a Coffee to receive signed payment notifications.'),
      'Only live notifications count.', '<a href="#connections">Setup →</a>'),
    card('Tip link placements', actionBars(coffeeKeys,'teal'), 'Clicks on Buy Me a Coffee links.')) +
    `<p class="note">Totals cover the connected creator account from the time the webhook was enabled. A payment cannot be attributed to a particular site click. Fees, payouts, subscriptions and shop sales are excluded. Refunds are counted on the refund date.</p>`
}

function review() {
  const list = data.flags.map(f => `<div class="flag">
    <div><b>Session ${escape(f.session.slice(0,8))}</b><small>${stamp(f.last)}</small></div>
    <div><b>${escape(f.reason)}</b><small>${num(f.events)} actions · ${labels[f.device]} · ${labels[f.source]}</small>
    <small>${num(f.npm)} npm clicks · ${num(f.installs)} install copies · ${num(f.coffee)} tip clicks</small></div>
    <button data-review="${escape(f.session)}" data-value="${f.reviewed ? 0 : 1}">${f.reviewed ? 'Reopen' : 'Mark reviewed'}</button></div>`)
  return card('Sessions to review', list.join('') || empty('No sessions have triggered a review in this period.'),
    'Up to 100 sessions, pending items first.', pill(data.pending + ' pending', data.pending ? 'warn' : 'good')) +
    card('What triggers a review?', `<p>We flag automated browser signatures, 40 or more actions in one minute, or 10 or more npm link clicks, tip link clicks or install copies combined in one minute.</p>
    <p>These signals can come from testing, crawlers or ordinary use. They cannot establish fraud or identify an individual. Reviewing a session does not block anyone or remove events from the totals.</p>`)
}

function connections() {
  const endpoint = escape(location.origin + '/api/webhooks/buymeacoffee')
  return card('Website analytics',
    row('Collection started', escape(data.started) + ' UTC') + row('Retention', '90 days') +
    '<p class="note">This server collects anonymous actions on the landing page. The distributed widget sends no analytics here.</p>',
    '', pill('Active','good')) +
    card('npm registry', data.packages.map(pkg => row(escape(pkg.name) + (pkg.checked ? `<small>Checked ${stamp(pkg.checked)}</small>` : ''),packageStatus(pkg))).join(''),
      'A missing listing or network failure is shown separately from zero downloads.') +
    card('Buy Me a Coffee',
      row('Public profile link', pill(data.coffee ? 'Configured' : 'Hidden', data.coffee ? 'good' : '')) +
      row('Signing secret', pill(data.webhook ? 'Configured' : 'Missing',data.webhook ? 'good' : 'warn')) +
      row('Last signed test', data.lastTest ? stamp(data.lastTest) : 'None received') +
      row('Last live notification', data.lastTipEvent ? stamp(data.lastTipEvent) : 'None received') +
      `<ol><li>Set <code>VITE_BUY_ME_A_COFFEE_URL</code> to your public profile and rebuild the website.</li>
      <li>Subscribe to donation creation and refund events. Use the public HTTPS URL for this path.
      <code class="endpoint">${endpoint}</code></li>
      <li>Save the signing secret as <code>BMC_WEBHOOK_SECRET</code> on the server and restart it. Send a test from your creator dashboard.</li></ol>
      <a href="https://help.buymeacoffee.com/en/articles/15743173-how-to-setup-and-use-buy-me-a-coffee-webhooks" target="_blank" rel="noopener noreferrer">Webhook setup guide ↗</a>`,
      'Only signed live donations and refunds affect totals.')
}
function render() {
  if (!data) return
  const route = location.hash.slice(1)
  const next = Object.hasOwn(pages, route) ? route : 'overview'
  if (next !== page) {
    metric = null
    window.scrollTo(0, 0)
  }
  page = next
  $('#navigation').classList.remove('open')
  $('#menu').setAttribute('aria-expanded', 'false')
  $('nav').innerHTML = Object.entries(pages).map(([key,[label]]) =>
    `<a href="#${key}" ${key === page ? 'aria-current="page"' : ''}>${icon(key)}${label}${key === 'review' && data.pending ? `<span>${num(data.pending)}</span>` : ''}</a>`).join('')
  $('#title').textContent = pages[page][0]
  document.title = pages[page][0] + ' | Flotchat Admin'
  $('#subtitle').textContent = pages[page][1]
  $('#view').innerHTML = ({ overview, visitors, packages, tips, review, connections })[page]()
  $('#updated').textContent = 'Updated ' + stamp(data.generated)
  $('#days').value = data.days
  $('#days').parentElement.hidden = page === 'connections'
  $('#download').hidden = page === 'connections'
  observer?.disconnect()
  if ($('#graph')) {
    $('#metric').onchange = e => { metric = e.target.value; drawChart() }
    observer = new ResizeObserver(drawChart)
    observer.observe($('#graph'))
  }
}

function showLoginMode(local) {
  $('#regular-instructions').hidden = local
  $('#test-instructions').hidden = !local
  $('#code-expiry').hidden = local
  $('label[for="code"]').textContent = local ? 'Test PIN' : 'One-time code'
  const input = $('#code')
  input.inputMode = local ? 'numeric' : 'text'
  if (local) input.pattern = '[0-9]+'
  else input.removeAttribute('pattern')
  input.title = local ? 'Enter digits only' : ''
  input.placeholder = local ? '1234' : ''
}

let expiryTimer
function login(message = '') {
  clearTimeout(expiryTimer)
  pendingRequest++
  observer?.disconnect()
  data = undefined
  $('#view').replaceChildren()
  $('#workspace').hidden = true
  $('#loading').hidden = true
  $('#login').hidden = false
  $('#error').textContent = message
  $('#code').value = ''
  $('#code').focus()
  document.title = 'Sign in | Flotchat Admin'
}
const post = (path, body = {}) => fetch('/admin/' + path, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
})

async function load() {
  const request = ++pendingRequest
  $('#refresh').disabled = true
  $('#notice').textContent = ''
  try {
    const response = await fetch('/admin/data?days=' + $('#days').value)
    if (request !== pendingRequest) return
    if (response.status === 401) {
      showLoginMode(response.headers.get('X-Flotchat-Local-Test') === '1')
      return login(data ? 'Your session expired. Sign in again.' : '')
    }
    if (!response.ok) throw Error()
    const result = await response.json()
    if (request !== pendingRequest) return
    data = result
    clearTimeout(expiryTimer)
    expiryTimer = setTimeout(() => login('Your session expired. Sign in again.'), data.remaining)
    $('#loading').hidden = $('#login').hidden = true
    $('#workspace').hidden = false
    render()
    if (data.packages.some(p => p.stale || p.status === 'offline'))
      $('#notice').textContent = 'Some npm data could not be refreshed. See Connections for details.'
  } catch {
    if (!data) return login('Could not load the dashboard. Check the server and reload.')
    $('#days').value = data.days
    $('#notice').textContent = 'Could not refresh. Showing the previous report.'
  } finally {
    if (request === pendingRequest) $('#refresh').disabled = false
  }
}

$('#authorize').onsubmit = async e => {
  e.preventDefault()
  const button = $('#authorize button')
  button.disabled = true
  try {
    const response = await post('login', { code: $('#code').value })
    if (!response.ok) return login(response.status === 429 ? 'Too many attempts. Try again in a minute.' :
      response.status === 401 ? 'Invalid or expired code. Generate a new one.' : 'Sign in failed. Check the site origin.')
    $('#code').value = ''
    $('#error').textContent = 'Loading dashboard…'
    await load()
  } catch {
    login('Could not reach the server.')
  } finally { button.disabled = false }
}
$('#logout').onclick = async () => {
  try {
    const response = await post('logout')
    if (!response.ok && response.status !== 401) throw Error()
    await load()
    if (!$('#login').hidden) $('#error').textContent = 'Signed out.'
  } catch { $('#notice').textContent = 'Sign out failed. Check the connection and try again.' }
}
$('#view').onclick = async e => {
  const button = e.target.closest('[data-review]')
  if (!button) return
  button.disabled = true
  try {
    const response = await post('review', { session: button.dataset.review, reviewed: button.dataset.value === '1' })
    if (response.status === 401) return login('Sign in again to review this session.')
    if (!response.ok) throw Error()
    await load()
  } catch {
    button.disabled = false
    $('#notice').textContent = 'Review could not be saved. Please retry.'
  }
}

function exportReport() {
  const rows = [['source','date_or_period_utc','metric','value','currency']]
  const period = data.series[0].date + ' to ' + data.series.at(-1).date
  for (const item of data.series) {
    for (const key of Object.keys(names)) rows.push(['website',item.date,key,item[key] ?? 0,''])
  }
  for (const key of ['visitors','sessions','pending']) rows.push(['website',period,key,data[key],''])
  for (const key of ['sources','devices']) for (const item of data[key]) rows.push([key,period,item.label,item.n,''])
  for (const pkg of data.packages) {
    rows.push([pkg.name,period,'registry_status',pkg.stale ? 'cached' : pkg.status,''])
    for (const d of pkg.series ?? []) rows.push([pkg.name,d.day,'downloads',d.downloads,''])
    for (const [v,n] of pkg.versions ?? []) rows.push([pkg.name,'npm last week','version ' + v,n,''])
  }
  for (const t of data.tips) {
    const digits = new Intl.NumberFormat('en', { style: 'currency', currency: t.currency }).resolvedOptions().maximumFractionDigits
    rows.push(['tips',period,'payments',t.payments,t.currency])
    for (const k of ['gross','refunds']) rows.push(['tips',period,k,(t[k] / 10 ** digits).toFixed(digits),t.currency])
  }
  const csv = rows.map(r => r.map(value => '"' + String(value).replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"','""') + '"').join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'flotchat-' + data.days + 'days-' + data.series.at(-1).date + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)))
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', String($('#navigation').classList.toggle('open')))
$('nav').onclick = () => {
  $('#navigation').classList.remove('open')
  $('#menu').setAttribute('aria-expanded', 'false')
}
$('#days').onchange = $('#refresh').onclick = load
$('#download').onclick = exportReport
window.addEventListener('hashchange', render)
window.addEventListener('pageshow', e => { if (e.persisted) load() })
load()

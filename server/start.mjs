import express from 'express'
import { config } from 'dotenv'
import { existsSync } from 'node:fs'
import { analytics } from './analytics.mjs'

config({ path: ['.env.production.local', '.env.local', '.env.production', '.env'], quiet: true })
if (!existsSync('dist/index.html')) throw Error('Run npm run build:app before starting the site.')
const app = express()
app.disable('x-powered-by')
app.use(analytics())
app.use(express.static('dist', { dotfiles: 'deny' }))
const port = Number(process.env.PORT || 5080)
const host = process.env.HOST || '127.0.0.1'
if (!process.env.FLOTCHAT_ORIGIN && !['localhost', '127.0.0.1', '::1'].includes(host))
  throw Error('Set FLOTCHAT_ORIGIN to your public HTTPS origin before enabling external access.')
app.listen(port, host, () => {
  console.log('Flotchat is ready at ' + (process.env.FLOTCHAT_ORIGIN || 'http://' + host + ':' + port) + '/admin')
})

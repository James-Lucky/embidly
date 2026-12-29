import { config } from 'dotenv'
import { issueCode, openStore } from './store.mjs'

config({ path: ['.env.production.local', '.env.local', '.env.production', '.env'], quiet: true })
const db = openStore()
console.log('One-time Flotchat admin code (expires in 10 minutes)\n' + issueCode(db))
db.close()

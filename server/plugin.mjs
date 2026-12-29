import { loadEnv } from 'vite'

async function connect(server) {
  const { analytics } = await import('./analytics.mjs')
  const { root, mode, envDir } = server.config
  const env = { ...loadEnv(mode, envDir, ''), ...process.env }
  const app = analytics({ root, env })
  server.middlewares.use((req, res, next) => {
    if (/^\/(admin|api\/analytics|api\/webhooks\/buymeacoffee)(?:[/?]|$)/.test(req.url))
      return app(req, res)
    next()
  })
  server.httpServer?.once('close', app.closeStore)
}

export function analyticsPlugin() {
  return {
    name: 'flotchat-admin',
    configureServer: connect,
    configurePreviewServer: connect,
  }
}

import react from '@vitejs/plugin-react'
import { createServer, defineConfig } from 'vite'
import path from 'path'
import { analyticsPlugin } from './server/plugin.mjs'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  if (mode === 'lib') {
    return {
      publicDir: false,
      plugins: [react()],
      build: {
        outDir: 'dist-lib',
        emptyOutDir: true,
        lib: {
          entry: path.resolve(import.meta.dirname, 'src/lib.ts'),
          name: 'Flotchat',
          fileName: (format) => (format === 'es' ? 'flotchat.js' : 'flotchat.umd.cjs'),
          formats: ['es', 'cjs'],
        },
        rollupOptions: {
          external: [
            'react',
            'react-dom',
            'react/jsx-runtime',
            'react/jsx-dev-runtime',
          ],
          output: {
            banner: '"use client";\n',
            exports: 'named',
            globals: {
              react: 'React',
              'react-dom': 'ReactDOM',
              'react/jsx-runtime': 'jsxRuntime',
              'react/jsx-dev-runtime': 'jsxRuntime',
            },
            assetFileNames: (assetInfo) => {
              if (assetInfo.name?.endsWith('.css')) return 'style.css'
              return assetInfo.name || ''
            },
          },
        },
      },
    }
  }

  return {
    server: {
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.flotchat-private/**', '**/*.sqlite*'],
      },
      watch: { ignored: ['**/.flotchat-private/**', '**/*.sqlite*'] },
    },
    plugins: [
      react(),
      analyticsPlugin(),
      {
        name: 'prerender-landing-page',
        apply: 'build',
        async transformIndexHtml(html) {
          // Use the same components for static search results and the interactive page.
          const renderer = await createServer({
            mode,
            configFile: false,
            appType: 'custom',
            server: { middlewareMode: true, hmr: false, watch: null },
            optimizeDeps: { noDiscovery: true },
          })
          try {
            const { prerender } = await renderer.ssrLoadModule('/src/prerender.tsx')
            return prerender(html)
          } finally {
            await renderer.close()
          }
        },
      },
    ],
  }
})

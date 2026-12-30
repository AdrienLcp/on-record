import { defineConfig } from 'cf/config'

// Assets only: `cf deploy ./dist` uploads what Vite built, `_headers` included.
export default defineConfig({
  worker: {
    assets: { notFoundHandling: 'single-page-application' },
    compatibilityDate: '2026-12-30',
    domains: ['on-record.adrienlcp.com'],
    name: 'on-record'
  }
})

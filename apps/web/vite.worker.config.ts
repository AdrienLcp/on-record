import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

/**
 * Serves the built `dist` in the Workers runtime, with its `_headers`,
 * `_redirects` and not-found answer: `cf deploy ./dist --dry-run` packs it,
 * `vite preview` with this config answers.
 */
export default defineConfig({ plugins: [cloudflare()] })

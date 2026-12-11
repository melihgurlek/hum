import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

// hum's version, as the app and the update check know it.
const { version } = JSON.parse(readFileSync(new URL('../src-tauri/tauri.conf.json', import.meta.url), 'utf8'))

export default defineConfig({
  // Component CSS ships inside each component's JS. Separate virtual CSS modules raced the
  // webview on dev-server restarts ("failed to load virtual css module") and left the app
  // unstyled.
  plugins: [svelte({ emitCss: false })],
  define: { __HUM_VERSION__: JSON.stringify(version) },
  clearScreen: false,
  server: { port: 5173, strictPort: true },
})

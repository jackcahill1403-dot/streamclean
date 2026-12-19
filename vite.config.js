import { defineConfig } from 'vite'

// ponytail: no @vitejs/plugin-react — its inline HMR preamble would need script-src 'unsafe-inline'.
export default defineConfig({
  oxc: { jsx: { runtime: 'automatic' } },
  base: './', // relative paths so it also works from a GitHub Pages subfolder
  server: { port: 5173 },
})

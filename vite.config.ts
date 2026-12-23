import { defineConfig } from 'vite'
export default defineConfig({
  base: process.env.PORTFOLIO_BASE || '/',
  optimizeDeps: { entries: ['index.html'] },
  server: { watch: { ignored: ['**/qa/**', '**/concepts/**'] } },
})

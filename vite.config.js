import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { catalogHandler } from './server/catalog.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', ['TMDB_READ_TOKEN', 'VITE_CATALOG'])
  function install(server) {
    const token = env.VITE_CATALOG === 'tmdb' && env.TMDB_READ_TOKEN
    server.middlewares.use('/api/catalog', catalogHandler(token))
  }
  return {
    plugins: [react(), tailwindcss(), {
      name: 'catalog-relay', configureServer: install, configurePreviewServer: install
    }]
  }
})

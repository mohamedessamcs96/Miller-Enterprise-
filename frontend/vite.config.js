import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// In development, /api and /admin go to Django (port 8000 unless BACKEND_URL says otherwise).
const backend = process.env.BACKEND_URL || 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': backend,
      '/admin': backend,
      '/static': backend,
    },
  },
})

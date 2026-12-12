import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Собранный бандл отдаёт FastAPI на /app (app/main.py), поэтому base
// должен совпадать с точкой монтирования — иначе относительные пути
// ассетов в index.html будут вести мимо раздачи статики.
export default defineConfig({
  base: '/app/',
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // El backend (FastAPI) corre en el puerto 8000: el front le habla por /api sin problemas de CORS.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
})

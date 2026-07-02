import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuración de Vite para el cliente de SIGIN
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  }
})

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Konfigurasi Vite untuk development server Vue di port 5173
// dan proxy opsional '/api' ke server Golang di port 8080.
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})

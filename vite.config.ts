import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  build: { rollupOptions: { input: { app: 'index.html', googleMaps: 'android-maps.html' } } },
  plugins: [react(), tailwindcss()],
})

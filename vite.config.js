import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The 3D intro (three.js, R3F, drei) is loaded with a dynamic import, so the
// bundler keeps it out of the entry chunk: the site paints without it.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1200,
  },
})

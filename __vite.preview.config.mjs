import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  root: 'D:/ashwamedha_CTF',
  plugins: [react(), tailwindcss()],
  build: { outDir: 'C:/Users/JONAH MICHAEL/AppData/Local/Temp/claude/s/725825727909/scratchpad/pdist', emptyOutDir: true,
    rollupOptions: { input: { main: 'D:/ashwamedha_CTF/index.html', about: 'D:/ashwamedha_CTF/__about_preview.html' } } },
  preview: { port: 4319, strictPort: true },
})

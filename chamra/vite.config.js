import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Lists which file each page compiles to; scripts/prerender.mjs uses it.
    manifest: true,
  },
})

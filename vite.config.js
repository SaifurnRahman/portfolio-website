import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

// Two HTML entries share one app: studio.html only differs in its <head>
// (title, description, og tags), so /studio has its own SEO and link preview.
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss() ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        studio: resolve(__dirname, 'studio.html'),
        about: resolve(__dirname, 'about.html'),
        lowtide: resolve(__dirname, 'lowtide.html'),
        dalia: resolve(__dirname, 'dalia-renwick.html'),
        lowtideStore: resolve(__dirname, 'lowtide-store.html'),
        fairish: resolve(__dirname, 'fairish.html'),
        work: resolve(__dirname, 'work.html'),
        packages: resolve(__dirname, 'packages.html'),
        contact: resolve(__dirname, 'contact.html'),
      },
    },
  },
})

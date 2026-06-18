import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts: ['tickets.build-time.net', 'tickets-api.build-time.net'],
  },
  build: {
    rollupOptions: {
      input: {
        main: './index.html',
        widget: './src/widget.jsx',
        iframe: './src/iframe.jsx'
      },
      output: {
        entryFileNames: '[name].js'
      }
    }
  }
})

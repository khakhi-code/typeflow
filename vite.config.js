import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { blogPlugin } from './scripts/blog/index.mjs'

export default defineConfig({
  plugins: [react(), blogPlugin()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          motion: ['framer-motion'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
})

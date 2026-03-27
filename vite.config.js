import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['@blocknote/core', '@blocknote/react', '@blocknote/mantine']
  },
  server: {
    host: true,
    port: 5173
  }
})

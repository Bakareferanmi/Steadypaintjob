import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: isSsrBuild ? {} : { rollupOptions: { input: ['index.html', 'privacy.html', 'terms.html', 'admin.html'] } }
}))
